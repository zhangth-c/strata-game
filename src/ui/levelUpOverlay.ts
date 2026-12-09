import type { RarityTier } from '../data/types.ts';
import { getLevelWeights, type PackKindDef } from '../engine/packs.ts';
import type { Lang } from '../i18n/paleoZh.ts';
import { localizePackKind } from '../i18n/uiZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelNodule } from '../visuals/pixelNodule.ts';

export interface CrackedGeodeResult {
  packKey: string;
  kind: PackKindDef;
  count: number;
}

export interface LevelUpCelebrationOpts {
  fromLv: number;
  toLv: number;
  getGeodesAvailable: () => number;
  getCurrentLv: () => number;
  lang: Lang;
  onCrackGeodes: (qty: number) => CrackedGeodeResult[];
  onJumpToBenchWithPack: (packKey: string) => void;
}

interface PixelSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: 'square' | 'cross';
  life: number;
  decay: number;
}

interface PixelRing {
  r: number;
  maxR: number;
  speed: number;
  color: string;
}

let activeDismiss: (() => void) | null = null;

export function showLevelUpCelebration(opts: LevelUpCelebrationOpts): void {
  if (activeDismiss) {
    activeDismiss();
  }

  const { fromLv, toLv, lang } = opts;
  const zh = lang === 'zh';
  const gained = Math.max(1, toLv - fromLv);
  const crossedMilestone = Math.floor(toLv / 10) > Math.floor(fromLv / 10) && toLv >= 10;
  const milestoneLv = Math.floor(toLv / 10) * 10;
  const crossedSupply = fromLv < 2 && toLv >= 2;
  const crossedSeal = fromLv < 3 && toLv >= 3;
  const crossedQuickOne = fromLv < 100 && toLv >= 100;
  const crossedOpenAll = fromLv < 200 && toLv >= 200;

  // Pulse top bar immediately
  const topBar = document.querySelector('.top-bar');
  if (topBar) {
    topBar.classList.remove('levelup-flash');
    void (topBar as HTMLElement).offsetWidth;
    topBar.classList.add('levelup-flash');
  }

  sfx.levelUp(crossedMilestone);

  // Compute R+ & SR+ luck boost
  const wOld = getLevelWeights(fromLv);
  const wNew = getLevelWeights(toLv);
  const srOldPct = ((wOld[2] + wOld[3] + wOld[4]) * 100).toFixed(2);
  const srNewPct = ((wNew[2] + wNew[3] + wNew[4]) * 100).toFixed(2);

  const rewardsHtml: string[] = [];
  rewardsHtml.push(`
    <div class="lv-reward-row highlight" style="animation-delay:0.10s" data-role="geode-reward-row">
      <span style="font-size:18px;">◈</span>
      <div style="flex:1; min-width:0;">
        <div class="lv-reward-title lv-title-gold">
          ${zh ? `获得 +${gained} 枚【紫晶晶洞宝箱】` : `+${gained} Amethyst Geode Chest${gained > 1 ? 's' : ''}`}
        </div>
        <div style="font-size:12.5px; color:var(--ink-2);" data-role="geode-reward-sub">
          ${zh ? '破壁可产出多连坡积石、特异埋藏岩板或正模秘宝' : 'Crack open for multi-packs, Lagerstätten slabs, or gold geodes'}
        </div>
      </div>
    </div>
  `);

  rewardsHtml.push(`
    <div class="lv-reward-row" style="animation-delay:0.18s">
      <span style="font-size:17px;">✦</span>
      <div style="min-width:0;">
        <div class="lv-reward-title">${zh ? '勘探稀有度加成永久提升' : 'Permanent Rarity Luck Boost'}</div>
        <div style="font-size:12.5px; color:var(--ink-2);">
          ${zh ? `SR+ 高阶化石发现率：${srOldPct}% ➔ <strong style="color:var(--ok)">${srNewPct}%</strong>` : `SR+ High-Rarity Rate: ${srOldPct}% ➔ <strong style="color:var(--ok)">${srNewPct}%</strong>`}
        </div>
      </div>
    </div>
  `);

  if (crossedSupply) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight" style="animation-delay:0.26s">
        <span style="font-size:17px;">⛺</span>
        <div style="min-width:0;">
          <div class="lv-reward-title lv-title-emerald">${zh ? '解锁新设施：【野外露头补给站】' : 'Unlocked: Field Outcrop Supply!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '每 2 分钟免费坡积结核 + 每 5 分钟全球露头免费轮换' : 'Free 2-min Field Talus & 5-min global outcrop rotations'}</div>
        </div>
      </div>
    `);
  }

  if (crossedSeal) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight" style="animation-delay:0.32s">
        <span style="font-size:17px;">▣</span>
        <div style="min-width:0;">
          <div class="lv-reward-title lv-title-sky">${zh ? '解锁新设施：【标本印章交换】' : 'Unlocked: Specimen Seal Scanner!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '扫描分享图版像素矩阵或输入 25 位口令收录标本' : 'Scan shared 12×12 PNG seals or redeem 25-char codes'}</div>
        </div>
      </div>
    `);
  }

  if (crossedQuickOne) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight lv-row-milestone" style="animation-delay:0.33s;">
        <span style="font-size:18px;">⚡</span>
        <div style="min-width:0;">
          <div class="lv-reward-title lv-title-gold">${zh ? 'Lv.100 重大解锁：【一键单包秒开】' : 'Lv.100 Unlocked: Instant 1-Pack Open!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '露头工作台现已开放【一键开 1 包】按钮与空格键秒开！' : '1-click Single-Package Open & Spacebar instant cleave unlocked on Bench!'}</div>
        </div>
      </div>
    `);
  }

  if (crossedOpenAll) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight lv-row-milestone" style="animation-delay:0.35s;">
        <span style="font-size:18px;">⚡</span>
        <div style="min-width:0;">
          <div class="lv-reward-title lv-title-rose">${zh ? 'Lv.200 终极解锁：【全托盘一键全开】' : 'Lv.200 Unlocked: Open All Queued Packages!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '现可一键批量连劈同类岩包或一次性全开整个待劈托盘！' : 'Batch-open selected packs or cleave your entire Outcrop Tray at once!'}</div>
        </div>
      </div>
    `);
  }

  if (crossedMilestone) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight lv-row-milestone" style="animation-delay:0.34s;">
        <span style="font-size:18px;">🏛</span>
        <div style="min-width:0;">
          <div class="lv-reward-title lv-title-rose">${zh ? `Lv.${milestoneLv} 里程碑大奖：【正模标本金库岩板】` : `Lv.${milestoneLv} Milestone: Free Holotype Vault Slab!`}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '可在【补给站】免费领取，必出真实命名经典正模种！' : 'Claim free in the Supply tab for a guaranteed iconic holotype!'}</div>
        </div>
      </div>
    `);
  }

  const backdrop = document.createElement('div');
  backdrop.className = `levelup-backdrop ${crossedMilestone ? 'milestone' : ''}`;
  backdrop.innerHTML = `
    <canvas class="levelup-fx-canvas" data-role="fx"></canvas>
    <div class="levelup-card ${crossedMilestone ? 'milestone' : ''}" role="dialog" aria-modal="true">
      <div class="levelup-kicker">
        ${
          crossedMilestone
            ? zh
              ? '★ 地层勘探里程碑突破 ★'
              : '★ STRATIGRAPHIC MILESTONE ★'
            : zh
            ? '⬆ 地层勘探等级提升'
            : '⬆ STRATIGRAPHIC LEVEL UP'
        }
      </div>

      <div class="levelup-crest-wrap">
        <canvas class="pixel-canvas levelup-crest-canvas" data-role="crest"></canvas>
      </div>

      <div class="levelup-numbers">
        <span class="lv-old">LV.${fromLv}</span>
        <span class="lv-arrow">➔</span>
        <span class="lv-new" data-role="lv-counter">LV.${fromLv}</span>
      </div>

      <div class="levelup-rewards-list">
        ${rewardsHtml.join('')}
      </div>

      <div class="levelup-actions" data-role="actions"></div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const fxCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="fx"]')!;
  const crestCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="crest"]')!;
  const lvCounter = backdrop.querySelector<HTMLElement>('[data-role="lv-counter"]')!;

  // Animated rolling level counter + sparkling Geode crest
  let frame = 0;
  let rafId = 0;
  let crestStyle: PackKindDef['noduleStyle'] = 'geode';
  let crestSeed = 900 + toLv * 37;
  let crestGlow: RarityTier = crossedMilestone ? 4 : 3;
  let geodeCrackedInsideModal = false;

  const sparks: PixelSpark[] = [];
  const rings: PixelRing[] = [];
  const palette = crossedMilestone
    ? ['#fde047', '#f472b6', '#38bdf8', '#c084fc', '#fb923c', '#ffffff']
    : ['#fde047', '#f59e0b', '#c084fc', '#60a5fa', '#34d399', '#ffffff'];

  const launchBurst = (cx: number, cy: number, count: number, ringColor = '#fde047') => {
    rings.push({ r: 16, maxR: Math.max(window.innerWidth, window.innerHeight) * 0.48, speed: 9, color: ringColor });
    rings.push({ r: 4, maxR: Math.max(window.innerWidth, window.innerHeight) * 0.34, speed: 6, color: '#c084fc' });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 2.2 + Math.random() * 7.5;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.4,
        size: Math.random() < 0.35 ? 6 : 4,
        color: palette[i % palette.length],
        shape: i % 4 === 0 ? 'cross' : 'square',
        life: 1.0,
        decay: 0.012 + Math.random() * 0.014,
      });
    }
  };

  // Initial celebratory burst
  launchBurst(window.innerWidth / 2, window.innerHeight * 0.42, crossedMilestone ? 96 : 64);

  const tickAnim = () => {
    frame += 1;
    const W = (fxCanvas.width = window.innerWidth);
    const H = (fxCanvas.height = window.innerHeight);
    const g = fxCanvas.getContext('2d');

    // Animate rolling level counter in first 24 frames (and reflect any trophy-triggered bonus level!)
    const targetLv = Math.max(toLv, opts.getCurrentLv());
    const prog = Math.min(1, frame / 22);
    const shownLv = Math.round(fromLv + (targetLv - fromLv) * prog);
    lvCounter.textContent = `LV.${shownLv}`;

    // Animate Geode / Reward nodule crest
    const crackAnim = geodeCrackedInsideModal
      ? 0
      : Math.min(0.74, 0.18 + Math.sin(frame * 0.09) * 0.14 + prog * 0.38);
    paintPixelNodule(crestCanvas, crestStyle, crestSeed, crackAnim, crestGlow, Math.floor(frame / 4));

    if (g) {
      g.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H * 0.44;

      // Rotating quantized pixel sunbeams behind card
      g.save();
      g.globalAlpha = 0.12;
      const beamCount = 12;
      for (let b = 0; b < beamCount; b++) {
        const a0 = frame * 0.008 + (b * Math.PI * 2) / beamCount;
        g.fillStyle = b % 2 === 0 ? '#fde047' : '#c084fc';
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, Math.max(W, H) * 0.65, a0, a0 + 0.11);
        g.closePath();
        g.fill();
      }
      g.restore();

      // Stepped pixel shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += rg.speed;
        if (rg.r >= rg.maxR) {
          rings.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, 1 - rg.r / rg.maxR);
        g.globalAlpha = alpha * 0.65;
        g.fillStyle = rg.color;
        const steps = 48;
        for (let s = 0; s < steps; s++) {
          const a = (s * Math.PI * 2) / steps;
          const px = Math.round((cx + Math.cos(a) * rg.r) / 4) * 4;
          const py = Math.round((cy + Math.sin(a) * rg.r) / 4) * 4;
          g.fillRect(px, py, 4, 4);
        }
      }

      // Continuous gentle rising pixel embers
      if (frame % 4 === 0 && sparks.length < 130) {
        sparks.push({
          x: cx + (Math.random() - 0.5) * 420,
          y: H * 0.78,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -1.8 - Math.random() * 2.4,
          size: 4,
          color: palette[frame % palette.length],
          shape: frame % 8 === 0 ? 'cross' : 'square',
          life: 0.95,
          decay: 0.012,
        });
      }

      // Pixel sparks & twinkling crosses
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= p.decay;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        g.globalAlpha = Math.max(0, p.life);
        g.fillStyle = p.color;
        const qx = Math.round(p.x / 2) * 2;
        const qy = Math.round(p.y / 2) * 2;
        if (p.shape === 'cross') {
          g.fillRect(qx - p.size, qy, p.size * 3, p.size);
          g.fillRect(qx, qy - p.size, p.size, p.size * 3);
        } else {
          g.fillRect(qx, qy, p.size, p.size);
        }
      }
      g.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(tickAnim);
  };

  rafId = requestAnimationFrame(tickAnim);

  const dismiss = () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (activeDismiss === dismiss) activeDismiss = null;
  };
  activeDismiss = dismiss;

  const onKey = (ev: KeyboardEvent) => {
    if (ev.code === 'Escape' || ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      ev.stopPropagation();
      sfx.nav();
      dismiss();
    }
  };
  window.addEventListener('keydown', onKey, { capture: true });

  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) {
      sfx.nav();
      dismiss();
    }
  });

  const shelfRank: Record<PackKindDef['shelf'], number> = {
    normal: 0,
    blue: 1,
    purple: 2,
    gold: 3,
  };

  function escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const crackedHistory: CrackedGeodeResult[] = [];
  const actionsEl = backdrop.querySelector<HTMLElement>('[data-role="actions"]')!;
  const subEl = backdrop.querySelector<HTMLElement>('[data-role="geode-reward-sub"]');

  const getBestCracked = (): CrackedGeodeResult | null => {
    if (crackedHistory.length === 0) return null;
    return crackedHistory.reduce((best, cur) =>
      shelfRank[cur.kind.shelf] >= shelfRank[best.kind.shelf] ? cur : best
    );
  };

  const renderLootSummary = () => {
    if (!subEl || crackedHistory.length === 0) return;
    const grouped = new Map<string, { item: CrackedGeodeResult; qty: number }>();
    for (const r of crackedHistory) {
      const prev = grouped.get(r.packKey);
      if (prev) prev.qty += 1;
      else grouped.set(r.packKey, { item: r, qty: 1 });
    }
    const sorted = [...grouped.values()].sort(
      (a, b) => shelfRank[b.item.kind.shelf] - shelfRank[a.item.kind.shelf] || b.qty - a.qty
    );
    const pills = sorted
      .map(({ item, qty }) => {
        const pkLoc = localizePackKind(item.kind, lang);
        const countTxt = zh ? `${item.count}件` : `${item.count}p`;
        return `<span class="lv-loot-pill shelf-${item.kind.shelf}">${escapeHtml(pkLoc.name)} (${countTxt})${qty > 1 ? ` ×${qty}` : ''}</span>`;
      })
      .join('');
    const left = opts.getGeodesAvailable();
    const headerTxt = zh
      ? `🎉 已开启 ${crackedHistory.length} 枚晶洞${left > 0 ? `（尚余 ${left} 枚待开）` : ''}：`
      : `🎉 Cracked ${crackedHistory.length} Geode${crackedHistory.length > 1 ? 's' : ''}${left > 0 ? ` (${left} remaining)` : ''}:`;
    subEl.innerHTML = `<div style="margin-bottom:5px; font-weight:700; color:var(--ink-0);">${headerTxt}</div><div class="lv-loot-pills-wrap">${pills}</div>`;
  };

  const handleCrackBatch = (qty: number) => {
    const results = opts.onCrackGeodes(qty);
    if (results.length === 0) return;
    crackedHistory.push(...results);
    geodeCrackedInsideModal = true;

    const best = getBestCracked()!;
    const latest = results[results.length - 1];
    const showcase = results.length > 1 ? best : latest;
    crestStyle = showcase.kind.noduleStyle;
    crestSeed += 133 * results.length;
    crestGlow = showcase.kind.shelf === 'gold' ? 4 : showcase.kind.shelf === 'purple' ? 2 : showcase.kind.shelf === 'blue' ? 1 : 0;
    sfx.splitRock(crestGlow, showcase.kind.noduleStyle);
    launchBurst(
      window.innerWidth / 2,
      window.innerHeight * 0.36,
      results.length > 1 ? 96 : 72,
      showcase.kind.shelf === 'gold' ? '#fde047' : '#34d399'
    );

    renderLootSummary();
    renderActions();
  };

  const renderActions = () => {
    const rem = opts.getGeodesAvailable();
    const best = getBestCracked();
    const bestLoc = best ? localizePackKind(best.kind, lang) : null;

    if (rem >= 2) {
      actionsEl.innerHTML = `
        <button type="button" class="px-btn primary" data-role="crack-all">
          ${zh ? `◈ 一键全开晶洞 (×${rem})` : `◈ Crack All Geodes (×${rem})`}
        </button>
        <button type="button" class="px-btn accent-blue" data-role="crack-one">
          ${zh ? `◈ 单开 1 枚` : `◈ Crack 1`}
        </button>
        ${
          best && bestLoc
            ? `<button type="button" class="px-btn" data-role="jump-bench">
                ${zh ? `⛏ 前往工作台` : `⛏ Go to Bench`}
              </button>`
            : `<button type="button" class="px-btn" data-role="continue-btn">
                ${zh ? '稍后再开' : 'Later'}
              </button>`
        }
      `;
    } else if (rem === 1) {
      actionsEl.innerHTML = `
        <button type="button" class="px-btn primary" data-role="crack-one">
          ${
            crackedHistory.length > 0
              ? zh
                ? '◈ 开启最后 1 枚晶洞'
                : '◈ Crack Last Geode (×1)'
              : zh
              ? '◈ 立即开启晶洞'
              : '◈ Crack Geode Chest'
          }
        </button>
        ${
          best && bestLoc
            ? `<button type="button" class="px-btn" data-role="jump-bench">
                ${zh ? `⛏ 前往工作台` : `⛏ Go to Bench`}
              </button>`
            : `<button type="button" class="px-btn" data-role="continue-btn">
                ${zh ? '继续勘探' : 'Continue'}
              </button>`
        }
      `;
    } else if (best && bestLoc) {
      const jumpLabel =
        crackedHistory.length > 1
          ? zh
            ? `⛏ 前往工作台劈开（首选：${bestLoc.name}）`
            : `⛏ Cleave on Bench (${bestLoc.name})`
          : zh
          ? `⛏ 前往工作台劈开【${bestLoc.name}】`
          : `⛏ Cleave ${bestLoc.name} Now`;
      actionsEl.innerHTML = `
        <button type="button" class="px-btn primary" data-role="jump-bench">
          ${escapeHtml(jumpLabel)}
        </button>
        <button type="button" class="px-btn" data-role="continue-btn">
          ${zh ? '留在当前页' : 'Stay Here'}
        </button>
      `;
    } else {
      actionsEl.innerHTML = `
        <button type="button" class="px-btn primary" data-role="continue-btn">
          ${zh ? '继续勘探' : 'Continue'}
        </button>
      `;
    }

    actionsEl.querySelector('[data-role="crack-all"]')?.addEventListener('click', () => {
      handleCrackBatch(opts.getGeodesAvailable());
    });
    actionsEl.querySelector('[data-role="crack-one"]')?.addEventListener('click', () => {
      handleCrackBatch(1);
    });
    actionsEl.querySelector('[data-role="jump-bench"]')?.addEventListener('click', () => {
      const target = getBestCracked();
      dismiss();
      if (target) opts.onJumpToBenchWithPack(target.packKey);
    });
    actionsEl.querySelector('[data-role="continue-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      dismiss();
    });
  };

  renderActions();
}
