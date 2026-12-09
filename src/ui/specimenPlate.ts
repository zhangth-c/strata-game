import { RARITY_META, TOTAL_SPECIES } from '../data/epochs.ts';
import type { SpecimenCard } from '../data/types.ts';
import {
  AXIS_NAMES_ZH,
  ERA_ZH,
  formatMaSpanEn,
  formatMaSpanZh,
  formatMyrZh,
  GUILD_ZH,
  localizeSpecimen,
  RARITY_META_ZH,
  type Lang,
} from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelSpecimen, renderShareCardPng } from '../visuals/pixelSpecimen.ts';
import { ICONS } from './icons.ts';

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

const AXIS_EXPLANATIONS: Record<string, { zh: string; en: string }> = {
  biovolume: {
    zh: '衡量成体三维体积与体重规模。受所处地质年代大气含氧量上限与支系体型演化共同塑造，越接近巨型极值评分越高。',
    en: 'Measures adult 3D body volume and mass relative to geological oxygen ceilings and clade allometry—giants score highest.',
  },
  persistence: {
    zh: '衡量物种在地层记录中从首现（FAD）到末现（LAD）延续的百万年跨度。穿越环境剧变与大灭绝的长寿谱系得分最高。',
    en: 'Measures stratigraphic lifespan from first to last appearance (FAD–LAD)—long-ranging survivors score highest.',
  },
  preservation: {
    zh: '衡量化石从散落微体/单齿（0级）到软躯体印痕/三维琥珀（4级）的保存完整度；极易腐烂的无矿化生物若完整留存将获极高加成。',
    en: 'Grades taphonomic fidelity from isolated shards/teeth (G0) to soft-tissue/amber inclusions (G4), with bonus weight for fragile unmineralized clades.',
  },
  abundance: {
    zh: '衡量该物种在远古生物圈中的种群丰度与跨大陆沉积盆地分布广度；广布全球多盆地的标准化石得分更高。',
    en: 'Reflects ancient population density and multi-basin geographic spread—cosmopolitan index fossils score highest.',
  },
  ecospace: {
    zh: '综合栖息空间高度、主动运动能力与食物链营养级；高速巡航游泳/飞行者及顶级掠食者得分最高。',
    en: 'Combines tiering, active motility, and trophic level—pelagic/aerial cruisers and apex predators score highest.',
  },
  distinctiveness: {
    zh: '衡量身体构型（Bauplan）的演化独创性与稀缺度；孤立早期干群、奇异演化实验支系或身兼多项特化性状者得分最高。',
    en: 'Captures morphological and evolutionary uniqueness—isolated stem lineages, bizarre bauplans, and multi-trait specialists score highest.',
  },
};

