import { CURATED_TAXA } from './data/curatedTaxa.ts';
import { RARITY_META, TOTAL_SPECIES } from './data/epochs.ts';
import type { RarityTier, SpecimenCard } from './data/types.ts';
import { decodeSpecimenSeal, readSealFromImage } from './engine/giftCodec.ts';
import { drawFromPackKind, getLevelWeights, LEVEL_CELLS, PACK_KINDS, parsePackKey, type PackKindDef } from './engine/packs.ts';
import {
  addPackToQueue,
  canClaimDailyGift,
  claimGiftedSpecimen,
  consumePackFromQueue,
  crackLevelGeode,
  createInitialState,
  ensureValidSelectedPack,
  FREE_TALUS_COOLDOWN_MS,
  getAllCollectedSpecimens,
  getCachedSpecimen,
  getOwnedSet,
  hasMarketReadyClaim,
  isFavoriteKey,
  loadGameState,
  MARKET_REFRESH_MS,
  rebuildRuntimeSets,
  refreshMarketIfNeeded,
  registerExcavatedCards,
  SAVE_STORAGE_KEY,
  saveGameState,
  talusSingleCount,
  toggleFavoriteSpecimen,
  totalQueuedNodules,
  type GameState,
} from './state/store.ts';
import { buildTrophyContext, CUP_GRADE_NAMES, evaluateAndAwardTrophies, TROPHY_TRACKS } from './state/trophies.ts';
import { mountSpecimenPlate, openShareSealModal } from './ui/specimenPlate.ts';
import { sfx } from './visuals/audioSynth.ts';
import { paintPixelNodule } from './visuals/pixelNodule.ts';
import { paintPixelSpecimen } from './visuals/pixelSpecimen.ts';

type ActiveTab = 'bench' | 'market' | 'binder' | 'trophies' | 'seal';

interface RevealSession {
  cards: SpecimenCard[];
  newKeys: Set<string>;
  index: number;
  sourceLabel: string;
}

interface RockChip {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
}

const state: GameState = loadGameState();
sfx.muted = state.muted;
document.documentElement.dataset.theme = state.theme;

let activeTab: ActiveTab = 'bench';
let revealSession: RevealSession | null = null;
let binderInspectCard: SpecimenCard | null = null;
let unmountPlateCleanup: (() => void) | null = null;

// Bench fracture state
let noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
let crackProgress = 0;
let previewGlowTier: RarityTier = 0;
let isCleaving = false;
let benchTick = 0;

// Binder filter state
let binderQuery = '';
let binderTierFilter = 'all';
let binderEraFilter = 'all';
let binderSpecialFilter = 'all';
let binderSort = 'newest';
let binderPage = 0;
const BINDER_PAGE_SIZE = 36;

const appRoot = document.getElementById('app')!;
const toastStack = document.createElement('div');
toastStack.className = 'toast-stack';
document.body.appendChild(toastStack);

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  toastStack.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, 3100);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDurationClock(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function checkTrophiesAndNotify(): void {
  const res = evaluateAndAwardTrophies(state);
  for (const cup of res.unlockedCups) {
    showToast(`🏆 ${cup.trackName} Tier ${cup.tierIdx} (${CUP_GRADE_NAMES[cup.grade]} · +${cup.expCells} Core EXP)`);
  }
  if (res.levelsGained > 0) {
    sfx.levelUp();
    showToast(`⬆ Stratigraphic Level ${state.level.lv}! +${res.levelsGained} Geode Chest`);
  }
}

function cleanupPlateTimer(): void {
  if (unmountPlateCleanup) {
    unmountPlateCleanup();
    unmountPlateCleanup = null;
  }
}

function switchTab(tab: ActiveTab): void {
  sfx.nav();
  activeTab = tab;
  revealSession = null;
  binderInspectCard = null;
  crackProgress = 0;
  renderApp();
}

function promptEponymDedication(defaultName = 'Darwin'): Promise<string | null> {
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="section-head">
          <span class="section-title">Type-Species Dedication (sp. nov.)</span>
          <button type="button" class="px-btn icon-only" data-cancel="1">✕</button>
        </div>
        <p style="font-size:12px; color:var(--ink-1); margin-top:0;">
          Enter your surname or dedication name. Our ICZN Latinizer will inflect the species epithet (e.g., <em>-i</em> / <em>-ae</em>) to match the fossil's grammatical gender:
        </p>
        <input type="text" class="px-input" data-role="name-in" maxlength="20" value="${escapeHtml(defaultName)}" style="width:100%; margin-bottom:12px;" />
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="px-btn" data-cancel="1">Cancel</button>
          <button type="button" class="px-btn primary" data-confirm="1">Cleave & Name Holotype</button>
        </div>
      </div>
    `;
    const input = backdrop.querySelector<HTMLInputElement>('[data-role="name-in"]')!;
    const done = (val: string | null) => {
      backdrop.remove();
      resolve(val);
    };
    backdrop.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => done(null)));
    backdrop.querySelector('[data-confirm]')!.addEventListener('click', () => {
      const v = input.value.trim() || 'Darwin';
      done(v);
    });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') done(input.value.trim() || 'Darwin');
    });
    document.body.appendChild(backdrop);
    input.focus();
    input.select();
  });
}

async function executeNoduleSplit(packKey: string, batchQty = 1): Promise<void> {
  if (isCleaving) return;
  const avail = state.packs[packKey] ?? 0;
  const qty = Math.min(avail, Math.max(1, batchQty));
  if (qty <= 0) return;

  const { kind, count } = parsePackKey(packKey);
  let eponymAuthor: string | undefined;
  if (kind.eponymous) {
    const entered = await promptEponymDedication();
    if (!entered) {
      crackProgress = 0;
      renderApp();
      return;
    }
    eponymAuthor = entered;
  }

  isCleaving = true;
  if (!consumePackFromQueue(state, packKey, qty)) {
    isCleaving = false;
    return;
  }

  const totalToDraw = count * qty;
  const drawn: SpecimenCard[] = [];
  const tempOwned = new Set(getOwnedSet());
  let maxTier: RarityTier = 0;

  for (let i = 0; i < totalToDraw; i++) {
    const card = drawFromPackKind(kind, state.level.lv, tempOwned, eponymAuthor);
    drawn.push(card);
    tempOwned.add(card.key);
    if (card.tier > maxTier) maxTier = card.tier;
  }

  previewGlowTier = maxTier;
  sfx.splitRock(maxTier, kind.noduleStyle);

  const { newKeys, levelsGained } = registerExcavatedCards(
    state,
    drawn,
    kind,
    qty,
    qty > 1,
    eponymAuthor
  );

  if (levelsGained > 0) {
    sfx.levelUp();
    showToast(`⬆ Stratigraphic Level ${state.level.lv}! +${levelsGained} Geode Chest`);
  }
  checkTrophiesAndNotify();
  saveGameState(state);

  noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
  crackProgress = 0;
  previewGlowTier = 0;
  isCleaving = false;

  revealSession = {
    cards: drawn,
    newKeys,
    index: 0,
    sourceLabel: qty > 1 ? `${qty}× ${kind.name}` : kind.name,
  };
  renderApp();
}

function openScienceAndOddsModal(): void {
  sfx.nav();
  const shares = getLevelWeights(state.level.lv);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="section-head">
        <span class="section-title">Paleobiology Engine & Survey Odds</span>
        <button type="button" class="px-btn icon-only" data-close="1">✕</button>
      </div>
      <p style="font-size:12px; color:var(--ink-1); margin-top:0;">
        <strong>STRATA: 1 in 5 Billion</strong> maps every integer species ID in <code>[1, ${TOTAL_SPECIES.toLocaleString()}]</code> bijectively across 4.0 Gyr of Earth history using Foote &amp; Sepkoski preservation filters, Payne <em>p</em>O<sub>2</sub> biovolume ceilings, Bambachian ecospace guilds, and ${CURATED_TAXA.length} real Paleobiology Database (PBDB) holotype species.
      </p>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:10px; margin-bottom:12px;">
        <div style="font-weight:800; font-size:12px; color:var(--brass); margin-bottom:6px;">
          Current Field Talus Odds (Stratigraphic Lv. ${state.level.lv})
        </div>
        ${RARITY_META.map(
          (rm, i) => `
          <div style="display:flex; justify-content:space-between; font-size:11.5px; padding:2px 0;">
            <span><strong>${rm.key}</strong> · ${rm.name} (${rm.pctLabel})</span>
            <span>${(shares[i] * 100).toFixed(shares[i] < 0.005 ? 4 : 2)}%</span>
          </div>
        `
        ).join('')}
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:10px; margin-bottom:12px; font-size:11.5px;">
        <div style="font-weight:800; color:var(--brass); margin-bottom:4px;">Field Archive Backup & Save Control</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
          <button type="button" class="px-btn" data-role="export-json">Export Save JSON</button>
          <label class="px-btn" style="cursor:pointer;">
            Import Save JSON
            <input type="file" accept="application/json" data-role="import-json" style="display:none;" />
          </label>
          <button type="button" class="px-btn" style="border-color:var(--danger); color:var(--danger);" data-role="reset-save">Reset Archive</button>
        </div>
      </div>

      <div style="font-size:11px; color:var(--ink-2);">
        Licensed under MIT. Taxonomic reference data adapted from the Paleobiology Database (PBDB, CC BY 4.0).
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('[data-close]')!.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });

  backdrop.querySelector('[data-role="export-json"]')!.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `strata-archive-lv${state.level.lv}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Strata Archive JSON!');
  });

  backdrop.querySelector<HTMLInputElement>('[data-role="import-json"]')!.addEventListener('change', async ev => {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      const txt = await f.text();
      const parsed = JSON.parse(txt);
      if (parsed && Array.isArray(parsed.collected)) {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(parsed));
        Object.assign(state, loadGameState());
        document.documentElement.dataset.theme = state.theme;
        sfx.muted = state.muted;
        close();
        renderApp();
        showToast('Restored Strata Archive successfully!');
      }
    } catch {
      showToast('Invalid save JSON file.');
    }
  });

  backdrop.querySelector('[data-role="reset-save"]')!.addEventListener('click', () => {
    if (window.confirm('Reset your entire fossil archive and start fresh at Lv. 1?')) {
      localStorage.removeItem(SAVE_STORAGE_KEY);
      Object.assign(state, createInitialState());
      rebuildRuntimeSets(state);
      saveGameState(state);
      close();
      renderApp();
      showToast('Archive reset to fresh field expedition.');
    }
  });

  document.body.appendChild(backdrop);
}

