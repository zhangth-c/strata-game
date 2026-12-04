import { MORPHOGROUPS } from '../data/morphogroups.ts';
import type { SpecimenCard } from '../data/types.ts';
import {
  AXIS_NAMES_ZH,
  formatMaEn,
  formatMaZh,
  formatMyrZh,
  localizeSpecimen,
  MORPHOGROUP_ZH,
  type Lang,
} from '../i18n/paleoZh.ts';

export type CatalogSortKey =
  | 'acquired'
  | 'score'
  | 'peak_axis'
  | 'tags'
  | 'fav_first'
  | 'species_id'
  | 'name'
  | 'binomial'
  | 'age'
  | 'lad'
  | 'duration'
  | 'grade'
  | 'size'
  | 'pres_rank'
  | 'abundance'
  | 'ecospace'
  | 'distinct'
  | 'clade'
  | 'region';

export interface CatalogSortOptionDef {
  key: CatalogSortKey;
  labelZh: string;
  labelEn: string;
  quickLabelZh?: string;
  quickLabelEn?: string;
}

export interface CatalogSortGroupDef {
  groupZh: string;
  groupEn: string;
  options: readonly CatalogSortOptionDef[];
}

export const CATALOG_SORT_GROUPS: readonly CatalogSortGroupDef[] = [
  {
    groupZh: '馆藏与综合指标',
    groupEn: 'Collection & Overall',
    options: [
      { key: 'acquired', labelZh: '排序：收录时间', labelEn: 'Sort: Collected Order', quickLabelZh: '收录', quickLabelEn: 'Collected' },
      { key: 'score', labelZh: '排序：综合评分与稀有度', labelEn: 'Sort: Score & Rarity', quickLabelZh: '评分', quickLabelEn: 'Score' },
      { key: 'peak_axis', labelZh: '排序：单项最高排名', labelEn: 'Sort: Best Axis Rank', quickLabelZh: '巅峰排名', quickLabelEn: 'Top Rank' },
      { key: 'tags', labelZh: '排序：演化特征词条', labelEn: 'Sort: Adaptation Tags', quickLabelZh: '词条', quickLabelEn: 'Tags' },
      { key: 'fav_first', labelZh: '排序：星标典藏优先', labelEn: 'Sort: ★ Favorites First' },
      { key: 'species_id', labelZh: '排序：物种档案编号 (#)', labelEn: 'Sort: Specimen ID (#)' },
      { key: 'name', labelZh: '排序：物种名称 (拼音/A–Z)', labelEn: 'Sort: Common Name (A–Z)' },
      { key: 'binomial', labelZh: '排序：拉丁学名 (A–Z)', labelEn: 'Sort: Binomial (A–Z)' },
    ],
  },
  {
    groupZh: '地质年代与埋藏',
    groupEn: 'Deep Time & Taphonomy',
    options: [
      { key: 'age', labelZh: '排序：首次出现年代 (FAD)', labelEn: 'Sort: First Appearance (FAD)', quickLabelZh: '年代', quickLabelEn: 'Age' },
      { key: 'lad', labelZh: '排序：现存与灭绝年代 (LAD)', labelEn: 'Sort: Survival / Extinction (LAD)' },
      { key: 'duration', labelZh: '排序：演化延续时长 (Myr)', labelEn: 'Sort: Lineage Span (Myr)', quickLabelZh: '延续', quickLabelEn: 'Span' },
      { key: 'grade', labelZh: '排序：保存完整度 (G0–G4)', labelEn: 'Sort: Grade (G0–G4)', quickLabelZh: '完整度', quickLabelEn: 'Grade' },
    ],
  },
  {
    groupZh: '六维古生物属性排名',
    groupEn: '6 Paleobiology Axes (Rank)',
    options: [
      { key: 'size', labelZh: '六维：生物体积 (体型)', labelEn: 'Axis 1: Biovolume (Size)', quickLabelZh: '体型', quickLabelEn: 'Size' },
      { key: 'pres_rank', labelZh: '六维：埋藏保真度排名', labelEn: 'Axis 3: Preservation Rank' },
      { key: 'abundance', labelZh: '六维：古地理丰度排名', labelEn: 'Axis 4: Abundance Rank' },
      { key: 'ecospace', labelZh: '六维：生态空间阶梯排名', labelEn: 'Axis 5: Ecospace Rank' },
      { key: 'distinct', labelZh: '六维：演化独特性排名', labelEn: 'Axis 6: Distinctiveness Rank', quickLabelZh: '独特性', quickLabelEn: 'Distinct' },
    ],
  },
  {
    groupZh: '演化分类与地理区',
    groupEn: 'Taxonomy & Outcrop Region',
    options: [
      { key: 'clade', labelZh: '分组：演化支系分类', labelEn: 'Group: Taxonomic Clade' },
      { key: 'region', labelZh: '分组：现代出露地理区', labelEn: 'Group: Outcrop Region' },
    ],
  },
];

