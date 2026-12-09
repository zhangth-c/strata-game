import { RARITY_META } from './data/epochs.ts';
import {
  classifyHostMatrix,
  classifyMaterial,
  classifySkeletalPhase,
  getSpecimenBilingualSearchText,
  HOST_MATRIX_CATEGORIES,
  MATERIAL_CATEGORIES,
  SKELETAL_PHASE_CATEGORIES,
} from './data/taphonomyCategories.ts';
import type { RarityTier, SpecimenCard } from './data/types.ts';
import {
  createBedrockProfile,
  evaluateBedrockHit,
  getBedrockVariationMeta,
  getFieldToolMeta,
  type BedrockProfile,
  type FieldToolId,
} from './engine/bedrockCracking.ts';
import { decodeSpecimenSeal, encodeSpecimenSeal, readSealFromImage } from './engine/giftCodec.ts';
import { drawFromPackKind, getLevelWeights, LEVEL_CELLS, parsePackKey } from './engine/packs.ts';
import { formatMaEn, formatMaZh, localizeSpecimen, RARITY_META_ZH } from './i18n/paleoZh.ts';
import { CUP_GRADE_NAMES_ZH, localizePackKind, localizeTrophyTrack } from './i18n/uiZh.ts';
import {
  addPackToQueue,
  canClaimDailyGift,
  cellsNeededForLevel,
  claimGiftedSpecimen,
  consumePackFromQueue,
  crackLevelGeode,
  createInitialState,
  decodeSaveString,
  encodeSaveCode,
  ensureValidSelectedPack,
  FREE_TALUS_COOLDOWN_MS,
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
  todayStamp,
  toggleFavoriteSpecimen,
  totalQueuedNodules,
  UNLOCK_ALL_PACK_OPEN_LV,
  UNLOCK_ONE_PACK_OPEN_LV,
  type GameState,
} from './state/store.ts';
import { buildTrophyContext, CUP_GRADE_NAMES, evaluateAndAwardTrophies, TROPHY_TRACKS } from './state/trophies.ts';
import { mountBedrockView } from './ui/catalogBedrock.ts';
import { mountCategoriesView, type CategoryDimension } from './ui/catalogCategories.ts';
import { mountPhylogenyView } from './ui/catalogPhylogeny.ts';
import {
  CATALOG_SORT_GROUPS,
  formatActiveSortBadge,
  getSortDirectionLabel,
  isValidCatalogSortKey,
  QUICK_SORT_OPTIONS,
  sortCatalogSpecimens,
  type CatalogSortKey,
} from './ui/catalogSort.ts';
import { ICONS } from './ui/icons.ts';
import { showLevelUpCelebration } from './ui/levelUpOverlay.ts';
import { playRareCrackSequence } from './ui/rareCrackOverlay.ts';
import { mountSpecimenPlate, openShareSealModal } from './ui/specimenPlate.ts';
import { sfx } from './visuals/audioSynth.ts';
import { paintPixelNodule } from './visuals/pixelNodule.ts';
import { paintPixelSpecimen } from './visuals/pixelSpecimen.ts';

type ActiveTab = 'bench' | 'market' | 'binder' | 'trophies' | 'seal';

interface RevealSession {
  cards: SpecimenCard[];
  originalCards: SpecimenCard[];
  sortedByBest: boolean;
  newKeys: Set<string>;
  index: number;
  sourcePackId: string;
  batchQty: number;
  customSourceZh?: string;
  customSourceEn?: string;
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

interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

const state: GameState = loadGameState();
sfx.muted = state.muted;
document.documentElement.dataset.theme = state.theme;

function syncDocumentLang(): void {
  const zh = state.lang === 'zh';
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.title = zh
    ? '地层志：五十亿分之一 — 像素古生物标本馆'
    : 'STRATA: 1 in 5 Billion — Pixel Paleobiology Archive';
}
syncDocumentLang();

let activeTab: ActiveTab = 'bench';
let revealSession: RevealSession | null = null;
let binderInspectCard: SpecimenCard | null = null;
let unmountPlateCleanup: (() => void) | null = null;
let lastCelebratedLv = state.level.lv;

// Bench fracture, tool & variation state
let noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
let crackProgress = 0;
let previewGlowTier: RarityTier = 0;
let isCleaving = false;
let benchTick = 0;
let activeTool: FieldToolId = 'hammer';
let activeBedrockProfile: BedrockProfile | null = null;
let cleaveComboStreak = 0;
let lastManualCleaveMs = 0;
let cleanupBenchHudAnim: (() => void) | null = null;
let benchSpaceStrikeHandler: (() => void) | null = null;

// Binder filter, grid-density & view-mode state
type BinderViewMode = 'grid' | 'categories' | 'phylogeny' | 'bedrock';
type BinderGridSize = 'large' | 'medium' | 'small';
const GRID_SIZE_STORAGE_KEY = 'strata_grid_size_v1';
const GRID_PAGE_SIZES: Record<BinderGridSize, number> = {
  large: 24,
  medium: 36,
  small: 60,
};
let binderViewMode: BinderViewMode = 'grid';
let binderGridSize: BinderGridSize = (() => {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(GRID_SIZE_STORAGE_KEY) : null;
    if (saved === 'small' || saved === 'medium' || saved === 'large') return saved;
  } catch {
    // ignore
  }
  return 'large';
})();
let binderCategoryDim: CategoryDimension = 'matrix';
let binderQuery = '';
let binderTierFilter = 'all';
let binderEraFilter = 'all';
let binderMatrixFilter = 'all';
let binderSkeletalFilter = 'all';
let binderMaterialFilter = 'all';
let binderSpecialFilter = 'all';
const SORT_STORAGE_KEY = 'strata_catalog_sort_v1';
const SORT_ASC_STORAGE_KEY = 'strata_catalog_sort_asc_v1';
let binderSort: CatalogSortKey = (() => {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(SORT_STORAGE_KEY) : null;
    if (isValidCatalogSortKey(saved)) return saved;
  } catch {
    // ignore
  }
  return 'acquired';
})();
let binderSortAsc: boolean = (() => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SORT_ASC_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
})();
let binderPage = 0;

function persistBinderSort(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SORT_STORAGE_KEY, binderSort);
      localStorage.setItem(SORT_ASC_STORAGE_KEY, binderSortAsc ? '1' : '0');
    }
  } catch {
    // ignore
  }
}

const appRoot = document.getElementById('app')!;
const toastStack = document.createElement('div');
toastStack.className = 'toast-stack';
document.body.appendChild(toastStack);

function isZh(): boolean {
  return state.lang === 'zh';
}

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  toastStack.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, 3200);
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
  const zh = isZh();
  const res = evaluateAndAwardTrophies(state);
  for (const cup of res.unlockedCups) {
    const trDef = TROPHY_TRACKS.find(t => t.id === cup.trackId);
    const trName = trDef ? localizeTrophyTrack(trDef, state.lang).name : cup.trackName;
    const cupName = zh ? CUP_GRADE_NAMES_ZH[cup.grade] : CUP_GRADE_NAMES[cup.grade];
    showToast(
      zh
        ? `🏆 摘得【${trName}】第 ${cup.tierIdx} 阶矿物奖杯（${cupName}）！`
        : `🏆 Unlocked ${trName} Tier ${cup.tierIdx} (${cupName})!`
    );
  }
}

function maybeTriggerLevelUpOverlay(): void {
  const shelfRank = { normal: 0, blue: 1, purple: 2, gold: 3 } as const;
  if (state.level.lv > lastCelebratedLv) {
    const fromLv = lastCelebratedLv;
    const toLv = state.level.lv;
    lastCelebratedLv = toLv;
    showLevelUpCelebration({
      fromLv,
      toLv,
      getGeodesAvailable: () => state.geodes,
      getCurrentLv: () => state.level.lv,
      lang: state.lang,
      onCrackGeodes: qty => {
        const countToOpen = Math.max(1, Math.min(qty, state.geodes));
        const rewards = [];
        let bestPackKey = state.selectedPackKey;
        let bestRank = -1;
        for (let i = 0; i < countToOpen; i++) {
          const reward = crackLevelGeode(state);
          if (!reward) break;
          rewards.push(reward);
          const rk = shelfRank[reward.kind.shelf];
          if (rk >= bestRank) {
            bestRank = rk;
            bestPackKey = reward.packKey;
          }
        }
        if (rewards.length === 0) return [];
        state.selectedPackKey = bestPackKey;
        checkTrophiesAndNotify();
        lastCelebratedLv = state.level.lv;
        saveGameState(state);
        renderApp(true);
        return rewards;
      },
      onJumpToBenchWithPack: packKey => {
        state.selectedPackKey = packKey;
        activeTab = 'bench';
        revealSession = null;
        saveGameState(state);
        renderApp(true);
      },
    });
  } else if (state.level.lv < lastCelebratedLv) {
    lastCelebratedLv = state.level.lv;
  }
}

function cleanupPlateTimer(): void {
  if (unmountPlateCleanup) {
    unmountPlateCleanup();
    unmountPlateCleanup = null;
  }
  if (cleanupBenchHudAnim) {
    cleanupBenchHudAnim();
    cleanupBenchHudAnim = null;
  }
  benchSpaceStrikeHandler = null;
}

function switchTab(tab: ActiveTab): void {
  sfx.nav();
  activeTab = tab;
  revealSession = null;
  binderInspectCard = null;
  crackProgress = 0;
  renderApp();
}

function promptEponymDedication(defaultName = 'Shen'): Promise<string | null> {
  const zh = isZh();
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="section-head">
          <span class="section-title">${zh ? '模式新种献名（sp. nov.）' : 'Type-Species Dedication (sp. nov.)'}</span>
          <button type="button" class="px-btn icon-only" data-cancel="1">✕</button>
        </div>
        <p style="font-size:13.5px; color:var(--ink-1); margin-top:0;">
          ${
            zh
              ? '请输入你的姓氏拼音或英文名（如 <code>Shen</code>、<code>Young</code>、<code>Xu</code>）。国际动物命名法规（ICZN）引擎将依据属名语法词性自动生成拉丁化种加词词尾（<em>-i</em> / <em>-ae</em>）：'
              : 'Enter your surname or dedication name. Our ICZN Latinizer will inflect the species epithet (e.g., <em>-i</em> / <em>-ae</em>) to match the fossil’s grammatical gender:'
          }
        </p>
        <input type="text" class="px-input" data-role="name-in" maxlength="20" value="${escapeHtml(defaultName)}" style="width:100%; margin-bottom:12px;" />
        <div style="display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
          <button type="button" class="px-btn" data-cancel="1">${zh ? '取消' : 'Cancel'}</button>
          <button type="button" class="px-btn primary" data-confirm="1">${zh ? '劈开结核并正式命名' : 'Cleave & Name Holotype'}</button>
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
      const v = input.value.trim() || defaultName;
      done(v);
    });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') done(input.value.trim() || defaultName);
    });
    document.body.appendChild(backdrop);
    input.focus();
    input.select();
  });
}

async function executeNoduleSplit(packKey: string, batchQty = 1): Promise<void> {
  if (isCleaving) return;
  if (batchQty > 1 && state.level.lv < UNLOCK_ALL_PACK_OPEN_LV) return;
  const avail = state.packs[packKey] ?? 0;
  const qty = Math.min(avail, Math.max(1, batchQty));
  if (qty <= 0) return;

  const { kind, count } = parsePackKey(packKey);
  let eponymAuthor: string | undefined;
  if (kind.eponymous) {
    const entered = await promptEponymDedication(isZh() ? 'Shen' : 'Darwin');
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
  const bestCard = drawn.reduce(
    (best, cur) => (cur.score > best.score || (cur.score === best.score && cur.cardX < best.cardX) ? cur : best),
    drawn[0]
  );

  const { newKeys } = registerExcavatedCards(
    state,
    drawn,
    kind,
    qty,
    qty > 1,
    eponymAuthor
  );

  checkTrophiesAndNotify();
  saveGameState(state);

  if (maxTier >= 3) {
    await playRareCrackSequence({
      card: bestCard,
      noduleStyle: kind.noduleStyle,
      seed: noduleSeed,
      lang: state.lang,
    });
  } else {
    sfx.splitRock(maxTier, kind.noduleStyle);
  }

  noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
  activeBedrockProfile = null;
  crackProgress = 0;
  previewGlowTier = 0;
  isCleaving = false;

  const autoSortBest = drawn.length >= 6;
  const displayCards = autoSortBest
    ? [...drawn].sort((a, b) => (b.score - a.score) || (a.cardX - b.cardX))
    : [...drawn];
  const initialIndex =
    maxTier >= 3 ? Math.max(0, displayCards.findIndex(c => c.key === bestCard.key)) : 0;

  revealSession = {
    cards: displayCards,
    originalCards: drawn,
    sortedByBest: autoSortBest,
    newKeys,
    index: initialIndex,
    sourcePackId: kind.id,
    batchQty: qty,
  };
  window.scrollTo({ top: 0 });
  renderApp();
}

const MAX_TRAY_BATCH_NODULES = 40;
const MAX_TRAY_BATCH_CARDS = 80;

async function executeFullTrayBatchSplit(): Promise<void> {
  if (isCleaving) return;
  if (state.level.lv < UNLOCK_ALL_PACK_OPEN_LV) return;
  const entries = Object.entries(state.packs).filter(([, q]) => q > 0);
  if (entries.length === 0) return;

  // Check if any queued pack is eponymous
  let eponymAuthor: string | undefined;
  const hasEponym = entries.some(([pk]) => parsePackKey(pk).kind.eponymous);
  if (hasEponym) {
    const entered = await promptEponymDedication(isZh() ? 'Shen' : 'Darwin');
    if (entered) {
      eponymAuthor = entered;
    }
  }

  isCleaving = true;
  const tempOwned = new Set(getOwnedSet());
  const allDrawn: SpecimenCard[] = [];
  const allNewKeys = new Set<string>();
  let totalNodulesOpened = 0;
  let totalLevelsGained = 0;
  let overallMaxTier: RarityTier = 0;
  let lastStyle: ReturnType<typeof parsePackKey>['kind']['noduleStyle'] = 'limestone';

  for (const [packKey, availQty] of entries) {
    if (totalNodulesOpened >= MAX_TRAY_BATCH_NODULES || allDrawn.length >= MAX_TRAY_BATCH_CARDS) break;
    const { kind, count } = parsePackKey(packKey);
    if (kind.eponymous && !eponymAuthor) continue; // skip eponym if user cancelled prompt

    const maxByNodules = MAX_TRAY_BATCH_NODULES - totalNodulesOpened;
    const maxByCards = Math.max(1, Math.floor((MAX_TRAY_BATCH_CARDS - allDrawn.length) / count));
    const takeQty = Math.min(availQty, maxByNodules, maxByCards);
    if (takeQty <= 0) continue;

    if (!consumePackFromQueue(state, packKey, takeQty)) continue;

    const packDrawn: SpecimenCard[] = [];
    for (let i = 0; i < takeQty * count; i++) {
      const c = drawFromPackKind(kind, state.level.lv, tempOwned, kind.eponymous ? eponymAuthor : undefined);
      packDrawn.push(c);
      allDrawn.push(c);
      tempOwned.add(c.key);
      if (c.tier > overallMaxTier) overallMaxTier = c.tier;
    }

    const { newKeys, levelsGained } = registerExcavatedCards(
      state,
      packDrawn,
      kind,
      takeQty,
      true,
      kind.eponymous ? eponymAuthor : undefined
    );
    for (const nk of newKeys) allNewKeys.add(nk);
    totalLevelsGained += levelsGained;
    totalNodulesOpened += takeQty;
    lastStyle = kind.noduleStyle;
  }

  if (allDrawn.length === 0) {
    isCleaving = false;
    renderApp();
    return;
  }

  const bestCard = allDrawn.reduce(
    (best, cur) => (cur.score > best.score || (cur.score === best.score && cur.cardX < best.cardX) ? cur : best),
    allDrawn[0]
  );

  void totalLevelsGained;
  checkTrophiesAndNotify();
  saveGameState(state);

  if (overallMaxTier >= 3) {
    await playRareCrackSequence({
      card: bestCard,
      noduleStyle: bestCard.isCurated ? 'geode' : bestCard.lithStyle,
      seed: noduleSeed,
      lang: state.lang,
    });
  } else {
    sfx.splitRock(overallMaxTier, lastStyle);
  }

  isCleaving = false;
  noduleSeed = Math.floor(Math.random() * 1_000_000) + 1;
  activeBedrockProfile = null;
  crackProgress = 0;
  previewGlowTier = 0;

  const autoSortBest = allDrawn.length >= 4;
  const displayCards = autoSortBest
    ? [...allDrawn].sort((a, b) => (b.score - a.score) || (a.cardX - b.cardX))
    : [...allDrawn];
  const initialIndex =
    overallMaxTier >= 3 ? Math.max(0, displayCards.findIndex(c => c.key === bestCard.key)) : 0;

  revealSession = {
    cards: displayCards,
    originalCards: allDrawn,
    sortedByBest: autoSortBest,
    newKeys: allNewKeys,
    index: initialIndex,
    sourcePackId: 'talus',
    batchQty: totalNodulesOpened,
    customSourceZh: `托盘连劈（共劈开 ${totalNodulesOpened} 枚结核）`,
    customSourceEn: `Tray Batch Cleave (${totalNodulesOpened} nodules)`,
  };
  window.scrollTo({ top: 0 });
  renderApp();
}

function applyImportedSave(parsed: Partial<GameState>, closeModal: () => void): void {
  localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(parsed));
  const reloaded = loadGameState();
  Object.assign(state, reloaded);
  lastCelebratedLv = state.level.lv;
  revealSession = null;
  binderInspectCard = null;
  crackProgress = 0;
  document.documentElement.dataset.theme = state.theme;
  sfx.muted = state.muted;
  syncDocumentLang();
  saveGameState(state);
  closeModal();
  renderApp();
  showToast(
    isZh()
      ? `✓ 存档恢复成功（Lv.${state.level.lv} · ${state.collected.length} 件标本）！`
      : `✓ Save restored (Lv.${state.level.lv} · ${state.collected.length} specimens)!`
  );
}