function renderTopBar(): HTMLElement {
  const header = document.createElement('header');
  header.className = 'top-bar';

  let cellsHtml = '';
  for (let i = 0; i < LEVEL_CELLS; i++) {
    const filled = i < state.level.charge;
    const tint = state.level.tints[i] ?? 0;
    cellsHtml += `<div class="exp-cell ${filled ? `filled-${tint}` : ''}"></div>`;
  }

  header.innerHTML = `
    <div class="brand-group">
      <div class="brand-emblem"> ammon </div>
      <div>
        <div class="brand-title">STRATA · 1 IN 5 BILLION</div>
        <div class="brand-sub">${state.collected.length.toLocaleString()} cataloged · ${state.stats.nodulesSplit.toLocaleString()} nodules cleaved</div>
      </div>
    </div>

    <div class="core-status">
      <span class="lv-pill">LV.${state.level.lv}</span>
      <div class="exp-cells" title="Stratigraphic Core Charge: ${state.level.charge}/${LEVEL_CELLS} cells to next Geode">${cellsHtml}</div>
      ${
        state.geodes > 0
          ? `<button type="button" class="geode-btn" data-role="crack-geode">◈ Crack Geode ×${state.geodes}</button>`
          : ''
      }
    </div>

    <div class="top-actions">
      <button type="button" class="px-btn icon-only" data-role="mute-btn" title="Toggle Sound">${state.muted ? '🔇' : '🔊'}</button>
      <button type="button" class="px-btn icon-only" data-role="theme-btn" title="Toggle Basalt/Limestone Theme">${state.theme === 'dark' ? '☀' : '☾'}</button>
      <button type="button" class="px-btn icon-only" data-role="info-btn" title="Paleobiology Odds & Save">?</button>
    </div>
  `;

  // Replace emblem text with crisp pixel ammonite glyph
  header.querySelector('.brand-emblem')!.textContent = '◈';

  header.querySelector('[data-role="crack-geode"]')?.addEventListener('click', () => {
    const reward = crackLevelGeode(state);
    if (!reward) return;
    sfx.levelUp();
    state.selectedPackKey = reward.packKey;
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast(`◈ Geode yielded: ${reward.kind.name} (${reward.count} fossils)!`);
    activeTab = 'bench';
    revealSession = null;
    renderApp();
  });

  header.querySelector('[data-role="mute-btn"]')!.addEventListener('click', () => {
    state.muted = !state.muted;
    sfx.muted = state.muted;
    if (!state.muted) sfx.nav();
    saveGameState(state);
    renderApp();
  });

  header.querySelector('[data-role="theme-btn"]')!.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    sfx.nav();
    saveGameState(state);
    renderApp();
  });

  header.querySelector('[data-role="info-btn"]')!.addEventListener('click', openScienceAndOddsModal);

  return header;
}