export const ALL_CATALOG_SORT_KEYS: readonly CatalogSortKey[] = CATALOG_SORT_GROUPS.flatMap(g =>
  g.options.map(o => o.key)
);

export const QUICK_SORT_OPTIONS: readonly CatalogSortOptionDef[] = CATALOG_SORT_GROUPS.flatMap(g =>
  g.options.filter(o => Boolean(o.quickLabelEn))
);

const MORPHOGROUP_INDEX = new Map<string, number>();
const MORPHOGROUP_EN_NAME = new Map<string, string>();
MORPHOGROUPS.forEach((mg, idx) => {
  MORPHOGROUP_INDEX.set(mg.code, idx);
  MORPHOGROUP_EN_NAME.set(mg.code, mg.name);
});

export function isValidCatalogSortKey(val: string | null | undefined): val is CatalogSortKey {
  return Boolean(val && (ALL_CATALOG_SORT_KEYS as readonly string[]).includes(val));
}

export function formatCompactRank(rank: number, zh: boolean): string {
  if (!Number.isFinite(rank) || rank <= 0) return '—';
  if (rank < 10_000) return rank.toLocaleString();
  if (zh) {
    if (rank >= 100_000_000) return `${Number((rank / 100_000_000).toFixed(2))}亿`;
    return `${Number((rank / 10_000).toFixed(rank >= 1_000_000 ? 0 : 1))}万`;
  }
  if (rank >= 1_000_000_000) return `${Number((rank / 1_000_000_000).toFixed(2))}B`;
  if (rank >= 1_000_000) return `${Number((rank / 1_000_000).toFixed(rank >= 10_000_000 ? 0 : 1))}M`;
  return `${Number((rank / 1_000).toFixed(rank >= 100_000 ? 0 : 1))}k`;
}

function bestAxisEntry(c: SpecimenCard): { idx: number; rank: number; score: number; key: string; name: string } {
  let bestIdx = 0;
  let bestRank = Infinity;
  for (let i = 0; i < c.axes.length; i++) {
    const r = c.axes[i].rank;
    if (r < bestRank) {
      bestRank = r;
      bestIdx = i;
    }
  }
  const ax = c.axes[bestIdx];
  return {
    idx: bestIdx,
    rank: ax ? ax.rank : 5_000_000_000,
    score: ax ? ax.score : 0,
    key: ax ? ax.key : 'biovolume',
    name: ax ? ax.name : 'Biovolume',
  };
}

function bestTagRank(c: SpecimenCard): number {
  if (c.tags.length === 0) return Infinity;
  let best = Infinity;
  for (const t of c.tags) {
    if (t.rank < best) best = t.rank;
  }
  return best;
}

export function getSortDirectionLabel(sortKey: CatalogSortKey, asc: boolean, zh: boolean): string {
  switch (sortKey) {
    case 'acquired':
      return asc ? (zh ? '↑ 最早收录' : '↑ Earliest') : zh ? '↓ 最新收录' : '↓ Newest';
    case 'age':
      return asc ? (zh ? '↑ 最年轻层位' : '↑ Youngest') : zh ? '↓ 最古老层位' : '↓ Oldest';
    case 'lad':
      return asc ? (zh ? '↑ 最古老灭绝' : '↑ Oldest Extinct') : zh ? '↓ 现存 / 最晚' : '↓ Extant / Latest';
    case 'species_id':
      return asc ? (zh ? '↑ 编号大 → 小' : '↑ High ID → #1') : zh ? '↓ #1 → 编号大' : '↓ #1 → High ID';
    case 'name':
      return asc ? (zh ? '↑ 名称逆序' : '↑ Z → A') : zh ? '↓ 拼音 / A→Z' : '↓ A → Z';
    case 'binomial':
      return asc ? '↑ Z → A' : '↓ A → Z';
    case 'clade':
    case 'region':
      return asc ? (zh ? '↑ 分组逆序' : '↑ Reverse Group') : zh ? '↓ 按序分组' : '↓ Grouped Order';
    case 'fav_first':
      return asc ? (zh ? '↑ 非星标优先' : '↑ Unstarred First') : zh ? '↓ ★ 星标置顶' : '↓ ★ Starred First';
    case 'grade':
      return asc ? '↑ G0 → G4' : '↓ G4 → G0';
    case 'peak_axis':
    case 'size':
    case 'pres_rank':
    case 'abundance':
    case 'ecospace':
    case 'distinct':
      return asc ? (zh ? '↑ 排名靠后优先' : '↑ Low → Top #1') : zh ? '↓ 巅峰 #1 优先' : '↓ Top #1 → Low';
    case 'tags':
      return asc ? (zh ? '↑ 词条最少' : '↑ Fewest Tags') : zh ? '↓ 词条最多' : '↓ Most Tags';
    case 'duration':
      return asc ? (zh ? '↑ 延续最短' : '↑ Shortest Span') : zh ? '↓ 延续最久' : '↓ Longest Span';
    case 'score':
    default:
      return asc ? (zh ? '↑ 低 → 高' : '↑ Low → High') : zh ? '↓ 高 → 低' : '↓ High → Low';
  }
}