function openSaveManagerModal(): void {
  sfx.nav();
  const zh = isZh();
  const saveCode = encodeSaveCode(state);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="section-head">
        <span class="section-title">${zh ? '存档管理 · 导出 / 导入 / 重置' : 'Save Manager · Export / Import / Reset'}</span>
        <button type="button" class="px-btn icon-only" data-close="1">✕</button>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px; margin-bottom:12px; font-size:13.5px;">
        <div style="font-weight:800; color:var(--brass); margin-bottom:4px;">
          ${zh ? '当前档案状态' : 'Current Archive Summary'}
        </div>
        <div style="color:var(--ink-1);">
          ${
            zh
              ? `勘探等级 <strong>Lv.${state.level.lv}</strong> · 已典藏 <strong>${state.collected.length.toLocaleString()}</strong> 件标本 · 已劈开 <strong>${state.stats.nodulesSplit.toLocaleString()}</strong> 枚结核`
              : `Level <strong>Lv.${state.level.lv}</strong> · <strong>${state.collected.length.toLocaleString()}</strong> cataloged · <strong>${state.stats.nodulesSplit.toLocaleString()}</strong> nodules cleaved`
          }
        </div>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px; margin-bottom:12px;">
        <div style="font-weight:800; font-size:13.5px; color:var(--brass); margin-bottom:8px;">
          ${zh ? '1. 导出备份（文件或存档码）' : '1. Export Backup (File or Save Code)'}
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <button type="button" class="px-btn primary" data-role="dl-json">${
            zh ? '⬇ 下载 .json 存档文件' : '⬇ Download .json Save File'
          }</button>
          <button type="button" class="px-btn" data-role="copy-savecode">${
            zh ? '📋 复制便携存档码' : '📋 Copy Save Code'
          }</button>
        </div>
        <textarea class="px-input" data-role="export-box" readonly rows="2" style="width:100%; font-size:12.5px; resize:vertical; word-break:break-all;">${escapeHtml(saveCode)}</textarea>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px; margin-bottom:12px;">
        <div style="font-weight:800; font-size:13.5px; color:var(--brass); margin-bottom:8px;">
          ${zh ? '2. 导入恢复（上传文件或粘贴存档码）' : '2. Import Save (Upload File or Paste Code)'}
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <label class="px-btn" style="cursor:pointer;">
            ${zh ? '📂 选择 .json 文件导入' : '📂 Choose .json File'}
            <input type="file" accept=".json,application/json" data-role="import-file" style="display:none;" />
          </label>
        </div>
        <textarea class="px-input" data-role="import-box" rows="2" placeholder="${
          zh ? '在此粘贴 STRATA1:... 存档码或完整 JSON 文本...' : 'Paste STRATA1:... save code or raw JSON here...'
        }" style="width:100%; font-size:13px; resize:vertical; margin-bottom:8px;"></textarea>
        <button type="button" class="px-btn accent-blue" data-role="import-text-btn">${
          zh ? '📥 确认从文本框导入存档' : '📥 Restore from Pasted Text'
        }</button>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px;">
        <div style="font-weight:800; font-size:13.5px; color:var(--danger); margin-bottom:8px;">
          ${zh ? '3. 危险操作：清空并重新开始' : '3. Danger Zone: Reset Progress'}
        </div>
        <button type="button" class="px-btn" style="border-color:var(--danger); color:var(--danger);" data-role="ask-reset">
          ${zh ? '⚠ 重置全部馆藏进度（回到 Lv.1）' : '⚠ Reset Entire Archive (Start at Lv.1)'}
        </button>
        <div data-role="reset-confirm-bar" style="display:none; margin-top:10px; padding:10px; background:rgba(239,68,68,0.12); border:2px solid var(--danger);">
          <div style="font-size:13.5px; font-weight:700; color:var(--ink-0); margin-bottom:8px;">
            ${
              zh
                ? `确定要永久清空全部 ${state.collected.length.toLocaleString()} 件标本并从 Lv.1 重新开始吗？`
                : `Permanently wipe all ${state.collected.length.toLocaleString()} specimens and restart at Lv. 1?`
            }
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="px-btn" style="background:var(--danger); color:#fff; border-color:#fecaca;" data-role="do-reset">
              ${zh ? '确认清空并重置' : 'Yes, Wipe & Reset Now'}
            </button>
            <button type="button" class="px-btn" data-role="cancel-reset">
              ${zh ? '取消' : 'Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('[data-close]')!.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });

  const exportBox = backdrop.querySelector<HTMLTextAreaElement>('[data-role="export-box"]')!;
  exportBox.addEventListener('focus', () => exportBox.select());

  backdrop.querySelector('[data-role="dl-json"]')!.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `strata-save-lv${state.level.lv}-${todayStamp()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(zh ? '已下载 .json 存档文件！' : 'Downloaded .json save file!');
  });

  backdrop.querySelector('[data-role="copy-savecode"]')!.addEventListener('click', () => {
    exportBox.focus();
    exportBox.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore fallback error
    }
    navigator.clipboard?.writeText(saveCode).catch(() => {});
    showToast(zh ? '已复制便携存档码！' : 'Copied portable Save Code!');
  });

  backdrop.querySelector<HTMLInputElement>('[data-role="import-file"]')!.addEventListener('change', async ev => {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    const txt = await f.text();
    const parsed = decodeSaveString(txt);
    if (!parsed) {
      showToast(zh ? '存档文件格式无效或已损坏。' : 'Invalid or corrupted save file.');
      return;
    }
    applyImportedSave(parsed, close);
  });

  const importBox = backdrop.querySelector<HTMLTextAreaElement>('[data-role="import-box"]')!;
  backdrop.querySelector('[data-role="import-text-btn"]')!.addEventListener('click', () => {
    const parsed = decodeSaveString(importBox.value);
    if (!parsed) {
      showToast(zh ? '粘贴的存档码或 JSON 无效，请检查是否完整。' : 'Invalid Save Code or JSON text.');
      return;
    }
    applyImportedSave(parsed, close);
  });

  const confirmBar = backdrop.querySelector<HTMLElement>('[data-role="reset-confirm-bar"]')!;
  const askResetBtn = backdrop.querySelector<HTMLButtonElement>('[data-role="ask-reset"]')!;
  askResetBtn.addEventListener('click', () => {
    sfx.nav();
    askResetBtn.style.display = 'none';
    confirmBar.style.display = 'block';
  });
  backdrop.querySelector('[data-role="cancel-reset"]')!.addEventListener('click', () => {
    sfx.nav();
    confirmBar.style.display = 'none';
    askResetBtn.style.display = 'inline-flex';
  });
  backdrop.querySelector('[data-role="do-reset"]')!.addEventListener('click', () => {
    const keepLang = state.lang;
    const keepTheme = state.theme;
    const keepMuted = state.muted;
    localStorage.removeItem(SAVE_STORAGE_KEY);
    const fresh = createInitialState();
    fresh.lang = keepLang;
    fresh.theme = keepTheme;
    fresh.muted = keepMuted;
    // Clear keys removed in fresh state (such as depleted pack keys)
    for (const k of Object.keys(state.packs)) delete state.packs[k];
    for (const k of Object.keys(state.claimedTrophies)) delete state.claimedTrophies[k];
    for (const k of Object.keys(state.eponyms)) delete state.eponyms[k];
    Object.assign(state, fresh);
    revealSession = null;
    binderInspectCard = null;
    crackProgress = 0;
    activeTab = 'bench';
    rebuildRuntimeSets(state);
    evaluateAndAwardTrophies(state);
    lastCelebratedLv = state.level.lv;
    saveGameState(state);
    close();
    renderApp(true);
    showToast(zh ? '✓ 已重置全部馆藏，开启全新 Lv.1 野外考察！' : '✓ Archive reset! Starting fresh at Lv. 1.');
  });

  document.body.appendChild(backdrop);
}

function openScienceAndOddsModal(): void {
  sfx.nav();
  const zh = isZh();
  const shares = getLevelWeights(state.level.lv);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="section-head">
        <span class="section-title">${zh ? '野外考察指南与发现概率' : 'Expedition Field Guide & Drop Odds'}</span>
        <button type="button" class="px-btn icon-only" data-close="1">✕</button>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px; margin-bottom:12px; font-size:13.5px; color:var(--ink-1); display:grid; gap:8px;">
        <div>⛏ <strong>${zh ? '地质破岩工具组' : 'Geological Bedrock Cracking'}：</strong>${
          zh
            ? '切换【重锤 (1) · 扁凿 (2) · 刻刷 (3)】应对 6 类岩石构造（顺层页理、晶脉弱点、同心风化壳、贝壳状燧石、琥珀开窗、紫晶晶簇），触发高倍暴击与顺手连劈！'
            : 'Switch between Hammer (1), Chisel (2), and Scribe (3) across 6 rock structures (bedding seams, mineral veins, cortex rinds, conchoidal flint, amber windows & crystal vugs)!'
        }</div>
        <div>◈ <strong>${zh ? '开包经验与晶洞' : 'Open-Only EXP & Geodes'}：</strong>${
          zh
            ? '唯有实际劈开岩包发掘标本才会充能岩芯经验（领取补给与解锁奖杯不加经验）；每次升级获赠【晶洞宝箱】并永久提高高稀有度发现率！'
            : 'EXP increases strictly when opening packages (never from claiming supplies); every level grants a Geode Chest and permanently boosts rare fossil luck!'
        }</div>
        <div>⚡ <strong>${zh ? '勘探等级解锁里程碑' : 'Level Milestones'}：</strong>${
          zh
            ? `Lv.2 解锁露头补给站 · Lv.3 解锁印章扫码 · <strong>Lv.${UNLOCK_ONE_PACK_OPEN_LV}</strong> 解锁【一键开 1 包】 · <strong>Lv.${UNLOCK_ALL_PACK_OPEN_LV}</strong> 解锁【一键全开托盘】！`
            : `Lv.2 Field Supply · Lv.3 Seal Scanner · <strong>Lv.${UNLOCK_ONE_PACK_OPEN_LV}</strong> 1-Click Open 1 Pack · <strong>Lv.${UNLOCK_ALL_PACK_OPEN_LV}</strong> Open All Packages!`
        }</div>
      </div>

      <div style="background:var(--bg-2); border:2px solid var(--line); padding:12px; margin-bottom:12px;">
        <div style="font-weight:800; font-size:13.5px; color:var(--brass); margin-bottom:8px;">
          ${zh ? `当前普通坡积结核发现率（勘探等级 Lv.${state.level.lv}）` : `Current Field Talus Drop Rates (Lv. ${state.level.lv})`}
        </div>
        ${RARITY_META.map((rm, i) => {
          const rmZh = RARITY_META_ZH[i];
          return `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:13px; padding:3px 0;">
              <span><strong class="tier-${i}" style="padding:1px 5px;">${rm.key}</strong> · ${zh ? `${rmZh.name}（${rmZh.pctLabel}）` : `${rm.name} (${rm.pctLabel})`}</span>
              <strong>${(shares[i] * 100).toFixed(shares[i] < 0.005 ? 4 : 2)}%</strong>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span style="font-size:12.5px; color:var(--ink-2);">
          ${zh ? 'MIT 开源协议 · 古生物学数据库 (PBDB)' : 'MIT License · Paleobiology Database (PBDB)'}
        </span>
        <button type="button" class="px-btn" data-role="open-save-mgr">${zh ? '💾 打开存档管理' : '💾 Open Save Manager'}</button>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('[data-close]')!.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('[data-role="open-save-mgr"]')!.addEventListener('click', () => {
    close();
    openSaveManagerModal();
  });

  document.body.appendChild(backdrop);
}