function renderBenchView(main: HTMLElement): void {
  ensureValidSelectedPack(state);
  const totalQueued = totalQueuedNodules(state);
  const talusQty = talusSingleCount(state);

  const wrap = document.createElement('div');
  wrap.className = 'bench-layout';

  if (totalQueued === 0) {
    wrap.innerHTML = `
      <section class="outcrop-stage">
        <div class="pack-header-banner">
          <div class="pack-title-main">Outcrop Bench Cleared</div>
          <div class="pack-subtitle-main">All queued sedimentary nodules have been split and cataloged.</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="px-btn primary" data-role="prospect-talus">⛏ Prospect Fresh Field Talus (+3)</button>
          <button type="button" class="px-btn" data-role="goto-market">Visit Field Outcrop Supply →</button>
        </div>
      </section>
    `;
    wrap.querySelector('[data-role="prospect-talus"]')!.addEventListener('click', () => {
      sfx.hammerTap('limestone');
      addPackToQueue(state, 'talus:1', 3);
      saveGameState(state);
      renderApp();
    });
    wrap.querySelector('[data-role="goto-market"]')!.addEventListener('click', () => switchTab('market'));
    main.appendChild(wrap);
    return;
  }

  const { kind, count } = parsePackKey(state.selectedPackKey);
  const selectedQty = state.packs[state.selectedPackKey] ?? 0;

  const packEntries = Object.entries(state.packs).filter(([, q]) => q > 0);

  wrap.innerHTML = `
    <section class="outcrop-stage" data-role="stage">
      <canvas class="fx-overlay-canvas" data-role="fx-canvas"></canvas>
      <div class="pack-header-banner">
        <span class="pack-shelf-tag shelf-${kind.shelf}">${escapeHtml(kind.shelf.toUpperCase())} OUTCROP · ${count} SPECIMEN${count > 1 ? 'S' : ''}</span>
        <h1 class="pack-title-main">${escapeHtml(kind.name)} <span style="color:var(--brass)">×${selectedQty}</span></h1>
        <div class="pack-subtitle-main">${escapeHtml(kind.subtitle)}</div>
      </div>

      <div class="nodule-pedestal" data-role="pedestal" title="Strike repeatedly or drag across seam to cleave!">
        <canvas class="pixel-canvas nodule-canvas-main" data-role="nodule-canvas"></canvas>
      </div>

      <div class="fracture-meter" title="Seam Fracture Progress">
        <div class="fracture-fill" data-role="fracture-fill" style="width:${Math.round(crackProgress * 100)}%"></div>
      </div>

      <div class="bench-hint">
        ⛏ Tap/strike the rock nodule or swipe across its bedding plane to fracture (or press <code>Space</code>)
      </div>

      <div class="bench-cta-row">
        <button type="button" class="px-btn primary" data-role="split-one">
          ⛏ Cleave ${escapeHtml(kind.name)} (${count} plate${count > 1 ? 's' : ''})
        </button>
        ${
          talusQty >= 2
            ? `<button type="button" class="px-btn accent-blue" data-role="batch-talus">
                ⚡ Batch Split Field Talus (${Math.min(25, talusQty)}×)
              </button>`
            : ''
        }
      </div>
    </section>

    <section class="px-box tray-panel">
      <div class="section-head">
        <span class="section-title">Queued Field Nodules (${totalQueued} total)</span>
        <span style="font-size:11px; color:var(--ink-2);">Select any lithology to place on bench</span>
      </div>
      <div class="nodule-tray-scroll" data-role="tray-scroll">
        ${packEntries
          .map(([pKey, qty]) => {
            const parsed = parsePackKey(pKey);
            const active = pKey === state.selectedPackKey ? 'active' : '';
            return `
              <div class="tray-item ${active}" data-pack-key="${escapeHtml(pKey)}">
                <span class="tray-qty">×${qty}</span>
                <canvas class="pixel-canvas" data-tray-canvas="${escapeHtml(pKey)}"></canvas>
                <div class="tray-meta">
                  <div class="tray-name">${escapeHtml(parsed.kind.name)}</div>
                  <div class="tray-sub">${parsed.count} fossil${parsed.count > 1 ? 's' : ''} · ${escapeHtml(parsed.kind.shelf)}</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;

  main.appendChild(wrap);

  // Paint main nodule & tray thumbnails
  const mainCanvas = wrap.querySelector<HTMLCanvasElement>('[data-role="nodule-canvas"]')!;
  const fractureFill = wrap.querySelector<HTMLElement>('[data-role="fracture-fill"]')!;
  const pedestal = wrap.querySelector<HTMLElement>('[data-role="pedestal"]')!;
  const stageEl = wrap.querySelector<HTMLElement>('[data-role="stage"]')!;
  const fxCanvas = wrap.querySelector<HTMLCanvasElement>('[data-role="fx-canvas"]')!;

  paintPixelNodule(mainCanvas, kind.noduleStyle, noduleSeed, crackProgress, previewGlowTier, benchTick);

  wrap.querySelectorAll<HTMLCanvasElement>('[data-tray-canvas]').forEach((c, idx) => {
    const pKey = c.dataset.trayCanvas!;
    const parsed = parsePackKey(pKey);
    paintPixelNodule(c, parsed.kind.noduleStyle, 1000 + idx * 77, 0, 0, 0);
  });

  // Tray selection
  wrap.querySelectorAll<HTMLElement>('[data-pack-key]').forEach(item => {
    item.addEventListener('click', () => {
      const k = item.dataset.packKey!;
      if (state.selectedPackKey !== k) {
        sfx.nav();
        state.selectedPackKey = k;
        crackProgress = 0;
        noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
        saveGameState(state);
        renderApp();
      }
    });
  });

  // Particle system for rock chips
  const chips: RockChip[] = [];
  let rafId = 0;
  const spawnChips = (clientX: number, clientY: number, countChips = 10) => {
    const rect = stageEl.getBoundingClientRect();
    fxCanvas.width = rect.width;
    fxCanvas.height = rect.height;
    const ox = clientX - rect.left;
    const oy = clientY - rect.top;
    const colors = kind.noduleStyle === 'amber'
      ? ['#f59e0b', '#fde047', '#b45309']
      : kind.noduleStyle === 'geode'
      ? ['#c084fc', '#fde047', '#f472b6']
      : ['#94a3b8', '#cbd5e1', '#e0a646', '#475569'];

    for (let i = 0; i < countChips; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      chips.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.2,
        size: 4 + Math.floor(Math.random() * 5),
        color: colors[i % colors.length],
        life: 1.0,
      });
    }
    if (!rafId) {
      const stepFx = () => {
        const g = fxCanvas.getContext('2d');
        if (!g) return;
        g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let i = chips.length - 1; i >= 0; i--) {
          const p = chips[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.life -= 0.045;
          if (p.life <= 0) {
            chips.splice(i, 1);
            continue;
          }
          g.globalAlpha = Math.max(0, p.life);
          g.fillStyle = p.color;
          g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        g.globalAlpha = 1;
        if (chips.length > 0) {
          rafId = requestAnimationFrame(stepFx);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(stepFx);
    }
  };

  const advanceFracture = (delta: number, cx: number, cy: number) => {
    if (isCleaving) return;
    crackProgress = Math.min(1, crackProgress + delta);
    fractureFill.style.width = `${Math.round(crackProgress * 100)}%`;
    benchTick += 1;
    const glowHint: RarityTier = kind.shelf === 'gold' ? 3 : kind.shelf === 'purple' ? 2 : kind.shelf === 'blue' ? 1 : 0;
    paintPixelNodule(mainCanvas, kind.noduleStyle, noduleSeed, crackProgress, glowHint, benchTick);

    mainCanvas.classList.remove('nodule-shake');
    void mainCanvas.offsetWidth;
    mainCanvas.classList.add('nodule-shake');
    spawnChips(cx, cy, crackProgress >= 1 ? 22 : 9);

    if (crackProgress >= 1) {
      void executeNoduleSplit(state.selectedPackKey, 1);
    } else {
      sfx.hammerTap(kind.noduleStyle);
    }
  };

  let dragging = false;
  let lastDragX = 0;
  let lastDragY = 0;

  pedestal.addEventListener('pointerdown', ev => {
    dragging = true;
    lastDragX = ev.clientX;
    lastDragY = ev.clientY;
    pedestal.setPointerCapture(ev.pointerId);
    advanceFracture(0.35, ev.clientX, ev.clientY);
  });

  pedestal.addEventListener('pointermove', ev => {
    if (!dragging || isCleaving) return;
    const dist = Math.hypot(ev.clientX - lastDragX, ev.clientY - lastDragY);
    if (dist >= 26) {
      lastDragX = ev.clientX;
      lastDragY = ev.clientY;
      advanceFracture(0.28, ev.clientX, ev.clientY);
    }
  });

  pedestal.addEventListener('pointerup', () => {
    dragging = false;
  });

  wrap.querySelector('[data-role="split-one"]')!.addEventListener('click', ev => {
    const me = ev as MouseEvent;
    spawnChips(me.clientX || window.innerWidth / 2, me.clientY || 260, 18);
    void executeNoduleSplit(state.selectedPackKey, 1);
  });

  wrap.querySelector('[data-role="batch-talus"]')?.addEventListener('click', () => {
    const n = Math.min(25, talusSingleCount(state));
    if (n >= 2) {
      void executeNoduleSplit('talus:1', n);
    }
  });
}

function renderRevealView(main: HTMLElement): void {
  if (!revealSession || revealSession.cards.length === 0) {
    revealSession = null;
    renderBenchView(main);
    return;
  }

  const session = revealSession;
  const activeCard = session.cards[session.index];

  if (session.cards.length > 1) {
    const strip = document.createElement('section');
    strip.className = 'batch-strip';
    strip.innerHTML = `
      <div class="section-head" style="margin-bottom:6px;">
        <span class="section-title">${escapeHtml(session.sourceLabel)} · Plate ${session.index + 1} of ${session.cards.length}</span>
        <button type="button" class="px-btn" data-role="finish-batch">Done → Outcrop Bench</button>
      </div>
      <div class="batch-thumbs">
        ${session.cards
          .map(
            (c, idx) => `
          <button type="button" class="batch-thumb-btn ${idx === session.index ? 'selected' : ''}" data-batch-idx="${idx}">
            <canvas class="pixel-canvas" data-thumb-idx="${idx}"></canvas>
            <div style="font-size:10px; font-weight:800;">
              <span class="tier-${c.tier}" style="padding:0 3px;">${c.tierKey}</span> ${c.score}
              ${session.newKeys.has(c.key) ? '<span style="color:var(--ok)">●</span>' : ''}
            </div>
          </button>
        `
          )
          .join('')}
      </div>
    `;
    main.appendChild(strip);

    strip.querySelectorAll<HTMLCanvasElement>('[data-thumb-idx]').forEach(cv => {
      const idx = Number(cv.dataset.thumbIdx);
      paintPixelSpecimen(cv, session.cards[idx], 1);
    });
    strip.querySelectorAll<HTMLButtonElement>('[data-batch-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        sfx.nav();
        session.index = Number(btn.dataset.batchIdx);
        renderApp();
      });
    });
    strip.querySelector('[data-role="finish-batch"]')!.addEventListener('click', () => {
      sfx.nav();
      revealSession = null;
      renderApp();
    });
  }

  const plateHost = document.createElement('div');
  main.appendChild(plateHost);

  const hasNextInSession = session.index + 1 < session.cards.length;
  const moreNodules = totalQueuedNodules(state) > 0;

  unmountPlateCleanup = mountSpecimenPlate(plateHost, {
    card: activeCard,
    isNew: session.newKeys.has(activeCard.key),
    isFavorite: isFavoriteKey(activeCard.key),
    onToggleFavorite: () => {
      const nowFav = toggleFavoriteSpecimen(state, activeCard.key);
      saveGameState(state);
      return nowFav;
    },
    onOpenShareModal: c => {
      openShareSealModal(
        c,
        () => {
          state.stats.sharesExported += 1;
          checkTrophiesAndNotify();
          saveGameState(state);
        },
        showToast
      );
    },
    secondaryAction: hasNextInSession
      ? {
          label: 'Return to Outcrop',
          onClick: () => {
            revealSession = null;
            renderApp();
          },
        }
      : undefined,
    primaryAction: hasNextInSession
      ? {
          label: `Next Specimen (${session.index + 2}/${session.cards.length}) →`,
          onClick: () => {
            session.index += 1;
            renderApp();
          },
        }
      : {
          label: moreNodules ? '⛏ Next Nodule on Bench' : 'Return to Outcrop Bench',
          onClick: () => {
            revealSession = null;
            renderApp();
          },
        },
  });
}

