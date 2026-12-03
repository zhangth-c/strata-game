import { RARITY_META, TOTAL_SPECIES } from '../data/epochs.ts';
import type { SpecimenCard } from '../data/types.ts';
import {
  AXIS_NAMES_ZH,
  ERA_ZH,
  GUILD_ZH,
  localizeSpecimen,
  RARITY_META_ZH,
  type Lang,
} from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelSpecimen, renderShareCardPng } from '../visuals/pixelSpecimen.ts';

export interface PlateRenderOptions {
  card: SpecimenCard;
  lang: Lang;
  isNew?: boolean;
  isGifted?: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => boolean;
  onOpenShareModal: (card: SpecimenCard) => void;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatOddsRank(rank: number, lang: Lang): string {
  if (lang === 'zh') {
    if (rank <= 1) return '第 #1 名 / 50亿';
    if (rank < 10_000) return `50亿中前 ${rank.toLocaleString()} 名`;
    const ratio = TOTAL_SPECIES / rank;
    if (ratio >= 1000) return `${Math.round(ratio).toLocaleString()} 分之一`;
    const pct = (rank / TOTAL_SPECIES) * 100;
    return pct < 1 ? `前 ${pct.toFixed(2)}%` : `前 ${Math.round(pct)}%`;
  }
  if (rank <= 1) return 'Rank #1 / 5B';
  if (rank < 10_000) return `Top ${rank.toLocaleString()} / 5B`;
  const ratio = TOTAL_SPECIES / rank;
  if (ratio >= 1000) return `1 in ${Math.round(ratio).toLocaleString()}`;
  const pct = (rank / TOTAL_SPECIES) * 100;
  return pct < 1 ? `Top ${pct.toFixed(2)}%` : `Top ${Math.round(pct)}%`;
}

function buildRadarSvg(card: SpecimenCard, lang: Lang): string {
  const cx = 95;
  const cy = 90;
  const rMax = 62;
  const n = card.axes.length;

  const pt = (i: number, norm: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
    return [cx + Math.cos(ang) * rMax * norm, cy + Math.sin(ang) * rMax * norm];
  };

  let rings = '';
  for (const frac of [0.33, 0.66, 1.0]) {
    const poly = card.axes.map((_, i) => pt(i, frac).map(v => v.toFixed(1)).join(',')).join(' ');
    rings += `<polygon points="${poly}" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" />`;
  }

  let spokes = '';
  let labels = '';
  const shortEn = ['VOL', 'DUR', 'TAP', 'ABN', 'ECO', 'DST'];
  card.axes.forEach((ax, i) => {
    const [xEnd, yEnd] = pt(i, 1);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" />`;
    const [lx, ly] = pt(i, 1.25);
    const lbl = lang === 'zh' ? (AXIS_NAMES_ZH[ax.key]?.short ?? ax.name) : (shortEn[i] ?? ax.name.slice(0, 3));
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-size="${lang === 'zh' ? '10.5' : '9.5'}" font-weight="800" fill="currentColor" opacity="0.88">${lbl}</text>`;
  });

  const dataPoly = card.axes
    .map((ax, i) => {
      const norm = Math.max(0.1, Math.min(1, ax.score / 155));
      return pt(i, norm).map(v => v.toFixed(1)).join(',');
    })
    .join(' ');

  const strokeColors = ['#94a3b8', '#3b82f6', '#a855f7', '#f59e0b', '#ec4899'];
  const cHex = strokeColors[card.tier] ?? '#e0a646';

  return `
    <svg viewBox="0 0 190 180" width="178" height="168" style="color: var(--ink-1);">
      ${rings}
      ${spokes}
      <polygon points="${dataPoly}" fill="${cHex}" fill-opacity="0.28" stroke="${cHex}" stroke-width="2" />
      ${labels}
    </svg>
  `;
}

export function mountSpecimenPlate(
  container: HTMLElement,
  opts: PlateRenderOptions
): () => void {
  const { lang } = opts;
  const rawCard = opts.card;
  const card = localizeSpecimen(rawCard, lang);
  const zh = lang === 'zh';

  const pctLabel = zh ? RARITY_META_ZH[card.tier].pctLabel : RARITY_META[card.tier].pctLabel;
  const tierColors = ['var(--tier-0)', 'var(--tier-1)', 'var(--tier-2)', 'var(--tier-3)', 'var(--tier-4)'];

  const el = document.createElement('article');
  el.className = `specimen-plate tier-border-${card.tier} reveal-Flash`;

  const commonPart = card.commonName ? ` · <strong style="color:var(--ink-0)">${escapeHtml(card.commonName)}</strong>` : '';
  const statusDagger = card.extinct ? '† ' : zh ? '现存 · ' : ' extant · ';
  const eraDisp = zh ? (ERA_ZH[card.era] ?? card.era) : card.era;

  el.innerHTML = `
    <div class="ics-ribbon" style="background:${escapeHtml(card.icsColor)}"></div>
    <header class="plate-top-bar">
      <div>
        <h2 class="binomial-heading">${card.extinct ? '† ' : ''}${escapeHtml(card.binomial)}</h2>
        <div class="authority-line">${escapeHtml(card.authority)}${commonPart} · ${zh ? '编号' : 'Specimen'} <code>#${card.speciesId.toLocaleString()}</code> (G${card.grade})</div>
        <div class="breadcrumb-line">${escapeHtml(card.breadcrumb)}</div>
      </div>
      <div class="rarity-score-box">
        <span class="tier-badge tier-${card.tier}">${escapeHtml(card.tierKey)}</span>
        <div class="score-readout">
          <div class="score-num" style="color:${tierColors[card.tier]}">${card.score}</div>
          <div class="score-sub">${escapeHtml(pctLabel)}</div>
        </div>
      </div>
    </header>

    <section class="slab-stage">
      <div class="slab-tilt-wrap" data-role="tilt">
        <canvas class="pixel-canvas" data-role="specimen-canvas"></canvas>
        <div class="slab-glare" data-role="glare"></div>
      </div>
      <div class="slab-badges-overlay">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <span class="pill-chip" style="border-left:4px solid ${escapeHtml(card.icsColor)}">${escapeHtml(card.period)} · ${card.fadMa}–${card.ladMa} ${zh ? '百万年前' : 'Ma'}</span>
          <span class="pill-chip">${escapeHtml(card.gradeLabel)}</span>
          ${opts.isNew ? `<span class="pill-chip pill-new">${zh ? '新收录图版' : 'NEW CATALOG ENTRY'}</span>` : ''}
          ${card.isCurated ? `<span class="pill-chip pill-holotype">${zh ? 'PBDB 经典正模种' : 'PBDB ICONIC TAXON'}</span>` : ''}
          ${card.isEponymous ? `<span class="pill-chip pill-holotype">${zh ? '模式献名新种' : 'TYPE DEDICATION'}</span>` : ''}
          ${opts.isGifted ? `<span class="pill-chip">${zh ? '同行印章赠礼' : 'ACADEMIC SEAL GIFT'}</span>` : ''}
        </div>
        <span class="pill-chip">${statusDagger}${escapeHtml(card.extinctionFate.replace(/^†\s*/, ''))}</span>
      </div>
    </section>

    <section class="plate-body-grid">
      <dl class="meta-dl">
        <dt>${zh ? '年代地层' : 'Chronology'}</dt>
        <dd>${escapeHtml(eraDisp)} · ${escapeHtml(card.stage)}（${zh ? `延续 ${card.durationMyr} 百万年` : `${card.durationMyr} Myr span`}）</dd>
        <dt>${zh ? '古沉积环境' : 'Paleolocality'}</dt>
        <dd>${escapeHtml(card.paleoLocality)}</dd>
        <dt>${zh ? '现代出露地' : 'Modern Outcrop'}</dt>
        <dd><strong>${escapeHtml(card.modernOutcrop)}</strong>（${escapeHtml(card.regionName)}）</dd>
        <dt>${zh ? '围岩基质' : 'Host Matrix'}</dt>
        <dd>${escapeHtml(card.lithology)}</dd>
        <dt>${zh ? '骨骼矿物相' : 'Skeletal Phase'}</dt>
        <dd>${escapeHtml(card.mineralogy)}</dd>
        <dt>${zh ? '保存材料' : 'Material'}</dt>
        <dd>${escapeHtml(card.specimenElement)}</dd>
        <dt>${zh ? '成体体型' : 'Adult Size'}</dt>
        <dd>${escapeHtml(card.physicalSize)}</dd>
        <dt>${zh ? '生态空间' : 'Ecospace'}</dt>
        <dd>${escapeHtml(card.ecospace.join(' · '))}</dd>
        <dt>${zh ? '古丰度格局' : 'Abundance'}</dt>
        <dd>${escapeHtml(card.abundanceLabel)}</dd>
      </dl>

      <div class="radar-panel">
        ${buildRadarSvg(card, lang)}
        <div class="axes-bars">
          ${card.axes
            .map(
              ax => `
            <div class="axis-row" title="${escapeHtml(ax.detail)} (${formatOddsRank(ax.rank, lang)})">
              <span>${escapeHtml(ax.name)}</span>
              <strong style="color:${tierColors[ax.tier]}; text-align:right;">${ax.score}</strong>
              <div class="axis-bar-track">
                <div class="axis-bar-fill" style="width:${Math.min(100, Math.round((ax.score / 160) * 100))}%; background:${tierColors[ax.tier]}"></div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="plate-tags-section">
      <div style="font-size:11px; font-weight:800; color:var(--ink-2); text-transform:uppercase; letter-spacing:0.06em;">
        ${
          zh
            ? `演化适应性状与埋藏印记${card.tags.length ? '（点击词条查看古生物学释义）' : ''}`
            : `Evolutionary Adaptations & Taphonomic Signatures ${card.tags.length ? '(Click chip for paleobiology note)' : ''}`
        }
      </div>
      <div class="tags-wrap" data-role="tags">
        ${
          card.tags.length === 0
            ? `<span style="font-size:12px; color:var(--ink-2);">${
                zh ? '基础泛化体制构型（未检出罕见衍生特化性状）' : 'Unmodified Generalized Bauplan (No rare derived specializations)'
              }</span>`
            : card.tags
                .map(
                  (tg, idx) => `
              <button type="button" class="adapt-tag tier-${tg.tier}" data-tag-idx="${idx}">
                <span>[${escapeHtml(tg.tierKey)}] ${escapeHtml(tg.name)}</span>
              </button>
            `
                )
                .join('')
        }
      </div>
      <div class="tag-tooltip-box" data-role="tag-desc" style="display:none;"></div>
    </section>

    <section class="plate-vignette">
      “${escapeHtml(card.vignette)}”
    </section>

    <footer class="plate-footer">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="px-btn" data-role="fav-btn">
          ${opts.isFavorite ? (zh ? '★ 已星标典藏' : '★ Favorited') : zh ? '☆ 设为星标' : '☆ Favorite'}
        </button>
        <button type="button" class="px-btn" data-role="share-btn">
          ${zh ? '▣ 标本数字印章 / 导出图版' : '▣ Specimen Seal / PNG'}
        </button>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${opts.secondaryAction ? `<button type="button" class="px-btn" data-role="sec-btn">${escapeHtml(opts.secondaryAction.label)}</button>` : ''}
        ${opts.primaryAction ? `<button type="button" class="px-btn primary" data-role="pri-btn">${escapeHtml(opts.primaryAction.label)}</button>` : ''}
      </div>
    </footer>
  `;

  container.innerHTML = '';
  container.appendChild(el);

  const canvas = el.querySelector<HTMLCanvasElement>('[data-role="specimen-canvas"]')!;
  let animTick = 0;
  paintPixelSpecimen(canvas, rawCard, animTick);
  const timer = window.setInterval(() => {
    animTick = (animTick + 1) % 64;
    paintPixelSpecimen(canvas, rawCard, animTick);
  }, 420);

  // Subtle 3D slab pointer tilt
  const tiltWrap = el.querySelector<HTMLElement>('[data-role="tilt"]')!;
  const glare = el.querySelector<HTMLElement>('[data-role="glare"]')!;
  tiltWrap.addEventListener('pointermove', ev => {
    const rect = tiltWrap.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width;
    const ny = (ev.clientY - rect.top) / rect.height;
    const rx = (0.5 - ny) * 9;
    const ry = (nx - 0.5) * 11;
    tiltWrap.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    glare.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
    glare.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
  });
  tiltWrap.addEventListener('pointerleave', () => {
    tiltWrap.style.transform = 'none';
  });

  // Tag description inspector
  const descBox = el.querySelector<HTMLElement>('[data-role="tag-desc"]')!;
  el.querySelectorAll<HTMLButtonElement>('[data-tag-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      const idx = Number(btn.dataset.tagIdx);
      const tg = card.tags[idx];
      if (!tg) return;
      const guildLabel = zh ? (GUILD_ZH[tg.guild] ?? tg.guild) : tg.guild;
      const fallbackDesc = zh ? '鉴定级古生物演化或埋藏特征。' : 'Diagnostic paleobiological trait.';
      descBox.style.display = 'block';
      descBox.innerHTML = `<strong>${escapeHtml(tg.name)}</strong>（${escapeHtml(guildLabel)} · ${formatOddsRank(tg.rank, lang)}）：${escapeHtml(tg.desc ?? fallbackDesc)}`;
    });
  });

  // Buttons
  const favBtn = el.querySelector<HTMLButtonElement>('[data-role="fav-btn"]')!;
  favBtn.addEventListener('click', () => {
    sfx.nav();
    const nowFav = opts.onToggleFavorite();
    favBtn.textContent = nowFav ? (zh ? '★ 已星标典藏' : '★ Favorited') : zh ? '☆ 设为星标' : '☆ Favorite';
  });

  el.querySelector<HTMLButtonElement>('[data-role="share-btn"]')!.addEventListener('click', () => {
    sfx.nav();
    opts.onOpenShareModal(rawCard);
  });

  if (opts.secondaryAction) {
    el.querySelector<HTMLButtonElement>('[data-role="sec-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.secondaryAction!.onClick();
    });
  }
  if (opts.primaryAction) {
    el.querySelector<HTMLButtonElement>('[data-role="pri-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.primaryAction!.onClick();
    });
  }