function renderTopBar(): HTMLElement {
  const zh = isZh();
  const header = document.createElement('header');
  header.className = 'top-bar';

  const neededCells = cellsNeededForLevel(state.level.lv);
  const litCount = Math.min(LEVEL_CELLS, Math.floor((state.level.charge / neededCells) * LEVEL_CELLS));
  let cellsHtml = '';
  for (let i = 0; i < LEVEL_CELLS; i++) {
    const filled = i < litCount;
    const tint = state.level.tints[i % Math.max(1, state.level.tints.length)] ?? 0;
    cellsHtml += `<div class="exp-cell ${filled ? `filled-${tint}` : ''}"></div>`;
  }

  header.innerHTML = `
    <div class="brand-group">
      <div class="brand-emblem">◈</div>
      <div>
        <div class="brand-title">${zh ? '地层志 · 五十亿分之一' : 'STRATA · 1 IN 5 BILLION'}</div>
        <div class="brand-sub">
          ${
            zh
              ? `已典藏 ${state.collected.length.toLocaleString()} 件 · 已劈开 ${state.stats.nodulesSplit.toLocaleString()} 枚结核`
              : `${state.collected.length.toLocaleString()} cataloged · ${state.stats.nodulesSplit.toLocaleString()} nodules cleaved`
          }
        </div>
      </div>
    </div>

    <div class="core-status">
      <span class="lv-pill">LV.${state.level.lv}</span>
      <div class="exp-cells" title="${
        zh
          ? `地层岩芯充能：${state.level.charge}/${neededCells}（满格获得晶洞宝箱）`
          : `Stratigraphic Core Charge: ${state.level.charge}/${neededCells} to next Geode`
      }">${cellsHtml}</div>
      ${
        state.geodes > 0
          ? `<button type="button" class="geode-btn" data-role="crack-geode">${ICONS.diamond}<span>${
              zh ? `晶洞 ×${state.geodes}` : `Geode ×${state.geodes}`
            }</span></button>`
          : ''
      }
      ${
        state.geodes >= 2
          ? `<button type="button" class="px-btn" data-role="crack-all-geodes" title="${
              zh ? '一次性开启全部晶洞宝箱' : 'Open all Geode Chests at once'
            }">${zh ? '全开' : 'All'}</button>`
          : ''
      }
    </div>

    <div class="top-actions">
      <button type="button" class="px-btn" data-role="save-btn" title="${zh ? '导出、导入或重置存档' : 'Export, Import, or Reset Save'}">${ICONS.save}<span class="save-label-text">${
    zh ? '存档' : 'Save'
  }</span></button>
      <button type="button" class="px-btn icon-only" data-role="lang-btn" title="${zh ? 'Switch to English' : '切换为简体中文'}">${zh ? 'EN' : '中'}</button>
      <button type="button" class="px-btn icon-only" data-role="mute-btn" title="${zh ? '音效开关' : 'Toggle Sound'}">${state.muted ? ICONS.volOff : ICONS.volOn}</button>
      <button type="button" class="px-btn icon-only" data-role="theme-btn" title="${zh ? '切换玄武岩深色 / 灰岩浅色主题' : 'Toggle Basalt/Limestone Theme'}">${state.theme === 'dark' ? ICONS.sun : ICONS.moon}</button>
      <button type="button" class="px-btn icon-only" data-role="info-btn" title="${zh ? '野外考察指南与发现概率' : 'Field Guide & Drop Odds'}">?</button>
    </div>
  `;

  header.querySelector('[data-role="crack-geode"]')?.addEventListener('click', () => {
    const reward = crackLevelGeode(state);
    if (!reward) return;
    sfx.levelUp();
    state.selectedPackKey = reward.packKey;
    checkTrophiesAndNotify();
    saveGameState(state);
    const pkLoc = localizePackKind(reward.kind, state.lang);
    showToast(
      isZh()
        ? `◈ 晶洞破壁产出：${pkLoc.name}（含 ${reward.count} 件化石）！`
        : `◈ Geode yielded: ${pkLoc.name} (${reward.count} fossils)!`
    );
    activeTab = 'bench';
    revealSession = null;
    renderApp();
  });

  header.querySelector('[data-role="crack-all-geodes"]')?.addEventListener('click', () => {
    const total = state.geodes;
    if (total <= 0) return;
    const shelfRank = { normal: 0, blue: 1, purple: 2, gold: 3 } as const;
    let bestKey = state.selectedPackKey;
    let bestRank = -1;
    let opened = 0;
    while (state.geodes > 0) {
      const r = crackLevelGeode(state);
      if (!r) break;
      const rk = shelfRank[r.kind.shelf];
      if (rk >= bestRank) {
        bestRank = rk;
        bestKey = r.packKey;
      }
      opened += 1;
    }
    sfx.levelUp();
    state.selectedPackKey = bestKey;
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast(
      isZh()
        ? `◈ 已一次性开启全部 ${opened} 枚晶洞宝箱，岩包已收入托盘！`
        : `◈ Cracked all ${opened} Geode Chests into your Outcrop Tray!`
    );
    activeTab = 'bench';
    revealSession = null;
    renderApp();
  });

  header.querySelector('[data-role="save-btn"]')!.addEventListener('click', openSaveManagerModal);

  header.querySelector('[data-role="lang-btn"]')!.addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    syncDocumentLang();
    sfx.nav();
    saveGameState(state);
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
  const zh = isZh();
  ensureValidSelectedPack(state);
  const totalQueued = totalQueuedNodules(state);

  const wrap = document.createElement('div');
  wrap.className = 'bench-layout';

  if (totalQueued === 0) {
    wrap.innerHTML = `
      <section class="outcrop-stage">
        <div class="pack-header-banner">
          <div class="pack-title-main">${zh ? '工作台结核已全部劈开' : 'Outcrop Bench Cleared'}</div>
          <div class="pack-subtitle-main">${
            zh ? '当前队列中的所有沉积岩结核均已清修完毕。' : 'All queued sedimentary nodules have been split and cataloged.'
          }</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="px-btn primary" data-role="prospect-talus">${
            zh ? '⛏ 现场采集野外坡积结核 (+3)' : '⛏ Prospect Fresh Field Talus (+3)'
          }</button>
          <button type="button" class="px-btn" data-role="goto-market">${
            zh ? '前往野外露头补给站 →' : 'Visit Field Outcrop Supply →'
          }</button>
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
  if (
    !activeBedrockProfile ||
    activeBedrockProfile.seed !== noduleSeed ||
    activeBedrockProfile.style !== kind.noduleStyle
  ) {
    activeBedrockProfile = createBedrockProfile(noduleSeed, kind.noduleStyle, kind.shelf);
  }
  const profile = activeBedrockProfile;
  const varMeta = getBedrockVariationMeta(profile.variation, state.lang);
  const canOpenOne = state.level.lv >= UNLOCK_ONE_PACK_OPEN_LV;
  const canOpenAll = state.level.lv >= UNLOCK_ALL_PACK_OPEN_LV;

  const pkLoc = localizePackKind(kind, state.lang);
  const selectedQty = state.packs[state.selectedPackKey] ?? 0;
  const maxSameBatch = Math.min(selectedQty, Math.max(2, Math.floor(60 / count)));
  const trayBatchQty = Math.min(MAX_TRAY_BATCH_NODULES, totalQueued);
  const packEntries = Object.entries(state.packs).filter(([, q]) => q > 0);
  const pctNum = Math.round(crackProgress * 100);

  const nowMs = Date.now();
  const talusElapsed = nowMs - state.market.lastTalusClaimMs;
  const talusReadyOnBench = state.level.lv >= 2 && talusElapsed >= FREE_TALUS_COOLDOWN_MS;
  const marketReadyOnBench = hasMarketReadyClaim(state, nowMs);

  const toolButtonsHtml = (['hammer', 'chisel', 'brush'] as FieldToolId[])
    .map(tid => {
      const tm = getFieldToolMeta(tid, state.lang);
      const isAct = activeTool === tid ? 'active' : '';
      const isRec = profile.bestTool === tid;
      const iconStr = tid === 'hammer' ? '⛏' : tid === 'chisel' ? '🗡' : '✦';
      return `
        <button type="button" class="tool-chip-btn ${isAct}" data-tool-id="${tid}" title="${escapeHtml(tm.desc)}">
          <span>${iconStr} ${escapeHtml(tm.short)}</span>
          <span class="tool-chip-key">${tm.keyHint}</span>
          ${isRec ? `<span class="tool-rec-dot" title="${zh ? '当前岩性推荐工具' : 'Recommended for this rock'}"></span>` : ''}
        </button>
      `;
    })
    .join('');

  wrap.classList.add('has-tray');
  wrap.innerHTML = `
    <section class="outcrop-stage" data-role="stage">
      <canvas class="fx-overlay-canvas" data-role="fx-canvas"></canvas>
      <div class="pack-header-banner">
        <span class="pack-shelf-tag shelf-${kind.shelf}">${escapeHtml(pkLoc.shelfLabel)} · ${
    zh ? `${count} 件标本` : `${count} SPECIMEN${count > 1 ? 'S' : ''}`
  }</span>
        <h1 class="pack-title-main">${escapeHtml(pkLoc.name)} <span class="tabular-nums" style="color:var(--brass)">×${selectedQty}</span></h1>
        <div class="pack-subtitle-main">${escapeHtml(pkLoc.subtitle)}</div>
      </div>

      <div class="bench-pedestal-zone">
        <div class="nodule-pedestal" data-role="pedestal" title="${escapeHtml(varMeta.tip)}">
          <span class="pedestal-variation-pill" style="border-left-color:${varMeta.accentHex};">${escapeHtml(varMeta.badge)}</span>
          ${
            cleaveComboStreak >= 2
              ? `<span class="pedestal-combo-pill">🔥 ${zh ? `连劈 ×${cleaveComboStreak}` : `STREAK ×${cleaveComboStreak}`}</span>`
              : ''
          }
          <div class="pedestal-canvas-stack">
            <canvas class="pixel-canvas nodule-canvas-main" data-role="nodule-canvas"></canvas>
            <canvas class="pedestal-hud-canvas" data-role="hud-canvas" width="196" height="196"></canvas>
          </div>
        </div>

        <div class="tool-kit-bar" role="group" aria-label="${zh ? '破岩工具组' : 'Field Cracking Tools'}">
          ${toolButtonsHtml}
        </div>

        <div class="fracture-wrap">
          <div class="fracture-head">
            <span>${zh ? '层理裂隙贯通度' : 'SEAM FRACTURE PROGRESS'}</span>
            <span class="fracture-pct" data-role="fracture-pct">${pctNum}%</span>
          </div>
          <div class="fracture-meter" title="${zh ? '层理裂隙贯通度' : 'Seam Fracture Progress'}">
            <div class="fracture-fill" data-role="fracture-fill" style="width:${pctNum}%"></div>
          </div>
        </div>

        <div class="bench-hint">
          ${escapeHtml(varMeta.tip)}<span class="desktop-key-tip"> · <code>1-3</code> ${
    zh ? '切工具' : 'Tools'
  } · <code>Space</code> ${
    canOpenOne ? (zh ? '一键秒开' : 'Instant Open') : zh ? '挥锤敲击' : 'Strike Rock'
  }</span>
        </div>
      </div>

      <div class="bench-cta-row">
        ${
          canOpenOne
            ? `<button type="button" class="px-btn primary" data-role="split-one">
                ${ICONS.hammer}<span>${zh ? `一键开 1 包（${count} 件）` : `Open 1 Pack (${count} plate${count > 1 ? 's' : ''})`}</span>
              </button>`
            : `<button type="button" class="px-btn is-locked-milestone" data-role="locked-open-one" title="${
                zh
                  ? `达到 Lv.${UNLOCK_ONE_PACK_OPEN_LV} 解锁一键开 1 包（当前 Lv.${state.level.lv}）`
                  : `Reach Lv.${UNLOCK_ONE_PACK_OPEN_LV} to unlock 1-click Single-Package Open (Currently Lv.${state.level.lv})`
              }">
                <span>🔒 ${zh ? `一键开 1 包 · Lv.${UNLOCK_ONE_PACK_OPEN_LV} 解锁` : `Open 1 Pack · Unlocks Lv.${UNLOCK_ONE_PACK_OPEN_LV}`}</span>
              </button>`
        }
        ${
          canOpenAll
            ? `
              ${
                selectedQty >= 2
                  ? `<button type="button" class="px-btn accent-blue" data-role="batch-selected">
                      ${ICONS.bolt}<span>${zh ? `本类全开（${maxSameBatch}×）` : `Batch This Pack (${maxSameBatch}×)`}</span>
                    </button>`
                  : ''
              }
              ${
                totalQueued >= 2
                  ? `<button type="button" class="px-btn secondary-brass" data-role="batch-all-tray">
                      ${ICONS.layers}<span>${zh ? `全托盘全开（${trayBatchQty}）` : `Open All Packs (${trayBatchQty})`}</span>
                    </button>`
                  : ''
              }
            `
            : `<button type="button" class="px-btn is-locked-milestone" data-role="locked-open-all" title="${
                zh
                  ? `达到 Lv.${UNLOCK_ALL_PACK_OPEN_LV} 解锁一键全开全部岩包（当前 Lv.${state.level.lv}）`
                  : `Reach Lv.${UNLOCK_ALL_PACK_OPEN_LV} to unlock Open All Packages (Currently Lv.${state.level.lv})`
              }">
                <span>🔒 ${zh ? `一键全开 · Lv.${UNLOCK_ALL_PACK_OPEN_LV} 解锁` : `Open All Packs · Unlocks Lv.${UNLOCK_ALL_PACK_OPEN_LV}`}</span>
              </button>`
        }
      </div>
    </section>

    <aside class="px-box tray-panel">
      <div class="section-head">
        <div>
          <div class="section-title">${zh ? '待劈野外结核托盘' : 'Queued Field Nodules'}</div>
          <div class="section-sub">${
            zh ? `共 ${totalQueued} 枚 · 点击装填至工作台` : `${totalQueued} nodules · Select to place on bench`
          }</div>
        </div>
        ${
          totalQueued >= 2
            ? canOpenAll
              ? `<button type="button" class="px-btn" data-role="tray-open-all" style="min-height:34px; padding:5px 10px; font-size:12px;">
                  ${zh ? `全开 (${trayBatchQty})` : `Open All (${trayBatchQty})`}
                </button>`
              : `<button type="button" class="px-btn is-locked-milestone" data-role="tray-locked-all" style="min-height:34px; padding:5px 9px; font-size:11.5px;">
                  🔒 Lv.${UNLOCK_ALL_PACK_OPEN_LV}
                </button>`
            : ''
        }
      </div>
      <div class="nodule-tray-scroll" data-role="tray-scroll">
        ${packEntries
          .map(([pKey, qty]) => {
            const parsed = parsePackKey(pKey);
            const itemLoc = localizePackKind(parsed.kind, state.lang);
            const active = pKey === state.selectedPackKey ? 'active' : '';
            const subCls =
              parsed.kind.shelf === 'gold'
                ? 'sub-gold'
                : parsed.kind.shelf === 'purple'
                ? 'sub-purple'
                : parsed.kind.shelf === 'blue'
                ? 'sub-blue'
                : '';
            return `
              <div class="tray-item ${active}" data-pack-key="${escapeHtml(pKey)}">
                <canvas class="pixel-canvas" data-tray-canvas="${escapeHtml(pKey)}"></canvas>
                <div class="tray-meta">
                  <div class="tray-title-row">
                    <div class="tray-name" title="${escapeHtml(itemLoc.name)}">${escapeHtml(itemLoc.name)}</div>
                    <span class="tray-qty">×${qty}</span>
                  </div>
                  <div class="tray-sub ${subCls}">${
                    zh
                      ? `${parsed.count} 件化石 · ${escapeHtml(itemLoc.shelfLabel)}`
                      : `${parsed.count} fossil${parsed.count > 1 ? 's' : ''} · ${escapeHtml(itemLoc.shelfLabel)}`
                  }</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="tray-supply-footer">
        <span class="tray-supply-status">
          ${
            state.level.lv < 2
              ? zh
                ? '达到 Lv.2 解锁定时免费露头补给'
                : 'Reach Lv.2 for free outcrop supply'
              : talusReadyOnBench
              ? `<span class="ws-tab-dot"></span><span>${zh ? '免费坡积结核已就绪' : 'Free Field Talus ready'}</span>`
              : marketReadyOnBench
              ? `<span class="ws-tab-dot"></span><span>${zh ? '露头补给站有可领岩包' : 'Outcrop packs ready to claim'}</span>`
              : `<span class="tabular-nums" data-role="bench-talus-timer">${
                  zh
                    ? `补给冷却 ${formatDurationClock(FREE_TALUS_COOLDOWN_MS - talusElapsed)}`
                    : `Talus in ${formatDurationClock(FREE_TALUS_COOLDOWN_MS - talusElapsed)}`
                }</span>`
          }
        </span>
        ${
          talusReadyOnBench
            ? `<button type="button" class="px-btn" data-role="bench-quick-talus" style="min-height:34px; padding:5px 10px; font-size:12px;">
                ${ICONS.explore}<span>${zh ? '采集 +5' : 'Prospect +5'}</span>
              </button>`
            : state.level.lv >= 2
            ? `<button type="button" class="px-btn" data-role="bench-goto-supply" style="min-height:34px; padding:5px 10px; font-size:12px;">
                ${zh ? '补给站 →' : 'Supply →'}
              </button>`
            : ''
        }
      </div>
    </aside>
  `;

  main.appendChild(wrap);

  // Paint main nodule with active geological variation & tray thumbnails
  const mainCanvas = wrap.querySelector<HTMLCanvasElement>('[data-role="nodule-canvas"]')!;
  const fractureFill = wrap.querySelector<HTMLElement>('[data-role="fracture-fill"]')!;
  const fracturePct = wrap.querySelector<HTMLElement>('[data-role="fracture-pct"]');
  const pedestal = wrap.querySelector<HTMLElement>('[data-role="pedestal"]')!;
  const stageEl = wrap.querySelector<HTMLElement>('[data-role="stage"]')!;
  const fxCanvas = wrap.querySelector<HTMLCanvasElement>('[data-role="fx-canvas"]')!;
  const hudCanvas = wrap.querySelector<HTMLCanvasElement>('[data-role="hud-canvas"]')!;
  const glowHintBase: RarityTier =
    kind.shelf === 'gold' ? 3 : kind.shelf === 'purple' ? 2 : kind.shelf === 'blue' ? 1 : 0;

  const repaintMainNodule = () => {
    paintPixelNodule(
      mainCanvas,
      kind.noduleStyle,
      noduleSeed,
      crackProgress,
      previewGlowTier || glowHintBase,
      benchTick,
      'both',
      {
        variation: profile.variation,
        seamAngleRad: profile.seamAngleRad,
        rindBroken: profile.rindBroken,
        xrayHint: activeTool === 'brush',
      }
    );
  };
  repaintMainNodule();

  wrap.querySelectorAll<HTMLCanvasElement>('[data-tray-canvas]').forEach((c, idx) => {
    const pKey = c.dataset.trayCanvas!;
    const parsed = parsePackKey(pKey);
    const thumbProf = createBedrockProfile(1000 + idx * 77, parsed.kind.noduleStyle, parsed.kind.shelf);
    paintPixelNodule(c, parsed.kind.noduleStyle, 1000 + idx * 77, 0, 0, 0, 'both', {
      variation: thumbProf.variation,
      seamAngleRad: thumbProf.seamAngleRad,
    });
  });

  // Tool selection buttons
  wrap.querySelectorAll<HTMLButtonElement>('[data-tool-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTool = btn.dataset.toolId as FieldToolId;
      if (activeTool !== nextTool) {
        sfx.nav();
        activeTool = nextTool;
        renderApp();
      }
    });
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
        activeBedrockProfile = null;
        saveGameState(state);
        renderApp();
      }
    });
  });

  // Live animated geological target HUD on pedestal (vein nodes ◈, tilted seam guide, conchoidal timing ring)
  let hudAnimFrame = 0;
  let hudPulsePhase = 0.5;
  const stepHud = (ts: number) => {
    const g = hudCanvas.getContext('2d');
    if (!g) return;
    const W = hudCanvas.width;
    const H = hudCanvas.height;
    g.clearRect(0, 0, W, H);
    const t = ts * 0.004;
    hudPulsePhase = 0.5 + 0.5 * Math.sin(ts * 0.0052); // 0..1 smooth oscillation

    if (profile.variation === 'mineral_veins') {
      for (const n of profile.nodes) {
        const px = n.xNorm * W;
        const py = n.yNorm * H;
        if (n.popped) {
          g.strokeStyle = 'rgba(52, 211, 153, 0.55)';
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(px, py, 7, 0, Math.PI * 2);
          g.stroke();
        } else {
          const r = 8 + Math.sin(t * 1.4 + px) * 2.5;
          g.save();
          g.translate(px, py);
          g.rotate(Math.PI / 4);
          g.strokeStyle = '#fde047';
          g.fillStyle = 'rgba(245, 158, 11, 0.25)';
          g.lineWidth = 2;
          g.fillRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
          g.strokeRect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
          g.fillStyle = '#ffffff';
          g.fillRect(-2, -2, 4, 4);
          g.restore();
        }
      }
    } else if (profile.variation === 'bedding_seam') {
      const ca = Math.cos(profile.seamAngleRad);
      const sa = Math.sin(profile.seamAngleRad);
      const cx = W * 0.5;
      const cy = H * 0.5;
      g.save();
      g.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.lineDashOffset = -ts * 0.03;
      g.beginPath();
      g.moveTo(cx - ca * 78, cy - sa * 78);
      g.lineTo(cx + ca * 78, cy + sa * 78);
      g.stroke();
      g.restore();
    } else if (profile.variation === 'conchoidal_flint') {
      const target = profile.nodes[0];
      if (target && !target.popped) {
        const px = target.xNorm * W;
        const py = target.yNorm * H;
        const outerR = 8 + (1 - hudPulsePhase) * 22;
        const inSweet = hudPulsePhase >= 0.70;
        g.strokeStyle = inSweet ? '#fde047' : 'rgba(34, 211, 238, 0.75)';
        g.lineWidth = inSweet ? 2.6 : 1.8;
        g.beginPath();
        g.arc(px, py, outerR, 0, Math.PI * 2);
        g.stroke();

        g.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(px, py, 9, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = inSweet ? '#fde047' : '#22d3ee';
        g.fillRect(px - 2, py - 2, 4, 4);
      }
    } else if (profile.variation === 'concretion_rind') {
      if (!profile.rindBroken) {
        g.save();
        g.strokeStyle = 'rgba(251, 146, 60, 0.58)';
        g.lineWidth = 1.8;
        g.setLineDash([5, 6]);
        g.beginPath();
        g.arc(W * 0.5, H * 0.5, 72 + Math.sin(t) * 2, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      } else if (profile.nodes[0] && !profile.nodes[0].popped) {
        const px = profile.nodes[0].xNorm * W;
        const py = profile.nodes[0].yNorm * H;
        const r = 9 + Math.sin(t * 1.6) * 2.5;
        g.strokeStyle = '#fb923c';
        g.lineWidth = 2.2;
        g.beginPath();
        g.arc(px, py, r, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#fde047';
        g.fillRect(px - 2.5, py - 2.5, 5, 5);
      }
    } else if (profile.variation === 'amber_window') {
      const winR = 14 + crackProgress * 54;
      g.save();
      g.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      g.lineWidth = 1.6;
      g.setLineDash([4, 4]);
      g.lineDashOffset = ts * 0.025;
      g.beginPath();
      g.arc(W * 0.5, H * 0.5, winR, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    } else if (profile.variation === 'crystal_vug') {
      const r = 10 + Math.sin(t * 1.5) * 2.5;
      g.strokeStyle = 'rgba(192, 132, 252, 0.85)';
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(W * 0.5, H * 0.5, r, 0, Math.PI * 2);
      g.stroke();
    }

    hudAnimFrame = requestAnimationFrame(stepHud);
  };
  hudAnimFrame = requestAnimationFrame(stepHud);
  cleanupBenchHudAnim = () => {
    if (hudAnimFrame) cancelAnimationFrame(hudAnimFrame);
    hudAnimFrame = 0;
  };

  // Particle system for rock chips & floating critical callouts
  const chips: RockChip[] = [];
  const callouts: FloatingCallout[] = [];
  let rafId = 0;

  const ensureFxLoop = () => {
    if (rafId) return;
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
      for (let i = callouts.length - 1; i >= 0; i--) {
        const c = callouts[i];
        c.y += c.vy;
        c.life -= 0.028;
        if (c.life <= 0) {
          callouts.splice(i, 1);
          continue;
        }
        g.save();
        g.globalAlpha = Math.max(0, Math.min(1, c.life * 1.3));
        g.font = '800 13px "JetBrains Mono", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#090d14';
        g.fillText(c.text, Math.round(c.x) + 1, Math.round(c.y) + 1);
        g.fillStyle = c.color;
        g.fillText(c.text, Math.round(c.x), Math.round(c.y));
        g.restore();
      }
      g.globalAlpha = 1;
      if (chips.length > 0 || callouts.length > 0) {
        rafId = requestAnimationFrame(stepFx);
      } else {
        rafId = 0;
      }
    };
    rafId = requestAnimationFrame(stepFx);
  };

  const spawnChips = (clientX: number, clientY: number, countChips = 10, isCrit = false) => {
    const rect = stageEl.getBoundingClientRect();
    fxCanvas.width = rect.width;
    fxCanvas.height = rect.height;
    const ox = clientX - rect.left;
    const oy = clientY - rect.top;
    const colors = isCrit
      ? ['#fde047', '#f59e0b', '#38bdf8', '#ffffff']
      : kind.noduleStyle === 'amber'
      ? ['#f59e0b', '#fde047', '#b45309']
      : kind.noduleStyle === 'geode'
      ? ['#c084fc', '#fde047', '#f472b6']
      : ['#94a3b8', '#cbd5e1', '#e0a646', '#475569'];

    for (let i = 0; i < countChips; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (isCrit ? 2.4 : 1.6) + Math.random() * (isCrit ? 5.6 : 4.5);
      chips.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.3,
        size: 4 + Math.floor(Math.random() * (isCrit ? 6 : 5)),
        color: colors[i % colors.length],
        life: 1.0,
      });
    }
    ensureFxLoop();
  };

  const spawnCallout = (clientX: number, clientY: number, text: string, color = '#fde047') => {
    if (!text) return;
    const rect = stageEl.getBoundingClientRect();
    fxCanvas.width = rect.width;
    fxCanvas.height = rect.height;
    callouts.push({
      x: Math.max(70, Math.min(rect.width - 70, clientX - rect.left)),
      y: Math.max(36, clientY - rect.top - 14),
      vy: -0.95,
      text,
      color,
      life: 1.05,
    });
    ensureFxLoop();
  };

  const playHitSfx = (sfxKind: ReturnType<typeof evaluateBedrockHit>['sfxKind'], vugStep: number) => {
    if (sfxKind === 'chiselCrit') sfx.chiselCrit();
    else if (sfxKind === 'rindSpall') sfx.rindSpall();
    else if (sfxKind === 'flintPing') sfx.flintPing();
    else if (sfxKind === 'brushScrub') sfx.brushScrub();
    else if (sfxKind === 'vugChime') sfx.vugChime(vugStep);
    else sfx.hammerTap(kind.noduleStyle);
  };

  const applyInteractiveHit = (
    action: 'tap' | 'drag' | 'key',
    clientX: number,
    clientY: number,
    dragDx = 0,
    dragDy = 0
  ) => {
    if (isCleaving) return;
    const cvRect = mainCanvas.getBoundingClientRect();
    const normX = cvRect.width > 0 ? Math.max(0, Math.min(1, (clientX - cvRect.left) / cvRect.width)) : 0.5;
    const normY = cvRect.height > 0 ? Math.max(0, Math.min(1, (clientY - cvRect.top) / cvRect.height)) : 0.5;

    const nowHitMs = Date.now();
    if (nowHitMs - lastManualCleaveMs > 16_000) {
      cleaveComboStreak = 0;
    }

    const res = evaluateBedrockHit(profile, {
      tool: activeTool,
      action,
      normX,
      normY,
      dragDx,
      dragDy,
      pulsePhase: hudPulsePhase,
      currentProgress: crackProgress,
      comboStreak: cleaveComboStreak,
    });

    crackProgress = Math.min(1, crackProgress + res.delta);
    const pctVal = Math.round(crackProgress * 100);
    fractureFill.style.width = `${pctVal}%`;
    if (fracturePct) fracturePct.textContent = `${pctVal}%`;
    benchTick += 1;
    repaintMainNodule();

    mainCanvas.classList.remove('nodule-shake');
    void mainCanvas.offsetWidth;
    mainCanvas.classList.add('nodule-shake');

    const calloutTxt = zh ? res.calloutZh : res.calloutEn;
    if (calloutTxt) {
      spawnCallout(clientX, clientY, calloutTxt, res.crit ? '#fde047' : '#94a3b8');
    }
    spawnChips(clientX, clientY, crackProgress >= 1 ? 24 : res.crit ? 16 : 9, res.crit);

    if (crackProgress >= 1) {
      cleaveComboStreak = nowHitMs - lastManualCleaveMs <= 16_000 ? cleaveComboStreak + 1 : 1;
      lastManualCleaveMs = nowHitMs;
      void executeNoduleSplit(state.selectedPackKey, 1);
    } else {
      playHitSfx(res.sfxKind, res.vugStep);
    }
  };

  benchSpaceStrikeHandler = () => {
    const cvRect = mainCanvas.getBoundingClientRect();
    // Aim at first unpopped weak-point node if using Chisel, otherwise center of rock
    const unpopped = profile.nodes.find(n => !n.popped);
    const tx = unpopped && activeTool === 'chisel' ? unpopped.xNorm : 0.5;
    const ty = unpopped && activeTool === 'chisel' ? unpopped.yNorm : 0.5;
    const cx = cvRect.left + cvRect.width * tx;
    const cy = cvRect.top + cvRect.height * ty;
    applyInteractiveHit('key', cx, cy);
  };

  let dragging = false;
  let lastDragX = 0;
  let lastDragY = 0;

  pedestal.addEventListener('pointerdown', ev => {
    dragging = true;
    lastDragX = ev.clientX;
    lastDragY = ev.clientY;
    pedestal.setPointerCapture(ev.pointerId);
    applyInteractiveHit('tap', ev.clientX, ev.clientY);
  });

  pedestal.addEventListener('pointermove', ev => {
    if (!dragging || isCleaving) return;
    const dx = ev.clientX - lastDragX;
    const dy = ev.clientY - lastDragY;
    const dist = Math.hypot(dx, dy);
    const stepThreshold = activeTool === 'brush' ? 18 : 26;
    if (dist >= stepThreshold) {
      lastDragX = ev.clientX;
      lastDragY = ev.clientY;
      applyInteractiveHit('drag', ev.clientX, ev.clientY, dx, dy);
    }
  });

  pedestal.addEventListener('pointerup', () => {
    dragging = false;
  });

  wrap.querySelector('[data-role="split-one"]')?.addEventListener('click', ev => {
    if (!canOpenOne) return;
    const me = ev as MouseEvent;
    spawnChips(me.clientX || window.innerWidth / 2, me.clientY || 260, 18, true);
    void executeNoduleSplit(state.selectedPackKey, 1);
  });

  wrap.querySelector('[data-role="locked-open-one"]')?.addEventListener('click', () => {
    sfx.nav();
    showToast(
      zh
        ? `🔒 达到 Lv.${UNLOCK_ONE_PACK_OPEN_LV} 解锁【一键开 1 包】（当前 Lv.${state.level.lv}）——请敲击或滑动上方岩块破壁！`
        : `🔒 Reach Lv.${UNLOCK_ONE_PACK_OPEN_LV} to unlock 1-click Open 1 Pack (now Lv.${state.level.lv}) — strike or swipe the rock above!`
    );
  });

  const notifyLockedOpenAll = () => {
    sfx.nav();
    showToast(
      zh
        ? `🔒 达到 Lv.${UNLOCK_ALL_PACK_OPEN_LV} 解锁【一键全开】（当前 Lv.${state.level.lv}）！`
        : `🔒 Reach Lv.${UNLOCK_ALL_PACK_OPEN_LV} to unlock Open All Packages (now Lv.${state.level.lv})!`
    );
  };

  wrap.querySelector('[data-role="locked-open-all"]')?.addEventListener('click', notifyLockedOpenAll);
  wrap.querySelector('[data-role="tray-locked-all"]')?.addEventListener('click', notifyLockedOpenAll);

  wrap.querySelector('[data-role="batch-selected"]')?.addEventListener('click', () => {
    if (canOpenAll && maxSameBatch >= 2) {
      void executeNoduleSplit(state.selectedPackKey, maxSameBatch);
    }
  });

  wrap.querySelector('[data-role="batch-all-tray"]')?.addEventListener('click', () => {
    if (canOpenAll) void executeFullTrayBatchSplit();
  });

  wrap.querySelector('[data-role="tray-open-all"]')?.addEventListener('click', () => {
    if (canOpenAll) void executeFullTrayBatchSplit();
  });

  wrap.querySelector('[data-role="bench-quick-talus"]')?.addEventListener('click', () => {
    sfx.hammerTap('limestone');
    state.market.lastTalusClaimMs = Date.now();
    state.stats.marketClaims += 1;
    addPackToQueue(state, 'talus:1', 5);
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast(zh ? '已现场补充 5× 野外坡积结核至托盘！' : 'Prospected 5× Field Talus Nodules into tray!');
    renderApp();
  });

  wrap.querySelector('[data-role="bench-goto-supply"]')?.addEventListener('click', () => {
    switchTab('market');
  });
}

function renderRevealView(main: HTMLElement): void {
  const zh = isZh();
  if (!revealSession || revealSession.cards.length === 0) {
    revealSession = null;
    renderBenchView(main);
    return;
  }

  const session = revealSession;
  const activeCard = session.cards[session.index];
  const hasNextInSession = session.index + 1 < session.cards.length;
  const moreNodules = totalQueuedNodules(state) > 0;

  let srcLabel: string;
  if (session.customSourceZh || session.customSourceEn) {
    srcLabel = zh ? (session.customSourceZh ?? '') : (session.customSourceEn ?? '');
  } else {
    const { kind } = parsePackKey(session.sourcePackId);
    const pLoc = localizePackKind(kind, state.lang);
    srcLabel = session.batchQty > 1 ? `${session.batchQty}× ${pLoc.name}` : pLoc.name;
  }

  if (session.cards.length > 1) {
    const tierTallies = [0, 0, 0, 0, 0];
    for (const c of session.cards) tierTallies[c.tier] += 1;
    const raritySummary = [
      tierTallies[4] > 0 ? `UR×${tierTallies[4]}` : '',
      tierTallies[3] > 0 ? `SSR×${tierTallies[3]}` : '',
      tierTallies[2] > 0 ? `SR×${tierTallies[2]}` : '',
      tierTallies[1] > 0 ? `R×${tierTallies[1]}` : '',
      tierTallies[0] > 0 ? `N×${tierTallies[0]}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const strip = document.createElement('section');
    strip.className = 'batch-strip';
    strip.innerHTML = `
      <div class="section-head" style="margin-bottom:8px;">
        <div>
          <div class="section-title">${escapeHtml(srcLabel)} · ${
      zh ? `第 ${session.index + 1} / ${session.cards.length} 件` : `Plate ${session.index + 1} / ${session.cards.length}`
    }</div>
          <div class="section-sub">
            ${
              zh
                ? `${raritySummary} · 新收录 ${session.newKeys.size} 件`
                : `${raritySummary} · ${session.newKeys.size} new`
            }
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${
            session.cards.length >= 3
              ? `<button type="button" class="px-btn" data-role="toggle-batch-order">${
                  session.sortedByBest
                    ? zh
                      ? '↓ 高分优先'
                      : '↓ Best First'
                    : zh
                    ? '⇅ 抽取原序'
                    : '⇅ Pull Order'
                }</button>`
              : ''
          }
          <button type="button" class="px-btn" data-role="finish-batch">${
            moreNodules
              ? zh
                ? '⛏ 继续劈开下一枚结核'
                : '⛏ Next Nodule on Bench'
              : zh
              ? '完成 → 返回露头台'
              : 'Done → Bench'
          }</button>
        </div>
      </div>
      <div class="batch-thumbs">
        ${session.cards
          .map(
            (c, idx) => `
          <button type="button" class="batch-thumb-btn ${idx === session.index ? 'selected' : ''}" data-batch-idx="${idx}">
            <canvas class="pixel-canvas" data-thumb-idx="${idx}"></canvas>
            <div style="font-size:12px; font-weight:800;">
              <span class="tier-${c.tier}" style="padding:0 4px;">${c.tierKey}</span> ${c.score}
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
    strip.querySelector('[data-role="toggle-batch-order"]')?.addEventListener('click', () => {
      sfx.nav();
      session.sortedByBest = !session.sortedByBest;
      session.cards = session.sortedByBest
        ? [...session.originalCards].sort((a, b) => (b.score - a.score) || (a.cardX - b.cardX))
        : [...session.originalCards];
      session.index = 0;
      renderApp();
    });
    strip.querySelector('[data-role="finish-batch"]')!.addEventListener('click', () => {
      sfx.nav();
      revealSession = null;
      window.scrollTo({ top: 0 });
      renderApp();
    });
    strip.querySelector<HTMLElement>('.batch-thumb-btn.selected')?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
    });
  }

  const plateHost = document.createElement('div');
  plateHost.style.width = '100%';
  plateHost.style.minWidth = '0';
  main.appendChild(plateHost);

  unmountPlateCleanup = mountSpecimenPlate(plateHost, {
    card: activeCard,
    lang: state.lang,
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
        state.lang,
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
          label: moreNodules
            ? zh
              ? '⛏ 下一枚结核'
              : '⛏ Next Nodule'
            : zh
            ? '返回露头台'
            : 'Return to Outcrop',
          onClick: () => {
            revealSession = null;
            window.scrollTo({ top: 0 });
            renderApp();
          },
        }
      : undefined,
    primaryAction: hasNextInSession
      ? {
          label: zh
            ? `下一件标本 (${session.index + 2}/${session.cards.length}) →`
            : `Next Specimen (${session.index + 2}/${session.cards.length}) →`,
          onClick: () => {
            session.index += 1;
            window.scrollTo({ top: 0 });
            renderApp();
          },
        }
      : {
          label: moreNodules
            ? zh
              ? '⛏ 继续劈开下一枚结核'
              : '⛏ Next Nodule on Bench'
            : zh
            ? '返回露头工作台'
            : 'Return to Outcrop Bench',
          onClick: () => {
            revealSession = null;
            window.scrollTo({ top: 0 });
            renderApp();
          },
        },
  });
}