function renderMarketView(main: HTMLElement): void {
  if (state.level.lv < 2) {
    const locked = document.createElement('section');
    locked.className = 'px-box';
    locked.style.padding = '24px';
    locked.style.textAlign = 'center';
    locked.innerHTML = `
      <h2 style="margin-top:0; color:var(--brass);">Field Outcrop Supply (Unlocks at Lv. 2)</h2>
      <p style="color:var(--ink-1); max-width:460px; margin:0 auto 14px;">
        Split a few starter nodules on the Outcrop Bench to charge your Stratigraphic Core to <strong>Lv. 2</strong> and unlock free 5-minute Field Talus restocks and 15-minute global Lagerstätte rotations!
      </p>
      <button type="button" class="px-btn primary" data-go-bench="1">← Back to Outcrop Bench</button>
    `;
    locked.querySelector('[data-go-bench]')!.addEventListener('click', () => switchTab('bench'));
    main.appendChild(locked);
    return;
  }

  refreshMarketIfNeeded(state);
  const now = Date.now();
  const talusElapsed = now - state.market.lastTalusClaimMs;
  const talusReady = talusElapsed >= FREE_TALUS_COOLDOWN_MS;
  const nextRefreshMs = (state.market.slotEpoch + 1) * MARKET_REFRESH_MS - now;
  const milestoneTarget = Math.floor(state.level.lv / 10) * 10;
  const holotypeReady = milestoneTarget >= 10 && milestoneTarget > state.holotypeClaimedMilestone;

  const box = document.createElement('div');
  box.style.display = 'grid';
  box.style.gap = '14px';

  box.innerHTML = `
    <section class="px-box" style="padding:14px;">
      <div class="section-head">
        <span class="section-title">Expedition Basecamp Rations</span>
        <span style="font-size:11px; color:var(--ink-2);">Free geological field supplies</span>
      </div>
      <div class="market-grid">
        <div class="market-card" style="background:var(--bg-2);">
          <canvas class="pixel-canvas" data-supply-canvas="talus"></canvas>
          <div style="flex:1;">
            <div style="font-weight:800; font-size:13px;">5× Field Talus Nodules</div>
            <div style="font-size:11px; color:var(--ink-2); margin:2px 0 8px;">Restocks every 5 minutes</div>
            <button type="button" class="px-btn ${talusReady ? 'primary' : ''}" data-role="claim-talus" ${talusReady ? '' : 'disabled'}>
              ${talusReady ? 'Claim 5× Nodules' : `Ready in ${formatDurationClock(FREE_TALUS_COOLDOWN_MS - talusElapsed)}`}
            </button>
          </div>
        </div>

        <div class="market-card" style="background:var(--bg-2);">
          <canvas class="pixel-canvas" data-supply-canvas="holotype"></canvas>
          <div style="flex:1;">
            <div style="font-weight:800; font-size:13px;">Holotype Vault Slab</div>
            <div style="font-size:11px; color:var(--ink-2); margin:2px 0 8px;">Free every 10 Stratigraphic Levels (Next: Lv.${Math.max(10, state.holotypeClaimedMilestone + 10)})</div>
            <button type="button" class="px-btn ${holotypeReady ? 'primary' : ''}" data-role="claim-holotype" ${holotypeReady ? '' : 'disabled'}>
              ${holotypeReady ? `Claim Lv.${milestoneTarget} Vault!` : `Reach Lv.${Math.max(10, state.holotypeClaimedMilestone + 10)}`}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="px-box" style="padding:14px;">
      <div class="section-head">
        <span class="section-title">Global Outcrop Horizon (6 Free Picks)</span>
        <span style="font-size:11px; color:var(--brass);" data-role="rot-timer">Next rotation in ${formatDurationClock(nextRefreshMs)}</span>
      </div>
      <div class="market-grid">
        ${state.market.slots
          .map((slot, idx) => {
            const { kind, count } = parsePackKey(slot.packKey);
            return `
              <div class="market-card">
                <canvas class="pixel-canvas" data-slot-canvas="${idx}"></canvas>
                <div style="flex:1; min-width:0;">
                  <span class="pack-shelf-tag shelf-${kind.shelf}">${escapeHtml(kind.shelf)}</span>
                  <div style="font-weight:800; font-size:13px;">${escapeHtml(kind.name)}</div>
                  <div style="font-size:11px; color:var(--ink-2); margin:2px 0 8px;">${escapeHtml(kind.subtitle)} (${count} plates)</div>
                  <button type="button" class="px-btn ${slot.claimed ? '' : 'primary'}" data-slot-claim="${idx}" ${slot.claimed ? 'disabled' : ''}>
                    ${slot.claimed ? '✓ Collected' : 'Collect Nodule'}
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;

  main.appendChild(box);

  const cTalus = box.querySelector<HTMLCanvasElement>('[data-supply-canvas="talus"]')!;
  paintPixelNodule(cTalus, 'limestone', 42, 0, 0, 0);
  const cHolo = box.querySelector<HTMLCanvasElement>('[data-supply-canvas="holotype"]')!;
  paintPixelNodule(cHolo, 'geode', 777, 0, 4, 2);

  state.market.slots.forEach((slot, idx) => {
    const cv = box.querySelector<HTMLCanvasElement>(`[data-slot-canvas="${idx}"]`)!;
    const { kind } = parsePackKey(slot.packKey);
    const tierGlow: RarityTier = kind.shelf === 'gold' ? 3 : kind.shelf === 'purple' ? 2 : kind.shelf === 'blue' ? 1 : 0;
    paintPixelNodule(cv, kind.noduleStyle, 300 + idx * 91, 0, tierGlow, 1);
  });

  box.querySelector('[data-role="claim-talus"]')?.addEventListener('click', () => {
    sfx.hammerTap('limestone');
    state.market.lastTalusClaimMs = Date.now();
    state.stats.marketClaims += 1;
    addPackToQueue(state, 'talus:1', 5);
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast('Added 5× Field Talus Nodules to your bench!');
    renderApp();
  });

  box.querySelector('[data-role="claim-holotype"]')?.addEventListener('click', () => {
    sfx.levelUp();
    state.holotypeClaimedMilestone = milestoneTarget;
    state.stats.marketClaims += 1;
    addPackToQueue(state, 'holotype:1', 1);
    state.selectedPackKey = 'holotype:1';
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast('◈ Claimed Holotype Vault Slab! Placed on Outcrop Bench.');
    renderApp();
  });

  box.querySelectorAll<HTMLButtonElement>('[data-slot-claim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.slotClaim);
      const slot = state.market.slots[idx];
      if (!slot || slot.claimed) return;
      slot.claimed = true;
      state.stats.marketClaims += 1;
      addPackToQueue(state, slot.packKey, 1);
      const { kind } = parsePackKey(slot.packKey);
      sfx.hammerTap(kind.noduleStyle);
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(`Collected ${kind.name} to your Outcrop Tray!`);
      renderApp();
    });
  });
}

