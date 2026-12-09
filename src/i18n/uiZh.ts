import type { PackKindDef, ShelfTier } from '../engine/packs.ts';
import type { TrophyTrackDef } from '../state/trophies.ts';
import { REGIONS_ZH, type Lang } from './paleoZh.ts';

export const SHELF_NAME_ZH: Record<ShelfTier, string> = {
  normal: '常规露头',
  blue: '富集矿脉',
  purple: '特异埋藏',
  gold: '晶洞秘宝',
};

export const CUP_GRADE_NAMES_ZH: readonly string[] = [
  '石英奖杯',
  '蓝铜奖杯',
  '紫晶奖杯',
  '琥珀奖杯',
  '斑彩奖杯',
];

export const PACK_ZH: Record<string, { name: string; subtitle: string }> = {
  // Core & Rarity Boosters
  talus:      { name: '野外坡积结核', subtitle: '显生宙混合露头碎石结核' },
  rareCore:   { name: '富集层位岩芯', subtitle: '保底产出 R（稀有）及以上化石标本' },
  superCore:  { name: '特异埋藏页岩板', subtitle: '保底产出 SR（超稀有）及以上高保真标本' },
  megaCrate:  { name: '十连科考岩芯箱', subtitle: '一次劈开 10 件保底 R+ 野外标本' },
  goldGeode:  { name: '含金紫晶晶洞', subtitle: '保底产出 SSR 或 UR 传世级奇珍' },
  holotype:   { name: '正模标本金库岩板', subtitle: '百分百产出 PBDB 真实命名经典正模种' },
  famous:     { name: '博物馆专著标本包', subtitle: '产出 PBDB 真实命名代表物种（R–UR）' },
  eponym:     { name: '模式新种献名岩核', subtitle: '以你的姓氏拉丁化命名一件全新发现物种！' },

  // 8 Famous Lagerstatten & Lithology Windows
  amber:      { name: '含虫化石琥珀原石', subtitle: '白垩纪–始新世三维树脂生物包体' },
  burgess:    { name: '寒武纪黑色页岩板', subtitle: '伯吉斯与澄江型软躯体动物群窗口' },
  mazon:      { name: '马宗溪菱铁矿结核', subtitle: '石炭纪冰川三角洲铁石结核群落' },
  solnhofen:  { name: '索伦霍芬石印灰岩', subtitle: '侏罗纪高盐潟湖飞羽生物与菊石' },
  jehol:      { name: '热河火山凝灰岩板', subtitle: '白垩纪带羽恐龙、早期鸟类与古湖生物' },
  chert:      { name: '前寒武–泥盆纪燧石', subtitle: '硅化太古微生物席与最早登陆维管植物' },
  bonebed:    { name: '河流相巨兽尸骨层', subtitle: '大陆恐龙、合弓纲兽类与古生代盾皮鱼' },
  asphalt:    { name: '沥青坑与冻土岩芯', subtitle: '新生代冰期猛犸冻土与天然沥青陷阱' },

  // 8 Clade & Ecological Guild Packs
  trilobites: { name: '三叶虫富集岩板', subtitle: '跨越寒武纪至二叠纪的三叶虫演化支' },
  ammonites:  { name: '菊石缝合线结核', subtitle: '泥盆纪至白垩纪盘卷与直壳头足类' },
  dinosaurs:  { name: '主龙类红砂岩块', subtitle: '非鸟恐龙、翼龙与中生代鸟翼类' },
  synapsids:  { name: '合弓纲与古兽基质', subtitle: '盘龙类、兽孔目与新生代哺乳动物' },
  oceans:     { name: '远洋顶级掠食岩板', subtitle: '鱼龙、沧龙、巨鲨与泥盆纪邓氏鱼类' },
  paleobot:   { name: '煤核与古植物蕨叶板', subtitle: '四亿两千万年石松、真蕨与裸子森林' },
  reefs:      { name: '远古生物礁灰岩', subtitle: '珊瑚、海绵、海百合与腕足动物造礁群落' },
  micro:      { name: '微体古生物钻井岩芯', subtitle: '放射虫、有孔虫（纺锤虫）与叠层石' },

  // 5 Broad Era Packs
  precamb:    { name: '前寒武纪克拉通岩芯', subtitle: '40–5.39 亿年前：太古宙至埃迪卡拉纪' },
  earlyPal:   { name: '早古生代海相岩板', subtitle: '寒武纪–泥盆纪生命大爆发与登陆先锋' },
  latePal:    { name: '晚古生代煤系与礁岩', subtitle: '石炭纪–二叠纪巨型沼泽森林与盘古大陆' },
  mesozoic:   { name: '中生代红层岩块', subtitle: '三叠纪–白垩纪爬行动物与菊石时代' },
  cenozoicP:  { name: '新生代盆地岩芯', subtitle: '6600 万年以来哺乳动物与显花昆虫时代' },

  // 22 Expanded World Lagerstätten, Clade & Taphonomy Specialty Packs
  chengjiang:      { name: '澄江帽天山泥页岩', subtitle: '5.18 亿年前云南海口鱼与寒武纪软躯体群落' },
  fezouata:        { name: '费祖瓦塔极地泥板结核', subtitle: '奥陶纪巨型滤食奇虾、三叶虫与笔石群' },
  rhynie:          { name: '莱尼热泉硅华燧石', subtitle: '泥盆纪细胞级三维早期陆生植物、巨菌与节肢类' },
  hunsruck:        { name: '洪斯吕克黄铁矿板岩', subtitle: '泥盆纪金色黄铁矿化海百合、三叶虫与甲胄鱼' },
  gogo:            { name: '戈戈生物礁酸溶结核', subtitle: '西澳三维未压扁泥盆纪披甲盾皮鱼与肉鳍鱼' },
  tetrapodLanding: { name: '四足动物登陆岩芯', subtitle: '泥盆纪–二叠纪鱼石螈、引螈与笠头螈两栖类' },
  graptolites:     { name: '笔石与牙形石带页岩', subtitle: '浮游音叉笔石群落、牙形石齿器与无颌甲胄鱼' },
  bryozoans:       { name: '窗格苔藓虫与小壳灰岩', subtitle: '阿基米德螺旋苔藓虫、窗格扇叶与寒武纪小壳' },
  fungiPack:       { name: '古真菌与地衣硅质核', subtitle: '泥盆纪八米原杉菌巨柱、古菌丝体与琥珀伞菌' },
  posidonia:       { name: '霍尔茨马登沥青油页岩', subtitle: '侏罗纪胎生鱼龙、十八米浮木海百合与菊石' },
  morrison:        { name: '莫里森组河道砂岩块', subtitle: '晚侏罗世剑龙、梁龙、异特龙与泛滥平原生态' },
  hellCreek:       { name: '地狱溪白垩末界线岩块', subtitle: '大灭绝前夜三角龙、霸王龙与甲龙共生层位' },
  gobiDune:        { name: '戈壁风成红砂岩板', subtitle: '孵卵窃蛋龙蛋窝、伶盗龙与一米巨爪镰刀龙' },
  westernSeaway:   { name: '西部内陆海道白垩岩', subtitle: '长颈薄板龙、四米帝龟与白垩纪顶级沧龙' },
  armoredHerbi:    { name: '饰头与装甲恐龙结核', subtitle: '盾颈角龙、背板剑龙与三维木乃伊结节龙' },
  turtlesCrocs:    { name: '古龟鳖与披甲鳄形岩板', subtitle: '半甲齿龟、海生巨龟与噬恐龙十米恐鳄' },
  messel:          { name: '梅塞尔玛珥湖油页岩', subtitle: '始新世带毛晕灵长类、古鸟类与金属色甲虫' },
  patagoniaIso:    { name: '巴塔哥尼亚孤岛巨兽岩块', subtitle: '南美骇鸟、象级大地懒与披甲雕齿兽群落' },
  ichnoPack:       { name: '遗迹学：足迹·蛋窝·粪化石板', subtitle: '恐龙行迹板、成窝化石蛋、海底潜穴与螺旋粪化石' },
  pyriteNodule:    { name: '含金黄铁矿交代结核', subtitle: '愚人金三维置换三叶虫鳃足、菊石与海百合冠' },
  lazarusVault:    { name: '演化停滞活化石秘匣', subtitle: '穿越五次大灭绝的矛尾鱼、舌形贝、银杏与水杉' },
  screenWash:      { name: '8× 微体化石酸洗富集筛', subtitle: '单次筛出 8 件放射虫、有孔虫、牙形石与微兽齿' },

  // 4 Modern & Near-Modern Biosphere Expansion Packs
  modernBio:         { name: '现代生物圈生态核', subtitle: '现存野生动物、参天古木与全新世延续物种' },
  anthropocene:      { name: '人类起源与人类世岩板', subtitle: '现代智人、古人类演化支系与伴生群落' },
  modernOcean:       { name: '现代深海与珊瑚礁岩芯', subtitle: '蓝鲸、大白鲨、大王乌贼与印太活体珊瑚礁' },
  holoceneSubfossil: { name: '全新世泥炭与洞穴亚化石包', subtitle: '近现代海岛、溶洞与泥炭沼泽亚化石记录' },
  wingedSkies:       { name: '苍穹之翼：翼龙·飞鸟·翼手包', subtitle: '神龙翼龙、猛禽海鸟、鸣禽与回声定位蝙蝠' },
  squamateScaled:    { name: '鳞甲与巨蟒：蛇蜥·沧龙岩芯', subtitle: '泰坦巨蟒、沧龙、巨蜥、喙头蜥与鳄形类' },
  arthropodMatrix:   { name: '蛛形·虾蟹与昆虫微界包', subtitle: '蜘蛛、蝎子、十足目虾蟹、蝶蛾与甲虫' },
  botanicalGarden:   { name: '远古植物园：繁花·红杉·真菌板', subtitle: '显花被子植物、巨杉银杏、苏铁与古真菌' },
};

