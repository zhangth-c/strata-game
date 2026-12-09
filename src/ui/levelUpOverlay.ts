import { getLevelWeights, type PackKindDef } from '../engine/packs.ts';
import type { Lang } from '../i18n/paleoZh.ts';
import { localizePackKind } from '../i18n/uiZh.ts';
import { sfx } from '../visuals/audioSynth.ts';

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

let activeDismiss: (() => void) | null = null;
let cumulativeFromLv: number | null = null;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function showLevelUpCelebration(opts: LevelUpCelebrationOpts): void {
  const startLv = cumulativeFromLv !== null ? Math.min(cumulativeFromLv, opts.fromLv) : opts.fromLv;
  if (activeDismiss) {
    activeDismiss();
  }
  cumulativeFromLv = startLv;

  const { toLv, lang } = opts;
  const zh = lang === 'zh';
  const gained = Math.max(1, toLv - startLv);
  const crossedMilestone = Math.floor(toLv / 10) > Math.floor(startLv / 10) && toLv >= 10;
  const milestoneLv = Math.floor(toLv / 10) * 10;
  const crossedSupply = startLv < 2 && toLv >= 2;
  const crossedSeal = startLv < 3 && toLv >= 3;
  const crossedQuickOne = startLv < 100 && toLv >= 100;
  const crossedOpenAll = startLv < 200 && toLv >= 200;
  const hasUnlockNote = crossedMilestone || crossedSupply || crossedSeal || crossedQuickOne || crossedOpenAll;

  // Subtle brief highlight on the LV pill in the top bar
  const topBar = document.querySelector('.top-bar');
  if (topBar) {
    topBar.classList.remove('levelup-flash');
    void (topBar as HTMLElement).offsetWidth;
    topBar.classList.add('levelup-flash');
  }

  sfx.levelUp(hasUnlockNote);

  const wNew = getLevelWeights(toLv);
  const srNewPct = ((wNew[2] + wNew[3] + wNew[4]) * 100).toFixed(2);

  const unlockNotes: string[] = [];
  if (crossedSupply) {
    unlockNotes.push(zh ? '⛺ 已解锁【野外露头补给站】' : '⛺ Unlocked Field Outcrop Supply');
  }
  if (crossedSeal) {
    unlockNotes.push(zh ? '▣ 已解锁【标本印章交换】' : '▣ Unlocked Specimen Seal Scanner');
  }
  if (crossedQuickOne) {
    unlockNotes.push(zh ? '⚡ Lv.100 已解锁【一键开 1 包】' : '⚡ Lv.100 Unlocked 1-Click Open 1 Pack');
  }
  if (crossedOpenAll) {
    unlockNotes.push(zh ? '⚡ Lv.200 已解锁【全托盘一键全开】' : '⚡ Lv.200 Unlocked Open All Packages');
  }
  if (crossedMilestone) {
    unlockNotes.push(
      zh
        ? `🏛 Lv.${milestoneLv} 正模标本金库已可在补给站领取`
        : `🏛 Lv.${milestoneLv} Holotype Vault ready in Supply`
    );
  }

  // Non-blocking compact floating banner (top-right, no backdrop, no keyboard interception)
  const banner = document.createElement('aside');
  banner.className = `levelup-banner ${hasUnlockNote ? 'is-milestone' : ''}`;
  banner.setAttribute('role', 'status');
  banner.setAttribute('aria-live', 'polite');

  const geodeAvail = opts.getGeodesAvailable();

  banner.innerHTML = `
    <div class="levelup-banner-head">
      <div class="levelup-banner-title">
        <span class="levelup-badge-up">⬆ LV.${startLv} ➔ LV.${toLv}</span>
        <span class="levelup-geode-tag">+${gained} ${zh ? '晶洞' : `Geode${gained > 1 ? 's' : ''}`}</span>
      </div>
      <div class="levelup-banner-btns">
        ${
          geodeAvail > 0
            ? `<button type="button" class="levelup-mini-btn primary" data-role="quick-crack">◈ ${
                zh ? (geodeAvail > 1 ? `开晶洞×${geodeAvail}` : '开晶洞') : geodeAvail > 1 ? `Crack ×${geodeAvail}` : 'Crack'
              }</button>`
            : ''
        }
        <button type="button" class="levelup-mini-btn close" data-role="close-lv" aria-label="${zh ? '关闭' : 'Close'}">✕</button>
      </div>
    </div>
    <div class="levelup-banner-sub" data-role="lv-sub">
      <span>${zh ? `SR+ 高阶发现率提升至 ${srNewPct}%` : `SR+ rare fossil rate now ${srNewPct}%`}</span>
    </div>
    ${
      unlockNotes.length > 0
        ? `<div class="levelup-banner-unlocks">${unlockNotes.map(n => `<div>${escapeHtml(n)}</div>`).join('')}</div>`
        : ''
    }
  `;

  document.body.appendChild(banner);

  let timerId = 0;
  let closed = false;
  const autoHideMs = hasUnlockNote ? 4600 : 2800;

  const dismiss = () => {
    if (closed) return;
    closed = true;
    window.clearTimeout(timerId);
    banner.remove();
    if (activeDismiss === dismiss) {
      activeDismiss = null;
      cumulativeFromLv = null;
    }
  };
  activeDismiss = dismiss;

  const scheduleHide = (ms = autoHideMs) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      banner.classList.add('is-leaving');
      window.setTimeout(dismiss, 160);
    }, ms);
  };
  scheduleHide();

  banner.addEventListener('pointerenter', () => window.clearTimeout(timerId));
  banner.addEventListener('pointerleave', () => scheduleHide(1800));

  banner.querySelector('[data-role="close-lv"]')?.addEventListener('click', () => {
    cumulativeFromLv = null;
    dismiss();
  });

  banner.querySelector('[data-role="quick-crack"]')?.addEventListener('click', ev => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const rem = opts.getGeodesAvailable();
    if (rem <= 0) return;
    const results = opts.onCrackGeodes(rem);
    if (results.length === 0) return;
    btn.remove();
    const subEl = banner.querySelector<HTMLElement>('[data-role="lv-sub"]');
    if (subEl) {
      const firstLoc = localizePackKind(results[0].kind, lang);
      subEl.textContent =
        results.length === 1
          ? zh
            ? `✓ 已开启晶洞：${firstLoc.name}（已放入托盘）`
            : `✓ Geode → ${firstLoc.name} (added to tray)`
          : zh
          ? `✓ 已开启 ${results.length} 枚晶洞，岩包已收入托盘`
          : `✓ Cracked ${results.length} Geodes into your Outcrop Tray`;
    }
    cumulativeFromLv = null;
    scheduleHide(1800);
  });
}