function buildRadarSvg(card: SpecimenCard, lang: Lang): string {
  const cx = 105;
  const cy = 98;
  const rMax = 66;
  const n = card.axes.length;

  const pt = (i: number, norm: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
    return [cx + Math.cos(ang) * rMax * norm, cy + Math.sin(ang) * rMax * norm];
  };

  let rings = '';
  for (const frac of [0.33, 0.66, 1.0]) {
    const poly = card.axes.map((_, i) => pt(i, frac).map(v => v.toFixed(1)).join(',')).join(' ');
    rings += `<polygon points="${poly}" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />`;
  }

  let spokes = '';
  let labels = '';
  const shortEn = ['VOL', 'DUR', 'TAP', 'ABN', 'ECO', 'DST'];
  card.axes.forEach((ax, i) => {
    const [xEnd, yEnd] = pt(i, 1);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />`;
    const [lx, ly] = pt(i, 1.28);
    const lbl = lang === 'zh' ? (AXIS_NAMES_ZH[ax.key]?.short ?? ax.name) : (shortEn[i] ?? ax.name.slice(0, 3));
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" data-radar-axis="${i}" style="cursor:pointer;" text-anchor="middle" font-size="${lang === 'zh' ? '12' : '11'}" font-weight="800" fill="currentColor" opacity="0.92">${lbl}</text>`;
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
    <svg viewBox="0 0 210 196" width="204" height="190" style="color: var(--ink-1); max-width: 100%; height: auto;">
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

  const primaryTitle = card.commonName || card.binomial;
  const statusDagger = card.extinct ? '† ' : zh ? '🌿 现存 · ' : '🌿 Extant · ';
  const eraDisp = zh ? (ERA_ZH[card.era] ?? card.era) : card.era;
  const ageSpanStr = zh ? formatMaSpanZh(card.fadMa, card.ladMa) : formatMaSpanEn(card.fadMa, card.ladMa);
  const isBackPrimary = Boolean(opts.primaryAction && opts.primaryAction.label.startsWith('←'));
  const hasForwardPrimary = Boolean(opts.primaryAction && !isBackPrimary);

  el.innerHTML = `
    <header class="plate-context-header">
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; min-width:0;">
        ${
          isBackPrimary && opts.primaryAction
            ? `<button type="button" class="px-btn" data-role="top-pri-btn">${escapeHtml(opts.primaryAction.label)}</button>`
            : ''
        }
        <div style="display:flex; flex-direction:column; min-width:0;">
          <span class="tabular-nums" style="font-size:11px; font-weight:700; color:var(--ink-2); text-transform:uppercase; letter-spacing:0.05em;">
            ${zh ? '博物馆标本图版' : 'SPECIMEN PLATE'} · ID #${card.speciesId.toLocaleString()} · G${card.grade}
          </span>
          <span style="font-family:var(--font-display); font-size:17px; font-weight:700; color:var(--ink-0); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${escapeHtml(primaryTitle)}
          </span>
        </div>
      </div>

      <div class="plate-header-actions">
        <div class="rarity-score-box">
          <span class="tier-badge tier-${card.tier}">${escapeHtml(card.tierKey)}</span>
          <div class="score-readout">
            <div class="score-num" style="color:${tierColors[card.tier]}">${card.score}</div>
            <div class="score-sub">${escapeHtml(pctLabel)}</div>
          </div>
        </div>
        <button type="button" class="px-btn ${hasForwardPrimary ? '' : 'primary'}" data-role="top-share-btn">
          ${ICONS.share}<span>${zh ? '分享印章' : 'Share Seal'}</span>
        </button>
        ${
          opts.secondaryAction
            ? `<button type="button" class="px-btn" data-role="top-sec-btn">${escapeHtml(opts.secondaryAction.label)}</button>`
            : ''
        }
        ${
          hasForwardPrimary && opts.primaryAction
            ? `<button type="button" class="px-btn primary" data-role="top-pri-btn">${escapeHtml(opts.primaryAction.label)}</button>`
            : ''
        }
      </div>
    </header>

    <div class="plate-workstation-grid">
      <section class="plate-left-card">
        <div class="ics-ribbon" style="background:${escapeHtml(card.icsColor)}"></div>
        <div class="plate-left-inner">
          <div class="slab-badges-overlay">
            <span class="pill-chip" style="border-left:4px solid ${escapeHtml(card.icsColor)}">${escapeHtml(card.period)} · ${escapeHtml(ageSpanStr)}</span>
            <span class="pill-chip">${escapeHtml(card.gradeLabel)}</span>
          </div>

          <div class="slab-mat-box">
            <div class="slab-tilt-wrap" data-role="tilt">
              <canvas class="pixel-canvas" data-role="specimen-canvas"></canvas>
              <div class="slab-glare" data-role="glare"></div>
            </div>
          </div>

          <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:space-between;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${opts.isNew ? `<span class="pill-chip pill-new">${zh ? '新收录图版' : 'NEW TAXON DISCOVERED'}</span>` : ''}
              ${card.isCurated ? `<span class="pill-chip pill-holotype">${zh ? 'PBDB 经典正模种' : 'PBDB ICONIC TAXON'}</span>` : ''}
              ${card.isEponymous ? `<span class="pill-chip pill-holotype">${zh ? '模式献名新种' : 'TYPE DEDICATION'}</span>` : ''}
              ${opts.isGifted ? `<span class="pill-chip">${zh ? '同行印章赠礼' : 'ACADEMIC SEAL GIFT'}</span>` : ''}
            </div>
            <span class="pill-chip">${statusDagger}${escapeHtml(card.extinctionFate.replace(/^†\s*/, ''))}</span>
          </div>

          <div class="taphonomy-tiles-grid">
            <div class="taphonomy-tile">
              <span class="taphonomy-tile-kicker">${zh ? '围岩基质' : 'Host Matrix'}</span>
              <span class="taphonomy-tile-val">${escapeHtml(card.lithology)}</span>
            </div>
            <div class="taphonomy-tile">
              <span class="taphonomy-tile-kicker">${zh ? '骨骼矿物相' : 'Skeletal Phase'}</span>
              <span class="taphonomy-tile-val">${escapeHtml(card.mineralogy)}</span>
            </div>
            <div class="taphonomy-tile">
              <span class="taphonomy-tile-kicker">${zh ? '保存材料' : 'Material'}</span>
              <span class="taphonomy-tile-val">${escapeHtml(card.specimenElement)}</span>
            </div>
          </div>

          <div class="plate-left-actions">
            <button type="button" class="px-btn" style="flex:1;" data-role="share-btn">
              ${ICONS.download}<span>${zh ? '导出 640×1000 图版 PNG' : 'Export 640×1000 PNG'}</span>
            </button>
            <button type="button" class="px-btn" data-role="fav-btn">
              ${opts.isFavorite ? (zh ? '★ 已星标' : '★ Starred') : zh ? '☆ 星标' : '☆ Star'}
            </button>
          </div>
        </div>
      </section>

      <section class="plate-right-col">
        <article class="plate-detail-card">
          <div style="display:flex; flex-direction:column; gap:5px;">
            <div class="breadcrumb-line">${escapeHtml(card.breadcrumb)}</div>
            <h1 class="plate-common-heading">${escapeHtml(primaryTitle)}</h1>
            <div class="authority-line">${card.extinct ? '† ' : '🌿 '}<em class="binomial-sub-em">${escapeHtml(card.binomial)}</em> · ${escapeHtml(card.authority)}</div>
          </div>

          <div class="plate-vignette">
            “${escapeHtml(card.vignette)}”
          </div>

          <div class="provenance-grid">
            <div class="prov-item">
              <span class="prov-label">${zh ? '年代地层与延续' : 'Chronology & Span'}</span>
              <span class="prov-val">${escapeHtml(eraDisp)} · ${escapeHtml(card.stage)}（${escapeHtml(zh ? `延续 ${formatMyrZh(card.durationMyr)}` : `${card.durationMyr} Myr span`)}）</span>
            </div>
            <div class="prov-item">
              <span class="prov-label">${zh ? '现代出露地' : 'Modern Outcrop'}</span>
              <span class="prov-val"><strong>${escapeHtml(card.modernOutcrop)}</strong>（${escapeHtml(card.regionName)}）</span>
            </div>
            <div class="prov-item">
              <span class="prov-label">${zh ? '古沉积环境' : 'Paleolocality'}</span>
              <span class="prov-val">${escapeHtml(card.paleoLocality)}</span>
            </div>
            <div class="prov-item">
              <span class="prov-label">${zh ? '成体体型与古丰度' : 'Adult Size & Abundance'}</span>
              <span class="prov-val">${escapeHtml(card.physicalSize)} · ${escapeHtml(card.abundanceLabel)}</span>
            </div>
            <div class="prov-item" style="grid-column: 1 / -1;">
              <span class="prov-label">${zh ? '生态空间（栖层 · 运动 · 食性）' : 'Ecospace (Tiering · Motility · Diet)'}</span>
              <span class="prov-val">${escapeHtml(card.ecospace.join(' · '))}</span>
            </div>
          </div>
        </article>

        <article class="plate-detail-card">
          <div class="radar-head">
            <div>
              <div style="font-family:var(--font-display); font-size:17px; font-weight:700; color:var(--ink-0);">
                ${zh ? '校准六维古生物属性档案' : 'Calibrated Paleobiological Profile'}
              </div>
              <div class="radar-hint">${zh ? '点击任意维度或雷达标签展开排位详解' : 'Click any axis or radar spoke to expand 5B rank details'}</div>
            </div>
            <button type="button" class="radar-expand-btn" data-role="toggle-all-axes">${
              zh ? '展开全部' : 'Expand All'
            }</button>
          </div>

          <div class="radar-split-body">
            ${buildRadarSvg(card, lang)}
            <div class="axes-bars">
              ${card.axes
                .map((ax, idx) => {
                  const axTierKey = RARITY_META[ax.tier]?.key ?? 'N';
                  const explain = AXIS_EXPLANATIONS[ax.key]
                    ? zh
                      ? AXIS_EXPLANATIONS[ax.key].zh
                      : AXIS_EXPLANATIONS[ax.key].en
                    : '';
                  return `
                    <div class="axis-item" data-axis-item="${idx}">
                      <button type="button" class="axis-row" data-axis-toggle="${idx}" aria-expanded="false">
                        <span><span class="axis-chevron" data-axis-chev="${idx}">▸</span>${escapeHtml(ax.name)}</span>
                        <strong style="color:${tierColors[ax.tier]}; text-align:right;">${ax.score}</strong>
                        <div class="axis-bar-track">
                          <div class="axis-bar-fill" style="width:${Math.min(100, Math.round((ax.score / 160) * 100))}%; background:${tierColors[ax.tier]}"></div>
                        </div>
                      </button>
                      <div class="axis-detail-drawer">
                        <div style="margin-bottom:4px;">
                          <span class="tier-${ax.tier}" style="font-weight:900; padding:1px 5px; border:1px solid currentColor; font-size:11.5px;">${axTierKey}</span>
                          <strong style="color:var(--ink-0); margin-left:5px;">${escapeHtml(ax.detail)}</strong>
                          <span style="color:var(--brass); margin-left:6px;">(${formatOddsRank(ax.rank, lang)})</span>
                        </div>
                        <div>${escapeHtml(explain)}</div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="radar-formula-note" data-role="formula-note">
            ${
              zh
                ? `综合评分（<strong>${card.score}</strong>）由全部六维稀有排位与高阶演化词条共同折算（100=R · 120=SR · 140=SSR · 160+=UR）。`
                : `Total Score (<strong>${card.score}</strong>) combines all 6 axis ranks plus rare adaptation traits (100=R · 120=SR · 140=SSR · 160+=UR).`
            }
          </div>
        </article>

        <article class="plate-detail-card">
          <div style="font-family:var(--font-mono); font-size:12px; font-weight:700; color:var(--ink-2); text-transform:uppercase; letter-spacing:0.05em;">
            ${
              zh
                ? `演化适应性状与埋藏印记${card.tags.length ? '（点击词条查看释义）' : ''}`
                : `Evolutionary Adaptations & Taphonomy ${card.tags.length ? '(Tap chip for details)' : ''}`
            }
          </div>
          <div class="tags-wrap" data-role="tags">
            ${
              card.tags.length === 0
                ? `<span style="font-size:13.5px; color:var(--ink-2);">${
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
        </article>
      </section>
    </div>

    ${
      opts.primaryAction || opts.secondaryAction
        ? `<footer class="plate-footer">
            <div class="plate-footer-group nav-actions">
              ${opts.secondaryAction ? `<button type="button" class="px-btn" data-role="sec-btn">${escapeHtml(opts.secondaryAction.label)}</button>` : ''}
              ${opts.primaryAction ? `<button type="button" class="px-btn primary" data-role="pri-btn">${escapeHtml(opts.primaryAction.label)}</button>` : ''}
            </div>
          </footer>`
        : ''
    }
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

  // 6-Axis Expandable Dimension Explanations
  const axisItems = Array.from(el.querySelectorAll<HTMLElement>('[data-axis-item]'));
  const toggleAllBtn = el.querySelector<HTMLButtonElement>('[data-role="toggle-all-axes"]')!;
  const formulaNote = el.querySelector<HTMLElement>('[data-role="formula-note"]')!;

  const syncAxisUi = () => {
    let openCount = 0;
    axisItems.forEach((item, idx) => {
      const isOpen = item.classList.contains('expanded');
      if (isOpen) openCount += 1;
      const chev = el.querySelector<HTMLElement>(`[data-axis-chev="${idx}"]`);
      const btn = el.querySelector<HTMLButtonElement>(`[data-axis-toggle="${idx}"]`);
      if (chev) chev.textContent = isOpen ? '▾' : '▸';
      if (btn) btn.setAttribute('aria-expanded', String(isOpen));
    });
    const allOpen = openCount === axisItems.length;
    toggleAllBtn.textContent = allOpen ? (zh ? '收起全部' : 'Collapse All') : zh ? '展开全部' : 'Expand All';
    formulaNote.classList.toggle('visible', openCount > 0);
  };

  const toggleSingleAxis = (idx: number) => {
    const item = axisItems[idx];
    if (!item) return;
    sfx.nav();
    item.classList.toggle('expanded');
    syncAxisUi();
  };

  el.querySelectorAll<HTMLButtonElement>('[data-axis-toggle]').forEach(btn => {
    btn.addEventListener('click', () => toggleSingleAxis(Number(btn.dataset.axisToggle)));
  });

  el.querySelectorAll<SVGElement>('[data-radar-axis]').forEach(lbl => {
    lbl.addEventListener('click', () => toggleSingleAxis(Number(lbl.dataset.radarAxis)));
  });

  toggleAllBtn.addEventListener('click', () => {
    sfx.nav();
    const shouldOpen = axisItems.some(it => !it.classList.contains('expanded'));
    axisItems.forEach(it => it.classList.toggle('expanded', shouldOpen));
    syncAxisUi();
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
    favBtn.textContent = nowFav ? (zh ? '★ 已星标' : '★ Starred') : zh ? '☆ 星标' : '☆ Star';
  });

  el.querySelector<HTMLButtonElement>('[data-role="share-btn"]')!.addEventListener('click', () => {
    sfx.nav();
    opts.onOpenShareModal(rawCard);
  });

  el.querySelector<HTMLButtonElement>('[data-role="top-share-btn"]')?.addEventListener('click', () => {
    sfx.nav();
    opts.onOpenShareModal(rawCard);
  });

  if (opts.secondaryAction) {
    el.querySelector<HTMLButtonElement>('[data-role="sec-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.secondaryAction!.onClick();
    });
    el.querySelector<HTMLButtonElement>('[data-role="top-sec-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.secondaryAction!.onClick();
    });
  }
  if (opts.primaryAction) {
    el.querySelector<HTMLButtonElement>('[data-role="pri-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.primaryAction!.onClick();
    });
    el.querySelector<HTMLButtonElement>('[data-role="top-pri-btn"]')?.addEventListener('click', () => {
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
      <p style="font-size:13.5px; color:var(--ink-1); margin-top:0;">
        ${
          zh
            ? '将此标本图版 PNG 或 25 位印章口令分享给同行学者。扫描图版下方的 12×12 二进制像素矩阵或粘贴口令即可精确复现收录该标本（你自己的馆藏不会消失）。'
            : 'Share this specimen plate PNG or 25-character seal with fellow biologists. Scanning the 12×12 binary matrix or pasting the code catalogs an exact replica without removing your specimen.'
        }
      </p>
      <div style="display:flex; justify-content:center; margin:10px 0;">
        <img data-role="preview" alt="Specimen Share Card" style="max-width:272px; max-height:54vh; width:auto; height:auto; border:2px solid var(--line-hi);" />
      </div>
      <div style="background:var(--bg-0); border:2px solid var(--line-hi); padding:10px; text-align:center; font-weight:800; letter-spacing:0.05em; font-size:13.5px; word-break:break-all; margin-bottom:12px;">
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
