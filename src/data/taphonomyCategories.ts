import type { LithStyle, SpecimenCard } from './types.ts';
import { ERA_ZH, localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';

export type MatrixCategoryId = LithStyle;

export type SkeletalCategoryId =
  | 'apatite'
  | 'calcite'
  | 'aragonite'
  | 'silica'
  | 'chitin'
  | 'phytorganic'
  | 'unmineralized';

export type MaterialCategoryId =
  | 'amber_inclusion'
  | 'soft_lagerstatte'
  | 'articulated_skeleton'
  | 'intact_shell_skull'
  | 'isolated_bone_valve'
  | 'teeth_spines_micro'
  | 'trace_egg_coprolite';

export interface PropertyCategoryMeta<T extends string = string> {
  id: T;
  icon: string;
  nameEn: string;
  nameZh: string;
  shortEn: string;
  shortZh: string;
  descEn: string;
  descZh: string;
  searchKeywords: string; // Extra synonyms in EN & ZH to boost search recall
}

export const HOST_MATRIX_CATEGORIES: readonly PropertyCategoryMeta<MatrixCategoryId>[] = [
  {
    id: 'limestone',
    icon: '🪨',
    nameEn: 'Carbonate Limestone & Dolostone',
    nameZh: '碳酸盐灰岩与白云岩',
    shortEn: 'Limestone / Dolostone',
    shortZh: '灰岩 / 白云岩',
    descEn: 'Warm-shelf bioclastic packstones, reef framestones, and early-diagenetic carbonate concretions.',
    descZh: '浅海生物碎屑灰岩、生物礁灰岩、微晶白云岩与早成岩碳酸盐结核。',
    searchKeywords: 'limestone dolostone dolomite marl carbonate packstone grainstone 灰岩 石灰岩 白云岩 泥灰岩 碳酸盐',
  },
  {
    id: 'blackShale',
    icon: '🌑',
    nameEn: 'Anoxic Black Shale & Pyritic Slate',
    nameZh: '缺氧黑色页岩与板岩',
    shortEn: 'Black Shale / Slate',
    shortZh: '黑色页岩 / 板岩',
    descEn: 'Dysoxic deep-shelf aluminosilicate mudstones, oil shales, and Burgess/Hunsrück-type slates.',
    descZh: '贫氧–缺氧深水铝硅酸盐泥页岩、沥青质油页岩与黄铁矿化板岩。',
    searchKeywords: 'black shale mudstone slate oil shale aluminosilicate 页岩 黑色页岩 泥页岩 板岩 油页岩 泥岩',
  },
  {
    id: 'sandstone',
    icon: '🏜',
    nameEn: 'Siliciclastic Sandstone & Siltstone',
    nameZh: '陆源碎屑砂岩与粉砂岩',
    shortEn: 'Sandstone / Siltstone',
    shortZh: '砂岩 / 粉砂岩',
    descEn: 'Fluvial point-bar sands, eolian redbeds, deltaic siltstones, and Ediacaran quartzose beds.',
    descZh: '河流相交错层砂岩、干旱陆相红层、三角洲粉砂岩与石英砂岩。',
    searchKeywords: 'sandstone siltstone redbed quartzite fluvial eolian 砂岩 粉砂岩 红砂岩 石英砂岩 陆相红层',
  },
  {
    id: 'chalk',
    icon: '🐚',
    nameEn: 'Pelagic Chalk, Marl & Plattenkalk',
    nameZh: '远洋白垩、硅藻土与石印灰岩',
    shortEn: 'Chalk / Plattenkalk',
    shortZh: '白垩 / 石印灰岩',
    descEn: 'Coccolith pelagic chalks, lithographic lagoonal Plattenkalk, and upwelling diatomites.',
    descZh: '颗石藻远洋白垩岩、索伦霍芬微晶石印板状灰岩与上升流硅藻土。',
    searchKeywords: 'chalk plattenkalk lithographic diatomite coccolith 白垩 白垩岩 石印灰岩 板状灰岩 硅藻土',
  },
  {
    id: 'siderite',
    icon: '🧲',
    nameEn: 'Siderite, Phosphorite & Ironstone',
    nameZh: '菱铁矿结核、磷块岩与含铁建造',
    shortEn: 'Siderite / Ironstone',
    shortZh: '菱铁矿 / 铁磷结核',
    descEn: 'Mazon-type FeCO3 nodules, Banded Iron Formations (BIF), and phosphatic concretions.',
    descZh: '自生菱铁矿（FeCO3）结核、条带状含铁建造（BIF）与磷酸盐结核。',
    searchKeywords: 'siderite ironstone bif phosphorite concretion feco3 菱铁矿 铁质 含铁建造 磷块岩 磷酸盐 结核',
  },
  {
    id: 'coal',
    icon: '🌿',
    nameEn: 'Coal-Measure & Carbonaceous Shale',
    nameZh: '含煤岩系与富碳泥页岩',
    shortEn: 'Coal / Carbonaceous',
    shortZh: '含煤页岩 / 煤核',
    descEn: 'Swamp-forest peat roof shales, coal balls, and organic-rich claystones.',
    descZh: '沼泽森林煤核、含煤顶板页岩、凝灰质含煤粉砂岩与富碳黏土岩。',
    searchKeywords: 'coal peat carbonaceous claystone mire 煤 煤核 含煤 泥炭 碳质页岩 富碳',
  },
  {
    id: 'chert',
    icon: '🔮',
    nameEn: 'Hydrothermal & Stromatolitic Chert',
    nameZh: '热液与纹层状硅质燧石',
    shortEn: 'Siliceous Chert',
    shortZh: '硅质燧石 / 碧玉',
    descEn: 'Microcrystalline silica sinters (Rhynie) and Precambrian carbonaceous banded cherts.',
    descZh: '莱尼热液硅华葡萄状燧石与前寒武纪富碳条带状黑色燧石。',
    searchKeywords: 'chert flint sinter silica silicified 燧石 硅质 硅华 碧玉 条带状燧石',
  },
  {
    id: 'amber',
    icon: '🍯',
    nameEn: 'Fossil Conifer Resin (Amber)',
    nameZh: '化石针叶树树脂（琥珀）',
    shortEn: 'Amber Resin',
    shortZh: '琥珀树脂',
    descEn: 'Polymerized terpenoid kauri and pine resins preserving 3D terrestrial micro-ecosystems.',
    descZh: '聚合萜烯类南洋杉与松科树脂，三维定格陆生微体与昆虫群落。',
    searchKeywords: 'amber resin burmite baltic kauri 琥珀 树脂 缅甸琥珀 波罗的海琥珀 克钦琥珀',
  },
  {
    id: 'asphalt',
    icon: '🦣',
    nameEn: 'Bituminous Tar Seep & Permafrost',
    nameZh: '天然沥青砂与多年冻土',
    shortEn: 'Tar / Permafrost',
    shortZh: '沥青坑 / 冻土',
    descEn: 'Pleistocene hydrocarbon asphalt traps (La Brea) and Siberian Yedoma ice-wedge permafrost.',
    descZh: '更新世天然沥青渗漏陷阱（拉布雷亚）与西伯利亚耶多玛多年冻土层。',
    searchKeywords: 'asphalt tar bitumen permafrost yedoma loess ice 沥青 沥青坑 冻土 多年冻土 黄土 冰缘',
  },
];

export const SKELETAL_PHASE_CATEGORIES: readonly PropertyCategoryMeta<SkeletalCategoryId>[] = [
  {
    id: 'apatite',
    icon: '🦴',
    nameEn: 'Calcium Phosphate · Bone, Enamel & Apatite',
    nameZh: '磷酸钙矿物相（骨骼 · 牙釉质 · 磷灰石）',
    shortEn: 'Bone / Enamel / Apatite',
    shortZh: '磷酸盐（骨/齿/磷灰石）',
    descEn: 'Vertebrate hydroxyapatite bone, fluorapatite shark enameloid, ivory, and organophosphatic shells/spines.',
    descZh: '脊椎动物羟基磷灰石骨骼、氟磷灰石鲨齿珐琅质、象牙及几丁磷灰石壳刺。',
    searchKeywords: 'bone hydroxyapatite fluorapatite enamel enameloid dentine ivory cartilage organophosphatic phosphate 骨 骨骼 牙釉质 珐琅质 齿质 羟基磷灰石 氟磷灰石 磷酸盐 象牙 软骨 椎骨',
  },
  {
    id: 'calcite',
    icon: '💎',
    nameEn: 'Calcitic Carbonate · Low/High-Mg Calcite',
    nameZh: '方解石碳酸盐相（低镁 / 高镁方解石）',
    shortEn: 'Calcite (Low/High-Mg)',
    shortZh: '方解石相（壳/棘皮/三叶虫）',
    descEn: 'Stable low-Mg calcite shells (brachiopods, trilobites, rugose corals, forams) and high-Mg echinoderm stereom.',
    descZh: '高稳定性低镁方解石（腕足类、三叶虫、四射珊瑚、有孔虫）与棘皮动物高镁方解石立体网骨。',
    searchKeywords: 'calcite calcitic stereom carbonate micritic 方解石 低镁方解石 高镁方解石 碳酸盐 立体网骨',
  },
  {
    id: 'aragonite',
    icon: '🐚',
    nameEn: 'Aragonitic & Bimineralic Nacreous Conch',
    nameZh: '文石（霰石）与珍珠质复合贝壳相',
    shortEn: 'Aragonite / Nacre',
    shortZh: '文石 / 珍珠质相',
    descEn: 'Molluscan crossed-lamellar aragonite, cephalopod nacreous phragmocones, and scleractinian aragonite.',
    descZh: '软体动物交错片状文石、头足类虹彩珍珠层气壳与六射石珊瑚球粒文石。',
    searchKeywords: 'aragonite aragonitic nacre nacreous ammolite conch phragmocone 文石 霰石 珍珠层 珍珠质 斑彩 螺壳 气壳',
  },
  {
    id: 'silica',
    icon: '❄',
    nameEn: 'Biogenic Silica · Amorphous Opal-A',
    nameZh: '生物硅质相（非晶质蛋白石骨针与格架）',
    shortEn: 'Opal-A Silica',
    shortZh: '生物蛋白石硅质相',
    descEn: 'Siliceous radiolarian cortical lattices and hexactinellid glass-sponge megasclere frameworks.',
    descZh: '多囊虫放射虫镂空硅质壳与六放玻璃海绵蛋白石（Opal-A）骨针网格。',
    searchKeywords: 'opal silica opaline siliceous spicule radiolarian 蛋白石 硅质 骨针 玻璃海绵 硅质骨针',
  },
  {
    id: 'chitin',
    icon: '🦂',
    nameEn: 'Chitinous, Collagenous & Hyphal Cuticle',
    nameZh: '几丁质、笔石胶原周皮与真菌菌丝壁相',
    shortEn: 'Chitin / Collagen / Hyphae',
    shortZh: '几丁质 / 笔石周皮 / 菌丝',
    descEn: 'Cross-linked arthropod exoskeletons, fungal chitin-glucan cell walls, and graptolite peridermal collagen.',
    descZh: '昆虫与海蝎几丁质外骨骼、真菌几丁质–葡聚糖菌丝壁，以及笔石半索胶原周皮。',
    searchKeywords: 'chitin chitinous sclerotized tergite arthropod cuticle hyphal glucan peridermal collagen graptolite 几丁质 甲壳素 角质 外骨骼 背甲 翅脉 菌丝 真菌 胶原 笔石周皮',
  },
  {
    id: 'phytorganic',
    icon: '🌲',
    nameEn: 'Phytorganic · Lignin, Cutin, Sporopollenin & Kerogen',
    nameZh: '植物与原核有机大分子相（木质素 · 角质 · 干酪根）',
    shortEn: 'Lignin / Cutin / Kerogen',
    shortZh: '木质素 / 孢粉素 / 干酪根',
    descEn: 'Recalcitrant plant polymers (woody tracheid lignin, waxy leaf cutin, spores) and Precambrian kerogen.',
    descZh: '抗降解植物生物大分子（管胞木质素、叶片蜡质角质层、孢粉素）与前寒武纪干酪根有机壁。',
    searchKeywords: 'lignin cutin sporopollenin xylem wood bark kerogen carbonaceous 木质素 孢粉素 角质层 管胞 硅化木 树皮 干酪根 有机质',
  },
  {
    id: 'unmineralized',
    icon: '🪼',
    nameEn: 'Unmineralized Labile Soft Tissue',
    nameZh: '非矿化软躯体与柔韧表皮相',
    shortEn: 'Soft Unmineralized',
    shortZh: '无矿化纯软躯体',
    descEn: 'Entirely biomineral-free organisms (Ediacaran vendobionts, Opabinia, Tully Monster) preserved only via Lagerstätten.',
    descZh: '完全不含矿化硬体的软躯体生物（埃迪卡拉生物群、欧巴宾海蝎、塔利怪物），仅见于特异埋藏。',
    searchKeywords: 'unmineralized soft tissue quilted soft-bodied cholesteroid 软躯体 未矿化 无矿化 软组织 绗缝表皮',
  },
];

export const MATERIAL_CATEGORIES: readonly PropertyCategoryMeta<MaterialCategoryId>[] = [
  {
    id: 'amber_inclusion',
    icon: '🍯',
    nameEn: '3D Translucent Amber Bioinclusions',
    nameZh: '三维透明琥珀生物包体',
    shortEn: '3D Amber Inclusion',
    shortZh: '三维琥珀包体',
    descEn: 'Whole small organisms, wings, and setae suspended in 3D transparent fossil resin.',
    descZh: '完好封存于透明琥珀树脂中的三维立体虫体、纤毛与微体生态细节。',
    searchKeywords: 'amber bioinclusion resin translucent 琥珀包体 生物包体 三维透明琥珀',
  },
  {
    id: 'soft_lagerstatte',
    icon: '✨',
    nameEn: 'Soft-Tissue Films, Plumage & Pyritized Anatomy',
    nameZh: '特异埋藏软组织、羽衣与黄铁矿化结构',
    shortEn: 'Soft Tissue / Plumage (G4)',
    shortZh: '软组织 / 羽毛 / 黄铁矿化',
    descEn: 'Konservat-Lagerstätte preservation of feathers, melanosomes, skin outlines, gill limbs, ink sacs, and cellular filaments.',
    descZh: '特异埋藏留存的飞羽黑素体、皮毛轮廓、黄铁矿化附肢管足、墨囊、胃容物与细胞级气孔。',
    searchKeywords: 'soft-tissue pyritized plumage feathers melanosome pelage ink sac death-mask cellular 软组织 羽毛 飞羽 黑素体 皮毛 黄铁矿化 墨囊 胃容物 软躯体',
  },
  {
    id: 'articulated_skeleton',
    icon: '🦕',
    nameEn: 'Articulated Skeletons, Whole Carapaces & Colony Slabs',
    nameZh: '关节相连完整骨架、全虫板与原位群落',
    shortEn: 'Articulated Skeleton / Slab (G3)',
    shortZh: '关节相连骨架 / 群落板',
    descEn: 'Rapid-obrution articulated vertebrate skeletons, enrolled trilobites, whole fronds, and life-position reef/shell clusters.',
    descZh: '快速掩埋的关节相连脊椎骨架、卷曲三叶虫、全虫岩板、整株海百合与原位生物礁群落。',
    searchKeywords: 'articulated skeleton slab cluster colony meadow enrolled battlefield 关节相连 完整骨架 全鱼 全虫 群落 生物礁 卷曲',
  },
  {
    id: 'intact_shell_skull',
    icon: '🐚',
    nameEn: 'Intact Shells, 3D Steinkerns, Skulls & Petrified Trunks',
    nameZh: '完整壳体、三维内核模、头骨与硅化树干',
    shortEn: 'Intact Shell / Skull / Trunk (G2)',
    shortZh: '完整壳体 / 内核模 / 头骨 / 树干',
    descEn: 'Complete bivalve/brachiopod/ammonite conchs, internal steinkerns, 3D crania, and permineralized wood trunks.',
    descZh: '完整闭合贝壳与菊石气壳、三维内核模、脑颅头骨盾甲与硅化年轮木质树干。',
    searchKeywords: 'intact complete shell test steinkern skull neurocranium syncranium phragmocone trunk wood 完整壳体 内核模 头骨 脑颅 气壳 硅化木 树干 背甲',
  },
  {
    id: 'isolated_bone_valve',
    icon: '🦴',
    nameEn: 'Disarticulated Bones, Single Valves, Molts & Pinnules',
    nameZh: '离散单件骨骼、单瓣贝壳、蜕壳与羽片',
    shortEn: 'Single Bone / Valve / Leaf (G1)',
    shortZh: '离散骨骼 / 单瓣壳 / 羽片',
    descEn: 'Wave- or current-sorted femora, vertebrae, jaws, single shell valves, arthropod exuviae, and plant leaves.',
    descZh: '水流分选的离散椎骨股骨、下颌骨、单瓣贝壳、三叶虫蜕壳胸节、昆虫翅印痕与植物羽片。',
    searchKeywords: 'disarticulated valve femur vertebra dentary jaw molt exuvial pinnule wing 离散 单瓣 股骨 椎骨 下颌 蜕壳 羽片 前翅',
  },
  {
    id: 'teeth_spines_micro',
    icon: '🦷',
    nameEn: 'Isolated Teeth, Spines, Spores & Diagnostic Micro-Shards',
    nameZh: '散落齿冠、棘刺、微体孢粉与鉴定级残片',
    shortEn: 'Teeth / Spines / Micro (G0)',
    shortZh: '散落牙齿 / 棘刺 / 微体残片',
    descEn: 'Serrated shark/theropod tooth crowns, mammal molars, echinoid spines, crinoid columnals, spores, and micro-shards.',
    descZh: '脱落鲨齿与兽脚类锯齿冠、多尖臼齿、海胆棘刺、海百合茎板、箭石鞘、孢粉与微体残片。',
    searchKeywords: 'tooth teeth crown molar spine columnal rostrum aptychus spore grain shard fragment 牙齿 齿冠 臼齿 棘刺 壳刺 茎板 箭石 孢粉 骨针 残片 微体',
  },
  {
    id: 'trace_egg_coprolite',
    icon: '👣',
    nameEn: 'Trace Trackways, Fossil Egg Clutches & Bromalites',
    nameZh: '遗迹足迹行迹、化石蛋窝与螺旋粪化石',
    shortEn: 'Trackways / Eggs / Coprolites',
    shortZh: '足迹 / 恐龙蛋 / 粪化石',
    descEn: 'In-situ vertebrate trackways, marine spreiten burrows, dinosaur egg clutches, and phosphatic coprolites.',
    descZh: '原位保存的恐龙与四足动物行迹、海底觅食潜穴、成窝恐龙蛋及含骨屑磷酸盐螺旋粪化石。',
    searchKeywords: 'trackway footprint ichnofossil burrow spreiten egg clutch eggshell ootaxa coprolite bromalite 足迹 行迹 脚印 潜穴 遗迹 遗迹化石 恐龙蛋 蛋壳 蛋窝 胚胎 粪化石',
  },
];

const MATRIX_MAP = new Map(HOST_MATRIX_CATEGORIES.map(c => [c.id, c]));
const SKELETAL_MAP = new Map(SKELETAL_PHASE_CATEGORIES.map(c => [c.id, c]));
const MATERIAL_MAP = new Map(MATERIAL_CATEGORIES.map(c => [c.id, c]));

export function classifyHostMatrix(card: SpecimenCard): MatrixCategoryId {
  return MATRIX_MAP.has(card.lithStyle) ? card.lithStyle : 'limestone';
}

export function classifySkeletalPhase(card: SpecimenCard): SkeletalCategoryId {
  const m = card.mineralogy.toLowerCase();

  // 1. Unmineralized soft tissue (Ediacaran, Opabinia, Tullimonstrum)
  if (
    m.includes('entirely unmineralized') ||
    m.includes('entirely soft') ||
    m.includes('soft quilted') ||
    m.includes('quilted cuticle') ||
    m.includes('cholesterol-bearing')
  ) {
    return 'unmineralized';
  }

  // 2. Phytorganic (Plant lignin/cutin/sporopollenin/wood & Precambrian kerogenous/carbonaceous ribbons)
  if (
    m.includes('lignin') ||
    m.includes('xylem') ||
    m.includes('sporopollenin') ||
    m.includes('waxy cutin') ||
    m.includes('waxy cuticle') ||
    m.includes('periderm bark') ||
    m.includes('permineralized wood') ||
    m.includes('kerogenous') ||
    m.includes('carbonaceous megascopic')
  ) {
    return 'phytorganic';
  }

  // 3. Phosphatic (Vertebrate bone/enamel/dentine/cartilage/ivory + organophosphatic shells/spines)
  if (
    m.includes('bone') ||
    m.includes('apatite') ||
    m.includes('enamel') ||
    m.includes('dentine') ||
    m.includes('ivory') ||
    m.includes('vertebra') ||
    m.includes('cosmoid') ||
    m.includes('organophosphat') ||
    m.includes('phosphatic spine')
  ) {
    return 'apatite';
  }

  // 4. Chitinous, Collagenous & Hyphal Cuticle (Insects, Chelicerates, Radiodonts, Fungi, Graptolites)
  if (m.includes('chitin') || m.includes('sclerotized cuticle') || m.includes('peridermal collagen')) {
    return 'chitin';
  }

  // 5. Biogenic Opal-A Silica (Radiolarians & Glass Sponges)
  if (m.includes('opal') || m.includes('silica')) {
    return 'silica';
  }

  // 6. Aragonite & Nacreous Shells (Scleractinian corals, Bivalves, Gastropods, Ammonoids, Nautiloids)
  if (m.includes('aragonit') || m.includes('nacre')) {
    return 'aragonite';
  }

  // 7. Calcitic Carbonate (Forams, Rugose/Tabulate Corals, Brachiopods, Trilobites, Echinoderms, Stromatolites)
  return 'calcite';
}

export function classifyMaterial(card: SpecimenCard): MaterialCategoryId {
  const el = card.specimenElement.toLowerCase();
  if (card.morphogroup === 'ichnofossil') {
    return 'trace_egg_coprolite';
  }
  if (card.lithStyle === 'amber' || el.includes('amber')) {
    return 'amber_inclusion';
  }
  if (card.grade === 4) {
    return 'soft_lagerstatte';
  }
  if (card.grade === 3) {
    return 'articulated_skeleton';
  }
  if (card.grade === 2) {
    return 'intact_shell_skull';
  }
  if (card.grade === 1) {
    return 'isolated_bone_valve';
  }
  return 'teeth_spines_micro';
}

export function getMatrixMeta(id: MatrixCategoryId): PropertyCategoryMeta<MatrixCategoryId> {
  return MATRIX_MAP.get(id)!;
}

export function getSkeletalMeta(id: SkeletalCategoryId): PropertyCategoryMeta<SkeletalCategoryId> {
  return SKELETAL_MAP.get(id)!;
}

export function getMaterialMeta(id: MaterialCategoryId): PropertyCategoryMeta<MaterialCategoryId> {
  return MATERIAL_MAP.get(id)!;
}

// Cached full-text bilingual search index (covers 100% of English + Simplified Chinese fields & category synonyms!)
const searchIndexCache = new Map<string, string>();

export function getSpecimenBilingualSearchText(card: SpecimenCard): string {
  const cached = searchIndexCache.get(card.key);
  if (cached !== undefined) return cached;

  const cz = localizeSpecimen(card, 'zh');
  const matCat = getMatrixMeta(classifyHostMatrix(card));
  const skelCat = getSkeletalMeta(classifySkeletalPhase(card));
  const elemCat = getMaterialMeta(classifyMaterial(card));

  const parts = [
    card.binomial,
    String(card.speciesId),
    card.authority,
    cz.authority,
    card.commonName ?? '',
    cz.commonName ?? '',
    card.breadcrumb,
    cz.breadcrumb,
    card.era,
    ERA_ZH[card.era] ?? '',
    card.period,
    cz.period,
    card.stage,
    cz.stage,
    card.paleoLocality,
    cz.paleoLocality,
    card.modernOutcrop,
    cz.modernOutcrop,
    card.regionName,
    cz.regionName,
    // Host Matrix (EN + ZH + Category + Synonyms)
    card.lithology,
    cz.lithology,
    card.lithStyle,
    matCat.nameEn,
    matCat.nameZh,
    matCat.searchKeywords,
    // Skeletal Phase (EN + ZH + Category + Synonyms)
    card.mineralogy,
    cz.mineralogy,
    skelCat.nameEn,
    skelCat.nameZh,
    skelCat.searchKeywords,
    // Material & Preservation Grade (EN + ZH + Category + Synonyms)
    card.specimenElement,
    cz.specimenElement,
    card.gradeLabel,
    cz.gradeLabel,
    `g${card.grade}`,
    elemCat.nameEn,
    elemCat.nameZh,
    elemCat.searchKeywords,
    // Ecology, Size, Fate & Adaptation Tags
    card.physicalSize,
    cz.physicalSize,
    card.ecospace.join(' '),
    cz.ecospace.join(' '),
    card.abundanceLabel,
    cz.abundanceLabel,
    card.extinctionFate,
    cz.extinctionFate,
    card.tags.map(t => `${t.name} ${t.desc ?? ''}`).join(' '),
    cz.tags.map(t => `${t.name} ${t.desc ?? ''}`).join(' '),
  ];

  const fullText = parts.join(' ').toLowerCase();
  searchIndexCache.set(card.key, fullText);
  return fullText;
}

export function formatHighlightedProperty(
  card: SpecimenCard,
  dimension: 'matrix' | 'skeletal' | 'material',
  lang: Lang
): string {
  const loc = localizeSpecimen(card, lang);
  if (dimension === 'matrix') return loc.lithology;
  if (dimension === 'skeletal') return loc.mineralogy;
  return loc.specimenElement;
}