function renderMarketView(main: HTMLElement): void {
  const zh = isZh();
  if (state.level.lv < 2) {
    const locked = document.createElement('section');
    locked.className = 'px-box';
    locked.style.width = '100%';
    locked.style.padding = '24px';
    locked.style.textAlign = 'center';
    locked.innerHTML = `
      <h2 style="margin-top:0; color:var(--brass);">${
        zh ? '野外露头补给站（Lv.2 解锁）' : 'Field Outcrop Supply (Unlocks at Lv. 2)'
      }</h2>
      <p style="color:var(--ink-1); max-width:460px; margin:0 auto 14px;">
        ${
          zh
            ? '先在露头工作台劈开几枚初始结核，将地层勘探等级提升至 <strong>Lv.2</strong>，即可免费领取每 2 分钟刷新的野外坡积结核与每 5 分钟轮换的全球特异埋藏岩包！'
            : 'Split a few starter nodules on the Outcrop Bench to charge your Stratigraphic Core to <strong>Lv. 2</strong> and unlock free 2-minute Field Talus restocks and 5-minute global Lagerstätte rotations!'
        }
      </p>
      <button type="button" class="px-btn primary" data-go-bench="1">${zh ? '← 返回露头工作台' : '← Back to Outcrop Bench'}</button>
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
  const nextMilestone = Math.max(10, state.holotypeClaimedMilestone + 10);

  const anyReady = talusReady || holotypeReady || state.market.slots.some(s => !s.claimed);

  const box = document.createElement('div');
  box.style.display = 'grid';
  box.style.gap = '14px';
  box.style.width = '100%';
  box.style.minWidth = '0';

  box.innerHTML = `
    <section class="supply-dispatch-banner ${anyReady ? 'is-ready' : ''}">
      <div class="supply-dispatch-top">
        <div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="section-title" style="font-size:20px;">${zh ? '野外露头补给站' : 'Field Outcrop Supply Station'}</span>
            ${
              anyReady
                ? `<span class="status-badge-ok">${zh ? '补给就绪' : 'DISPATCH READY'}</span>`
                : ''
            }
          </div>
          <div class="section-sub" style="margin-top:4px;">
            ${
              zh
                ? '定时定量免费补充野外坡积结核与全球特异埋藏岩包。'
                : 'Rotating geological outcrops, free Field Talus dispatches & 10-level Holotype Vault milestones.'
            }
          </div>
        </div>
        ${
          anyReady
            ? `<button type="button" class="px-btn primary" data-role="claim-all-supply">${ICONS.bolt}<span>${
                zh ? '一键领取全部可用补给' : 'Claim All Ready Supplies'
              }</span></button>`
            : ''
        }
      </div>

      <div class="market-grid">
        <div class="market-card">
          <canvas class="pixel-canvas" data-supply-canvas="talus"></canvas>
          <div style="flex:1; min-width:0;">
            <div class="supply-pack-title">${zh ? '5× 野外坡积结核' : '5× Field Talus Nodules'}</div>
            <div style="font-size:13px; color:var(--ink-2); margin:3px 0 10px;">${zh ? '每 2 分钟免费补充一次' : 'Restocks every 2 minutes'}</div>
            <button type="button" class="px-btn ${talusReady ? 'primary' : ''}" data-role="claim-talus" ${talusReady ? '' : 'disabled'}>
              ${ICONS.explore}<span>${
                talusReady
                  ? zh
                    ? '免费领取 (+5)'
                    : 'Claim Free Talus (+5)'
                  : zh
                  ? `冷却中 ${formatDurationClock(FREE_TALUS_COOLDOWN_MS - talusElapsed)}`
                  : `Ready in ${formatDurationClock(FREE_TALUS_COOLDOWN_MS - talusElapsed)}`
              }</span>
            </button>
          </div>
        </div>

        <div class="market-card">
          <canvas class="pixel-canvas" data-supply-canvas="holotype"></canvas>
          <div style="flex:1; min-width:0;">
            <div class="supply-pack-title">${zh ? '正模标本金库岩板' : 'Holotype Vault Slab'}</div>
            <div style="font-size:13px; color:var(--ink-2); margin:3px 0 10px;">${
              zh
                ? `每提升 10 级免费获赠 1 块（下一档：Lv.${nextMilestone}）`
                : `Free every 10 Stratigraphic Levels (Next: Lv.${nextMilestone})`
            }</div>
            <button type="button" class="px-btn ${holotypeReady ? 'primary' : ''}" data-role="claim-holotype" ${holotypeReady ? '' : 'disabled'}>
              ${ICONS.diamond}<span>${
                holotypeReady
                  ? zh
                    ? `领取 Lv.${milestoneTarget} 正模金库！`
                    : `Claim Lv.${milestoneTarget} Vault!`
                  : zh
                  ? `达到 Lv.${nextMilestone} 可领`
                  : `Reach Lv.${nextMilestone}`
              }</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="px-box" style="padding:16px;">
      <div class="section-head">
        <div>
          <div class="section-title">${
            zh
              ? `全球露头轮换层位（${state.market.slots.length} 处免费采集）`
              : `Global Outcrop Horizon (${state.market.slots.length} Free Picks)`
          }</div>
          <div class="section-sub">${zh ? '每 5 分钟刷新一批特异埋藏与地层岩包' : 'CHRONOSTRATIGRAPHIC & LAGERSTÄTTE SAMPLING'}</div>
        </div>
        <span class="tabular-nums" style="font-size:13px; font-weight:700; color:var(--brass);" data-role="rot-timer">${
          zh ? `下次轮换：${formatDurationClock(nextRefreshMs)}` : `Next rotation in ${formatDurationClock(nextRefreshMs)}`
        }</span>
      </div>
      <div class="market-grid horizon-grid">
        ${state.market.slots
          .map((slot, idx) => {
            const { kind, count } = parsePackKey(slot.packKey);
            const pkLoc = localizePackKind(kind, state.lang);
            const inTray = state.packs[slot.packKey] ?? 0;
            return `
              <article class="market-card supply-pack-card shelf-border-${kind.shelf}">
                <div style="display:flex; flex-direction:column; gap:10px;">
                  <div class="supply-pack-top">
                    <canvas class="pixel-canvas" data-slot-canvas="${idx}"></canvas>
                    <div style="min-width:0; flex:1;">
                      <span class="pack-shelf-tag shelf-${kind.shelf}">${escapeHtml(pkLoc.shelfLabel)} · ${
              zh ? `${count} 件` : `${count} PLATE${count > 1 ? 'S' : ''}`
            }</span>
                      <div class="supply-pack-title">${escapeHtml(pkLoc.name)}</div>
                    </div>
                  </div>
                  <div class="supply-pack-desc">${escapeHtml(pkLoc.subtitle)}</div>
                </div>
                <footer class="supply-pack-footer">
                  <span class="in-tray-tag">${zh ? `托盘现有：×${inTray}` : `In Tray: ×${inTray}`}</span>
                  <button type="button" class="px-btn ${slot.claimed ? '' : 'primary'}" style="min-height:36px; padding:5px 12px;" data-slot-claim="${idx}" ${slot.claimed ? 'disabled' : ''}>
                    ${slot.claimed ? (zh ? '✓ 已采集' : '✓ Collected') : zh ? '装入工作台' : 'Add to Bench'}
                  </button>
                </footer>
              </article>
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

  box.querySelector('[data-role="claim-all-supply"]')?.addEventListener('click', () => {
    let claimedItems = 0;
    if (talusReady) {
      state.market.lastTalusClaimMs = Date.now();
      state.stats.marketClaims += 1;
      addPackToQueue(state, 'talus:1', 5);
      claimedItems += 5;
    }
    if (holotypeReady) {
      state.holotypeClaimedMilestone = milestoneTarget;
      state.stats.marketClaims += 1;
      addPackToQueue(state, 'holotype:1', 1);
      state.selectedPackKey = 'holotype:1';
      claimedItems += 1;
    }
    for (const slot of state.market.slots) {
      if (!slot.claimed) {
        slot.claimed = true;
        state.stats.marketClaims += 1;
        addPackToQueue(state, slot.packKey, 1);
        claimedItems += 1;
      }
    }
    if (claimedItems > 0) {
      sfx.levelUp();
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(
        zh
          ? `⚡ 已一键采集 ${claimedItems} 枚可用露头结核至工作台！`
          : `⚡ Claimed ${claimedItems} ready nodules to your Outcrop Bench!`
      );
      renderApp();
    }
  });

  box.querySelector('[data-role="claim-talus"]')?.addEventListener('click', () => {
    sfx.hammerTap('limestone');
    state.market.lastTalusClaimMs = Date.now();
    state.stats.marketClaims += 1;
    addPackToQueue(state, 'talus:1', 5);
    checkTrophiesAndNotify();
    saveGameState(state);
    showToast(zh ? '已补充 5× 野外坡积结核至露头工作台！' : 'Added 5× Field Talus Nodules to your bench!');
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
    showToast(zh ? '◈ 已领取正模标本金库岩板！已放置于露头工作台。' : '◈ Claimed Holotype Vault Slab! Placed on Outcrop Bench.');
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
      const pkLoc = localizePackKind(kind, state.lang);
      sfx.hammerTap(kind.noduleStyle);
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(zh ? `已采集【${pkLoc.name}】至工作台托盘！` : `Collected ${pkLoc.name} to your Outcrop Tray!`);
      renderApp();
    });
  });
}

function renderBinderView(main: HTMLElement): void {
  const zh = isZh();
  if (binderInspectCard) {
    const card = binderInspectCard;
    const host = document.createElement('div');
    main.appendChild(host);
    unmountPlateCleanup = mountSpecimenPlate(host, {
      card,
      lang: state.lang,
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
          state.lang,
          () => {
            state.stats.sharesExported += 1;
            checkTrophiesAndNotify();
            saveGameState(state);
          },
          showToast
        );
      },
      primaryAction: {
        label:
          binderViewMode === 'categories'
            ? zh
              ? '← 返回属性分类陈列'
              : '← Back to Categorized Catalog'
            : binderViewMode === 'phylogeny'
            ? zh
              ? '← 返回系统发育演化树'
              : '← Back to Phylogenetic Tree'
            : binderViewMode === 'bedrock'
            ? zh
              ? '← 返回沉积岩床剖面'
              : '← Back to Layered Bedrock'
            : zh
            ? '← 返回地层标本目录'
            : '← Back to Stratigraphic Catalog',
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

  // Precompute owned counts per Host Matrix, Skeletal Phase & Material for dropdown badges
  const matrixCounts = new Map<string, number>();
  const skeletalCounts = new Map<string, number>();
  const materialCounts = new Map<string, number>();
  for (const c of allOrdered) {
    const mx = classifyHostMatrix(c);
    const sk = classifySkeletalPhase(c);
    const mt = classifyMaterial(c);
    matrixCounts.set(mx, (matrixCounts.get(mx) ?? 0) + 1);
    skeletalCounts.set(sk, (skeletalCounts.get(sk) ?? 0) + 1);
    materialCounts.set(mt, (materialCounts.get(mt) ?? 0) + 1);
  }

  const computeFilteredAndSorted = (): { filtered: SpecimenCard[]; hasActive: boolean } => {
    const qTokens = binderQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const hasActive =
      qTokens.length > 0 ||
      binderTierFilter !== 'all' ||
      binderEraFilter !== 'all' ||
      binderMatrixFilter !== 'all' ||
      binderSkeletalFilter !== 'all' ||
      binderMaterialFilter !== 'all' ||
      binderSpecialFilter !== 'all';

    const list = allOrdered.filter(c => {
      if (binderTierFilter !== 'all' && c.tierKey !== binderTierFilter) return false;
      if (binderEraFilter !== 'all' && c.era !== binderEraFilter) return false;
      if (binderMatrixFilter !== 'all' && classifyHostMatrix(c) !== binderMatrixFilter) return false;
      if (binderSkeletalFilter !== 'all' && classifySkeletalPhase(c) !== binderSkeletalFilter) return false;
      if (binderMaterialFilter !== 'all' && classifyMaterial(c) !== binderMaterialFilter) return false;
      if (binderSpecialFilter === 'fav' && !isFavoriteKey(c.key)) return false;
      if (binderSpecialFilter === 'curated' && !c.isCurated) return false;
      if (binderSpecialFilter === 'grade4' && c.grade !== 4) return false;
      if (binderSpecialFilter === 'living' && c.extinct) return false;
      if (binderSpecialFilter === 'modern' && c.intervalId !== 'modern' && c.extinct && c.ladMa > 0.015) return false;
      if (qTokens.length > 0) {
        const hay = getSpecimenBilingualSearchText(c);
        for (const tok of qTokens) {
          if (!hay.includes(tok)) return false;
        }
      }
      return true;
    });

    const sorted = sortCatalogSpecimens(list, binderSort, binderSortAsc, state.lang, isFavoriteKey);

    return { filtered: sorted, hasActive };
  };

  const sortDirLabel = getSortDirectionLabel(binderSort, binderSortAsc, zh);

  const curatedOwned = allOrdered.filter(c => c.isCurated).length;

  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <section class="px-box catalog-controls-panel">
      <div class="catalog-controls-top">
        <div class="catalog-mode-bar" role="tablist" aria-label="${zh ? '标本库视图模式' : 'Catalog view modes'}">
          <button type="button" class="mode-switch-btn ${binderViewMode === 'grid' ? 'active' : ''}" data-view-mode="grid">
            <span class="mode-icon">▤</span>
            <span>${zh ? '图版网格' : 'Plate Grid'}</span>
          </button>
          <button type="button" class="mode-switch-btn ${binderViewMode === 'categories' ? 'active' : ''}" data-view-mode="categories">
            <span class="mode-icon">🗂</span>
            <span>${zh ? '属性分类' : 'Categorize'}</span>
          </button>
          <button type="button" class="mode-switch-btn ${binderViewMode === 'phylogeny' ? 'active' : ''}" data-view-mode="phylogeny">
            <span class="mode-icon">🌿</span>
            <span>${zh ? '系统发育树' : 'Phylogeny'}</span>
          </button>
          <button type="button" class="mode-switch-btn ${binderViewMode === 'bedrock' ? 'active' : ''}" data-view-mode="bedrock">
            <span class="mode-icon">⛰</span>
            <span>${zh ? '岩床剖面' : 'Bedrock'}</span>
          </button>
        </div>

        <span class="tabular-nums" style="font-size:12px; font-weight:600; color:var(--ink-2);">
          ${
            zh
              ? `已典藏 <strong style="color:var(--ink-0);">${allOrdered.length.toLocaleString()}</strong> 件 · PBDB 正模 <strong style="color:var(--brass);">${curatedOwned.toLocaleString()}</strong>`
              : `Cataloged <strong style="color:var(--ink-0);">${allOrdered.length.toLocaleString()}</strong> · PBDB Iconic <strong style="color:var(--brass);">${curatedOwned.toLocaleString()}</strong>`
          }
        </span>
      </div>

      <div class="filter-bar">
        <div class="search-row-full">
          <div class="search-input-wrap">
            <span class="search-input-ico">${ICONS.search}</span>
            <input type="search" class="px-input" data-role="q" placeholder="${
              zh
                ? '中英搜索：物种名、拉丁学名、围岩基质（如燧石/琥珀）、骨骼矿物相、保存材料、产地...'
                : 'Search EN/中文: taxon, host matrix, skeletal phase, material, outcrop, tag...'
            }" value="${escapeHtml(binderQuery)}" />
          </div>
          <button type="button" class="px-btn" data-role="reset-filters" style="display:none;">${
            zh ? '↺ 重置筛选' : '↺ Reset'
          }</button>
        </div>

      <select class="px-select" data-role="tier">
        <option value="all" ${binderTierFilter === 'all' ? 'selected' : ''}>${zh ? '稀有度：全部' : 'Rarity: All'}</option>
        <option value="UR" ${binderTierFilter === 'UR' ? 'selected' : ''}>UR · ${zh ? '正模绝品' : 'Holotype'}</option>
        <option value="SSR" ${binderTierFilter === 'SSR' ? 'selected' : ''}>SSR · ${zh ? '珍稀特异' : 'Ultra Rare'}</option>
        <option value="SR" ${binderTierFilter === 'SR' ? 'selected' : ''}>SR · ${zh ? '超稀有' : 'Super Rare'}</option>
        <option value="R" ${binderTierFilter === 'R' ? 'selected' : ''}>R · ${zh ? '稀有' : 'Rare'}</option>
        <option value="N" ${binderTierFilter === 'N' ? 'selected' : ''}>N · ${zh ? '常规层位' : 'Common'}</option>
      </select>

      <select class="px-select" data-role="era">
        <option value="all" ${binderEraFilter === 'all' ? 'selected' : ''}>${zh ? '地质代：全部' : 'Era: All'}</option>
        <option value="Precambrian" ${binderEraFilter === 'Precambrian' ? 'selected' : ''}>${zh ? '前寒武纪' : 'Precambrian'}</option>
        <option value="Paleozoic" ${binderEraFilter === 'Paleozoic' ? 'selected' : ''}>${zh ? '古生代' : 'Paleozoic'}</option>
        <option value="Mesozoic" ${binderEraFilter === 'Mesozoic' ? 'selected' : ''}>${zh ? '中生代' : 'Mesozoic'}</option>
        <option value="Cenozoic" ${binderEraFilter === 'Cenozoic' ? 'selected' : ''}>${zh ? '新生代' : 'Cenozoic'}</option>
      </select>

      <select class="px-select" data-role="matrix">
        <option value="all" ${binderMatrixFilter === 'all' ? 'selected' : ''}>${zh ? '围岩基质：全部' : 'Host Matrix: All'}</option>
        ${HOST_MATRIX_CATEGORIES.filter(m => (matrixCounts.get(m.id) ?? 0) > 0 || binderMatrixFilter === m.id)
          .map(
            m =>
              `<option value="${m.id}" ${binderMatrixFilter === m.id ? 'selected' : ''}>${m.icon} ${escapeHtml(
                zh ? m.shortZh : m.shortEn
              )} (${matrixCounts.get(m.id) ?? 0})</option>`
          )
          .join('')}
      </select>

      <select class="px-select" data-role="skeletal">
        <option value="all" ${binderSkeletalFilter === 'all' ? 'selected' : ''}>${zh ? '骨骼矿物相：全部' : 'Skeletal Phase: All'}</option>
        ${SKELETAL_PHASE_CATEGORIES.filter(s => (skeletalCounts.get(s.id) ?? 0) > 0 || binderSkeletalFilter === s.id)
          .map(
            s =>
              `<option value="${s.id}" ${binderSkeletalFilter === s.id ? 'selected' : ''}>${s.icon} ${escapeHtml(
                zh ? s.shortZh : s.shortEn
              )} (${skeletalCounts.get(s.id) ?? 0})</option>`
          )
          .join('')}
      </select>

      <select class="px-select" data-role="material">
        <option value="all" ${binderMaterialFilter === 'all' ? 'selected' : ''}>${zh ? '保存材料：全部' : 'Material: All'}</option>
        ${MATERIAL_CATEGORIES.filter(mt => (materialCounts.get(mt.id) ?? 0) > 0 || binderMaterialFilter === mt.id)
          .map(
            mt =>
              `<option value="${mt.id}" ${binderMaterialFilter === mt.id ? 'selected' : ''}>${mt.icon} ${escapeHtml(
                zh ? mt.shortZh : mt.shortEn
              )} (${materialCounts.get(mt.id) ?? 0})</option>`
          )
          .join('')}
      </select>

      <select class="px-select" data-role="special">
        <option value="all" ${binderSpecialFilter === 'all' ? 'selected' : ''}>${zh ? '收藏筛选：全部' : 'Collection: All'}</option>
        <option value="fav" ${binderSpecialFilter === 'fav' ? 'selected' : ''}>${zh ? '★ 星标典藏' : '★ Favorites'}</option>
        <option value="curated" ${binderSpecialFilter === 'curated' ? 'selected' : ''}>${
    zh ? `PBDB 经典正模 (${curatedOwned.toLocaleString()})` : `PBDB Iconic Taxa (${curatedOwned.toLocaleString()})`
  }</option>
        <option value="grade4" ${binderSpecialFilter === 'grade4' ? 'selected' : ''}>${zh ? '4级特异埋藏标本' : 'Grade 4 Konservat'}</option>
        <option value="living" ${binderSpecialFilter === 'living' ? 'selected' : ''}>${zh ? '🌿 现存物种与活化石' : '🌿 Extant & Living Species'}</option>
        <option value="modern" ${binderSpecialFilter === 'modern' ? 'selected' : ''}>${zh ? '🌍 全新世–现代生物圈' : '🌍 Holocene–Modern Biosphere'}</option>
      </select>

      ${
        binderViewMode !== 'bedrock'
          ? `
        <select class="px-select" data-role="sort" aria-label="${zh ? '图版排序方式' : 'Sort Plates'}">
          ${CATALOG_SORT_GROUPS.map(
            grp => `
              <optgroup label="${escapeHtml(zh ? grp.groupZh : grp.groupEn)}">
                ${grp.options
                  .map(
                    opt =>
                      `<option value="${opt.key}" ${binderSort === opt.key ? 'selected' : ''}>${escapeHtml(
                        zh ? opt.labelZh : opt.labelEn
                      )}</option>`
                  )
                  .join('')}
              </optgroup>
            `
          ).join('')}
        </select>
        <button type="button" class="px-btn" data-role="sort-dir" title="${
          zh ? '点击切换升序 / 降序排列' : 'Toggle ascending / descending order'
        }">${escapeHtml(sortDirLabel)}</button>
      `
          : `<div style="grid-column: span 2; font-size:12.5px; font-family:var(--font-mono); color:var(--brass); font-weight:700; align-self:center; padding:4px;">${
              zh ? '▼ 按岩床埋深由浅入深自然叠覆' : '▼ Ordered by Stratum Depth (Ma)'
            }</div>`
      }
      </div>
    </section>

    <div data-role="binder-results-zone" style="width:100%; min-width:0;"></div>
  `;

  main.appendChild(wrap);

  const resultsZone = wrap.querySelector<HTMLElement>('[data-role="binder-results-zone"]')!;
  const resetBtn = wrap.querySelector<HTMLButtonElement>('[data-role="reset-filters"]')!;

  const updateBinderResults = () => {
    const { filtered, hasActive } = computeFilteredAndSorted();
    resetBtn.style.display = hasActive ? 'inline-flex' : 'none';

    if (binderViewMode === 'grid') {
      const pageSize = GRID_PAGE_SIZES[binderGridSize];
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (binderPage >= totalPages) binderPage = totalPages - 1;
      const slice = filtered.slice(binderPage * pageSize, (binderPage + 1) * pageSize);

      resultsZone.innerHTML = `
        <div class="catalog-summary-bar">
          <span>${
            zh
              ? `筛选出 <strong>${filtered.length.toLocaleString()}</strong> 件图版 · PBDB 正模：<strong>${curatedOwned.toLocaleString()}</strong>`
              : `Showing <strong>${filtered.length.toLocaleString()}</strong> plates · PBDB Iconic: <strong>${curatedOwned.toLocaleString()}</strong>`
          }</span>
          <div class="catalog-grid-controls">
            <div class="grid-size-group" role="group" aria-label="${zh ? '网格尺寸' : 'Grid Size'}">
              <button type="button" class="grid-size-btn ${binderGridSize === 'large' ? 'active' : ''}" data-grid-size="large" title="${zh ? '大格视图' : 'Large Grid'}">${zh ? '大' : 'Large'}</button>
              <button type="button" class="grid-size-btn ${binderGridSize === 'medium' ? 'active' : ''}" data-grid-size="medium" title="${zh ? '中格视图' : 'Medium Grid'}">${zh ? '中' : 'Medium'}</button>
              <button type="button" class="grid-size-btn ${binderGridSize === 'small' ? 'active' : ''}" data-grid-size="small" title="${zh ? '小格高密视图' : 'Small Grid'}">${zh ? '小' : 'Small'}</button>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="px-btn icon-only" data-page="-1" ${binderPage <= 0 ? 'disabled' : ''}>◀</button>
              <span style="font-weight:700;">${zh ? `第 ${binderPage + 1}/${totalPages} 页` : `${binderPage + 1}/${totalPages}`}</span>
              <button type="button" class="px-btn icon-only" data-page="1" ${binderPage + 1 >= totalPages ? 'disabled' : ''}>▶</button>
            </div>
          </div>
        </div>

        <div class="catalog-quick-sorts" role="toolbar" aria-label="${zh ? '快捷排序' : 'Quick Sort'}">
          <span class="quick-sort-prefix">${zh ? '快捷排序：' : 'Quick Sort:'}</span>
          ${QUICK_SORT_OPTIONS.map(opt => {
            const active = binderSort === opt.key;
            const arrow = active ? (binderSortAsc ? ' ↑' : ' ↓') : '';
            return `<button type="button" class="quick-sort-chip ${active ? 'active' : ''}" data-quick-sort="${opt.key}" title="${escapeHtml(
              zh
                ? active
                  ? '再次点击切换升序 / 降序'
                  : opt.labelZh
                : active
                ? 'Click again to flip direction'
                : opt.labelEn
            )}">${escapeHtml((zh ? opt.quickLabelZh : opt.quickLabelEn) ?? opt.labelEn)}${arrow}</button>`;
          }).join('')}
        </div>

        ${
          slice.length === 0
            ? `<div class="px-box" style="padding:28px 16px; text-align:center; font-size:14px; color:var(--ink-2);">
                ${
                  zh
                    ? '暂无符合当前筛选条件的化石图版，可点击上方【↺ 重置筛选】或前往【露头台】劈开结核！'
                    : 'No fossil plates match these filters. Click "↺ Reset" above or head to the Outcrop Bench to split nodules!'
                }
              </div>`
            : `<div class="binder-grid grid-${binderGridSize}">
                ${slice
                  .map((rawC, i) => {
                    const c = localizeSpecimen(rawC, state.lang);
                    const titleMain = c.commonName || c.binomial;
                    const ageStr = zh ? formatMaZh(c.fadMa) : formatMaEn(c.fadMa);
                    const sortMetricBadge = formatActiveSortBadge(rawC, c, binderSort, state.lang);
                    const fav = isFavoriteKey(c.key);
                    return `
                      <article class="binder-card card-tier-${c.tier}" data-open-idx="${i}">
                        <div class="binder-card-top">
                          <div class="binder-card-badges">
                            <span class="binder-badges-left">
                              <span class="tier-${c.tier} binder-tier-pill">${c.tierKey} · ${c.score}</span>
                              <span class="binder-grade-pill">G${c.grade}${fav ? ' ★' : ''}</span>
                            </span>
                            <span class="binder-age-pill">${escapeHtml(ageStr)}</span>
                          </div>
                          <div class="binder-canvas-frame">
                            <div class="binder-card-ics" style="background:${escapeHtml(c.icsColor)}"></div>
                            <canvas class="pixel-canvas" data-binder-canvas="${i}"></canvas>
                          </div>
                          <div class="binder-card-body">
                            ${
                              sortMetricBadge
                                ? `<div class="binder-sort-metric" title="${escapeHtml(sortMetricBadge)}">${escapeHtml(sortMetricBadge)}</div>`
                                : ''
                            }
                            <div class="binder-title-main" title="${escapeHtml(titleMain)}">${escapeHtml(titleMain)}</div>
                            <div class="binder-binomial-sub" title="${escapeHtml(c.binomial)}">${c.extinct ? '† ' : '🌿 '}<em>${escapeHtml(c.binomial)}</em></div>
                            <div class="binder-sub-line">
                              ${escapeHtml(c.period)}${binderGridSize === 'small' ? '' : ` · ${escapeHtml(c.lithology)}`}
                            </div>
                          </div>
                        </div>
                        <div class="binder-card-footer">
                          <span class="binder-footer-id">ID #${c.speciesId.toLocaleString()}</span>
                          <span class="binder-footer-mat" title="${escapeHtml(`${c.mineralogy} · ${c.specimenElement}`)}">${escapeHtml(c.mineralogy)}</span>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>`
        }
      `;

      slice.forEach((c, i) => {
        const cv = resultsZone.querySelector<HTMLCanvasElement>(`[data-binder-canvas="${i}"]`);
        if (cv) paintPixelSpecimen(cv, c, 2);
      });

      resultsZone.querySelectorAll<HTMLElement>('[data-open-idx]').forEach(el => {
        el.addEventListener('click', () => {
          sfx.nav();
          binderInspectCard = slice[Number(el.dataset.openIdx)];
          renderApp();
        });
      });

      resultsZone.querySelectorAll<HTMLButtonElement>('[data-grid-size]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextSz = btn.dataset.gridSize as BinderGridSize;
          if (binderGridSize !== nextSz) {
            sfx.nav();
            binderGridSize = nextSz;
            binderPage = 0;
            try {
              localStorage.setItem(GRID_SIZE_STORAGE_KEY, nextSz);
            } catch {
              // ignore
            }
            updateBinderResults();
          }
        });
      });

      resultsZone.querySelectorAll<HTMLButtonElement>('[data-quick-sort]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextKey = btn.dataset.quickSort as CatalogSortKey;
          if (!isValidCatalogSortKey(nextKey)) return;
          sfx.nav();
          if (binderSort === nextKey) {
            binderSortAsc = !binderSortAsc;
          } else {
            binderSort = nextKey;
            binderSortAsc = false;
          }
          persistBinderSort();
          binderPage = 0;
          const sortSel = wrap.querySelector<HTMLSelectElement>('[data-role="sort"]');
          if (sortSel) sortSel.value = binderSort;
          const dirBtn = wrap.querySelector<HTMLButtonElement>('[data-role="sort-dir"]');
          if (dirBtn) dirBtn.textContent = getSortDirectionLabel(binderSort, binderSortAsc, zh);
          updateBinderResults();
        });
      });

      resultsZone.querySelectorAll<HTMLButtonElement>('[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
          sfx.nav();
          binderPage += Number(btn.dataset.page);
          updateBinderResults();
        });
      });
    } else if (binderViewMode === 'categories') {
      mountCategoriesView(resultsZone, {
        cards: filtered,
        lang: state.lang,
        initialDimension: binderCategoryDim,
        onDimensionChange: dim => {
          binderCategoryDim = dim;
        },
        isFavorite: isFavoriteKey,
        onSelectCard: c => {
          binderInspectCard = c;
          renderApp();
        },
      });
    } else if (binderViewMode === 'phylogeny') {
      mountPhylogenyView(resultsZone, {
        cards: filtered,
        lang: state.lang,
        isFavorite: isFavoriteKey,
        onSelectCard: c => {
          binderInspectCard = c;
          renderApp();
        },
      });
    } else if (binderViewMode === 'bedrock') {
      mountBedrockView(resultsZone, {
        cards: filtered,
        lang: state.lang,
        isFavorite: isFavoriteKey,
        onSelectCard: c => {
          binderInspectCard = c;
          renderApp();
        },
      });
    }
  };

  updateBinderResults();

  wrap.querySelectorAll<HTMLButtonElement>('[data-view-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.viewMode as BinderViewMode;
      if (binderViewMode !== nextMode) {
        sfx.nav();
        binderViewMode = nextMode;
        renderApp();
      }
    });
  });

  // IME-safe live search (never destroys <input>, preserving Chinese Pinyin composition!)
  const qInput = wrap.querySelector<HTMLInputElement>('[data-role="q"]')!;
  let isImeComposing = false;
  qInput.addEventListener('compositionstart', () => {
    isImeComposing = true;
  });
  qInput.addEventListener('compositionend', () => {
    isImeComposing = false;
    binderQuery = qInput.value;
    binderPage = 0;
    updateBinderResults();
  });
  qInput.addEventListener('input', ev => {
    if (isImeComposing || (ev as InputEvent).isComposing) return;
    binderQuery = qInput.value;
    binderPage = 0;
    updateBinderResults();
  });

  resetBtn.addEventListener('click', () => {
    sfx.nav();
    binderQuery = '';
    binderTierFilter = 'all';
    binderEraFilter = 'all';
    binderMatrixFilter = 'all';
    binderSkeletalFilter = 'all';
    binderMaterialFilter = 'all';
    binderSpecialFilter = 'all';
    binderPage = 0;
    renderApp();
  });

  wrap.querySelector<HTMLSelectElement>('[data-role="tier"]')!.addEventListener('change', e => {
    binderTierFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="era"]')!.addEventListener('change', e => {
    binderEraFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="matrix"]')!.addEventListener('change', e => {
    binderMatrixFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="skeletal"]')!.addEventListener('change', e => {
    binderSkeletalFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="material"]')!.addEventListener('change', e => {
    binderMaterialFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  wrap.querySelector<HTMLSelectElement>('[data-role="special"]')!.addEventListener('change', e => {
    binderSpecialFilter = (e.target as HTMLSelectElement).value;
    binderPage = 0;
    updateBinderResults();
  });
  const sortSelEl = wrap.querySelector<HTMLSelectElement>('[data-role="sort"]');
  const sortDirBtnEl = wrap.querySelector<HTMLButtonElement>('[data-role="sort-dir"]');

  sortSelEl?.addEventListener('change', e => {
    const val = (e.target as HTMLSelectElement).value;
    if (isValidCatalogSortKey(val)) {
      sfx.nav();
      binderSort = val;
      binderSortAsc = false;
      persistBinderSort();
      binderPage = 0;
      if (sortDirBtnEl) sortDirBtnEl.textContent = getSortDirectionLabel(binderSort, binderSortAsc, zh);
      updateBinderResults();
    }
  });
  sortDirBtnEl?.addEventListener('click', () => {
    sfx.nav();
    binderSortAsc = !binderSortAsc;
    persistBinderSort();
    binderPage = 0;
    if (sortDirBtnEl) sortDirBtnEl.textContent = getSortDirectionLabel(binderSort, binderSortAsc, zh);
    updateBinderResults();
  });
}