export function sortCatalogSpecimens(
  cards: readonly SpecimenCard[],
  sortKey: CatalogSortKey,
  asc: boolean,
  lang: Lang,
  isFavorite: (key: string) => boolean = () => false
): SpecimenCard[] {
  const list = [...cards];
  if (sortKey === 'acquired') {
    if (asc) list.reverse();
    return list;
  }

  const dir = asc ? -1 : 1;
  const scoreTie = (a: SpecimenCard, b: SpecimenCard): number =>
    (b.tier - a.tier) || (b.score - a.score) || (a.cardX - b.cardX) || (a.speciesId - b.speciesId);

  if (sortKey === 'name') {
    const nameCache = new Map<string, string>();
    const getName = (c: SpecimenCard): string => {
      let n = nameCache.get(c.key);
      if (n === undefined) {
        const loc = lang === 'zh' ? localizeSpecimen(c, 'zh') : c;
        n = (loc.commonName || loc.binomial).trim();
        nameCache.set(c.key, n);
      }
      return n;
    };
    const locale = lang === 'zh' ? 'zh-CN' : 'en';
    list.sort((a, b) => dir * (getName(a).localeCompare(getName(b), locale) || scoreTie(a, b)));
    return list;
  }

  list.sort((a, b) => {
    switch (sortKey) {
      case 'score':
        return dir * scoreTie(a, b);
      case 'peak_axis': {
        const ba = bestAxisEntry(a);
        const bb = bestAxisEntry(b);
        return dir * ((ba.rank - bb.rank) || scoreTie(a, b));
      }
      case 'tags':
        return (
          dir *
          ((b.tags.length - a.tags.length) ||
            (bestTagRank(a) - bestTagRank(b)) ||
            scoreTie(a, b))
        );
      case 'fav_first': {
        const fa = isFavorite(a.key) ? 1 : 0;
        const fb = isFavorite(b.key) ? 1 : 0;
        return dir * ((fb - fa) || scoreTie(a, b));
      }
      case 'species_id':
        return dir * ((a.speciesId - b.speciesId) || (b.grade - a.grade));
      case 'binomial':
        return dir * (a.binomial.localeCompare(b.binomial, 'en') || scoreTie(a, b));
      case 'age':
        return dir * ((b.fadMa - a.fadMa) || scoreTie(a, b));
      case 'lad': {
        const ea = a.extinct ? 1 : 0;
        const eb = b.extinct ? 1 : 0;
        return dir * ((ea - eb) || (a.ladMa - b.ladMa) || scoreTie(a, b));
      }
      case 'duration':
        return (
          dir *
          ((b.durationMyr - a.durationMyr) ||
            ((a.axes[1]?.rank ?? 5e9) - (b.axes[1]?.rank ?? 5e9)) ||
            scoreTie(a, b))
        );
      case 'grade':
        return (
          dir *
          ((b.grade - a.grade) ||
            ((a.axes[2]?.rank ?? 5e9) - (b.axes[2]?.rank ?? 5e9)) ||
            scoreTie(a, b))
        );
      case 'size':
        return dir * (((a.axes[0]?.rank ?? 5e9) - (b.axes[0]?.rank ?? 5e9)) || scoreTie(a, b));
      case 'pres_rank':
        return dir * (((a.axes[2]?.rank ?? 5e9) - (b.axes[2]?.rank ?? 5e9)) || scoreTie(a, b));
      case 'abundance':
        return dir * (((a.axes[3]?.rank ?? 5e9) - (b.axes[3]?.rank ?? 5e9)) || scoreTie(a, b));
      case 'ecospace':
        return dir * (((a.axes[4]?.rank ?? 5e9) - (b.axes[4]?.rank ?? 5e9)) || scoreTie(a, b));
      case 'distinct':
        return dir * (((a.axes[5]?.rank ?? 5e9) - (b.axes[5]?.rank ?? 5e9)) || scoreTie(a, b));
      case 'clade': {
        const ca = MORPHOGROUP_INDEX.get(a.morphogroup) ?? 999;
        const cb = MORPHOGROUP_INDEX.get(b.morphogroup) ?? 999;
        return dir * ((ca - cb) || scoreTie(a, b));
      }
      case 'region':
        return dir * ((a.regionIndex - b.regionIndex) || scoreTie(a, b));
      default:
        return dir * scoreTie(a, b);
    }
  });

  return list;
}

