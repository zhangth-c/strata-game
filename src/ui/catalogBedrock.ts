import { INTERVALS } from '../data/epochs.ts';
import type { ClimateState, SpecimenCard } from '../data/types.ts';
import { CLIMATE_ZH, ERA_ZH, INTERVAL_ZH, localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelSpecimen } from '../visuals/pixelSpecimen.ts';

export interface BedrockMountOpts {
  cards: SpecimenCard[];
  lang: Lang;
  isFavorite: (key: string) => boolean;
  onSelectCard: (card: SpecimenCard) => void;
}

interface BoundaryHorizon {
  aboveIntervalId: string; // Rendered immediately above this interval when descending from surface
  maLabel: string;
  styleClass: 'iridium' | 'volcanic' | 'anoxic' | 'glacial' | 'unconformity';
  titleEn: string;
  titleZh: string;
}

const BOUNDARY_HORIZONS: Record<string, BoundaryHorizon> = {
  cretaceous: {
    aboveIntervalId: 'cretaceous',
    maLabel: '66.0 Ma',
    styleClass: 'iridium',
    titleEn: '☄ K–Pg Boundary · Chicxulub Impact Iridium Clay Seam',
    titleZh: '☄ 66.0 Ma · K–Pg 界线 · 希克苏鲁伯撞击铱异常黏土层',
  },
  triassic: {
    aboveIntervalId: 'triassic',
    maLabel: '201.4 Ma',
    styleClass: 'volcanic',
    titleEn: '🌋 Tr–J Boundary · Central Atlantic Magmatic Province Basalt Seam',
    titleZh: '🌋 201.4 Ma · 三叠–侏罗纪界线 · 中大西洋岩浆省火山事件层',
  },
  permian: {
    aboveIntervalId: 'permian',
    maLabel: '251.9 Ma',
    styleClass: 'volcanic',
    titleEn: '🔥 P–Tr Boundary · End-Permian Great Dying Siberian Traps Ash Bed',
    titleZh: '🔥 251.9 Ma · 二叠–三叠纪界线 · 大灭绝西伯利亚暗色岩火山灰层',
  },
  sildev: {
    aboveIntervalId: 'sildev',
    maLabel: '358.9 Ma',
    styleClass: 'anoxic',
    titleEn: '🌊 D–C Boundary · Late Devonian Hangenberg–Kellwasser Black Shale',
    titleZh: '🌊 358.9 Ma · 泥盆纪末界线 · 凯尔瓦塞尔–汉根贝格缺氧黑色页岩层',
  },
  ordovician: {
    aboveIntervalId: 'ordovician',
    maLabel: '443.8 Ma',
    styleClass: 'glacial',
    titleEn: '❄ O–S Boundary · Hirnantian Glaciomarine Dropstone Unconformity',
    titleZh: '❄ 443.8 Ma · 奥陶纪末界线 · 赫南特冰海坠石不整合面',
  },
  ediacaran: {
    aboveIntervalId: 'ediacaran',
    maLabel: '538.8 Ma',
    styleClass: 'unconformity',
    titleEn: '〰 Sub-Cambrian Unconformity · Agronomic Bioturbation Horizon',
    titleZh: '〰 538.8 Ma · 寒武纪底界 · 生物扰动“寒武纪农耕革命”不整合面',
  },
};