  return () => window.clearInterval(timer);
}

export function openShareSealModal(
  card: SpecimenCard,
  lang: Lang,
  onExported: () => void,
  toast: (msg: string) => void
): void {
  const zh = lang === 'zh';
  const { canvas: pngCanvas, code } = renderShareCardPng(card, lang);
  onExported();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="section-head">
        <span class="section-title">${zh ? '标本专著数字印章' : 'Specimen Monograph Seal'}</span>
        <button type="button" class="px-btn icon-only" data-close="1">✕</button>
      </div>
      <p style="font-size:12px; color:var(--ink-1); margin-top:0;">
        ${
          zh
            ? '将此标本图版 PNG 或 25 位印章口令分享给同行学者。扫描图版下方的 12×12 二进制像素矩阵或粘贴口令即可精确复现收录该标本（你自己的馆藏不会消失）。'
            : 'Share this specimen plate PNG or 25-character seal with fellow biologists. Scanning the 12×12 binary matrix or pasting the code catalogs an exact replica without removing your specimen.'
        }
      </p>
      <div style="display:flex; justify-content:center; margin:10px 0;">
        <img data-role="preview" alt="Specimen Share Card" style="max-width:250px; width:100%; border:2px solid var(--line-hi);" />
      </div>
      <div style="background:var(--bg-0); border:2px solid var(--line-hi); padding:8px; text-align:center; font-weight:800; letter-spacing:0.06em; font-size:12px; margin-bottom:10px;">
        ${code}
      </div>
      <div style="display:flex; gap:8px; justify-content:flex-end; flex-wrap:wrap;">
        <button type="button" class="px-btn" data-role="copy-code">${zh ? '复制 25 位印章口令' : 'Copy 25-Char Code'}</button>
        <button type="button" class="px-btn primary" data-role="dl-png">${zh ? '下载 PNG 标本图版' : 'Download PNG Plate'}</button>
      </div>
    </div>
  `;

  const img = backdrop.querySelector<HTMLImageElement>('[data-role="preview"]')!;
  const dataUrl = pngCanvas.toDataURL('image/png');
  img.src = dataUrl;

  const close = () => backdrop.remove();
  backdrop.querySelector('[data-close]')!.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });

  backdrop.querySelector('[data-role="copy-code"]')!.addEventListener('click', () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    toast(zh ? '已复制 25 位标本数字印章口令！' : 'Copied 25-char Specimen Seal to clipboard!');
  });

  backdrop.querySelector('[data-role="dl-png"]')!.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `strata-${card.binomial.toLowerCase().replace(/\s+/g, '-')}-${card.speciesId}.png`;
    a.click();
    toast(zh ? '已下载可分享 PNG 标本图版！' : 'Downloaded shareable Specimen Plate PNG!');
  });

  document.body.appendChild(backdrop);
}
