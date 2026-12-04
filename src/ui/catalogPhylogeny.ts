import type { SpecimenCard } from '../data/types.ts';
import { localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelSpecimen } from '../visuals/pixelSpecimen.ts';

export interface PhyloNodeDef {
  id: string;
  nameEn: string;
  nameZh: string;
  synapomorphyEn?: string;
  synapomorphyZh?: string;
  matchTokens?: string[]; // Leaf clade tokens matched against card.breadcrumb (English)
  children?: PhyloNodeDef[];
}

// Monophyletic Cladogram of Deep-Time Life covering 100% of procedural subclades & curated PBDB holotypes
export const PHYLO_TREE: PhyloNodeDef = {
  id: 'root_life',
  nameEn: 'Cellular Life (LUCA)',
  nameZh: '细胞生命总树 (LUCA)',
  synapomorphyEn: 'Lipid Bilayer & Universal Genetic Code (~4.0 Ga)',
  synapomorphyZh: '脂质双分子膜与通用遗传密码 (~40亿年前)',
  children: [
    {
      id: 'phy_cyano',
      nameEn: 'Cyanobacteria (Stromatolites & Trichomes)',
      nameZh: '蓝细菌门（叠层石与太古丝状菌）',
      synapomorphyEn: 'Photosystem II Oxygenic Photosynthesis',
      synapomorphyZh: '光系统 II 产氧光合作用',
      matchTokens: ['Cyanobacteria'],
    },
    {
      id: 'clade_eukarya',
      nameEn: 'Eukaryota',
      nameZh: '真核生物域',
      synapomorphyEn: 'Nucleus & Endosymbiotic Mitochondria',
      synapomorphyZh: '细胞核与线粒体内共生',
      children: [
        {
          id: 'clade_archaeplastida',
          nameEn: 'Archaeplastida (Green Lineage)',
          nameZh: '原始色素体植物界',
          synapomorphyEn: 'Primary Photosynthetic Plastids',
          synapomorphyZh: '初级内共生叶绿体',
          children: [
            {
              id: 'phy_chloro',
              nameEn: 'Chlorophyta (Proterozoic Macroalgae)',
              nameZh: '绿藻门（元古宙卷曲藻类）',
              matchTokens: ['Chlorophyta'],
            },
            {
              id: 'clade_tracheophyta',
              nameEn: 'Tracheophyta (Vascular Land Plants)',
              nameZh: '维管植物门',
              synapomorphyEn: 'Lignified Water-Conducting Tracheids & Cuticle',
              synapomorphyZh: '木质化输水管胞与陆生角质层',
              children: [
                {
                  id: 'phy_rhynio',
                  nameEn: 'Cooksoniopsida & Rhyniopsida (Stem Tracheophytes)',
                  nameZh: '库克逊蕨纲与莱尼蕨纲（早期裸蕨）',
                  matchTokens: ['Cooksoniopsida', 'Rhyniopsida'],
                },
                {
                  id: 'phy_lycop',
                  nameEn: 'Lycopsida (Scale-Trees & Clubmosses)',
                  nameZh: '石松纲（鳞木目乔木石松）',
                  matchTokens: ['Lycopsida'],
                },
                {
                  id: 'clade_euphyllophyta',
                  nameEn: 'Euphyllophyta (Ferns, Horsetails & Seed Plants)',
                  nameZh: '真叶植物支系',
                  synapomorphyEn: 'Megaphyllous Leaves & Pseudomonopodial Branching',
                  synapomorphyZh: '大型叶脉分化与假单轴分枝',
                  children: [
                    {
                      id: 'phy_spheno',
                      nameEn: 'Sphenopsida (Calamites & Horsetails)',
                      nameZh: '楔叶纲（芦木与轮叶木贼）',
                      matchTokens: ['Sphenopsida'],
                    },
                    {
                      id: 'phy_fern',
                      nameEn: 'Polypodiopsida (True Ferns)',
                      nameZh: '真蕨纲（合囊蕨与羽叶真蕨）',
                      matchTokens: ['Polypodiopsida'],
                    },
                    {
                      id: 'clade_spermatophyta',
                      nameEn: 'Spermatophyta (Seed Plants)',
                      nameZh: '种子植物超纲',
                      synapomorphyEn: 'Integumented Ovules & Seed Habit',
                      synapomorphyZh: '珠被包被胚珠与种子习性',
                      children: [
                        {
                          id: 'phy_pteridosperm',
                          nameEn: 'Pteridospermopsida & Ginkgoopsida (Seed-Ferns & Ginkgos)',
                          nameZh: '种子蕨纲与银杏纲（舌羊齿/银杏）',
                          matchTokens: ['Pteridospermopsida', 'Ginkgoopsida'],
                        },
                        {
                          id: 'phy_cycad',
                          nameEn: 'Cycadopsida (Cycads & Foliage)',
                          nameZh: '苏铁纲',
                          matchTokens: ['Cycadopsida'],
                        },
                        {
                          id: 'phy_pinop',
                          nameEn: 'Pinopsida (Conifers & Secondary Wood)',
                          nameZh: '松柏纲（针叶林与硅化木）',
                          matchTokens: ['Pinopsida'],
                        },
                        {
                          id: 'phy_angio',
                          nameEn: 'Magnoliopsida (Flowering Angiosperms)',
                          nameZh: '木兰纲（显花被子植物）',
                          synapomorphyEn: 'Enclosed Carpels & Double Fertilization',
                          synapomorphyZh: '心皮包被与双受精作用',
                          matchTokens: ['Magnoliopsida'],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'clade_retaria',
          nameEn: 'SAR · Retaria (mineralized Microplankton)',
          nameZh: 'SAR 超群 · 网足门（微体骨骼原生生物）',
          synapomorphyEn: 'Reticulopodia / Axopodial Pseudopods',
          synapomorphyZh: '颗粒网状伪足与轴足细胞骨架',
          children: [
            {
              id: 'phy_radio',
              nameEn: 'Polycystinea (Siliceous Radiolarians)',
              nameZh: '多囊虫纲（硅质放射虫）',
              matchTokens: ['Polycystinea'],
            },
            {
              id: 'phy_foram',
              nameEn: 'Foraminifera (Fusulinids, Rotaliids & Globigerinids)',
              nameZh: '有孔虫总纲（纺锤虫/货币虫/浮游抱球虫）',
              matchTokens: ['Tubothalamea', 'Globothalamea'],
            },
          ],
        },
        {
          id: 'clade_metazoa',
          nameEn: 'Metazoa (Animalia)',
          nameZh: '后生动物界（动物界）',
          synapomorphyEn: 'Collagenous Extracellular Matrix & Cholesteroids',
          synapomorphyZh: '胶原蛋白细胞外基质与动物胆甾烷',
          children: [
            {
              id: 'phy_ediacara',
              nameEn: 'Petalonamae & Proarticulata (Ediacaran Biota)',
              nameZh: '叶状体门与前分节动物门（埃迪卡拉生物群）',
              matchTokens: ['Petalonamae', 'Proarticulata'],
            },
            {
              id: 'phy_porifera',
              nameEn: 'Porifera (Archaeocyaths, Glass Sponges & Stromatoporoids)',
              nameZh: '多孔动物门（古杯/六放海绵/层孔虫）',
              matchTokens: ['Porifera'],
            },
            {
              id: 'clade_eumetazoa',
              nameEn: 'Eumetazoa',
              nameZh: '真后生动物支系',
              synapomorphyEn: 'True Epithelia, Germ Layers & Synaptic Neurons',
              synapomorphyZh: '真上皮胚层与突触神经网络',
              children: [
                {
                  id: 'phy_cnidaria',
                  nameEn: 'Cnidaria · Anthozoa (Tabulate, Rugose & Stony Corals)',
                  nameZh: '刺胞动物门 · 珊瑚纲（床板/四射/六射石珊瑚）',
                  matchTokens: ['Cnidaria'],
                },
                {
                  id: 'clade_bilateria',
                  nameEn: 'Bilateria (Triploblastic Animals)',
                  nameZh: '两侧对称动物支系',
                  synapomorphyEn: 'Anteroposterior Hox Axis & Mesoderm',
                  synapomorphyZh: '前后体轴 Hox 基因簇与三胚层',
                  children: [
                    {
                      id: 'phy_problematica',
                      nameEn: 'Bilateria Incertae Sedis (Tully Monster)',
                      nameZh: '两侧对称动物疑难门类（塔利怪物科）',
                      matchTokens: ['Problematica'],
                    },
                    {
                      id: 'clade_protostomia',
                      nameEn: 'Protostomia',
                      nameZh: '原口动物超门',
                      children: [
                        {
                          id: 'clade_lophotrochozoa',
                          nameEn: 'Lophotrochozoa (Brachiopods & Mollusks)',
                          nameZh: '冠轮动物总门',
                          synapomorphyEn: 'Ciliated Lophophore or Trochophore Larva',
                          synapomorphyZh: '纤毛总担滤食器或担轮幼虫',
                          children: [
                            {
                              id: 'phy_brach',
                              nameEn: 'Brachiopoda (Lingulids, Productids & Spiriferids)',
                              nameZh: '腕足动物门（舌形贝/长身贝/石燕贝）',
                              matchTokens: ['Brachiopoda'],
                            },
                            {
                              id: 'clade_mollusca',
                              nameEn: 'Mollusca',
                              nameZh: '软体动物门',
                              synapomorphyEn: 'Calcareous Mantle Shell & Muscular Foot',
                              synapomorphyZh: '分泌贝壳外套膜、齿舌与肌肉足',
                              children: [
                                {
                                  id: 'phy_bivalve',
                                  nameEn: 'Bivalvia (Clams, Oysters & Scallops)',
                                  nameZh: '双壳纲（海扇目与异齿帘蛤目）',
                                  matchTokens: ['Bivalvia'],
                                },
                                {
                                  id: 'phy_gastro',
                                  nameEn: 'Gastropoda (Pleurotomariids & Caenogastropods)',
                                  nameZh: '腹足纲（古翁戎螺与新生腹足类）',
                                  matchTokens: ['Gastropoda'],
                                },
                                {
                                  id: 'phy_ceph',
                                  nameEn: 'Cephalopoda (Nautiloids, Belemnites & Ammonoids)',
                                  nameZh: '头足纲（直角石/箭石/棱菊石/齿菊石/真菊石）',
                                  matchTokens: ['Cephalopoda'],
                                },
                              ],
                            },
                          ],
                        },
                        {
                          id: 'clade_ecdysozoa',
                          nameEn: 'Ecdysozoa · Panarthropoda',
                          nameZh: '蜕皮动物总门 · 泛节肢动物',
                          synapomorphyEn: 'Cuticle Molting (Ecdysis) & Paired Appendages',
                          synapomorphyZh: '表皮周期蜕皮与成对分节附肢',
                          children: [
                            {
                              id: 'phy_dinocarid',
                              nameEn: 'Dinocaridida & Xenusia (Radiodonts & Lobopodians)',
                              nameZh: '恐虾纲与叶足动物（奇虾/欧巴宾海蝎/幻躯虫）',
                              matchTokens: ['Dinocaridida', 'Xenusia'],
                            },
                            {
                              id: 'phy_trilobita',
                              nameEn: 'Trilobita (Cambrian–Permian Trilobites)',
                              nameZh: '三叶虫纲（莱得利基/褶颊/镜眼/砑头虫目）',
                              matchTokens: ['Trilobita'],
                            },
                            {
                              id: 'phy_chelic_myria',
                              nameEn: 'Chelicerata & Myriapoda (Eurypterids & Giant Millipedes)',
                              nameZh: '螯肢亚门与多足亚门（板足鲎海蝎与节胸蜈蚣）',
                              matchTokens: ['Merostomata', 'Diplopoda'],
                            },
                            {
                              id: 'clade_pancrustacea',
                              nameEn: 'Pancrustacea (Crustaceans & Hexapods)',
                              nameZh: '泛甲壳动物演化支',
                              children: [
                                {
                                  id: 'phy_crust',
                                  nameEn: 'Malacostraca (Decapod Shrimps & Lobsters)',
                                  nameZh: '软甲纲（十足目虾蟹类）',
                                  matchTokens: ['Malacostraca'],
                                },
                                {
                                  id: 'phy_insect',
                                  nameEn: 'Insecta (Odonates, Beetles & Hymenopterans)',
                                  nameZh: '昆虫纲（蜻蜓/鞘翅甲虫/膜翅蜂蚁）',
                                  matchTokens: ['Insecta'],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                    {
                      id: 'clade_deuterostomia',
                      nameEn: 'Deuterostomia',
                      nameZh: '后口动物超门',
                      children: [
                        {
                          id: 'clade_echinoderm',
                          nameEn: 'Echinodermata',
                          nameZh: '棘皮动物门',
                          synapomorphyEn: 'Pentameral Calcite Stereom & Water-Vascular System',
                          synapomorphyZh: '五辐射方解石立体网骨与水管系统',
                          children: [
                            {
                              id: 'phy_crinoid',
                              nameEn: 'Crinoidea (Camerate & Articulate Sea-Lilies)',
                              nameZh: '海百合纲（双环与关节海百合）',
                              matchTokens: ['Crinoidea'],
                            },
                            {
                              id: 'phy_echinoid',
                              nameEn: 'Echinoidea (Cidaroid & Spatangoid Sea-Urchins)',
                              nameZh: '海胆纲（头帕目与心形海胆目）',
                              matchTokens: ['Echinoidea'],
                            },
                          ],
                        },
                        {
                          id: 'clade_vertebrata',
                          nameEn: 'Chordata · Gnathostomata (Jawed Vertebrates)',
                          nameZh: '脊索动物门 · 有颌脊椎动物',
                          synapomorphyEn: 'Mineralized Vertebrae, Neural Crest & Hinged Jaws',
                          synapomorphyZh: '矿化椎骨、神经嵴与上下颌关节',
                          children: [
                            {
                              id: 'phy_placoderm',
                              nameEn: 'Placodermi (Arthrodires & Antiarchs)',
                              nameZh: '盾皮鱼纲（节甲鱼目邓氏鱼与胴甲鱼目）',
                              matchTokens: ['Placodermi'],
                            },
                            {
                              id: 'phy_chondri',
                              nameEn: 'Chondrichthyes (Hybodonts, Eugeneodontids & Sharks)',
                              nameZh: '软骨鱼纲（弓鲛/旋齿鲨/鼠鲨目）',
                              matchTokens: ['Chondrichthyes'],
                            },
                            {
                              id: 'clade_osteichthyes',
                              nameEn: 'Osteichthyes (Bony Vertebrates)',
                              nameZh: '硬骨脊椎动物（硬骨鱼总纲及四足支系）',
                              synapomorphyEn: 'Endochondral Bone & Swim-Bladder / Lung Homolog',
                              synapomorphyZh: '软骨内成骨与肺/鳔同源呼吸囊',
                              children: [
                                {
                                  id: 'phy_actinop',
                                  nameEn: 'Actinopterygii (Ray-Finned Fishes)',
                                  nameZh: '辐鳍鱼纲（古鳕目与真骨鱼类）',
                                  matchTokens: ['Actinopterygii'],
                                },
                                {
                                  id: 'clade_sarcopterygii',
                                  nameEn: 'Sarcopterygii (Lobe-Fins & Tetrapods)',
                                  nameZh: '肉鳍鱼总纲（肉鳍鱼与陆生四足动物）',
                                  synapomorphyEn: 'Monobasal Articulated Limb/Fin Skeleton',
                                  synapomorphyZh: '单基节内骨骼附肢（肱骨/股骨同源）',
                                  children: [
                                    {
                                      id: 'phy_sarco_fish',
                                      nameEn: 'Actinistia & Stem-Tetrapodomorpha (Coelacanths & Tiktaalik)',
                                      nameZh: '腔棘鱼目、扇鳍鱼目与希望螈登陆过渡类',
                                      matchTokens: ['Sarcopterygii'],
                                    },
                                    {
                                      id: 'clade_amniota',
                                      nameEn: 'Tetrapoda · Amniota',
                                      nameZh: '四足超纲 · 羊膜动物演化支',
                                      synapomorphyEn: 'Five-Digited Limbs & Extraembryonic Amniotic Membranes',
                                      synapomorphyZh: '指/趾化四肢与陆生羊膜卵',
                                      children: [
                                        {
                                          id: 'clade_sauropsida',
                                          nameEn: 'Sauropsida (Reptiles, Dinosaurs & Birds)',
                                          nameZh: '蜥形纲（爬行类、恐龙与鸟类）',
                                          children: [
                                            {
                                              id: 'phy_marine_squam',
                                              nameEn: 'Ichthyosauria, Plesiosauria & Squamata (Marine Reptiles & Snakes)',
                                              nameZh: '鱼龙目、蛇颈龙目与有鳞目（沧龙/泰坦巨蟒）',
                                              matchTokens: ['Ichthyosauria', 'Plesiosauria', 'Squamata'],
                                            },
                                            {
                                              id: 'clade_archosauria',
                                              nameEn: 'Archosauria (Pterosaurs, Dinosaurs & Birds)',
                                              nameZh: '主龙形类',
                                              synapomorphyEn: 'Antorbital Fenestra & Pneumatized Sinuses',
                                              synapomorphyZh: '眶前窗与骨骼含气窦系统',
                                              children: [
                                                {
                                                  id: 'phy_ptero',
                                                  nameEn: 'Pterosauria (Winged Pterosaurs)',
                                                  nameZh: '翼龙目（鸟掌翼龙科与神龙翼龙科）',
                                                  matchTokens: ['Pterosauria'],
                                                },
                                                {
                                                  id: 'phy_ornith_sauro',
                                                  nameEn: 'Ornithischia & Sauropodomorpha (Herbivorous Dinosaurs)',
                                                  nameZh: '鸟臀目与蜥脚形类（鸭嘴龙/甲龙/泰坦巨龙）',
                                                  matchTokens: ['Ornithischia', 'Titanosauridae', 'Sauropoda'],
                                                },
                                                {
                                                  id: 'clade_theropoda_aves',
                                                  nameEn: 'Theropoda · Maniraptora (Theropods & Birds)',
                                                  nameZh: '兽脚亚目与鸟翼演化支',
                                                  synapomorphyEn: 'Furcula (Wishbone), Hollow Bones & Feathers',
                                                  synapomorphyZh: '叉骨、薄壁中空骨与羽毛演化',
                                                  children: [
                                                    {
                                                      id: 'phy_theropod',
                                                      nameEn: 'Non-Avian Theropoda (Carnivorous Dinosaurs)',
                                                      nameZh: '非鸟兽脚类恐龙（斑龙/异特龙/棘龙/驰龙/暴龙科）',
                                                      matchTokens: ['Megalosauridae', 'Theropoda'],
                                                    },
                                                    {
                                                      id: 'phy_aves',
                                                      nameEn: 'Avialae / Aves (Mesozoic & Cenozoic Birds)',
                                                      nameZh: '鸟纲（始祖鸟/中生代反鸟/新生代今鸟）',
                                                      matchTokens: ['Aves'],
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                        {
                                          id: 'clade_synapsida',
                                          nameEn: 'Synapsida (Stem-Mammals & Crown Mammals)',
                                          nameZh: '合弓纲（兽形纲）',
                                          synapomorphyEn: 'Single Temporal Fenestra & Differentiated Dentition',
                                          synapomorphyZh: '单一颞颥孔与异型齿分化',
                                          children: [
                                            {
                                              id: 'phy_stem_synap',
                                              nameEn: 'Pelycosauria & Non-Mammalian Therapsida',
                                              nameZh: '盘龙目与非哺乳兽孔类（异齿龙/水龙兽/犬齿兽）',
                                              matchTokens: ['Pelycosauria', 'Therapsida'],
                                            },
                                            {
                                              id: 'phy_mammalia',
                                              nameEn: 'Mammalia (Mesozoic & Cenozoic Mammals)',
                                              nameZh: '哺乳纲（多瘤齿兽/游走鲸/巨犀/剑齿虎/猛犸象）',
                                              synapomorphyEn: 'Three Middle-Ear Ossicles, Hair & Lactation',
                                              synapomorphyZh: '三块中耳听小骨、毛发与哺乳习性',
                                              matchTokens: ['Mammalia'],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const LEAF_NODES: PhyloNodeDef[] = [];
(function collectLeaves(node: PhyloNodeDef) {
  if (node.matchTokens && node.matchTokens.length > 0) {
    LEAF_NODES.push(node);
  }
  if (node.children) {
    for (const ch of node.children) collectLeaves(ch);
  }
})(PHYLO_TREE);

export function findPhylogenyLeafId(englishBreadcrumb: string): string | null {
  const parts = englishBreadcrumb.split(' · ').map(s => s.trim());
  // Match most specific rank token first (Family -> Order -> Class -> Phylum)
  for (let r = parts.length - 1; r >= 0; r--) {
    const tok = parts[r];
    for (const leaf of LEAF_NODES) {
      if (leaf.matchTokens!.includes(tok)) {
        return leaf.id;
      }
    }
  }
  return null;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface PhylogenyMountOpts {
  cards: SpecimenCard[]; // Raw (English-breadcrumb) filtered cards
  lang: Lang;
  isFavorite: (key: string) => boolean;
  onSelectCard: (card: SpecimenCard) => void;
}

// Persist collapsed node IDs & expanded overflow leaves across re-renders
const collapsedCladeIds = new Set<string>();
const expandedLeafIds = new Set<string>();

export function mountPhylogenyView(container: HTMLElement, opts: PhylogenyMountOpts): void {
  const { cards, lang } = opts;
  const zh = lang === 'zh';

  // Bucket cards by leaf clade ID
  const byLeaf = new Map<string, SpecimenCard[]>();
  for (const c of cards) {
    const leafId = findPhylogenyLeafId(c.breadcrumb) ?? 'phy_problematica';
    const list = byLeaf.get(leafId) ?? [];
    list.push(c);
    byLeaf.set(leafId, list);
  }

  // Recursive rollup counts & max rarity per internal clade
  interface CladeStats {
    count: number;
    maxTier: number;
    discoveredLeaves: number;
  }
  const statsMap = new Map<string, CladeStats>();

  const computeStats = (node: PhyloNodeDef): CladeStats => {
    if (!node.children || node.children.length === 0) {
      const list = byLeaf.get(node.id) ?? [];
      let maxTier = -1;
      for (const c of list) if (c.tier > maxTier) maxTier = c.tier;
      const st: CladeStats = {
        count: list.length,
        maxTier,
        discoveredLeaves: list.length > 0 ? 1 : 0,
      };
      statsMap.set(node.id, st);
      return st;
    }
    let count = 0;
    let maxTier = -1;
    let discoveredLeaves = 0;
    for (const ch of node.children) {
      const cs = computeStats(ch);
      count += cs.count;
      if (cs.maxTier > maxTier) maxTier = cs.maxTier;
      discoveredLeaves += cs.discoveredLeaves;
    }
    const st = { count, maxTier, discoveredLeaves };
    statsMap.set(node.id, st);
    return st;
  };

  const rootStats = computeStats(PHYLO_TREE);
  const canvasQueue: { id: string; card: SpecimenCard }[] = [];

  const renderNodeHtml = (node: PhyloNodeDef, depth: number): string => {
    const st = statsMap.get(node.id)!;
    // Only render discovered branches so the Tree of Life grows organically with endless discovery!
    if (st.count === 0) return '';

    const isLeaf = !node.children || node.children.length === 0;
    const isCollapsed = collapsedCladeIds.has(node.id);
    const title = zh ? node.nameZh : node.nameEn;
    const synap = zh ? node.synapomorphyZh : node.synapomorphyEn;

    if (isLeaf) {
      const leafCards = byLeaf.get(node.id) ?? [];
      const isLeafExpanded = expandedLeafIds.has(node.id);
      const shownCards = isLeafExpanded ? leafCards : leafCards.slice(0, 12);
      const overflow = leafCards.length - shownCards.length;

      return `
        <div class="phylo-branch ${isCollapsed ? 'is-collapsed' : ''}" data-depth="${depth}">
          <button type="button" class="phylo-leaf-bar" data-toggle-clade="${escapeHtml(node.id)}" aria-expanded="${!isCollapsed}">
            <div class="phylo-leaf-header">
              <div class="phylo-node-title-wrap">
                <span class="phylo-chev">${isCollapsed ? '▸' : '▾'}</span>
                <span class="phylo-leaf-dot tier-dot-${st.maxTier}"></span>
                <strong class="phylo-leaf-title">${escapeHtml(title)}</strong>
              </div>
              <span class="phylo-count-badge active">
                ${zh ? `${st.count} 件` : `${st.count} plate${st.count > 1 ? 's' : ''}`}
              </span>
            </div>
            ${synap ? `<div class="phylo-synap-line" title="${zh ? '关键演化共衍征' : 'Key Synapomorphy'}">✦ ${escapeHtml(synap)}</div>` : ''}
          </button>
          ${
            isCollapsed
              ? ''
              : `<div class="phylo-specimens-strip">
                  ${shownCards
                    .map(rawC => {
                      const loc = localizeSpecimen(rawC, lang);
                      const cid = `phy_cv_${canvasQueue.length}`;
                      canvasQueue.push({ id: cid, card: rawC });
                      return `
                        <button type="button" class="phylo-specimen-chip tier-border-${rawC.tier}" data-card-key="${escapeHtml(rawC.key)}">
                          <canvas class="pixel-canvas" data-phy-cv="${cid}"></canvas>
                          <div class="phylo-chip-meta">
                            <div class="phylo-chip-badges">
                              <span class="tier-${rawC.tier}" style="padding:1px 5px; font-weight:900;">${rawC.tierKey} ${rawC.score}</span>
                              <span>${rawC.fadMa} Ma ${opts.isFavorite(rawC.key) ? '★' : ''}</span>
                            </div>
                            <div class="phylo-chip-name">${rawC.extinct ? '† ' : ''}${escapeHtml(rawC.binomial)}</div>
                            ${zh && loc.commonName ? `<div class="phylo-chip-sub">${escapeHtml(loc.commonName)}</div>` : `<div class="phylo-chip-sub">${escapeHtml(loc.period)}</div>`}
                          </div>
                        </button>
                      `;
                    })
                    .join('')}
                  ${
                    overflow > 0
                      ? `<button type="button" class="px-btn phylo-overflow-note" data-expand-leaf="${escapeHtml(node.id)}">${
                          zh ? `+展开其余 ${overflow} 件同支系标本` : `+Show ${overflow} more in clade`
                        }</button>`
                      : ''
                  }
                </div>`
          }
        </div>
      `;
    }

    const childrenHtml = isCollapsed
      ? ''
      : node.children!.map(ch => renderNodeHtml(ch, depth + 1)).filter(Boolean).join('');

    return `
      <div class="phylo-clade ${depth === 0 ? 'phylo-root' : ''} ${depth >= 5 ? 'deep-clade' : ''}" data-depth="${depth}">
        <button type="button" class="phylo-clade-bar" data-toggle-clade="${escapeHtml(node.id)}">
          <div class="phylo-bar-top">
            <div class="phylo-node-title-wrap">
              <span class="phylo-chev">${isCollapsed ? '▸' : '▾'}</span>
              <strong class="phylo-clade-name">${escapeHtml(title)}</strong>
            </div>
            <div class="phylo-bar-counts">
              <span class="phylo-clade-progress">
                ${zh ? `已演化 ${st.discoveredLeaves} 支` : `${st.discoveredLeaves} lineage${st.discoveredLeaves > 1 ? 's' : ''}`}
              </span>
              <span class="phylo-count-badge active">${zh ? `${st.count} 件` : st.count}</span>
            </div>
          </div>
          ${synap ? `<div class="phylo-synap-line">◈ ${escapeHtml(synap)}</div>` : ''}
        </button>
        ${isCollapsed ? '' : `<div class="phylo-children">${childrenHtml}</div>`}
      </div>
    `;
  };

  const wrapper = document.createElement('section');
  wrapper.className = 'px-box phylo-container';
  wrapper.innerHTML = `
    <div class="section-head" style="margin-bottom:12px;">
      <div>
        <div class="section-title">
          ${
            zh
              ? `🌿 地球生命系统发育树 · 已发掘 ${rootStats.discoveredLeaves} 个演化支系（共 ${rootStats.count.toLocaleString()} 件标本）`
              : `🌿 Living Evolutionary Cladogram · ${rootStats.discoveredLeaves} Lineages Discovered (${rootStats.count.toLocaleString()} Plates)`
          }
        </div>
        <div class="section-sub">
          ${
            zh
              ? '随着新化石不断出土，未知的远古演化分支将在生命之树上自然萌发延展；节点标注关键演化共衍征（◈）。'
              : 'New branches sprout organically across the Tree of Life as you unearth unknown lineages from deep time.'
          }
        </div>
      </div>
      ${
        rootStats.count > 0
          ? `<div class="phylo-toolbar-btns">
              <button type="button" class="px-btn" data-role="expand-all">${zh ? '全部展开' : 'Expand All'}</button>
              <button type="button" class="px-btn" data-role="collapse-leaves">${zh ? '折叠标本卡' : 'Fold Cards'}</button>
              <button type="button" class="px-btn" data-role="collapse-sub">${zh ? '折叠次级分支' : 'Collapse Deep'}</button>
            </div>`
          : ''
      }
    </div>
    <div class="phylo-tree-scroll">
      ${
        rootStats.count > 0
          ? renderNodeHtml(PHYLO_TREE, 0)
          : `<div style="padding:28px 14px; text-align:center; color:var(--ink-2); font-size:14px;">
              ${
                zh
                  ? '当前筛选条件下暂无已点亮的演化分支——前往【露头台】劈开结核，唤醒第一株生命演化树吧！'
                  : 'No evolutionary branches match the current filter yet—cleave nodules on the Outcrop Bench to grow your Tree of Life!'
              }
            </div>`
      }
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(wrapper);

  // Paint specimen thumbnails
  const cardByKey = new Map<string, SpecimenCard>(cards.map(c => [c.key, c]));
  for (const item of canvasQueue) {
    const cv = wrapper.querySelector<HTMLCanvasElement>(`[data-phy-cv="${item.id}"]`);
    if (cv) paintPixelSpecimen(cv, item.card, 2);
  }

  // Events
  wrapper.querySelectorAll<HTMLButtonElement>('[data-toggle-clade]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      const id = btn.dataset.toggleClade!;
      if (collapsedCladeIds.has(id)) collapsedCladeIds.delete(id);
      else collapsedCladeIds.add(id);
      mountPhylogenyView(container, opts);
    });
  });

  wrapper.querySelector('[data-role="expand-all"]')?.addEventListener('click', () => {
    sfx.nav();
    collapsedCladeIds.clear();
    mountPhylogenyView(container, opts);
  });

  wrapper.querySelector('[data-role="collapse-leaves"]')?.addEventListener('click', () => {
    sfx.nav();
    collapsedCladeIds.clear();
    for (const lf of LEAF_NODES) {
      collapsedCladeIds.add(lf.id);
    }
    mountPhylogenyView(container, opts);
  });

  wrapper.querySelector('[data-role="collapse-sub"]')?.addEventListener('click', () => {
    sfx.nav();
    collapsedCladeIds.clear();
    const markDeep = (n: PhyloNodeDef, d: number) => {
      if (n.children && n.children.length > 0) {
        if (d >= 2) collapsedCladeIds.add(n.id);
        for (const c of n.children) markDeep(c, d + 1);
      }
    };
    markDeep(PHYLO_TREE, 0);
    mountPhylogenyView(container, opts);
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-expand-leaf]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      expandedLeafIds.add(btn.dataset.expandLeaf!);
      mountPhylogenyView(container, opts);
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
