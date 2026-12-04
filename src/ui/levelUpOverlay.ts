import type { RarityTier } from '../data/types.ts';
import { getLevelWeights, type PackKindDef } from '../engine/packs.ts';
import type { Lang } from '../i18n/paleoZh.ts';
import { localizePackKind } from '../i18n/uiZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelNodule } from '../visuals/pixelNodule.ts';

export interface LevelUpCelebrationOpts {
  fromLv: number;
  toLv: number;
  geodesAvailable: number;
  lang: Lang;
  onCrackGeodeNow: () => { packKey: string; kind: PackKindDef; count: number } | null;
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
        <div style="font-weight:800; font-size:14px; color:#fde047;">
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
        <div style="font-weight:800; font-size:14px;">${zh ? '勘探稀有度加成永久提升' : 'Permanent Rarity Luck Boost'}</div>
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
          <div style="font-weight:800; font-size:14px; color:#34d399;">${zh ? '解锁新设施：【野外露头补给站】' : 'Unlocked: Field Outcrop Supply!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '每 5 分钟免费坡积结核 + 每 15 分钟全球 6 处露头轮换' : 'Free 5-min Field Talus & 15-min global outcrop rotations'}</div>
        </div>
      </div>
    `);
  }

  if (crossedSeal) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight" style="animation-delay:0.32s">
        <span style="font-size:17px;">▣</span>
        <div style="min-width:0;">
          <div style="font-weight:800; font-size:14px; color:#60a5fa;">${zh ? '解锁新设施：【标本印章交换】' : 'Unlocked: Specimen Seal Scanner!'}</div>
          <div style="font-size:12.5px; color:var(--ink-2);">${zh ? '扫描分享图版像素矩阵或输入 25 位口令收录标本' : 'Scan shared 12×12 PNG seals or redeem 25-char codes'}</div>
        </div>
      </div>
    `);
  }

  if (crossedMilestone) {
    rewardsHtml.push(`
      <div class="lv-reward-row highlight" style="animation-delay:0.34s; border-color:#f472b6;">
        <span style="font-size:18px;">🏛</span>
        <div style="min-width:0;">
          <div style="font-weight:800; font-size:14px; color:#f9a8d4;">${zh ? `Lv.${milestoneLv} 里程碑大奖：【正模标本金库岩板】` : `Lv.${milestoneLv} Milestone: Free Holotype Vault Slab!`}</div>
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
              ? '★ 地层里程碑突破 · MILESTONE ★'
              : '★ STRATIGRAPHIC MILESTONE ★'
            : zh
            ? '⬆ 勘探等级提升 · LEVEL UP'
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

      <div class="levelup-actions" data-role="actions">
        ${
          opts.geodesAvailable > 0
            ? `<button type="button" class="px-btn primary" data-role="crack-now">
                ${zh ? `◈ 立即开启晶洞 (×${opts.geodesAvailable})` : `◈ Crack Geode Now (×${opts.geodesAvailable})`}
              </button>`
            : ''
        }
        <button type="button" class="px-btn" data-role="continue-btn">
          ${zh ? '继续勘探' : 'Continue'}
        </button>
      </div>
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

    // Animate rolling level counter in first 24 frames
    const prog = Math.min(1, frame / 22);
    const shownLv = Math.round(fromLv + (toLv - fromLv) * prog);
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

  backdrop.querySelector('[data-role="continue-btn"]')!.addEventListener('click', () => {
    sfx.nav();
    dismiss();
  });

  const crackBtn = backdrop.querySelector<HTMLButtonElement>('[data-role="crack-now"]');
  crackBtn?.addEventListener('click', () => {
    const res = opts.onCrackGeodeNow();
    if (!res) return;
    geodeCrackedInsideModal = true;
    crestStyle = res.kind.noduleStyle;
    crestSeed += 133;
    crestGlow = res.kind.shelf === 'gold' ? 4 : res.kind.shelf === 'purple' ? 2 : res.kind.shelf === 'blue' ? 1 : 0;
    sfx.splitRock(crestGlow, res.kind.noduleStyle);
    launchBurst(window.innerWidth / 2, window.innerHeight * 0.36, 72, '#34d399');

    const pkLoc = localizePackKind(res.kind, lang);
    const subEl = backdrop.querySelector<HTMLElement>('[data-role="geode-reward-sub"]');
    if (subEl) {
      subEl.innerHTML = zh
        ? `🎉 晶洞破壁产出：<strong style="color:#fde047">${pkLoc.name}</strong>（含 ${res.count} 件化石）！`
        : `🎉 Cracked open: <strong style="color:#fde047">${pkLoc.name}</strong> (${res.count} fossils)!`;
    }

    const actionsEl = backdrop.querySelector<HTMLElement>('[data-role="actions"]')!;
    actionsEl.innerHTML = `
      <button type="button" class="px-btn primary" data-role="jump-bench">
        ${zh ? `⛏ 前往工作台劈开【${pkLoc.name}】` : `⛏ Cleave ${pkLoc.name} Now`}
      </button>
      <button type="button" class="px-btn" data-role="done-close">
        ${zh ? '留在当前页' : 'Stay Here'}
      </button>
    `;
    actionsEl.querySelector('[data-role="jump-bench"]')!.addEventListener('click', () => {
      dismiss();
      opts.onJumpToBenchWithPack(res.packKey);
    });
    actionsEl.querySelector('[data-role="done-close"]')!.addEventListener('click', () => {
      sfx.nav();
      dismiss();
    });
  });
}