// Add 10 Regional Bedrock Packs dynamically
REGIONS_ZH.forEach((rZh, ri) => {
  PACK_ZH[`reg_${ri}`] = {
    name: `${rZh}基岩露头`,
    subtitle: `采自${rZh}经典含化石沉积盆地`,
  };
});

export function localizePackKind(kind: PackKindDef, lang: Lang): { name: string; subtitle: string; shelfLabel: string } {
  if (lang === 'en') {
    return {
      name: kind.name,
      subtitle: kind.subtitle,
      shelfLabel: kind.shelf.toUpperCase(),
    };
  }
  const zh = PACK_ZH[kind.id];
  return {
    name: zh?.name ?? kind.name,
    subtitle: zh?.subtitle ?? kind.subtitle,
    shelfLabel: SHELF_NAME_ZH[kind.shelf],
  };
}

export const TROPHY_ZH: Record<string, { name: string; desc: string; unit: string }> = {
  field_geologist:     { name: '野外地质队员', desc: '在露头工作台劈开沉积岩结核与岩芯', unit: '枚结核' },
  curator:             { name: '自然博物馆馆长', desc: '在地层目录中收录不重复的化石标本图版', unit: '件标本' },
  stratigrapher:       { name: '地层学宗师', desc: '提升你的地层岩芯勘探等级', unit: '级' },
  rare_seam:           { name: '富矿层勘探家', desc: '收录稀有（R）及以上品级的古生物标本', unit: '件 R+' },
  super_rare:          { name: '超稀有发掘者', desc: '收录超稀有（SR）及以上品级的化石图版', unit: '件 SR+' },
  ultra_rare:          { name: '传世奇珍猎手', desc: '收录珍稀特异（SSR）或正模绝品（UR）标本', unit: '件 SSR+' },
  holotype_ur:         { name: '亿里挑一绝品', desc: '发掘正模级 UR（前千万分之一）殿堂级化石', unit: '件 UR' },
  full_column:         { name: '跨梯度稀有度剖面', desc: '跨越多个不同稀有度梯度收录化石标本', unit: '档品级' },
  holotype_fellow:     { name: 'PBDB 正模院士', desc: '收集古生物学数据库（PBDB）真实命名的经典代表物种', unit: '种正模' },
  living_fossils:      { name: '现代生物圈与活化石', desc: '收录延续至现代地球生物圈的现存物种与“活化石”谱系', unit: '支现存种' },
  konservat_hunter:    { name: '特异埋藏化石库猎人', desc: '发掘 4 级软躯体印痕、碳质薄膜或三维琥珀标本', unit: '件 4级' },
  articulated_prep:    { name: '关节骨架清修师', desc: '发掘 3 级及以上关节相连完整骨架或快速掩埋岩板', unit: '件 3级+' },
  amber_entomologist:  { name: '琥珀古昆虫学家', desc: '收录封存于远古树脂化石琥珀中的生物包体', unit: '枚包体' },
  precambrian_dawn:    { name: '太古克拉通探险家', desc: '收集前寒武纪（40–5.39 亿年前）早期生命化石', unit: '件标本' },
  cambrian_explosion:  { name: '古生代沧海桑田', desc: '收集古生代（寒武纪至二叠纪）海陆生物化石', unit: '件标本' },
  mesozoic_era:        { name: '爬行动物时代', desc: '收集中生代（三叠纪、侏罗纪、白垩纪）化石标本', unit: '件标本' },
  cenozoic_era:        { name: '哺乳与昆虫新纪元', desc: '收集新生代（6600 万年前至更新世）化石标本', unit: '件标本' },
  all_eras:            { name: '跨越四十亿年年表', desc: '跨越不同国际地质年代区间发掘化石记录', unit: '个纪/代' },
  global_correlation:  { name: '全球生物地层对比', desc: '跨越全球各大洲现代露头产区采集化石标本', unit: '大产区' },
  trilobite_guild:     { name: '三叶虫分类专家', desc: '收集寒武纪及后寒武纪各目三叶虫标本', unit: '件三叶虫' },
  cephalopod_suture:   { name: '菊石与鹦鹉螺秘库', desc: '收集盘卷菊石、直角石与箭石类头足纲标本', unit: '件头足类' },
  dinosauria:          { name: '主龙类古生物学家', desc: '收集非鸟恐龙、翼龙与中生代早期鸟类标本', unit: '件主龙类' },
  synapsida:           { name: '合弓纲演化支研究者', desc: '收集盘龙类、兽孔目及新生代哺乳动物标本', unit: '件合弓类' },
  paleobotanist:       { name: '古植物标本馆长', desc: '收集陆生维管植物、煤核与叶片压型化石', unit: '件古植物' },
  micropaleo:          { name: '微体古生物镜检师', desc: '收集放射虫、有孔虫（纺锤虫）与微生物叠层石', unit: '件微体' },
  big_five_witness:    { name: '大灭绝地层见证者', desc: '收录直接终结于全球重大生物灭绝事件（†）的物种', unit: '个绝灭种' },
  megafauna:           { name: '柯普法则巨兽志', desc: '收录生物体积轴得分 ≥ 100 的庞然巨物', unit: '件巨兽' },
  immortal_range:      { name: '超长延限广适种', desc: '收录在地层记录中延续 ≥ 1500 万年的长寿物种', unit: '个长寿种' },
  eponym_author:       { name: '分类命名新种作者', desc: '通过献名岩核发表以个人或同仁命名的 sp. nov. 新种', unit: '次献名' },
  lithology_sampler:   { name: '全球岩相采集谱', desc: '开启不同种类的地质结核与专题标本包', unit: '类岩包' },
  hot_hand:            { name: '富矿高产探槽', desc: '连续开出稀有（R+）及以上化石而未中断的最高连击', unit: '连出' },
  barren_shale:        { name: '贫化石页岩苦行', desc: '连续敲出常规层位（N）普通碎片的最高耐性纪录', unit: '连普通' },
  geode_cracker:       { name: '紫晶晶洞破壁人', desc: '开启由地层岩芯充能升级获得的等级晶洞宝箱', unit: '枚晶洞' },
  field_camp:          { name: '野外补给站常客', desc: '在野外露头补给站领取免费轮换结核与坡积石补给', unit: '次补给' },
  monograph_press:     { name: '古生物专著出版人', desc: '导出或分享带有 12×12 二进制印章的标本图版 PNG', unit: '张图版' },
  fellowship_exchange: { name: '同行学术标本交换', desc: '扫码或输入口令收录同行分享的标本印章', unit: '枚印章' },
  ichno_detective:     { name: '远古行为遗迹神探', desc: '收录恐龙足迹行迹、成窝化石蛋、潜穴与磷酸盐粪化石', unit: '件遗迹' },
  water_to_land:       { name: '登陆先锋与铁甲爬行', desc: '收录基干四足类、离片椎两栖类、古龟鳖与鳄形类标本', unit: '件标本' },
};

export function localizeTrophyTrack(track: TrophyTrackDef, lang: Lang): { name: string; desc: string; unit: string } {
  if (lang === 'en') return { name: track.name, desc: track.desc, unit: track.unit };
  return TROPHY_ZH[track.id] ?? { name: track.name, desc: track.desc, unit: track.unit };
}