function renderBinderView(main: HTMLElement): void {
  if (binderInspectCard) {
    const card = binderInspectCard;
    const host = document.createElement('div');
    main.appendChild(host);
    unmountPlateCleanup = mountSpecimenPlate(host, {
      card,
      isGifted: state.giftedKeys.includes(card.key),
      isFavorite: isFavoriteKey(card.key),
      onToggleFavorite: () => {
        const fav = toggleFavoriteSpecimen(state, card.key);
        saveGameState(state);
        return fav;
      },
      onOpenShareModal: c => {
        openShareSealModal(
          c,
          () => {
            state.stats.sharesExported += 1;
            checkTrophiesAndNotify();
            saveGameState(state);
          },
          showToast
        );
      },
      primaryAction: {
        label: '← Back to Stratigraphic Catalog',
        onClick: () => {
          binderInspectCard = null;
          renderApp();
        },
      },
    });
    return;
  }

  // Ordered newest first by default
  const allOrdered: SpecimenCard[] = [];
  for (let i = state.collected.length - 1; i >= 0; i--) {
    const c = getCachedSpecimen(state.collected[i], state);
    if (c) allOrdered.push(c);
  }

  const qLower = binderQuery.trim().toLowerCase();
  const filtered = allOrdered.filter(c => {
    if (binderTierFilter !== 'all' && c.tierKey !== binderTierFilter) return false;
    if (binderEraFilter !== 'all' && c.era !== binderEraFilter) return false;
    if (binderSpecialFilter === 'fav' && !isFavoriteKey(c.key)) return false;
    if (binderSpecialFilter === 'curated' && !c.isCurated) return false;
    if (binderSpecialFilter === 'grade4' && c.grade !== 4) return false;
    if (binderSpecialFilter === 'living' && c.extinct) return false;
    if (qLower) {
      const hay = `${c.binomial} ${c.commonName ?? ''} ${c.breadcrumb} ${c.modernOutcrop} ${c.period} ${c.tags.map(t => t.name).join(' ')}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  if (binderSort === 'score') {
    filtered.sort((a, b) => b.score - a.score || a.cardX - b.cardX);
  } else if (binderSort === 'oldest') {
    filtered.sort((a, b) => b.fadMa - a.fadMa);
  } else if (binderSort === 'duration') {
    filtered.sort((a, b) => b.durationMyr - a.durationMyr);
  } else if (binderSort === 'size') {
    filtered.sort((a, b) => (b.axes[0]?.score ?? 0) - (a.axes[0]?.score ?? 0));
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / BINDER_PAGE_SIZE));
  if (binderPage >= totalPages) binderPage = totalPages - 1;
  const slice = filtered.slice(binderPage * BINDER_PAGE_SIZE, (binderPage + 1) * BINDER_PAGE_SIZE);

  const curatedOwned = allOrdered.filter(c => c.isCurated).length;

  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <section class="px-box filter-bar">
      <input type="search" class="px-input" data-role="q" placeholder="Search taxon, formation, clade, tag..." value="${escapeHtml(binderQuery)}" style="flex:1; min-width:190px;" />
      <select class="px-select" data-role="tier">
        <option value="all" ${binderTierFilter === 'all' ? 'selected' : ''}>All Rarities</option>
        <option value="UR" ${binderTierFilter === 'UR' ? 'selected' : ''}>UR · Holotype</option>
        <option value="SSR" ${binderTierFilter === 'SSR' ? 'selected' : ''}>SSR · Ultra Rare</option>
        <option value="SR" ${binderTierFilter === 'SR' ? 'selected' : ''}>SR · Super Rare</option>
        <option value="R" ${binderTierFilter === 'R' ? 'selected' : ''}>R · Rare</option>
        <option value="N" ${binderTierFilter === 'N' ? 'selected' : ''}>N · Common</option>
      </select>
      <select class="px-select" data-role="era">
        <option value="all" ${binderEraFilter === 'all' ? 'selected' : ''}>All Eras</option>
        <option value="Precambrian" ${binderEraFilter === 'Precambrian' ? 'selected' : ''}>Precambrian</option>
        <option value="Paleozoic" ${binderEraFilter === 'Paleozoic' ? 'selected' : ''}>Paleozoic</option>
        <option value="Mesozoic" ${binderEraFilter === 'Mesozoic' ? 'selected' : ''}>Mesozoic</option>
        <option value="Cenozoic" ${binderEraFilter === 'Cenozoic' ? 'selected' : ''}>Cenozoic</option>
      </select>
      <select class="px-select" data-role="special">
        <option value="all" ${binderSpecialFilter === 'all' ? 'selected' : ''}>All Specimens</option>
        <option value="fav" ${binderSpecialFilter === 'fav' ? 'selected' : ''}>★ Favorites</option>
        <option value="curated" ${binderSpecialFilter === 'curated' ? 'selected' : ''}>PBDB Holotypes (${curatedOwned}/${CURATED_TAXA.length})</option>
        <option value="grade4" ${binderSpecialFilter === 'grade4' ? 'selected' : ''}>Grade 4 Konservat</option>
        <option value="living" ${binderSpecialFilter === 'living' ? 'selected' : ''}>Extant Living Fossils</option>
      </select>
      <select class="px-select" data-role="sort">
        <option value="newest" ${binderSort === 'newest' ? 'selected' : ''}>Sort: Newest</option>
        <option value="score" ${binderSort === 'score' ? 'selected' : ''}>Sort: Highest Score</option>
        <option value="oldest" ${binderSort === 'oldest' ? 'selected' : ''}>Sort: Oldest (FAD Ma)</option>
        <option value="duration" ${binderSort === 'duration' ? 'selected' : ''}>Sort: Persistence (Myr)</option>
        <option value="size" ${binderSort === 'size' ? 'selected' : ''}>Sort: Largest Biovolume</option>
      </select>
    </section>

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; font-size:12px; color:var(--ink-2);">
      <span>Showing <strong>${filtered.length.toLocaleString()}</strong> specimen plates · PBDB Iconic Taxa: <strong>${curatedOwned}/${CURATED_TAXA.length}</strong></span>
      <div style="display:flex; gap:6px; align-items:center;">
        <button type="button" class="px-btn icon-only" data-page="-1" ${binderPage <= 0 ? 'disabled' : ''}>◀</button>
        <span>Page ${binderPage + 1}/${totalPages}</span>
        <button type="button" class="px-btn icon-only" data-page="1" ${binderPage + 1 >= totalPages ? 'disabled' : ''}>▶</button>
      </div>
    </div>

    ${
      slice.length === 0
        ? `<div class="px-box" style="padding:28px; text-align:center; color:var(--ink-2);">
            No fossil plates match these stratigraphic filters yet. Head to the Outcrop Bench to split rock nodules!
          </div>`
        : `<div class="binder-grid">
            ${slice
              .map(
                (c, i) => `
              <article class="binder-card" data-open-idx="${i}">
                <div style="height:4px; background:${escapeHtml(c.icsColor)}"></div>
                <canvas class="pixel-canvas" data-binder-canvas="${i}"></canvas>
                <div class="binder-card-body">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                    <span class="tier-${c.tier}" style="font-size:10px; font-weight:900; padding:1px 5px; border:1px solid currentColor;">${c.tierKey} · ${c.score}</span>
                    <span style="font-size:10px; color:var(--ink-2);">G${c.grade} ${isFavoriteKey(c.key) ? '★' : ''}</span>
                  </div>
                  <div class="binder-binomial">${c.extinct ? '† ' : ''}${escapeHtml(c.binomial)}</div>
                  <div style="font-size:10.5px; color:var(--ink-2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${escapeHtml(c.period)} (${c.fadMa} Ma) · ${escapeHtml(c.modernOutcrop)}
                  </div>
                </div>
              </article>
            `
              )
              .join('')}
          </div>`
    }
  `;

  main.appendChild(wrap);

  slice.forEach((c, i) => {
    const cv = wrap.querySelector<HTMLCanvasElement>(`[data-binder-canvas="${i}"]`);
    if (cv) paintPixelSpecimen(cv, c, 2);
  });

  wrap.querySelectorAll<HTMLElement>('[data-open-idx]').forEach(el => {
    el.addEventListener('click', () => {
      sfx.nav();
      binderInspectCard = slice[Number(el.dataset.openIdx)];
      renderApp();
    });
  });

  const qInput = wrap.querySelector<HTMLInputElement>('[data-role="q"]')!;
  qInput.addEventListener('input', () => {
    binderQuery = qInput.value;
    binderPage = 0;
    renderApp();
    const nextQ = document.querySelector<HTMLInputElement>('[data-role="q"]');
    if (nextQ) {
      nextQ.focus();
      nextQ.setSelectionRange(binderQuery.length, binderQuery.length);
    }
  });

  wrap.querySelector<HTMLSelectElement>('[data-role="tier"]')!.addEventListener('change', e => {
    binderTierFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    renderApp();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="era"]')!.addEventListener('change', e => {
    binderEraFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    renderApp();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="special"]')!.addEventListener('change', e => {
    binderSpecialFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    renderApp();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="sort"]')!.addEventListener('change', e => {
    binderSort = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    renderApp();
  });
  wrap.querySelectorAll<HTMLButtonElement>('[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      binderPage += Number(btn.dataset.page);
      renderApp();
    });
  });
}