// Returns a concise localized metric callout for Plate Grid cards when sorting by a specific dimension
export function formatActiveSortBadge(rawCard: SpecimenCard, localizedCard: SpecimenCard, sortKey: CatalogSortKey, lang: Lang): string | null {
  const zh = lang === 'zh';
  switch (sortKey) {
    case 'acquired':
    case 'score':
    case 'grade':
    case 'fav_first':
    case 'name':
    case 'binomial':
      return null; // Already prominent on the card header/title
    case 'peak_axis': {
      const best = bestAxisEntry(rawCard);
      const axShort = zh ? (AXIS_NAMES_ZH[best.key]?.short ?? best.name) : best.name;
      return `🏆 ${axShort} #${formatCompactRank(best.rank, zh)} (${best.score})`;
    }
    case 'tags': {
      if (localizedCard.tags.length === 0) return zh ? '✦ 0 演化词条' : '✦ 0 Tags';
      const top = localizedCard.tags[0];
      return zh
        ? `✦ ${localizedCard.tags.length} 词条 · ${top.tierKey} ${top.name}`
        : `✦ ${localizedCard.tags.length} Tag${localizedCard.tags.length > 1 ? 's' : ''} · ${top.tierKey} ${top.name}`;
    }
    case 'species_id':
      return `#${rawCard.speciesId.toLocaleString()}`;
    case 'age':
      return zh ? `⏳ 首现 ${formatMaZh(rawCard.fadMa)}` : `⏳ FAD ${formatMaEn(rawCard.fadMa)}`;
    case 'lad':
      return !rawCard.extinct
        ? zh
          ? '🌿 现存延续至今'
          : '🌿 Extant Today'
        : zh
        ? `† 末现 ${formatMaZh(rawCard.ladMa)}`
        : `† LAD ${formatMaEn(rawCard.ladMa)}`;
    case 'duration':
      return `⏳ ${zh ? formatMyrZh(rawCard.durationMyr) : `${rawCard.durationMyr} Myr`} · #${formatCompactRank(rawCard.axes[1]?.rank ?? 0, zh)}`;
    case 'size':
      return `📏 ${localizedCard.physicalSize} · #${formatCompactRank(rawCard.axes[0]?.rank ?? 0, zh)}`;
    case 'pres_rank':
      return `🪨 ${zh ? '埋藏' : 'Pres.'} ${rawCard.axes[2]?.score ?? 0} · #${formatCompactRank(rawCard.axes[2]?.rank ?? 0, zh)}`;
    case 'abundance':
      return `🌐 ${localizedCard.abundanceLabel} · #${formatCompactRank(rawCard.axes[3]?.rank ?? 0, zh)}`;
    case 'ecospace':
      return `⚡ ${localizedCard.ecospace[2]} · #${formatCompactRank(rawCard.axes[4]?.rank ?? 0, zh)}`;
    case 'distinct':
      return `🧬 ${zh ? '独特性' : 'Distinct'} ${rawCard.axes[5]?.score ?? 0} · #${formatCompactRank(rawCard.axes[5]?.rank ?? 0, zh)}`;
    case 'clade': {
      const mgName = zh
        ? MORPHOGROUP_ZH[rawCard.morphogroup]?.name ?? rawCard.morphogroup
        : MORPHOGROUP_EN_NAME.get(rawCard.morphogroup) ?? rawCard.morphogroup;
      return `🌿 ${mgName}`;
    }
    case 'region':
      return `📍 ${localizedCard.regionName}`;
    default:
      return null;
  }
}