function renderTrophiesView(main: HTMLElement): void {
  const zh = isZh();
  const ctx = buildTrophyContext(state);
  let earnedTotal = 0;
  for (const tr of TROPHY_TRACKS) {
    earnedTotal += state.claimedTrophies[tr.id] ?? 0;
  }

  const tierHexVar = ['var(--tier-0)', 'var(--tier-1)', 'var(--tier-2)', 'var(--tier-3)', 'var(--tier-4)'];

  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <section class="trophy-summary-banner">
      <div style="display:flex; flex-direction:column; gap:8px; max-width:700px;">
        <div>
          <div class="section-title" style="font-size:22px;">${zh ? '古生物地层荣誉殿堂' : 'Stratigraphic Trophy Hall'}</div>
          <div style="font-size:13.5px; color:var(--ink-1); margin-top:3px;">${
            zh
              ? '记录跨越四十亿年地层勘探与馆藏里程碑的五阶矿物荣誉奖杯；后续更高阶目标将随探索逐步揭晓。'
              : 'Five-tier mineral prestige cups commemorating your deep-time paleobiology milestones; higher goals reveal themselves as you advance.'
          }</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; font-family:var(--font-mono); font-size:11.5px; font-weight:700;">
          <span class="tier-0" style="padding:2px 8px; border-radius:var(--radius-xs); border:1px solid currentColor;">${zh ? '石英杯' : 'Quartz Cup'}</span>
          <span class="tier-1" style="padding:2px 8px; border-radius:var(--radius-xs); border:1px solid currentColor;">${zh ? '蓝铜杯' : 'Azurite Cup'}</span>
          <span class="tier-2" style="padding:2px 8px; border-radius:var(--radius-xs); border:1px solid currentColor;">${zh ? '紫晶杯' : 'Amethyst Cup'}</span>
          <span class="tier-3" style="padding:2px 8px; border-radius:var(--radius-xs); border:1px solid currentColor;">${zh ? '琥珀杯' : 'Amber Cup'}</span>
          <span class="tier-4" style="padding:2px 8px; border-radius:var(--radius-xs); border:1px solid currentColor;">${zh ? '斑彩杯' : 'Ammolite Cup'}</span>
        </div>
      </div>

      <div class="trophy-stat-box">
        <span class="trophy-stat-kicker">${zh ? '已摘得矿物奖杯' : 'CUPS UNLOCKED'}</span>
        <span class="trophy-stat-num">${earnedTotal.toLocaleString()}</span>
      </div>
    </section>

    <div class="trophy-grid">
      ${TROPHY_TRACKS.map(track => {
        const loc = localizeTrophyTrack(track, state.lang);
        const val = track.evalValue(ctx);
        const claimed = state.claimedTrophies[track.id] ?? 0;
        const isMastered = claimed >= track.tiers.length;
        const nextTier = track.tiers[claimed] ?? track.tiers[track.tiers.length - 1];
        const activeGrade = isMastered ? track.tiers[track.tiers.length - 1].grade : nextTier.grade;
        const activeCupName = zh ? CUP_GRADE_NAMES_ZH[activeGrade] : CUP_GRADE_NAMES[activeGrade];
        const accentColor = tierHexVar[activeGrade] ?? 'var(--brass)';
        const pct = isMastered ? 100 : Math.min(100, Math.round((val / nextTier.goal) * 100));
        // Only display earned cups + the single immediate next target so total ceilings stay open-ended
        const visibleTiers = track.tiers.slice(0, Math.min(track.tiers.length, claimed + 1));
        return `
          <article class="trophy-card ${claimed > 0 ? 'has-earned' : ''}">
            <div class="trophy-card-top">
              <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                <div class="trophy-icon-box" style="border-color:${accentColor}; color:${accentColor};">
                  ${ICONS.trophy}
                </div>
                <div style="min-width:0;">
                  <div class="trophy-title">${escapeHtml(loc.name)}</div>
                  <div class="tabular-nums" style="font-size:11.5px; font-weight:700; color:${accentColor}; margin-top:1px;">
                    ${
                      isMastered
                        ? zh
                          ? `★ 已圆满达成 · ${escapeHtml(activeCupName)}`
                          : `★ Mastered · ${escapeHtml(activeCupName)}`
                        : zh
                        ? `下一目标：${escapeHtml(activeCupName)}`
                        : `Next: ${escapeHtml(activeCupName)}`
                    }
                  </div>
                </div>
              </div>
              <span class="tabular-nums" style="font-size:12.5px; color:var(--brass); font-weight:700; flex-shrink:0;">${
                isMastered
                  ? `${val.toLocaleString()} ${escapeHtml(loc.unit)} ★`
                  : `${val.toLocaleString()} / ${nextTier.goal.toLocaleString()} ${escapeHtml(loc.unit)}`
              }</span>
            </div>
            <div style="font-size:13.5px; color:var(--ink-1);">${escapeHtml(loc.desc)}</div>
            <div class="cup-pip-row">
              ${visibleTiers
                .map(
                  (ti, idx) => `
                <span class="cup-pip tier-${ti.grade} ${idx < claimed ? 'earned' : ''}" title="${
                    zh ? CUP_GRADE_NAMES_ZH[ti.grade] : CUP_GRADE_NAMES[ti.grade]
                  }: ${ti.goal}">
                  ${idx < claimed ? '🏆' : '○'} ${ti.goal.toLocaleString()}
                </span>
              `
                )
                .join('')}
            </div>
            <div class="recessed-progress">
              <div class="recessed-progress-fill" style="width:${pct}%; background:${accentColor};"></div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  main.appendChild(wrap);
}

function renderSealScannerView(main: HTMLElement): void {
  const zh = isZh();
  if (state.level.lv < 3) {
    const locked = document.createElement('section');
    locked.className = 'px-box';
    locked.style.width = '100%';
    locked.style.padding = '24px';
    locked.style.textAlign = 'center';
    locked.innerHTML = `
      <h2 style="margin-top:0; color:var(--brass); font-family:var(--font-display);">${
        zh ? '同行学术标本印章交换（Lv.3 解锁）' : 'Academic Specimen Seal Exchange (Unlocks at Lv. 3)'
      }</h2>
      <p style="color:var(--ink-1); max-width:460px; margin:0 auto 14px;">
        ${
          zh
            ? '将地层勘探等级提升至 <strong>Lv.3</strong>，即可扫描同行分享的 12×12 二进制标本图版 PNG 或输入 25 位印章口令收录复刻标本！'
            : 'Reach <strong>Stratigraphic Lv. 3</strong> to scan 12×12 binary Specimen Seal PNGs or redeem 25-character Base32 monograph codes from fellow biologists!'
        }
      </p>
      <button type="button" class="px-btn primary" data-go-bench="1">${zh ? '← 返回露头工作台' : '← Back to Outcrop Bench'}</button>
    `;
    locked.querySelector('[data-go-bench]')!.addEventListener('click', () => switchTab('bench'));
    main.appendChild(locked);
    return;
  }

  const allowance = canClaimDailyGift(state);

  // Pick preview specimen: latest gifted specimen if available, otherwise highest-scoring owned specimen
  let previewRawCard: SpecimenCard | null = null;
  let isFromGift = false;
  if (state.giftedKeys.length > 0) {
    previewRawCard = getCachedSpecimen(state.giftedKeys[state.giftedKeys.length - 1], state);
    isFromGift = Boolean(previewRawCard);
  }
  if (!previewRawCard && state.collected.length > 0) {
    for (const k of state.collected) {
      const c = getCachedSpecimen(k, state);
      if (c && (!previewRawCard || c.score > previewRawCard.score)) {
        previewRawCard = c;
      }
    }
  }
  const previewLoc = previewRawCard ? localizeSpecimen(previewRawCard, state.lang) : null;
  const previewSealCode = previewRawCard ? encodeSpecimenSeal(previewRawCard.speciesId, previewRawCard.grade) : '';

  const splitWrap = document.createElement('div');
  splitWrap.className = 'seal-split-layout';
  splitWrap.innerHTML = `
    <section class="px-box" style="padding:20px; display:flex; flex-direction:column; gap:18px;">
      <div class="section-head" style="margin-bottom:0;">
        <div>
          <div class="section-title" style="font-size:22px;">${zh ? '125 位学术标本数字印章扫描仪' : '125-Bit Specimen Seal Scanner'}</div>
          <div style="font-size:13.5px; color:var(--ink-1); margin-top:4px; max-width:60ch;">
            ${
              zh
                ? '拖入或上传嵌有 12×12 二进制光学像素印章的 640×1000 标本图版 PNG（兼容旧版图版），或粘贴 25 位 Base32 印章口令收录复刻标本。'
                : 'Import shared Museum Specimen Plates by dropping a 640×1000 PNG (or legacy plate) with an embedded 12×12 binary matrix seal, or paste a 25-character Base32 seal code.'
            }
          </div>
        </div>
        <span class="tabular-nums" style="font-size:12.5px; font-weight:700; color:var(--brass); padding:4px 10px; background:var(--bg-2); border:1px solid var(--brass-dim); border-radius:var(--radius-xs);">${
          zh ? `今日配额：${allowance.remaining} / 3` : `Daily Quota: ${allowance.remaining} / 3`
        }</span>
      </div>

      <label class="seal-dropzone" data-role="seal-dropzone">
        <div class="seal-drop-icon">${ICONS.upload}</div>
        <div>
          <div style="font-family:var(--font-display); font-weight:700; font-size:17px; color:var(--ink-0);">${
            zh ? '将标本分享图版 PNG 拖放至此' : 'Drop Specimen Plate PNG Here'
          }</div>
          <div style="font-size:12.5px; color:var(--ink-2); margin-top:3px;">${
            zh
              ? '浏览器本地光学矩阵算法自动提取 12×12 二进制物种与保存等级编码'
              : 'Reads the 12×12 optical binary seal matrix directly in your browser'
          }</div>
        </div>
        <span class="px-btn" style="pointer-events:none;">${ICONS.upload}<span>${zh ? '选择 PNG 图版文件' : 'Choose PNG File'}</span></span>
        <input type="file" accept="image/*" data-role="img-input" style="display:none;" />
      </label>

      <div style="padding-top:14px; border-top:1px solid var(--line); display:flex; flex-direction:column; gap:8px;">
        <label for="seal-code-input" class="tabular-nums" style="font-size:12.5px; font-weight:700; color:var(--ink-0);">
          ${zh ? '或输入 25 位 Base32 标本数字印章口令' : 'Or Redeem 25-Character Base32 Seal Code'}
        </label>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="seal-code-input" type="text" class="px-input tabular-nums" data-role="seal-input" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" style="flex:1; min-width:220px; text-transform:uppercase; letter-spacing:0.06em;" />
          <button type="button" class="px-btn primary" data-role="decode-btn">${ICONS.verified}<span>${zh ? '校验并收录印章' : 'Decode Seal'}</span></button>
        </div>
      </div>
    </section>

    <aside class="px-box seal-preview-card">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding-bottom:10px; border-bottom:1px solid var(--line);">
        <span style="font-family:var(--font-display); font-size:16.5px; font-weight:700;">${
          isFromGift
            ? zh
              ? '最近扫码收录标本'
              : 'Decoded Specimen Preview'
            : zh
            ? '馆藏代表印章预览'
            : 'Archive Seal Preview'
        }</span>
        <span class="status-badge-ok">${zh ? '印章已校验' : 'SEAL VERIFIED'}</span>
      </div>

      ${
        previewRawCard && previewLoc
          ? `
            <div class="seal-preview-canvas-wrap" style="border-color:var(--tier-${previewRawCard.tier});">
              <canvas class="pixel-canvas" data-role="seal-preview-canvas"></canvas>
            </div>
            <div style="display:flex; flex-direction:column; gap:4px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span class="tier-${previewRawCard.tier}" style="font-family:var(--font-mono); font-size:11.5px; font-weight:800; padding:1px 6px; border:1px solid currentColor; border-radius:var(--radius-xs);">${previewLoc.tierKey} · ${previewLoc.score} · G${previewLoc.grade}</span>
                <span class="tabular-nums" style="font-size:12px; color:var(--ink-2);">${escapeHtml(zh ? formatMaZh(previewLoc.fadMa) : formatMaEn(previewLoc.fadMa))}</span>
              </div>
              <div style="font-family:var(--font-display); font-size:18px; font-weight:700; color:var(--ink-0); margin-top:2px;">${escapeHtml(previewLoc.commonName || previewLoc.binomial)}</div>
              <div style="font-size:13px; color:var(--ink-1);">${previewLoc.extinct ? '† ' : '🌿 '}<em>${escapeHtml(previewLoc.binomial)}</em> · ${escapeHtml(previewLoc.lithology)}</div>
            </div>
            <div class="seal-code-readout">
              <span style="color:var(--ink-2);">${zh ? '125位印章码' : '125-Bit Seal'}</span>
              <span style="color:var(--brass); font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(previewSealCode)}</span>
            </div>
            <button type="button" class="px-btn" data-role="share-preview-seal">
              ${ICONS.share}<span>${zh ? '导出此标本 640×1000 印章图版' : 'Share This 125-Bit Seal PNG'}</span>
            </button>
          `
          : `<div style="padding:24px 12px; text-align:center; font-size:13.5px; color:var(--ink-2);">${
              zh ? '先在露头工作台劈开结核收录标本，即可在此预览并导出 125 位数字印章。' : 'Split a nodule on the Outcrop Bench to preview and export 125-bit Specimen Seals.'
            }</div>`
      }
    </aside>
  `;

  main.appendChild(splitWrap);

  if (previewRawCard) {
    const pCv = splitWrap.querySelector<HTMLCanvasElement>('[data-role="seal-preview-canvas"]');
    if (pCv) paintPixelSpecimen(pCv, previewRawCard, 2);
    splitWrap.querySelector('[data-role="share-preview-seal"]')?.addEventListener('click', () => {
      openShareSealModal(
        previewRawCard!,
        state.lang,
        () => {
          state.stats.sharesExported += 1;
          checkTrophiesAndNotify();
          saveGameState(state);
        },
        showToast
      );
    });
  }

  const handleCodeRedeem = (raw: string) => {
    const decoded = decodeSpecimenSeal(raw);
    if (!decoded) {
      showToast(isZh() ? '无效或校验失败的标本印章口令。' : 'Invalid or corrupted Specimen Seal checksum.');
      return;
    }
    const res = claimGiftedSpecimen(state, decoded.speciesId, decoded.grade);
    if (res.status === 'limit_reached') {
      showToast(isZh() ? '今日印章交换配额（3件/日）已用完，请明日再来！' : 'Daily exchange limit (3/day) reached. Come back tomorrow!');
      return;
    }
    if (res.status === 'duplicate' && res.card) {
      showToast(
        isZh()
          ? `馆藏中已拥有该标本：${res.card.binomial} (G${res.card.grade})`
          : `Already in archive: ${res.card.binomial} (G${res.card.grade})`
      );
      binderInspectCard = res.card;
      activeTab = 'binder';
      renderApp();
      return;
    }
    if (res.status === 'claimed' && res.card) {
      sfx.splitRock(res.card.tier, res.card.lithStyle);
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(
        isZh()
          ? `成功收录同行印章标本：${res.card.binomial}！`
          : `Cataloged gifted specimen: ${res.card.binomial}!`
      );
      revealSession = {
        cards: [res.card],
        originalCards: [res.card],
        sortedByBest: false,
        newKeys: new Set([res.card.key]),
        index: 0,
        sourcePackId: 'talus',
        batchQty: 1,
        customSourceZh: '同行学术印章交换',
        customSourceEn: 'Academic Seal Exchange',
      };
      activeTab = 'bench';
      renderApp();
    }
  };

  const input = splitWrap.querySelector<HTMLInputElement>('[data-role="seal-input"]')!;
  splitWrap.querySelector('[data-role="decode-btn"]')!.addEventListener('click', () => {
    handleCodeRedeem(input.value);
  });

  const scanImageFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const code = readSealFromImage(img);
      URL.revokeObjectURL(url);
      if (!code) {
        showToast(
          isZh()
            ? '未能在该图片中识别到有效的 12×12 标本数字印章矩阵。'
            : 'Could not detect a valid 12×12 Specimen Seal in that image.'
        );
        return;
      }
      input.value = code;
      handleCodeRedeem(code);
    };
    img.src = url;
  };

  splitWrap.querySelector<HTMLInputElement>('[data-role="img-input"]')!.addEventListener('change', ev => {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (file) scanImageFile(file);
  });

  const dropzone = splitWrap.querySelector<HTMLElement>('[data-role="seal-dropzone"]');
  dropzone?.addEventListener('dragover', ev => {
    ev.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('drag-over');
  });
  dropzone?.addEventListener('drop', ev => {
    ev.preventDefault();
    dropzone.classList.remove('drag-over');
    const file = ev.dataTransfer?.files?.[0];
    if (file) scanImageFile(file);
  });
}

function getNavTabDefinitions(): {
  id: ActiveTab;
  icon: string;
  labelDesktop: string;
  labelMobile: string;
  count?: number;
  dot?: boolean;
}[] {
  const zh = isZh();
  const marketReady = hasMarketReadyClaim(state);
  const queuedCount = totalQueuedNodules(state);
  return [
    {
      id: 'bench',
      icon: ICONS.hammer,
      labelDesktop: zh ? '露头工作台' : 'Outcrop Bench',
      labelMobile: zh ? '露头台' : 'Bench',
      count: queuedCount,
    },
    {
      id: 'market',
      icon: ICONS.supply,
      labelDesktop: state.level.lv < 2 ? (zh ? '野外补给站 🔒' : 'Field Supply 🔒') : zh ? '野外补给站' : 'Field Supply',
      labelMobile: state.level.lv < 2 ? (zh ? '补给🔒' : 'Supply🔒') : zh ? '补给站' : 'Supply',
      dot: marketReady,
    },
    {
      id: 'binder',
      icon: ICONS.grid,
      labelDesktop: zh ? '博物馆标本目录' : 'Museum Catalog',
      labelMobile: zh ? '标本库' : 'Catalog',
      count: state.collected.length,
    },
    {
      id: 'trophies',
      icon: ICONS.trophy,
      labelDesktop: zh ? '古生物荣誉殿堂' : 'Trophy Hall',
      labelMobile: zh ? '荣誉厅' : 'Trophy',
    },
    {
      id: 'seal',
      icon: ICONS.seal,
      labelDesktop: state.level.lv < 3 ? (zh ? '数字印章扫描 🔒' : 'Seal Scanner 🔒') : zh ? '数字印章扫描' : 'Seal Scanner',
      labelMobile: state.level.lv < 3 ? (zh ? '印章🔒' : 'Seal🔒') : zh ? '印章码' : 'Seal',
    },
  ];
}

function renderDesktopNav(): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'workstation-nav';
  nav.setAttribute('aria-label', isZh() ? '工作台分区导航' : 'Workstation sections');
  const tabs = getNavTabDefinitions();

  nav.innerHTML = `
    <div class="workstation-tablist" role="tablist">
      ${tabs
        .map(
          t => `
        <button type="button" role="tab" aria-selected="${activeTab === t.id}" class="ws-tab-btn ${activeTab === t.id ? 'active' : ''}" data-nav="${t.id}">
          ${t.icon}
          <span>${escapeHtml(t.labelDesktop)}</span>
          ${typeof t.count === 'number' ? `<span class="ws-tab-badge">${t.count.toLocaleString()}</span>` : ''}
          ${t.dot ? `<span class="ws-tab-dot" title="${isZh() ? '免费补给已就绪' : 'Free supply ready'}"></span>` : ''}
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

function renderBottomNav(): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', isZh() ? '底部导航' : 'Mobile navigation');
  const tabs = getNavTabDefinitions();

  nav.innerHTML = `
    <div class="bottom-nav-inner">
      ${tabs
        .map(
          t => `
        <button type="button" class="nav-tab ${activeTab === t.id ? 'active' : ''}" data-nav="${t.id}">
          ${t.dot ? '<span class="nav-dot"></span>' : ''}
          <span class="nav-icon">${t.icon}</span>
          <span class="nav-label-wrap">
            <span>${escapeHtml(t.labelMobile)}</span>
            ${typeof t.count === 'number' ? `<span class="nav-count-pill">${t.count.toLocaleString()}</span>` : ''}
          </span>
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

function renderApp(skipLevelCheck = false): void {
  cleanupPlateTimer();
  appRoot.innerHTML = '';

  const shell = document.createElement('div');
  shell.className = 'app-shell';
  shell.appendChild(renderTopBar());
  shell.appendChild(renderDesktopNav());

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

  if (!skipLevelCheck) {
    maybeTriggerLevelUpOverlay();
  }
}

// Keyboard shortcuts: 1/2/3 switches field tools; Spacebar strikes rock (< Lv.100), instant-opens 1 pack (>= Lv.100), or advances reveal!
window.addEventListener('keydown', ev => {
  if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement || ev.target instanceof HTMLTextAreaElement) return;
  if (document.querySelector('.modal-backdrop') || document.querySelector('.levelup-backdrop') || document.querySelector('.rare-crack-backdrop')) return;
  if (activeTab === 'bench' && !revealSession) {
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      const nextTool: FieldToolId = ev.key === '1' ? 'hammer' : ev.key === '2' ? 'chisel' : 'brush';
      if (activeTool !== nextTool) {
        sfx.nav();
        activeTool = nextTool;
        renderApp();
      }
      return;
    }
  }
  if (ev.code === 'Space' && activeTab === 'bench') {
    ev.preventDefault();
    if (revealSession) {
      if (revealSession.index + 1 < revealSession.cards.length) {
        sfx.nav();
        revealSession.index += 1;
        window.scrollTo({ top: 0 });
        renderApp();
      } else {
        sfx.nav();
        revealSession = null;
        window.scrollTo({ top: 0 });
        renderApp();
      }
    } else if (totalQueuedNodules(state) > 0) {
      if (state.level.lv >= UNLOCK_ONE_PACK_OPEN_LV) {
        void executeNoduleSplit(state.selectedPackKey, 1);
      } else if (benchSpaceStrikeHandler) {
        benchSpaceStrikeHandler();
      }
    }
  }
});

// Live 1-second ticker for Market & Bench Quick-Supply countdowns
window.setInterval(() => {
  if (state.level.lv >= 2) {
    const now = Date.now();
    const zh = isZh();
    if (activeTab === 'bench' && !revealSession) {
      const benchTimer = document.querySelector<HTMLElement>('[data-role="bench-talus-timer"]');
      if (benchTimer) {
        const rem = FREE_TALUS_COOLDOWN_MS - (now - state.market.lastTalusClaimMs);
        if (rem <= 0) renderApp();
        else benchTimer.textContent = zh ? `补给冷却 ${formatDurationClock(rem)}` : `Talus in ${formatDurationClock(rem)}`;
      }
    } else if (activeTab === 'market') {
      const rotated = refreshMarketIfNeeded(state);
      if (rotated) {
        saveGameState(state);
        renderApp();
        return;
      }
      const rotEl = document.querySelector<HTMLElement>('[data-role="rot-timer"]');
      if (rotEl) {
        const nextMs = (state.market.slotEpoch + 1) * MARKET_REFRESH_MS - now;
        rotEl.textContent = zh
          ? `下次轮换：${formatDurationClock(nextMs)}`
          : `Next rotation in ${formatDurationClock(nextMs)}`;
      }
      const talusBtn = document.querySelector<HTMLButtonElement>('[data-role="claim-talus"]');
      if (talusBtn && talusBtn.disabled) {
        const rem = FREE_TALUS_COOLDOWN_MS - (now - state.market.lastTalusClaimMs);
        if (rem <= 0) renderApp();
        else talusBtn.textContent = zh ? `冷却中 ${formatDurationClock(rem)}` : `Ready in ${formatDurationClock(rem)}`;
      }
    }
  }
}, 1000);

// Initial trophy check & mount
evaluateAndAwardTrophies(state);
lastCelebratedLv = state.level.lv;
renderApp(true);