const LITHOLOGY_DESC: Record<string, { en: string; zh: string }> = {
  cenozoic:   { en: 'Unconsolidated Marl, Loess, Amber & Tar Sands', zh: '半固结湖相泥灰岩、琥珀砂砾与沥青层' },
  cretaceous: { en: 'Pelagic Coccolith Chalk, Lacustrine Tuff & Sandstone', zh: '远洋颗石藻白垩岩、湖相凝灰页岩与河道砂岩' },
  jurassic:   { en: 'Solnhofen Lithographic Limestone & Oil Shale', zh: '微晶石印板状灰岩、油页岩与交错层砂岩' },
  triassic:   { en: 'Arid Pangean Redbeds & Bituminous Dolomite', zh: '盘古大陆紫红干旱陆相砂泥岩与沥青白云岩' },
  permian:    { en: 'Silicified Reef Limestone & Gondwanan Coal Siltstone', zh: '硅化生物礁灰岩、紫红结核泥岩与舌羊齿煤系' },
  carbonif:   { en: 'Cyclothem Coal Measures, Siderite Nodules & Crinoid Chalk', zh: '旋回含煤岩系、菱铁矿结核层与海百合灰岩' },
  sildev:     { en: 'Old Red Sandstone, Pyritic Slate & ReefalFramestone', zh: '老红砂岩、黄铁矿化深水板岩与层孔虫礁灰岩' },
  ordovician: { en: 'Tempestite Packstone & Graptolitic Black Shale', zh: '风暴生物碎屑灰岩与五峰笔石相硅质黑色页岩' },
  cambrian:   { en: 'Burgess-Type Aluminosilicate Mudstone & Reef Dolomite', zh: '澄江–布尔吉斯型细粒泥页岩与古杯礁灰岩' },
  ediacaran:  { en: 'Ferruginous Wave-Rippled Quartzite & Phosphorite', zh: '微生物席铁质石英砂岩与陡山沱磷酸盐白云岩' },
  mesoneo:    { en: 'Cryogenian Diamictite Tillite & Cherty Dolostone', zh: '成冰纪冰碛砾岩与含燧石硅化白云岩' },
  paleoprot:  { en: 'Banded Iron Formation (BIF) Jasper & Stromatolitic Chert', zh: '条带状含铁建造（BIF）碧玉铁英岩与叠层石燧石' },
  archean:    { en: 'Pilbara–Barberton Greenstone & Carbonaceous Black Chert', zh: '太古宙绿岩带与富碳纹层状黑色燧石基岩' },
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function climateIcon(c: ClimateState): string {
  if (c === 'Icehouse') return '❄';
  if (c === 'Hothouse') return '🔥';
  return '🌿';
}

function formatMa(ma: number): string {
  return ma < 1 ? ma.toFixed(2) : ma % 1 === 0 ? ma.toFixed(0) : ma.toFixed(1);
}

let showBarrenStrata = true;
const expandedBedIds = new Set<string>();

export function mountBedrockView(container: HTMLElement, opts: BedrockMountOpts): void {
  const { cards, lang } = opts;
  const zh = lang === 'zh';

  // Bucket cards by intervalId, sorted from shallowest/youngest (smallest fadMa) to deepest/oldest (largest fadMa)
  const byInterval = new Map<string, SpecimenCard[]>();
  for (const c of cards) {
    const arr = byInterval.get(c.intervalId) ?? [];
    arr.push(c);
    byInterval.set(c.intervalId, arr);
  }
  for (const arr of byInterval.values()) {
    arr.sort((a, b) => (a.fadMa - b.fadMa) || (b.score - a.score));
  }

  // Stratigraphic column runs top-down: Cenozoic (0.01 Ma) -> Archean (4000 Ma)
  const strataTopDown = [...INTERVALS].reverse();
  const occupiedCount = strataTopDown.filter(iv => (byInterval.get(iv.id)?.length ?? 0) > 0).length;

  const canvasQueue: { id: string; card: SpecimenCard }[] = [];

  const strataHtml = strataTopDown
    .map(iv => {
      const bedCards = byInterval.get(iv.id) ?? [];
      if (!showBarrenStrata && bedCards.length === 0) return '';

      const horizon = BOUNDARY_HORIZONS[iv.id];
      const ivZh = INTERVAL_ZH[iv.id];
      const periodName = zh && ivZh ? ivZh.name : iv.name;
      const stageName = zh && ivZh ? ivZh.stage : iv.stage;
      const eraName = zh ? (ERA_ZH[iv.era] ?? iv.era) : iv.era;
      const climLabel = zh ? CLIMATE_ZH[iv.climate] : iv.climate;
      const lithDesc = LITHOLOGY_DESC[iv.id]
        ? zh
          ? LITHOLOGY_DESC[iv.id].zh
          : LITHOLOGY_DESC[iv.id].en
        : '';

      const isExpanded = expandedBedIds.has(iv.id);
      const shownCards = isExpanded ? bedCards : bedCards.slice(0, 24);
      const overflow = bedCards.length - shownCards.length;

      const horizonHtml = horizon
        ? `
          <div class="bedrock-horizon-seam seam-${horizon.styleClass}">
            <span class="seam-line"></span>
            <span class="seam-tag">${escapeHtml(zh ? horizon.titleZh : horizon.titleEn)}</span>
            <span class="seam-line"></span>
          </div>
        `
        : '';

      return `
        ${horizonHtml}
        <div class="bedrock-stratum" data-stratum-id="${iv.id}" data-era="${iv.era}">
          <aside class="bedrock-ics-col" style="--ics-color:${escapeHtml(iv.icsColor)};">
            <div class="ics-depth-top">${formatMa(iv.endMa)} Ma</div>
            <div class="ics-core-info">
              <div class="ics-era-kicker">${escapeHtml(eraName)}</div>
              <div class="ics-period-title">
                <span class="ics-swatch" style="background:${escapeHtml(iv.icsColor)};"></span>
                ${escapeHtml(periodName)}
              </div>
              <div class="ics-stage-sub">${escapeHtml(stageName)}</div>
              <div class="ics-badges-row">
                <span class="ics-mini-pill">${climateIcon(iv.climate)} ${escapeHtml(climLabel)}</span>
                <span class="ics-mini-pill ${bedCards.length > 0 ? 'has-fossils' : ''}">
                  ${
                    bedCards.length > 0
                      ? zh
                        ? `已掘 ${bedCards.length} 件`
                        : `${bedCards.length} found`
                      : zh
                      ? '空岩层'
                      : '0 found'
                  }
                </span>
              </div>
            </div>
            <div class="ics-depth-bot">${formatMa(iv.startMa)} Ma</div>
          </aside>

          <div class="bedrock-matrix bed-${iv.id} ${bedCards.length === 0 ? 'is-barren' : ''}">
            <div class="bedrock-lith-caption">
              <span>⛰ ${escapeHtml(lithDesc)}</span>
              <span>${zh ? `埋深跨度 ${formatMa(iv.endMa)}–${formatMa(iv.startMa)} 百万年前` : `Depth ${formatMa(iv.endMa)}–${formatMa(iv.startMa)} Ma`}</span>
            </div>

            ${
              shownCards.length === 0
                ? `<div class="bedrock-barren-band">
                    ${
                      zh
                        ? '── 未扰动原生沉积层理 · 尚未在此层位发掘出标本 ──'
                        : '── Undisturbed sedimentary bedding · No specimens excavated in this stratum yet ──'
                    }
                  </div>`
                : `<div class="bedrock-pockets-wrap">
                    ${shownCards
                      .map((rawC, idx) => {
                        const loc = localizeSpecimen(rawC, lang);
                        const cid = `bed_cv_${canvasQueue.length}`;
                        canvasQueue.push({ id: cid, card: rawC });
                        const offsetPx = ((rawC.speciesId + idx) % 3) * 4;
                        return `
                          <button type="button" class="bedrock-fossil-pocket tier-border-${rawC.tier}" data-card-key="${escapeHtml(rawC.key)}" style="margin-top:${offsetPx}px;">
                            <div class="pocket-depth-bar">
                              <span class="pocket-ma">▼ ${rawC.fadMa} Ma</span>
                              <span class="tier-${rawC.tier}" style="padding:0 4px; font-weight:900;">${rawC.tierKey} ${rawC.score}</span>
                            </div>
                            <canvas class="pixel-canvas" data-bed-cv="${cid}"></canvas>
                            <div class="pocket-meta">
                              <div class="pocket-binomial">${rawC.extinct ? '† ' : ''}${escapeHtml(rawC.binomial)} ${opts.isFavorite(rawC.key) ? '★' : ''}</div>
                              <div class="pocket-sub">
                                ${escapeHtml(zh && loc.commonName ? `${loc.commonName} · ${loc.modernOutcrop}` : loc.modernOutcrop)}
                              </div>
                            </div>
                          </button>
                        `;
                      })
                      .join('')}
                    ${
                      overflow > 0
                        ? `<button type="button" class="px-btn bedrock-overflow-btn" data-expand-bed="${escapeHtml(iv.id)}">
                            ${zh ? `+展开本岩层其余 ${overflow} 件原位化石` : `+Reveal ${overflow} deeper fossils in bed`}
                          </button>`
                        : ''
                    }
                  </div>`
            }
          </div>
        </div>
      `;
    })
    .filter(Boolean)
    .join('');

  const wrapper = document.createElement('section');
  wrapper.className = 'px-box bedrock-container';
  wrapper.innerHTML = `
    <div class="section-head" style="margin-bottom:10px;">
      <div>
        <div class="section-title">
          ${
            zh
              ? `⛰ 四十亿年沉积岩床钻探剖面 · 已贯通 ${occupiedCount} / ${INTERVALS.length} 套地质岩系`
              : `⛰ Simulated 4.0-Gyr Sedimentary Bedrock Column · ${occupiedCount} / ${INTERVALS.length} Strata Sampled`
          }
        </div>
        <div style="font-size:11px; color:var(--ink-2); margin-top:2px;">
          ${
            zh
              ? '遵循地层叠覆律（自地表 0.01 Ma 向下钻探至 4000 Ma 太古宙结晶基底），同一岩层内按化石首现深度（Ma）由浅入深原位嵌埋。'
              : 'Follows Steno’s Law of Superposition (0.01 Ma surface down to 4000 Ma Archean basement); fossils sit in-situ ordered by FAD depth.'
          }
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="px-btn" data-jump-era="Cenozoic">${zh ? '↓ 新生代' : '↓ Cenozoic'}</button>
        <button type="button" class="px-btn" data-jump-era="Mesozoic">${zh ? '↓ 中生代' : '↓ Mesozoic'}</button>
        <button type="button" class="px-btn" data-jump-era="Paleozoic">${zh ? '↓ 古生代' : '↓ Paleozoic'}</button>
        <button type="button" class="px-btn" data-jump-era="Precambrian">${zh ? '↓ 前寒武纪' : '↓ Precambrian'}</button>
        <button type="button" class="px-btn" data-role="toggle-barren">
          ${
            showBarrenStrata
              ? zh
                ? '隐藏空岩层'
                : 'Hide Empty Beds'
              : zh
              ? '显示完整 13 层岩柱'
              : 'Show All 13 Beds'
          }
        </button>
      </div>
    </div>

    <div class="bedrock-cliff">
      <div class="bedrock-surface-cap">
        <span>🌱 ${zh ? '0.00 Ma · 现代地表风化壳与全新世冲积表土层' : '0.00 Ma · Modern Surface Regolith & Outcrop Rim'}</span>
        <span>${zh ? `当前筛选共嵌埋 ${cards.length.toLocaleString()} 件原位标本` : `${cards.length.toLocaleString()} specimens embedded in column`}</span>
      </div>
      ${
        strataHtml ||
        `<div style="padding:26px; text-align:center; color:var(--ink-2); background:var(--bg-2);">
          ${zh ? '当前筛选条件下暂无已发掘岩层，可点击上方【显示完整 13 层岩柱】查看全剖面。' : 'No strata match current filters. Click "Show All 13 Beds" to inspect the full geological column.'}
        </div>`
      }
      <div class="bedrock-basement-cap">
        ▲ ${
          zh
            ? '4000.0 Ma · 太古宙–冥古宙深部花岗绿岩结晶基底（地球最早生命记录底界）'
            : '4000.0 Ma · Archean–Hadean Crystalline Greenstone Basement'
        } ▲
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(wrapper);

  // Paint embedded fossil pockets
  const cardByKey = new Map<string, SpecimenCard>(cards.map(c => [c.key, c]));
  for (const item of canvasQueue) {
    const cv = wrapper.querySelector<HTMLCanvasElement>(`[data-bed-cv="${item.id}"]`);
    if (cv) paintPixelSpecimen(cv, item.card, 2);
  }

  // Events
  wrapper.querySelector('[data-role="toggle-barren"]')!.addEventListener('click', () => {
    sfx.nav();
    showBarrenStrata = !showBarrenStrata;
    mountBedrockView(container, opts);
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-jump-era]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      const targetEra = btn.dataset.jumpEra!;
      let targetEl = wrapper.querySelector<HTMLElement>(`.bedrock-stratum[data-era="${targetEra}"]`);
      if (!targetEl && !showBarrenStrata) {
        showBarrenStrata = true;
        mountBedrockView(container, opts);
        targetEl = container.querySelector<HTMLElement>(`.bedrock-stratum[data-era="${targetEra}"]`);
      }
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-expand-bed]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      expandedBedIds.add(btn.dataset.expandBed!);
      mountBedrockView(container, opts);
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-card-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = cardByKey.get(btn.dataset.cardKey!);
      if (c) {
        sfx.nav();
        opts.onSelectCard(c);
      }
    });
  });
}
