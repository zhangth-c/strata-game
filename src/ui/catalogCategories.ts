import {
  classifyHostMatrix,
  classifyMaterial,
  classifySkeletalPhase,
  formatHighlightedProperty,
  HOST_MATRIX_CATEGORIES,
  MATERIAL_CATEGORIES,
  SKELETAL_PHASE_CATEGORIES,
  type PropertyCategoryMeta,
} from '../data/taphonomyCategories.ts';
import type { SpecimenCard } from '../data/types.ts';
import { localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelSpecimen } from '../visuals/pixelSpecimen.ts';

export type CategoryDimension = 'matrix' | 'skeletal' | 'material';

export interface CategoriesMountOpts {
  cards: SpecimenCard[];
  lang: Lang;
  initialDimension?: CategoryDimension;
  onDimensionChange?: (dim: CategoryDimension) => void;
  isFavorite: (key: string) => boolean;
  onSelectCard: (card: SpecimenCard) => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeDimension: CategoryDimension = 'matrix';
let showEmptyCategories = true;
const collapsedCatIds = new Set<string>();
const expandedCatIds = new Set<string>();

export function setActiveCategoryDimension(dim: CategoryDimension): void {
  activeDimension = dim;
}

export function getActiveCategoryDimension(): CategoryDimension {
  return activeDimension;
}

export function mountCategoriesView(container: HTMLElement, opts: CategoriesMountOpts): void {
  if (opts.initialDimension) {
    activeDimension = opts.initialDimension;
  }
  const { cards, lang } = opts;
  const zh = lang === 'zh';

  const metaList: readonly PropertyCategoryMeta[] =
    activeDimension === 'matrix'
      ? HOST_MATRIX_CATEGORIES
      : activeDimension === 'skeletal'
      ? SKELETAL_PHASE_CATEGORIES
      : MATERIAL_CATEGORIES;

  const bucketMap = new Map<string, SpecimenCard[]>();
  for (const m of metaList) bucketMap.set(m.id, []);

  for (const c of cards) {
    const cid =
      activeDimension === 'matrix'
        ? classifyHostMatrix(c)
        : activeDimension === 'skeletal'
        ? classifySkeletalPhase(c)
        : classifyMaterial(c);
    const list = bucketMap.get(cid) ?? [];
    list.push(c);
    bucketMap.set(cid, list);
  }

  const discoveredCategories = metaList.filter(m => (bucketMap.get(m.id)?.length ?? 0) > 0).length;
  const canvasQueue: { id: string; card: SpecimenCard }[] = [];

  const dimTitle =
    activeDimension === 'matrix'
      ? zh
        ? `🪨 围岩基质分类陈列 · 已收集 ${discoveredCategories} / ${metaList.length} 类沉积岩相`
        : `🪨 Categorized by Host Matrix · ${discoveredCategories} / ${metaList.length} Rock Facies`
      : activeDimension === 'skeletal'
      ? zh
        ? `🦴 骨骼矿物相分类陈列 · 已收集 ${discoveredCategories} / ${metaList.length} 类生物矿物`
        : `🦴 Categorized by Skeletal Phase · ${discoveredCategories} / ${metaList.length} Biominerals`
      : zh
      ? `🦷 保存材料分类陈列 · 已收集 ${discoveredCategories} / ${metaList.length} 类埋藏材料`
      : `🦷 Categorized by Material · ${discoveredCategories} / ${metaList.length} Preservation Types`;

  const propLabel =
    activeDimension === 'matrix'
      ? zh
        ? '围岩'
        : 'Matrix'
      : activeDimension === 'skeletal'
      ? zh
        ? '矿物相'
        : 'Phase'
      : zh
      ? '材料'
      : 'Material';

  const shelvesHtml = metaList
    .map(cat => {
      const catCards = bucketMap.get(cat.id) ?? [];
      if (!showEmptyCategories && catCards.length === 0) return '';

      const collapseKey = `${activeDimension}:${cat.id}`;
      const isCollapsed = collapsedCatIds.has(collapseKey);
      const isExpandedAll = expandedCatIds.has(collapseKey);
      const shownCards = isExpandedAll ? catCards : catCards.slice(0, 15);
      const overflow = catCards.length - shownCards.length;

      return `
        <article class="cat-shelf ${catCards.length === 0 ? 'is-empty' : ''}">
          <button type="button" class="cat-shelf-header" data-toggle-cat="${escapeHtml(collapseKey)}">
            <div class="cat-shelf-top">
              <div class="cat-title-group">
                <span class="phylo-chev">${isCollapsed ? '▸' : '▾'}</span>
                <span class="cat-icon">${cat.icon}</span>
                <strong class="cat-title">${escapeHtml(zh ? cat.nameZh : cat.nameEn)}</strong>
              </div>
              <span class="phylo-count-badge ${catCards.length > 0 ? 'active' : ''}">
                ${
                  catCards.length > 0
                    ? zh
                      ? `${catCards.length} 件标本`
                      : `${catCards.length} plate${catCards.length > 1 ? 's' : ''}`
                    : zh
                    ? '未发掘'
                    : '0 found'
                }
              </span>
            </div>
            <div class="cat-desc">${escapeHtml(zh ? cat.descZh : cat.descEn)}</div>
          </button>

          ${
            isCollapsed || shownCards.length === 0
              ? ''
              : `<div class="cat-specimens-grid">
                  ${shownCards
                    .map(rawC => {
                      const loc = localizeSpecimen(rawC, lang);
                      const propVal = formatHighlightedProperty(rawC, activeDimension, lang);
                      const cid = `cat_cv_${canvasQueue.length}`;
                      canvasQueue.push({ id: cid, card: rawC });
                      return `
                        <button type="button" class="cat-specimen-card tier-border-${rawC.tier}" data-card-key="${escapeHtml(rawC.key)}">
                          <canvas class="pixel-canvas" data-cat-cv="${cid}"></canvas>
                          <div class="cat-card-meta">
                            <div class="phylo-chip-badges">
                              <span class="tier-${rawC.tier}" style="padding:1px 5px; font-weight:900;">${rawC.tierKey} · ${rawC.score}</span>
                              <span>${escapeHtml(loc.period)} (${rawC.fadMa} Ma) ${opts.isFavorite(rawC.key) ? '★' : ''}</span>
                            </div>
                            <div class="phylo-chip-name">${rawC.extinct ? '† ' : ''}${escapeHtml(rawC.binomial)}</div>
                            ${
                              zh && loc.commonName
                                ? `<div class="phylo-chip-sub">${escapeHtml(loc.commonName)}</div>`
                                : ''
                            }
                            <div class="cat-prop-pill" title="${escapeHtml(propVal)}">
                              <strong>${escapeHtml(propLabel)}：</strong>${escapeHtml(propVal)}
                            </div>
                          </div>
                        </button>
                      `;
                    })
                    .join('')}
                  ${
                    overflow > 0
                      ? `<button type="button" class="px-btn phylo-overflow-note" data-expand-cat="${escapeHtml(collapseKey)}">
                          ${zh ? `+展开本类别其余 ${overflow} 件标本` : `+Show ${overflow} more in category`}
                        </button>`
                      : ''
                  }
                </div>`
          }
        </article>
      `;
    })
    .filter(Boolean)
    .join('');

  const wrapper = document.createElement('section');
  wrapper.className = 'px-box cat-container';
  wrapper.innerHTML = `
    <div class="cat-dim-bar" role="tablist">
      <button type="button" class="cat-dim-btn ${activeDimension === 'matrix' ? 'active' : ''}" data-dim="matrix">
        <span>🪨</span>
        <span>${zh ? '围岩基质 (Host Matrix)' : 'Host Matrix'}</span>
      </button>
      <button type="button" class="cat-dim-btn ${activeDimension === 'skeletal' ? 'active' : ''}" data-dim="skeletal">
        <span>🦴</span>
        <span>${zh ? '骨骼矿物相 (Skeletal Phase)' : 'Skeletal Phase'}</span>
      </button>
      <button type="button" class="cat-dim-btn ${activeDimension === 'material' ? 'active' : ''}" data-dim="material">
        <span>🦷</span>
        <span>${zh ? '保存材料 (Material)' : 'Material'}</span>
      </button>
    </div>

    <div class="section-head" style="margin-bottom:12px;">
      <div>
        <div class="section-title">${escapeHtml(dimTitle)}</div>
        <div class="section-sub">
          ${
            zh
              ? '点击任意类别可折叠/展开，每张卡片直接标出该标本对应的具体围岩、骨骼矿物相或保存材料。'
              : 'Click any shelf to collapse/expand; each card highlights its exact host rock, skeletal mineral phase, or preserved material.'
          }
        </div>
      </div>
      <div class="phylo-toolbar-btns">
        <button type="button" class="px-btn" data-role="toggle-empty">
          ${showEmptyCategories ? (zh ? '隐藏空类别' : 'Hide Empty') : zh ? '显示全部类别' : 'Show All'}
        </button>
        <button type="button" class="px-btn" data-role="expand-all">${zh ? '全部展开' : 'Expand All'}</button>
        <button type="button" class="px-btn" data-role="collapse-all">${zh ? '全部折叠' : 'Collapse All'}</button>
      </div>
    </div>

    <div class="cat-shelves-list">
      ${
        shelvesHtml ||
        `<div style="padding:26px 14px; text-align:center; color:var(--ink-2); font-size:14px;">
          ${zh ? '当前筛选下暂无匹配的分类标本，可点击【显示全部类别】或清除筛选条件。' : 'No matching specimens in these categories. Click "Show All" or clear filters.'}
        </div>`
      }
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(wrapper);

  // Paint specimen canvases
  const cardByKey = new Map<string, SpecimenCard>(cards.map(c => [c.key, c]));
  for (const item of canvasQueue) {
    const cv = wrapper.querySelector<HTMLCanvasElement>(`[data-cat-cv="${item.id}"]`);
    if (cv) paintPixelSpecimen(cv, item.card, 2);
  }

  // Dimension switcher
  wrapper.querySelectorAll<HTMLButtonElement>('[data-dim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextDim = btn.dataset.dim as CategoryDimension;
      if (activeDimension !== nextDim) {
        sfx.nav();
        activeDimension = nextDim;
        opts.onDimensionChange?.(nextDim);
        mountCategoriesView(container, { ...opts, initialDimension: nextDim });
      }
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-toggle-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      const k = btn.dataset.toggleCat!;
      if (collapsedCatIds.has(k)) collapsedCatIds.delete(k);
      else collapsedCatIds.add(k);
      mountCategoriesView(container, opts);
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-expand-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      expandedCatIds.add(btn.dataset.expandCat!);
      mountCategoriesView(container, opts);
    });
  });

  wrapper.querySelector('[data-role="toggle-empty"]')!.addEventListener('click', () => {
    sfx.nav();
    showEmptyCategories = !showEmptyCategories;
    mountCategoriesView(container, opts);
  });

  wrapper.querySelector('[data-role="expand-all"]')!.addEventListener('click', () => {
    sfx.nav();
    for (const m of metaList) collapsedCatIds.delete(`${activeDimension}:${m.id}`);
    mountCategoriesView(container, opts);
  });

  wrapper.querySelector('[data-role="collapse-all"]')!.addEventListener('click', () => {
    sfx.nav();
    for (const m of metaList) collapsedCatIds.add(`${activeDimension}:${m.id}`);
    mountCategoriesView(container, opts);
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