function renderTrophiesView(main: HTMLElement): void {
  const ctx = buildTrophyContext(state);
  let earnedTotal = 0;
  let possibleTotal = 0;
  for (const tr of TROPHY_TRACKS) {
    possibleTotal += tr.tiers.length;
    earnedTotal += state.claimedTrophies[tr.id] ?? 0;
  }

  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <section class="px-box" style="padding:12px 14px; margin-bottom:12px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
      <div>
        <div class="section-title">Paleobiology Trophy Hall · ${earnedTotal} / ${possibleTotal} Mineral Cups</div>
        <div style="font-size:11.5px; color:var(--ink-2);">Each unlocked mineral cup charges your Stratigraphic Core (+1 / +2 / +4 / +8 / +16 cells).</div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; font-size:10.5px;">
        <span class="tier-0" style="padding:2px 6px; border:1px solid currentColor;">Quartz +1</span>
        <span class="tier-1" style="padding:2px 6px; border:1px solid currentColor;">Azurite +2</span>
        <span class="tier-2" style="padding:2px 6px; border:1px solid currentColor;">Amethyst +4</span>
        <span class="tier-3" style="padding:2px 6px; border:1px solid currentColor;">Amber +8</span>
        <span class="tier-4" style="padding:2px 6px; border:1px solid currentColor;">Ammolite +16</span>
      </div>
    </section>

    <div class="trophy-grid">
      ${TROPHY_TRACKS.map(track => {
        const val = track.evalValue(ctx);
        const claimed = state.claimedTrophies[track.id] ?? 0;
        const nextTier = track.tiers[claimed] ?? track.tiers[track.tiers.length - 1];
        const pct = Math.min(100, Math.round((val / nextTier.goal) * 100));
        return `
          <article class="trophy-card">
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <strong style="font-size:13px;">${escapeHtml(track.name)}</strong>
              <span style="font-size:11px; color:var(--brass); font-weight:800;">${val.toLocaleString()} / ${nextTier.goal.toLocaleString()} ${escapeHtml(track.unit)}</span>
            </div>
            <div style="font-size:11px; color:var(--ink-2); margin-top:2px;">${escapeHtml(track.desc)}</div>
            <div class="cup-pip-row">
              ${track.tiers
                .map(
                  (ti, idx) => `
                <span class="cup-pip tier-${ti.grade} ${idx < claimed ? 'earned' : ''}" title="${CUP_GRADE_NAMES[ti.grade]}: ${ti.goal}">
                  ${idx < claimed ? '🏆' : '○'} ${ti.goal}
                </span>
              `
                )
                .join('')}
            </div>
            <div class="axis-bar-track" style="height:8px;">
              <div class="axis-bar-fill" style="width:${pct}%; background:var(--brass);"></div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  main.appendChild(wrap);
}

function renderSealScannerView(main: HTMLElement): void {
  if (state.level.lv < 3) {
    const locked = document.createElement('section');
    locked.className = 'px-box';
    locked.style.padding = '24px';
    locked.style.textAlign = 'center';
    locked.innerHTML = `
      <h2 style="margin-top:0; color:var(--brass);">Academic Specimen Seal Exchange (Unlocks at Lv. 3)</h2>
      <p style="color:var(--ink-1); max-width:460px; margin:0 auto 14px;">
        Reach <strong>Stratigraphic Lv. 3</strong> to scan 12×12 binary Specimen Seal PNGs or redeem 25-character Base32 monograph codes from fellow biologists!
      </p>
      <button type="button" class="px-btn primary" data-go-bench="1">← Back to Outcrop Bench</button>
    `;
    locked.querySelector('[data-go-bench]')!.addEventListener('click', () => switchTab('bench'));
    main.appendChild(locked);
    return;
  }

  const allowance = canClaimDailyGift(state);
  const box = document.createElement('section');
  box.className = 'px-box';
  box.style.padding = '18px';
  box.style.maxWidth = '640px';
  box.style.margin = '0 auto';

  box.innerHTML = `
    <div class="section-head">
      <span class="section-title">Academic Specimen Seal Decoder</span>
      <span style="font-size:11.5px; color:var(--brass);">Daily Exchange Quota: ${allowance.remaining} / 3 remaining</span>
    </div>
    <p style="font-size:12px; color:var(--ink-1); margin-top:0;">
      Paste a 25-character Specimen Seal code (<code>XXXXX-XXXXX-XXXXX-XXXXX-XXXXX</code>) or drop/upload a shared Specimen Plate PNG containing a 12×12 pixel seal matrix:
    </p>
    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
      <input type="text" class="px-input" data-role="seal-input" placeholder="e.g. 5ECN8-..." style="flex:1; min-width:220px; text-transform:uppercase;" />
      <button type="button" class="px-btn primary" data-role="decode-btn">Catalog Seal</button>
    </div>
    <label class="px-box" style="display:block; padding:22px; text-align:center; background:var(--bg-2); cursor:pointer; border-style:dashed;">
      <div style="font-weight:800; color:var(--brass); margin-bottom:4px;">▣ Upload or Drop Shared Specimen Plate PNG</div>
      <div style="font-size:11px; color:var(--ink-2);">Flood-fill matrix scanner extracts the 125-bit paleobiology key automatically</div>
      <input type="file" accept="image/*" data-role="img-input" style="display:none;" />
    </label>
  `;

  main.appendChild(box);

  const handleCodeRedeem = (raw: string) => {
    const decoded = decodeSpecimenSeal(raw);
    if (!decoded) {
      showToast('Invalid or corrupted Specimen Seal checksum.');
      return;
    }
    const res = claimGiftedSpecimen(state, decoded.speciesId, decoded.grade);
    if (res.status === 'limit_reached') {
      showToast('Daily exchange limit (3/day) reached. Come back tomorrow!');
      return;
    }
    if (res.status === 'duplicate' && res.card) {
      showToast(`Already in archive: ${res.card.binomial} (G${res.card.grade})`);
      binderInspectCard = res.card;
      activeTab = 'binder';
      renderApp();
      return;
    }
    if (res.status === 'claimed' && res.card) {
      sfx.splitRock(res.card.tier, res.card.lithStyle);
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(`Cataloged gifted specimen: ${res.card.binomial}!`);
      revealSession = {
        cards: [res.card],
        newKeys: new Set([res.card.key]),
        index: 0,
        sourceLabel: 'Academic Seal Exchange',
      };
      activeTab = 'bench';
      renderApp();
    }
  };

  const input = box.querySelector<HTMLInputElement>('[data-role="seal-input"]')!;
  box.querySelector('[data-role="decode-btn"]')!.addEventListener('click', () => {
    handleCodeRedeem(input.value);
  });

  box.querySelector<HTMLInputElement>('[data-role="img-input"]')!.addEventListener('change', ev => {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const code = readSealFromImage(img);
      URL.revokeObjectURL(url);
      if (!code) {
        showToast('Could not detect a valid 12×12 Specimen Seal in that image.');
        return;
      }
      input.value = code;
      handleCodeRedeem(code);
    };
    img.src = url;
  });
}

function renderBottomNav(): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  const marketReady = hasMarketReadyClaim(state);
  const queuedCount = totalQueuedNodules(state);

  const tabs: { id: ActiveTab; icon: string; label: string; dot?: boolean }[] = [
    { id: 'bench', icon: '⛏', label: `Outcrop (${queuedCount})` },
    { id: 'market', icon: '⛺', label: state.level.lv < 2 ? 'Supply 🔒' : 'Supply', dot: marketReady },
    { id: 'binder', icon: '▤', label: `Catalog (${state.collected.length})` },
    { id: 'trophies', icon: '🏆', label: 'Trophies' },
    { id: 'seal', icon: '▣', label: state.level.lv < 3 ? 'Seal 🔒' : 'Seal' },
  ];

  nav.innerHTML = `
    <div class="bottom-nav-inner">
      ${tabs
        .map(
          t => `
        <button type="button" class="nav-tab ${activeTab === t.id ? 'active' : ''}" data-nav="${t.id}">
          ${t.dot ? '<span class="nav-dot"></span>' : ''}
          <span>${t.icon}</span>
          <span>${escapeHtml(t.label)}</span>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  nav.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.nav as ActiveTab);
    });
  });

  return nav;
}

function renderApp(): void {
  cleanupPlateTimer();
  appRoot.innerHTML = '';

  const shell = document.createElement('div');
  shell.className = 'app-shell';
  shell.appendChild(renderTopBar());

  const main = document.createElement('main');
  main.style.flex = '1';
  main.style.display = 'flex';
  main.style.flexDirection = 'column';

  if (activeTab === 'bench') {
    if (revealSession) renderRevealView(main);
    else renderBenchView(main);
  } else if (activeTab === 'market') {
    renderMarketView(main);
  } else if (activeTab === 'binder') {
    renderBinderView(main);
  } else if (activeTab === 'trophies') {
    renderTrophiesView(main);
  } else if (activeTab === 'seal') {
    renderSealScannerView(main);
  }

  shell.appendChild(main);
  appRoot.appendChild(shell);
  appRoot.appendChild(renderBottomNav());
}

// Keyboard shortcut: Spacebar cleaves active nodule or advances reveal session!
window.addEventListener('keydown', ev => {
  if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement) return;
  if (document.querySelector('.modal-backdrop')) return;
  if (ev.code === 'Space' && activeTab === 'bench') {
    ev.preventDefault();
    if (revealSession) {
      if (revealSession.index + 1 < revealSession.cards.length) {
        sfx.nav();
        revealSession.index += 1;
        renderApp();
      } else {
        sfx.nav();
        revealSession = null;
        renderApp();
      }
    } else if (totalQueuedNodules(state) > 0) {
      void executeNoduleSplit(state.selectedPackKey, 1);
    }
  }
});

// Live 1-second ticker for Market countdowns and Supply notification dot
window.setInterval(() => {
  if (activeTab === 'market' && state.level.lv >= 2) {
    const rotated = refreshMarketIfNeeded(state);
    if (rotated) {
      saveGameState(state);
      renderApp();
      return;
    }
    const now = Date.now();
    const rotEl = document.querySelector<HTMLElement>('[data-role="rot-timer"]');
    if (rotEl) {
      const nextMs = (state.market.slotEpoch + 1) * MARKET_REFRESH_MS - now;
      rotEl.textContent = `Next rotation in ${formatDurationClock(nextMs)}`;
    }
    const talusBtn = document.querySelector<HTMLButtonElement>('[data-role="claim-talus"]');
    if (talusBtn && talusBtn.disabled) {
      const rem = FREE_TALUS_COOLDOWN_MS - (now - state.market.lastTalusClaimMs);
      if (rem <= 0) renderApp();
      else talusBtn.textContent = `Ready in ${formatDurationClock(rem)}`;
    }
  }
}, 1000);

// Initial trophy check & mount
evaluateAndAwardTrophies(state);
renderApp();
