import { EXPANDED_ZH_BY_ID } from '../data/curatedExpanded.ts';
import { INTERVALS } from '../data/epochs.ts';
import { FORMATIONS } from '../data/formations.ts';
import { CURATED_TAXONOMY, SUBCLADE_BY_ID } from '../data/taxonomy.ts';
import type { ClimateState, SpecimenCard } from '../data/types.ts';

export type Lang = 'en' | 'zh';

export const ERA_ZH: Record<string, string> = {
  Precambrian: '前寒武纪',
  Paleozoic: '古生代',
  Mesozoic: '中生代',
  Cenozoic: '新生代',
};

export const CLIMATE_ZH: Record<ClimateState, string> = {
  Icehouse: '冰室气候',
  Greenhouse: '温室气候',
  Hothouse: '极热温室',
};

export const REGIONS_ZH: readonly string[] = [
  '北美洲',
  '东亚',
  '欧洲',
  '南美洲',
  '中北亚欧大陆',
  '北非与黎凡特',
  '撒哈拉以南非洲',
  '南亚与东南亚',
  '大洋洲',
  '南极洲',
];

export const GRADE_LABELS_ZH: readonly string[] = [
  '0级 · 鉴定级微体化石 / 散落齿冠',
  '1级 · 离散单件骨骼 / 破损壳瓣',
  '2级 · 完整硬体 / 三维内核模',
  '3级 · 关节相连骨架 / 风暴快速掩埋板',
  '4级 · 特异埋藏软躯体 / 琥珀三维包体',
];

export const RARITY_META_ZH: readonly { name: string; pctLabel: string }[] = [
  { name: '常规层位', pctLabel: '普通地层标本' },
  { name: '稀有', pctLabel: '前 1%' },
  { name: '超稀有', pctLabel: '前 0.01%' },
  { name: '珍稀特异', pctLabel: '前 0.0001%' },
  { name: '正模级绝品', pctLabel: '亿分之一级' },
];

export const AXIS_NAMES_ZH: Record<string, { name: string; short: string }> = {
  biovolume: { name: '生物体积', short: '体积' },
  persistence: { name: '地层延续', short: '延续' },
  preservation: { name: '埋藏保真', short: '埋藏' },
  abundance: { name: '古丰度', short: '丰度' },
  ecospace: { name: '生态空间', short: '生态' },
  distinctiveness: { name: '演化独特性', short: '独特' },
};

export const GUILD_ZH: Record<string, string> = {
  Bauplan: '体制构型',
  Functional: '功能演化',
  Ecological: '宏生态策略',
  Taphonomy: '埋藏印记',
};

export const INTERVAL_ZH: Record<string, { name: string; stage: string; crisis: string | null }> = {
  archean:    { name: '太古宙', stage: '古太古代–新太古代', crisis: null },
  paleoprot:  { name: '古元古代', stage: '成铁纪–固结纪', crisis: '洛马贡迪–贾图利氧跌落事件' },
  mesoneo:    { name: '中–新元古代', stage: '拉伸纪–成冰纪', crisis: '成冰纪“雪球地球”冰期' },
  ediacaran:  { name: '埃迪卡拉纪', stage: '阿瓦隆阶–纳马阶', crisis: '埃迪卡拉纪末生物更替事件' },
  cambrian:   { name: '寒武纪', stage: '纽芬兰世–芙蓉世', crisis: '博托阶–SPICE 缺氧脉冲事件' },
  ordovician: { name: '奥陶纪', stage: '特马豆克期–赫南特期', crisis: '赫南特期（奥陶纪末）生物大灭绝' },
  sildev:     { name: '志留–泥盆纪', stage: '温洛克世–法门期', crisis: '晚泥盆世凯尔瓦塞尔–汉根贝格危机' },
  carbonif:   { name: '石炭纪', stage: '杜内期–格舍尔期', crisis: '石炭纪热带雨林崩溃事件' },
  permian:    { name: '二叠纪', stage: '乌拉尔世–乐平世', crisis: '二叠纪末生物大灭绝' },
  triassic:   { name: '三叠纪', stage: '印度期–瑞替期', crisis: '三叠纪末中大西洋岩浆省大灭绝' },
  jurassic:   { name: '侏罗纪', stage: '赫唐阶–提通阶', crisis: '托阿尔期大洋缺氧事件' },
  cretaceous: { name: '白垩纪', stage: '贝里阿斯期–马斯特里赫特期', crisis: '白垩纪–古近纪（K–Pg）希克苏鲁伯撞击' },
  cenozoic:   { name: '新生代', stage: '古新世–更新世', crisis: '始新世–渐新世“大间断”降温事件' },
  modern:     { name: '全新世–现代', stage: '晚第四纪–现今生物圈', crisis: '第四纪末–人类世生物演替' },
};

export const FORMATION_ZH: Record<string, { paleoEnv: string; modernOutcrop: string; lithology: string }> = {
  apex_chert:         { paleoEnv: '皮尔巴拉热液浅海盆地', modernOutcrop: '西澳大利亚皮尔巴拉克拉通', lithology: '纹层状黑色燧石' },
  fig_tree:           { paleoEnv: '巴伯顿潮坪绿岩带浅滩', modernOutcrop: '南非巴伯顿绿岩带', lithology: '富碳条带状燧石' },
  steep_rock:         { paleoEnv: '苏必利尔克拉通叠层石台地', modernOutcrop: '加拿大安大略省阿蒂科肯', lithology: '太古宙叠层石灰岩' },
  gunflint:           { paleoEnv: '阿尼米基铁硅质前陆陆棚', modernOutcrop: '加拿大安大略省冈弗林特山脉', lithology: '叠层石条带状燧石' },
  francevillian:      { paleoEnv: '弗朗斯维尔富氧陆表海盆地', modernOutcrop: '加蓬上奥果韦省', lithology: '黄铁矿化黑色粉砂岩' },
  belcher:            { paleoEnv: '环苏必利尔潮坪白云岩滩', modernOutcrop: '加拿大努纳武特贝尔彻群岛', lithology: '硅化白云岩' },
  bitter_springs:     { paleoEnv: '阿马迪厄斯克拉通内蒸发潟湖', modernOutcrop: '澳大利亚中部苦泉组', lithology: '硅化含燧石白云岩' },
  svalbard_draken:    { paleoEnv: '北罗迪尼亚碳酸盐缓坡', modernOutcrop: '斯瓦尔巴群岛斯匹次卑尔根', lithology: '鲕粒含燧石白云岩' },
  chuar:              { paleoEnv: '劳伦古陆西部克拉通内海', modernOutcrop: '美国亚利桑那州科罗拉多大峡谷', lithology: '富有机质暗色泥岩' },
  mistaken_point:     { paleoEnv: '阿瓦隆深水火山碎屑斜坡', modernOutcrop: '加拿大纽芬兰错点保护区', lithology: '火山灰披覆粉砂岩' },
  white_sea:          { paleoEnv: '波罗的古陆浅潮下微生物砂席', modernOutcrop: '俄罗斯白海沿岸冬山剖面', lithology: '细粒石英砂岩' },
  ediacara_hills:     { paleoEnv: '弗林德斯风暴淘洗石英砂坪', modernOutcrop: '南澳大利亚尼尔佩纳埃迪卡拉山', lithology: '铁质石英砂岩' },
  doushantuo:         { paleoEnv: '扬子外陆棚成磷上升流区', modernOutcrop: '中国贵州瓮安陡山沱组', lithology: '三维磷酸盐化白云岩' },
  nama:               { paleoEnv: '卡拉哈里前陆碳酸盐–碎屑缓坡', modernOutcrop: '纳米比亚南部扎里斯盆地', lithology: '生物碎屑灰岩与粉砂岩' },
  burgess:            { paleoEnv: '劳伦古陆大教堂陡崖前缘泥裙', modernOutcrop: '加拿大不列颠哥伦比亚省幽鹤国家公园', lithology: '钙质铝硅酸盐黑色页岩' },
  chengjiang:         { paleoEnv: '扬子风暴影响近岸浅海陆棚', modernOutcrop: '中国云南澄江帽天山', lithology: '风化浅黄绿色泥页岩' },
  orsten:             { paleoEnv: '波罗的–斯堪的亚贫氧明矾陆表海', modernOutcrop: '瑞典西约特兰金内库勒', lithology: '沥青质臭灰岩结核（奥斯坦型）' },
  emu_bay:            { paleoEnv: '东冈瓦纳构造滨海盆地', modernOutcrop: '南澳大利亚袋鼠岛鸸鹋湾', lithology: '纹层状铁质粉砂岩' },
  wheeler:            { paleoEnv: '大盆地碳酸盐–页岩海槽', modernOutcrop: '美国犹他州豪斯山脉惠勒页岩', lithology: '板状钙质页岩' },
  siberian_lena:      { paleoEnv: '西伯利亚热带古杯动物生物礁', modernOutcrop: '俄罗斯雅库特勒拿河石柱群', lithology: '礁相晶洞灰岩' },
  cincinnatian:       { paleoEnv: '劳伦古陆飓风冲刷碳酸盐缓坡', modernOutcrop: '美国俄亥俄–肯塔基辛辛那提穹隆', lithology: '风暴生物碎屑粒泥灰岩' },
  fezouata:           { paleoEnv: '高纬冈瓦纳冰海近岸外陆棚', modernOutcrop: '摩洛哥小阿特拉斯山扎戈拉（费祖瓦塔组）', lithology: '绿泥石化粉砂岩与泥板岩' },
  soom_shale:         { paleoEnv: '赫南特冰期后缺氧冰海盆地', modernOutcrop: '南非塞德伯格山脉苏姆页岩', lithology: '黑色纹层状粉砂岩' },
  orthoceratite:      { paleoEnv: '波罗的–斯堪的亚凝缩陆表海', modernOutcrop: '瑞典南部厄兰岛直角石灰岩', lithology: '紫红色直角石灰岩' },
  wufeng:             { paleoEnv: '华南深水笔石相陆棚盆地', modernOutcrop: '中国湖北宜昌五峰组', lithology: '硅质笔石黑色页岩' },
  rhynie:             { paleoEnv: '老红砂岩大陆硅质热泉喷华区', modernOutcrop: '苏格兰阿伯丁郡莱尼燧石层', lithology: '热液葡萄状燧石' },
  hunsruck:           { paleoEnv: '莱茵盆地内缺氧泥质深槽', modernOutcrop: '德国洪斯吕克山邦登巴赫', lithology: '黄铁矿化板岩' },
  gogo:               { paleoEnv: '坎宁礁间前斜坡海盆', modernOutcrop: '西澳大利亚金伯利戈戈组', lithology: '早成岩灰岩结核' },
  fram_ellesmere:     { paleoEnv: '赤道劳俄古陆曲流河泛滥平原', modernOutcrop: '加拿大努纳武特埃尔斯米尔岛弗拉姆组', lithology: '泥盆系河流相粉砂岩' },
  cleveland_shale:    { paleoEnv: '阿巴拉契亚前陆贫氧陆表海', modernOutcrop: '美国俄亥俄州克利夫兰页岩', lithology: '黄铁矿化富碳黑色页岩' },
  eifel:              { paleoEnv: '南劳俄古陆层孔虫–珊瑚生物礁', modernOutcrop: '德国埃菲尔山脉格罗尔施泰因', lithology: '层状生物礁灰岩' },
  xiaoxi:             { paleoEnv: '华南障壁滨海浅水海湾', modernOutcrop: '中国云南曲靖潇湘–西屯剖面', lithology: '粉砂质泥岩' },
  mazon_creek:        { paleoEnv: '赤道欧美古陆冰川融水辫状三角洲', modernOutcrop: '美国伊利诺伊州马宗溪', lithology: '自生菱铁矿结核' },
  joggins:            { paleoEnv: '赤道石松类洪泛平原沼泽森林', modernOutcrop: '加拿大新斯科舍省乔金斯化石崖', lithology: '含煤系富碳砂岩' },
  lancashire_coal:    { paleoEnv: '华力西近海泥炭沼泽森林', modernOutcrop: '欧洲兰开夏–鲁尔含煤盆地', lithology: '煤核与顶板页岩' },
  bear_gulch:         { paleoEnv: '热带季风分层海湾', modernOutcrop: '美国蒙大拿州贝尔加尔奇灰岩', lithology: '薄板状粉砂质灰岩' },
  moscow_carb:        { paleoEnv: '东欧温暖海百合–腕足动物浅滩', modernOutcrop: '俄罗斯莫斯科盆地波多利斯克', lithology: '白色纺锤虫–海百合颗粒灰岩' },
  karoo_beaufort:     { paleoEnv: '南冈瓦纳半干旱泛滥平原', modernOutcrop: '南非卡鲁盆地博福特群', lithology: '含钙质结核紫红色泥岩' },
  glass_mts:          { paleoEnv: '特拉华盆地海绵–腕足生物礁', modernOutcrop: '美国得克萨斯州瓜达卢佩山脉', lithology: '硅化生物礁灰岩' },
  bowen_glossop:      { paleoEnv: '高纬冈瓦纳舌羊齿泥炭沼泽', modernOutcrop: '澳大利亚昆士兰博文盆地', lithology: '凝灰质含煤粉砂岩' },
  transantarctic_perm:{ paleoEnv: '极地冈瓦纳落叶沼泽森林', modernOutcrop: '南极洲比尔德莫尔冰川', lithology: '二叠系碳质页岩' },
  meishan:            { paleoEnv: '古特提斯碳酸盐缓坡（煤山金钉子）', modernOutcrop: '中国浙江长兴煤山剖面', lithology: '含燧石火山灰夹层灰岩' },
  irui_mangrullo:     { paleoEnv: '巴拉那克拉通内中龙内海', modernOutcrop: '巴西南部巴拉那盆地', lithology: '沥青质纹层页岩' },
  monte_san_giorgio:  { paleoEnv: '西特提斯缺氧碳酸盐潟湖', modernOutcrop: '瑞士提契诺–意大利圣乔治山', lithology: '沥青质纹层白云岩' },
  ischigualasto:      { paleoEnv: '盘古大陆西南季节性火山碎屑河流', modernOutcrop: '阿根廷圣胡安省月亮谷（伊斯基瓜拉斯托组）', lithology: '凝灰质河流相砂岩' },
  guanling:           { paleoEnv: '东特提斯停滞外陆棚海盆', modernOutcrop: '中国贵州关岭生物群剖面', lithology: '黑色微晶灰岩' },
  chinle:             { paleoEnv: '热带季风针叶林河流体系', modernOutcrop: '美国亚利桑那州石化林国家公园（钦利组）', lithology: '玛瑙化火山碎屑泥岩' },
  katberg:            { paleoEnv: '大灭绝后干旱龟裂洪泛平原', modernOutcrop: '南非卡鲁盆地东开普省卡特伯格组', lithology: '干裂紫红色粉砂岩' },
  solnhofen:          { paleoEnv: '弗兰肯礁后高盐度缺氧潟湖', modernOutcrop: '德国巴伐利亚索伦霍芬–艾希施泰特', lithology: '微晶石印板状灰岩' },
  posidonia:          { paleoEnv: '托阿尔期缺氧陆表海', modernOutcrop: '德国巴登-符腾堡州霍尔茨马登', lithology: '沥青质波西多尼亚油页岩' },
  morrison:           { paleoEnv: '季节性稀树草原辫状河道泛滥平原', modernOutcrop: '美国西部科罗拉多高原莫里森组', lithology: '河流相交错层理砂岩' },
  yanliao:            { paleoEnv: '温凉山地火山湖泊湿地', modernOutcrop: '中国内蒙古宁城道虎沟（燕辽生物群）', lithology: '凝灰质湖相纸状页岩' },
  tendaguru:          { paleoEnv: '东冈瓦纳潮汐影响滨海平原', modernOutcrop: '坦桑尼亚东南部林迪区腾达古鲁组', lithology: '钙质河口湾砂岩' },
  hanson_ant:         { paleoEnv: '高纬冈瓦纳裂谷森林', modernOutcrop: '南极洲柯克帕特里克山汉森组', lithology: '硬结凝灰质粉砂岩' },
  vaca_muerta:        { paleoEnv: '内乌肯弧后缺氧海湾', modernOutcrop: '阿根廷巴塔哥尼亚内乌肯盆地', lithology: '含钙质结核黑色页岩' },
  jehol_yixian:       { paleoEnv: '裂谷火山针叶林玛珥湖群', modernOutcrop: '中国辽西北票四合屯（热河生物群义县组）', lithology: '凝灰质纹层状湖相页岩' },
  burmite:            { paleoEnv: '西缅热带滨海南洋杉树脂林', modernOutcrop: '缅甸北部胡康河谷', lithology: '森诺曼期克钦琥珀' },
  niobrara:           { paleoEnv: '北美西部内陆温暖远洋白垩海道', modernOutcrop: '美国堪萨斯州西部斯莫基山（尼奥布拉拉组）', lithology: '颗石藻远洋白垩岩' },
  hell_creek:         { paleoEnv: '拉拉米迪亚亚热带滨海冲积平原', modernOutcrop: '美国蒙大拿–达科他州地狱溪组', lithology: '河流相泥岩与河道砂岩' },
  kem_kem:            { paleoEnv: '北非巨型辫状河三角洲水系', modernOutcrop: '摩洛哥东南部塔菲拉勒特卡姆卡姆层', lithology: '铁质交错层理砂岩' },
  santana:            { paleoEnv: '南大西洋裂谷高盐度潟湖', modernOutcrop: '巴西东北部塞阿拉州阿拉里皮盆地（桑塔纳组）', lithology: '早成岩三维碳酸盐结核' },
  yezo:               { paleoEnv: '西北太平洋弧前外陆棚', modernOutcrop: '日本北海道三笠市虾夷群', lithology: '钙质菊石结核' },
  chubut_patagonia:   { paleoEnv: '巴塔哥尼亚辫状冲积平原与营巢地', modernOutcrop: '阿根廷内乌肯–丘布特盆地', lithology: '氧化河流相红砂岩' },
  messel:             { paleoEnv: '始新世亚热带分层火山口玛珥湖', modernOutcrop: '德国黑森州梅塞尔化石坑', lithology: '沥青质油页岩' },
  baltic_amber:       { paleoEnv: '始新世芬诺斯堪的亚针叶树脂林', modernOutcrop: '波罗的海沿岸萨姆兰半岛', lithology: '始新世波罗的海琥珀' },
  green_river:        { paleoEnv: '始新世山间碱性古湖泊群', modernOutcrop: '美国怀俄明州化石山（绿河组）', lithology: '富干酪根纹层状泥灰岩' },
  wadi_al_hitan:      { paleoEnv: '特提斯浅海红树林与货币虫陆棚', modernOutcrop: '埃及北部法尤姆洼地鲸鱼谷', lithology: '海绿石钙质砂岩' },
  pisco:              { paleoEnv: '洪堡沿岸上升流硅藻海盆', modernOutcrop: '秘鲁伊卡沙漠皮斯科盆地', lithology: '凝灰质硅藻土与白云岩结核' },
  siwalik:            { paleoEnv: '喜马拉雅前陆季风巨型冲积扇', modernOutcrop: '南亚波特瓦尔–西瓦利克丘陵', lithology: '河流相含砾砂岩' },
  la_brea:            { paleoEnv: '更新世滨海天然沥青渗漏陷阱', modernOutcrop: '美国加州拉布雷亚沥青坑 / 白令陆桥冻土', lithology: '沥青浸染砂层与多年冻土' },
  seymour_ant:        { paleoEnv: '始新世高纬温暖南极河口湾', modernOutcrop: '南极半岛西摩岛拉梅塞塔组', lithology: '海绿石贝壳粉砂岩' },
  sirius_passet:      { paleoEnv: '北劳伦古陆外陆棚泥质过渡斜坡', modernOutcrop: '北格陵兰皮里地西里乌斯帕塞特', lithology: '硅化黑色泥页岩' },
  herefordshire:      { paleoEnv: '威尔士海盆火山碎屑外陆棚深槽', modernOutcrop: '英国赫里福德郡特异埋藏层', lithology: '三维方解石充填火山灰结核' },
  old_red_orcadian:   { paleoEnv: '奥卡迪亚山间分层裂谷大湖', modernOutcrop: '苏格兰凯斯内斯与奥克尼群岛', lithology: '沥青质湖相板状砂岩' },
  east_kirkton:       { paleoEnv: '火山热泉陆相湖岸湿地', modernOutcrop: '苏格兰西洛锡安东克尔克顿', lithology: '纹层含燧石叠层石灰岩' },
  texas_redbeds:      { paleoEnv: '赤道盘古大陆季节性牛轭湖三角洲', modernOutcrop: '美国得克萨斯州威奇托–克利尔福克红层', lithology: '赤铁矿化河流相紫红泥岩' },
  luoping:            { paleoEnv: '中三叠世大灭绝复苏期台内海盆', modernOutcrop: '中国云南罗平生物群', lithology: '薄层沥青质微晶灰岩' },
  tiaojishan:         { paleoEnv: '湿润火山针叶–苏铁山地森林', modernOutcrop: '中国冀北–辽西青龙玲珑塔（髫髻山组）', lithology: '凝灰质森林相粉砂岩' },
  dinosaur_park:      { paleoEnv: '北美西部内陆海道滨岸冲积巨三角洲', modernOutcrop: '加拿大艾伯塔省恐龙省立公园', lithology: '交错层理膨润土砂岩' },
  nemegt:             { paleoEnv: '戈壁季节性曲流河道与沙丘绿洲', modernOutcrop: '蒙古国南戈壁省耐梅盖特盆地', lithology: '钙质风成–河流相红砂岩' },
  lebanese_amber:     { paleoEnv: '北冈瓦纳早期被子–南洋杉滨海林', modernOutcrop: '黎巴嫩山杰津琥珀层', lithology: '巴列姆期黎巴嫩贝壳杉琥珀' },
  santa_cruz:         { paleoEnv: '中新世巴塔哥尼亚火山灰稀树草原', modernOutcrop: '阿根廷圣克鲁斯省加耶戈斯河口', lithology: '凝灰质漫滩粉砂岩' },
  florissant:         { paleoEnv: '始新世火山泥流堰塞红杉山地古湖', modernOutcrop: '美国科罗拉多州弗洛里森特河谷', lithology: '硅藻质火山灰纸状页岩' },
  charnwood:          { paleoEnv: '阿瓦隆深海火山岛弧前缘泥裙', modernOutcrop: '英国莱斯特郡查恩伍德森林', lithology: '火山碎屑凝灰质板岩' },
  kaili:              { paleoEnv: '华南外陆棚碳酸盐–泥质过渡斜坡', modernOutcrop: '中国贵州剑河凯里生物群', lithology: '粉砂质钙质泥页岩' },
  spence_marjum:      { paleoEnv: '劳伦古陆外陆棚碳酸盐缓坡', modernOutcrop: '美国犹他州豪斯山脉（马朱姆–斯宾塞页岩）', lithology: '薄板状泥质灰岩' },
  trenton_ny:         { paleoEnv: '塔科尼前陆遮蔽碳酸盐缓坡', modernOutcrop: '美国纽约州特伦顿瀑布采石场', lithology: '暗色微晶三叶虫灰岩' },
  anzaldo_bolivia:    { paleoEnv: '环冈瓦纳近岸碎屑浅海湾', modernOutcrop: '玻利维亚中部安第斯科恰班巴（安萨尔多组）', lithology: '铁质滨岸粉砂岩' },
  wenlock_uk:         { paleoEnv: '威尔士边地亚热带点礁浅海陆棚', modernOutcrop: '英国什罗普郡温洛克与达德利灰岩', lithology: '瘤状海百合–珊瑚礁灰岩' },
  hamilton_ny:        { paleoEnv: '阿巴拉契亚海盆富腕足泥质陆棚', modernOutcrop: '美国纽约州五指湖汉密尔顿群', lithology: '钙质富化石泥页岩' },
  miguasha:           { paleoEnv: '劳俄古陆热带河口湾韵律层海湾', modernOutcrop: '加拿大魁北克省米瓜沙国家公园', lithology: '纹层状钙质河口粉砂岩' },
  anti_atlas_dev:     { paleoEnv: '北冈瓦纳碳酸盐泥丘外陆棚', modernOutcrop: '摩洛哥小阿特拉斯山伊尔富德与阿勒尼夫', lithology: '泥质三叶虫–菊石灰岩' },
  crawfordsville:     { paleoEnv: '博登三角洲前缘海百合繁盛草甸', modernOutcrop: '美国印第安纳州克劳福兹维尔', lithology: '蓝灰色钙质粉砂岩' },
  muschelkalk:        { paleoEnv: '日耳曼克拉通内亚热带陆表海', modernOutcrop: '德国施瓦本–弗兰肯盆地壳灰岩统', lithology: '生物碎屑壳灰岩' },
  santa_maria_br:     { paleoEnv: '西南冈瓦纳季节性红层冲积平原', modernOutcrop: '巴西南里奥格兰德州圣玛丽亚组', lithology: '含钙质结核河流相红泥岩' },
  dockum_texas:       { paleoEnv: '盘古大陆西缘季风河湾泛滥平原', modernOutcrop: '美国西得克萨斯州帕洛杜罗峡谷（多克姆群）', lithology: '杂色河流相砂泥岩' },
  oxford_clay:        { paleoEnv: '亚北方富有机质陆表深海', modernOutcrop: '英国彼得伯勒与多塞特牛津黏土组', lithology: '含黄铁矿沥青质海相黏土岩' },
  blue_lias:          { paleoEnv: '早侏罗世分层浅海泥灰陆棚', modernOutcrop: '英国莱姆里吉斯侏罗纪海岸（蓝利亚斯组）', lithology: '蓝灰色页岩与泥灰岩互层' },
  shaximiao:          { paleoEnv: '四川盆地亚热带湖泊三角洲泛滥平原', modernOutcrop: '中国四川自贡大山铺（沙溪庙组）', lithology: '紫红色河流相粉砂质砂泥岩' },
  lufeng:             { paleoEnv: '早侏罗世亚热带山间红色盆地', modernOutcrop: '中国云南禄丰恐龙谷（禄丰组）', lithology: '暗紫红色钙质泥岩' },
  wealden:            { paleoEnv: '英法盆地辫状河道与木贼潟湖平原', modernOutcrop: '英国怀特岛与萨塞克斯（韦尔登群）', lithology: '含植物碎屑泥灰质砂黏土' },
  pierre_shale:       { paleoEnv: '北美西部内陆深浅海泥质海道', modernOutcrop: '美国堪萨斯–南达科他黑山（皮埃尔页岩）', lithology: '夹膨润土暗色菊石泥页岩' },
  maastricht_chalk:   { paleoEnv: '亚热带苔藓虫–海胆浅海白垩海道', modernOutcrop: '荷兰–比利时马斯特里赫特圣彼得山', lithology: '生物碎屑凝灰质白垩岩' },
  bahariya_egypt:     { paleoEnv: '特提斯赤道红树林与潮坪水道', modernOutcrop: '埃及西部沙漠巴哈里亚绿洲', lithology: '海绿石铁质砂岩' },
  maevarano:          { paleoEnv: '半干旱季节性冈瓦纳冲积平原', modernOutcrop: '马达加斯加西北部马哈赞加盆地（梅瓦拉诺组）', lithology: '高岭石泥石流白色砂岩' },
  eromanga_winton:    { paleoEnv: '高纬冈瓦纳内海与牛轭湖平原', modernOutcrop: '澳大利亚昆士兰温顿与里士满', lithology: '火山碎屑砂岩与海相泥页岩' },
  white_river:        { paleoEnv: '始新世–渐新世火山灰稀树疏林', modernOutcrop: '美国南达科他–内布拉斯加白河恶地', lithology: '凝灰质古土壤粉砂岩' },
  dominican_amber:    { paleoEnv: '中新世加勒比孪叶豆热带雨林', modernOutcrop: '多米尼加北部山脉琥珀矿', lithology: '中新世澄澈豆科树脂琥珀' },
  calvert_cliffs:     { paleoEnv: '温暖中新世中大西洋沿岸陆棚', modernOutcrop: '美国马里兰州切萨皮克湾卡尔弗特崖', lithology: '硅藻质富贝壳砂质泥灰岩' },
  ashfall_nebraska:   { paleoEnv: '超级火山流纹质凝灰灰暴掩埋饮水坑', modernOutcrop: '美国内布拉斯加州阿什福尔化石床', lithology: '纯净玻质火山灰层' },
  fayum_jebel:        { paleoEnv: '始新世–渐新世热带季风雨林大河', modernOutcrop: '埃及法尤姆洼地卡特拉尼山组', lithology: '交错层理杂色河流相砂岩' },
  east_african_rift:  { paleoEnv: '上新世–更新世东非大裂谷河湖廊道林', modernOutcrop: '东非奥杜威、图尔卡纳与阿法尔盆地', lithology: '同位素定年凝灰质湖相粉砂岩' },
  pampean_lujan:      { paleoEnv: '更新世潘帕斯草原与黄土河岸', modernOutcrop: '阿根廷布宜诺斯艾利斯卢汉河潘帕斯层', lithology: '钙质潘帕斯风成粉砂黄土' },
  riversleigh:        { paleoEnv: '渐新世–中新世泉水喀斯特雨林溶池', modernOutcrop: '澳大利亚里弗斯利与纳拉库特溶洞', lithology: '淡水石灰华灰岩' },
  hezheng_liucheng:   { paleoEnv: '晚新生代高原稀树草原与华南喀斯特溶洞', modernOutcrop: '中国甘肃临夏盆地与广西崇左–柳城溶洞', lithology: '三趾马红土与溶洞角砾岩' },
  rift_valley_modern: { paleoEnv: '非洲大裂谷稀树草原、古人类营地与岩厦', modernOutcrop: '摩洛哥杰贝勒伊尔胡德与东非奥莫–塞伦盖蒂', lithology: '定年古人类凝灰层与洞穴钙华' },
  indo_pacific_reef:  { paleoEnv: '印太珊瑚大三角现生生物礁与环礁潟湖', modernOutcrop: '珊瑚大三角拉贾安帕特与大堡礁海域', lithology: '全新世生物碎屑礁相文石砂' },
  pelagic_world_ocean:{ paleoEnv: '全球大洋远洋带与深海上升流觅食区', modernOutcrop: '蒙特雷深海峡谷与南大洋上升流带', lithology: '全新世远洋有孔虫–硅藻软泥' },
  amazon_varzea:      { paleoEnv: '新热带泛滥雨林与亚马孙大河流域', modernOutcrop: '南美洲亚马孙–奥里诺科河流域', lithology: '全新世冲积泥炭与河漫滩淤泥' },
  yangtze_hengduan:   { paleoEnv: '横断山高山竹林避难所与长江水系', modernOutcrop: '中国川鄂山地避难所与长江中下游流域', lithology: '喀斯特洞穴钙华与湖相腐殖泥' },
  holarctic_taiga_peat:{ paleoEnv: '全北界冰后期泰加针叶林、泥炭沼泽与洞穴', modernOutcrop: '欧亚与北美北方泥炭地及喀斯特洞穴群', lithology: '泥炭藓腐殖层与冻土黄土' },
  sundaland_mangrove: { paleoEnv: '印澳河口红树林、火山岛弧与巨藻陆棚', modernOutcrop: '巽他–萨胡尔大陆架与加拉帕戈斯–大洋洲岛群', lithology: '河口红树林暗色淤泥与火山砂' },
  quaternary_copal:   { paleoEnv: '第四纪滨海孪叶豆热带雨林冠层', modernOutcrop: '马达加斯加与东非海岸亚化石柯巴树脂林', lithology: '透明第四纪孪叶豆柯巴树脂' },
  qingjiang:          { paleoEnv: '扬子外陆棚缺氧深水泥裙', modernOutcrop: '中国湖北长阳丹水河畔（清江生物群）', lithology: '新鲜未风化纹层钙质黑色泥页岩' },
  crato:              { paleoEnv: '阿拉里皮高盐度分层碳酸盐古湖', modernOutcrop: '巴西东北部塞阿拉州新奥林达（克拉图组）', lithology: '微晶纹层石印板状灰岩' },
  flaming_cliffs:     { paleoEnv: '戈壁风成沙丘群与丘间绿洲', modernOutcrop: '蒙古国南戈壁省巴彦扎格火焰崖（贾多赫塔组）', lithology: '风成交错层理橙红色砂岩' },
  jehol_jiufotang:    { paleoEnv: '早白垩世火山破火山口森林深湖', modernOutcrop: '中国辽西朝阳与建昌盆地（九佛堂组）', lithology: '凝灰质纹层状湖相油页岩' },
  cerrejon:           { paleoEnv: '古新世赤道极热热带雨林沼泽河系', modernOutcrop: '哥伦比亚北部瓜希拉省塞雷洪含煤盆地', lithology: '富碳煤系暗色黏土岩' },
  monte_bolca:        { paleoEnv: '始新世西特提斯缺氧珊瑚礁后潟湖洼地', modernOutcrop: '意大利北部维罗纳蒙特波尔卡鱼化石坑', lithology: '极细纹层礁相石印板状灰岩' },
  madagascar_subfossil:{ paleoEnv: '全新世刺林、喀斯特落水洞与河岸廊道林', modernOutcrop: '马达加斯加安基利特洛溶洞与马苏阿拉雨林', lithology: '亚化石洞穴钙华与沼泽泥灰岩' },
  new_zealand_holocene:{ paleoEnv: '全新世温带罗汉松雨林与喀斯特沼泽', modernOutcrop: '新西兰南岛金字塔谷、怀托摩溶洞与峡湾区', lithology: '富钙沼泽腐殖泥与溶洞方解石' },
  galapagos_pacific:  { paleoEnv: '东热带太平洋火山群岛与冷上升流陆棚', modernOutcrop: '东太平洋加拉帕戈斯群岛与科科斯海岭', lithology: '玄武岩熔岩管火山灰与生物碎屑砂' },
  abyssal_hydrothermal:{ paleoEnv: '大洋中脊黑烟囱热液喷口与超深渊海沟底', modernOutcrop: '东太平洋海隆与马里亚纳–克马德克超深渊', lithology: '多金属硫化物烟囱体与深海硅质软泥' },
};

const OUTCROP_TO_FM_ID = new Map<string, string>();
for (const fm of FORMATIONS) {
  OUTCROP_TO_FM_ID.set(`${fm.intervalId}|${fm.modernOutcrop}`, fm.id);
}

export const MORPHOGROUP_ZH: Record<
  string,
  {
    name: string;
    breadcrumb: string;
    mineralogy: string;
    ecospace: [string, string, string];
    elements: [string, string, string, string, string];
  }
> = {
  stromatolite: {
    name: '叠层石蓝细菌群落',
    breadcrumb: '蓝细菌门 · 蓝藻纲 · 叠层石类',
    mineralogy: '微晶碳酸盐与干酪根有机质',
    ecospace: ['表生底栖微生物席', '固着纹层增生', '产氧光合自养'],
    elements: ['纹层生物丘碎屑', '穹窿状叠层石纹层', '锥状叠层石柱体', '连生叠层石礁垫', '硅化细胞丝状体菌席'],
  },
  radiolarian: {
    name: '多囊虫纲放射虫',
    breadcrumb: '有孔虫超群（网足类）· 多囊虫纲 · 泡沫虫目 / 罩笼虫目',
    mineralogy: '非晶质蛋白石硅质骨针',
    ecospace: ['透光带–半深海远洋', '浮游随流漂浮', '轴足捕食微体生物'],
    elements: ['断裂三棱放射骨针', '残破皮壳硅质网格', '完整镂空硅质壳', '放射虫硅质软泥富集层', '玻璃质同心髓壳复合体'],
  },
  foram_paleo: {
    name: '古生代底栖有孔虫（纺锤虫类）',
    breadcrumb: '网足类 · 有孔虫门 · 纺锤虫目 / 砂盘虫目',
    mineralogy: '微粒状及胶结方解石壳壁',
    ecospace: ['碳酸盐陆棚表生底栖', '网状伪足缓行', '藻类内共生底栖者'],
    elements: ['破损胶结房室残片', '磨蚀纺锤形初房', '完整纺锤形底栖壳体', '纺锤虫颗粒灰岩滩板', '抛光隔壁褶皱纵切面'],
  },
  foram_modern: {
    name: '轮虫目与浮游有孔虫',
    breadcrumb: '网足类 · 有孔虫门 · 抱球虫目 / 轮虫目',
    mineralogy: '具孔玻璃质低镁方解石',
    ecospace: ['透光带远洋 / 陆棚', '浮游漂移', '携共生藻微体捕食者'],
    elements: ['破损脐部房室片', '磨蚀螺旋壳体', '完整玻璃质多室壳', '远洋有孔虫软泥富集层', '原生微孔完好同位素壳体'],
  },
  ediacaran: {
    name: '埃迪卡拉纪文德生物群',
    breadcrumb: '文德生物类 · 兰格虫形类 / 狄更逊水母形类',
    mineralogy: '未矿化绗缝状柔韧表皮',
    ecospace: ['直立滤食层 / 菌席表面', '固着柄附着 / 间歇滑行', '表皮直接渗透营养'],
    elements: ['基部固着盘印模', '撕裂羽状分枝片', '石英砂岩底面负模', '完整分形叶状体与中轴', '黄铁矿化微生物“死亡面具”'],
  },
  sponge: {
    name: '六放海绵与古杯动物',
    breadcrumb: '多孔动物门 · 六放海绵纲 / 古杯纲',
    mineralogy: '蛋白石骨针 / 钙质双壁杯体',
    ecospace: ['直立表生底栖层', '基质固着', '领细胞主动滤水泵'],
    elements: ['散落六射大骨针', '多孔视壁间隔残片', '硅化中央腔杯体', '生物礁丘海绵丛', '三维玻璃质骨针网格笼'],
  },
  coral_paleo: {
    name: '四射珊瑚与床板珊瑚',
    breadcrumb: '刺胞动物门 · 珊瑚虫纲 · 四射珊瑚目 / 床板珊瑚目',
    mineralogy: '纤维状低镁方解石',
    ecospace: ['直立表生生物礁', '固着底栖', '触手微体肉食捕食'],
    elements: ['风化珊瑚个体残片', '单体角状珊瑚萼部', '矿化块状复体珊瑚头', '原位层状生物礁群落', '保留日生长纹外壁'],
  },
  coral_modern: {
    name: '六射石珊瑚',
    breadcrumb: '刺胞动物门 · 珊瑚虫纲 · 石珊瑚目',
    mineralogy: '球粒状文石（霰石）骨骼',
    ecospace: ['透光带造礁浅海', '钙质基底胶结', '虫黄藻共生 + 触手捕食'],
    elements: ['重结晶隔壁碎片', '独立珊瑚杯残体', '方解石交代珊瑚团块', '原位生长造礁群体', '原生文石骨小梁微结构'],
  },
  spiriferid: {
    name: '石燕贝目与无洞贝目腕足动物',
    breadcrumb: '腕足动物门 · 小嘴贝型亚门 · 石燕贝目 / 无洞贝目',
    mineralogy: '纤维状低镁方解石双壳',
    ecospace: ['海底表面表生', '肉茎固着', '螺旋纤毛环滤食'],
    elements: ['折断翼状铰合端尖', '离散腹壳单瓣', '双壳闭合方解石壳体', '风暴壳体富集窝', '酸蚀硅化三维螺旋腕棒'],
  },
  productid: {
    name: '长身贝目与小嘴贝目腕足动物',
    breadcrumb: '腕足动物门 · 扭月贝纲 / 小嘴贝目',
    mineralogy: '片状方解石 / 几丁磷灰石壳',
    ecospace: ['表生 / 半内生软泥基底', '肉茎固着或中空壳刺锚定', '纤毛环悬浮滤食'],
    elements: ['脱落中空锚定壳刺', '内凹背壳单瓣', '接合缘完整闭合壳体', '原位生活姿态壳簇', '保留丝状防陷泥刺冠冕'],
  },
  bivalve: {
    name: '海相与半咸水双壳类',
    breadcrumb: '软体动物门 · 双壳纲 · 异齿亚纲 / 翼形亚纲',
    mineralogy: '交错文石层与方解石棱柱层',
    ecospace: ['浅层–深层内生潜穴', '斧足掘穴运动', '栉鳃水管滤食'],
    elements: ['异齿型铰合板残片', '波浪分选单瓣壳', '文石溶解三维内核模', '原位潜穴闭合双壳', '原生彩虹珍珠层与韧带'],
  },
  gastropod: {
    name: '螺旋腹足类（海螺与淡水螺）',
    breadcrumb: '软体动物门 · 腹足纲 · 新生腹足总目 / 古腹足总目',
    mineralogy: '交错片状文石螺壳',
    ecospace: ['基底表面表生', '宽大腹足匍匐', '齿舌刮食 / 钻孔捕食'],
    elements: ['破损轴唇残片', '螺塔体螺层断段', '完整右旋螺壳 / 内核模', '口盖原位封口壳体', '残留色斑纹理与矿化齿舌'],
  },
  ammonoid: {
    name: '菊石亚纲（棱菊石、齿菊石与真菊石）',
    breadcrumb: '软体动物门 · 头足纲 · 菊石亚纲',
    mineralogy: '珍珠质文石气壳 + 方解石颚器',
    ecospace: ['远洋近底游泳', '漏斗喷水浮力调控', '触腕中级捕食者'],
    elements: ['散落钙质双瓣颚器（口盖）', '压扁具肋壳侧', '缝合线清晰气室内核模', '完整气壳与住室', '斑彩石虹彩珍珠层与口球'],
  },
  nautiloid: {
    name: '直角石类鹦鹉螺与箭石类',
    breadcrumb: '软体动物门 · 头足纲 · 鹦鹉螺亚纲 / 箭石亚纲',
    mineralogy: '方解石鞘（护甲）/ 文石分室壳',
    ecospace: ['远洋主动游泳', '流线型喷水推进', '掠食性触腕猎手'],
    elements: ['子弹形方解石箭石鞘尖', '折断体管气室段', '完整鞘体与闭锥气壳', '古水流定向排列“箭石战场”', '软外套膜腕钩与碳化墨囊'],
  },
  trilobite_camb: {
    name: '寒武纪莱得利基虫目与褶颊虫目三叶虫',
    breadcrumb: '节肢动物门 · 三叶虫纲 · 莱得利基虫目 / 褶颊虫目',
    mineralogy: '柱状低镁方解石背甲',
    ecospace: ['海底表面底栖', '多附肢爬行', '颚基碎屑食性–掠食者'],
    elements: ['游离颊与颊刺残片', '蜕壳离散胸节', '胸节相连完整背甲', '群体排队蜕壳聚集板', '黄铁矿化触角与双枝型鳃足'],
  },
  trilobite_post: {
    name: '镜眼虫目、裂肋虫目与砑头虫目三叶虫',
    breadcrumb: '节肢动物门 · 三叶虫纲 · 镜眼虫目 / 砑头虫目',
    mineralogy: '柱状低镁方解石背甲',
    ecospace: ['陆棚–生物礁底栖', '多附肢底栖爬行', '颚基掠食–食腐者'],
    elements: ['离散头鞍中头甲', '蜕落尾甲盾片', '完整三分背外骨骼', '防御球状卷曲快速掩埋个体', '黄铁矿化腹侧附肢与消化道'],
  },
  chelicerate: {
    name: '板足鲎（海蝎）、剑尾类与甲壳类',
    breadcrumb: '节肢动物门 · 螯肢亚门 / 软甲纲',
    mineralogy: '几丁质 / 弱钙化角质外骨骼',
    ecospace: ['近底游泳 / 表生底栖', '游泳桨足 / 步足爬行', '螯肢掠食猎手'],
    elements: ['离散锯齿螯钳残趾', '蜕落前体背甲', '压扁分节后体部', '带尾剑完整外骨骼', '书鳃、复眼微结构与行迹化石'],
  },
  crinoid: {
    name: '有柄海百合与海蕾',
    breadcrumb: '棘皮动物门 · 海百合纲 / 海蕾纲',
    mineralogy: '多孔高镁方解石单晶立体网骨',
    ecospace: ['高耸直立滤食层', '海百合茎固着 / 蔓足攀附', '喜流被动扇状滤食'],
    elements: ['五角星形散落茎板', '离散萼板骨片', '完整杯状背萼', '冠部与羽枝相连海百合板', '浮木附着海百合整株群落'],
  },
  echinoid: {
    name: '海胆纲与海星亚门',
    breadcrumb: '棘皮动物门 · 海胆纲 / 海星纲',
    mineralogy: '高镁方解石步带骨板',
    ecospace: ['表生爬行 / 潜沙内生', '管足与棘刺协同移动', '亚里士多德提灯刮食 / 食泥'],
    elements: ['棒状主棘刺单枚', '间步带骨板残段', '完整五辐射步带壳体', '带棘刺与咀嚼器完整海胆', '黄铁矿化管足与棘刺冠环'],
  },
  insect: {
    name: '有翅昆虫与陆生六足类',
    breadcrumb: '节肢动物门 · 昆虫纲 · 古翅下纲 / 全变态类',
    mineralogy: '交联未矿化几丁质表皮',
    ecospace: ['陆生空中 / 林冠层', '有翅主动飞行', '植食 / 拟寄生 / 传粉者'],
    elements: ['鉴定级翅脉残片', '脱落前翅印痕', '湖相压扁虫体与双翅', '细粒火山灰完整全虫板', '三维透明琥珀生物包体'],
  },
  placoderm: {
    name: '披甲盾皮鱼纲与甲胄鱼类',
    breadcrumb: '脊索动物门 · 盾皮鱼纲 / 甲胄鱼类',
    mineralogy: '瘤点膜质骨板与半齿质',
    ecospace: ['近底游泳 / 远洋', '披甲胸鳍辅助波动', '颚板剪咬掠食 / 底栖食泥'],
    elements: ['瘤纹中背片骨甲碎块', '离散下颚咬合骨刃', '头甲与躯甲关节相连盾甲', '三维酸处理骨甲与脊柱', '软组织腹鳍交接器与肌节印痕'],
  },
  chondrichthyes: {
    name: '软骨鱼纲（鲨类与全头类银鲛）',
    breadcrumb: '脊索动物门 · 软骨鱼纲 · 板鳃亚纲 / 全头亚纲',
    mineralogy: '氟磷灰石类珐琅质齿与棱柱钙化软骨',
    ecospace: ['远洋主动游泳', '胸鳍水翼巡航', '多出齿列顶级食鱼者'],
    elements: ['散落锯齿类珐琅质单齿', '背鳍刺与盾鳞富集片', '相关联颚软骨与齿列排', '钙化椎体串连脊柱', '保留鳍脚与鳃裂完整躯体轮廓'],
  },
  osteichthyes: {
    name: '辐鳍鱼纲与肉鳍鱼纲',
    breadcrumb: '脊索动物门 · 硬骨鱼总纲 · 辐鳍鱼纲 / 肉鳍鱼纲',
    mineralogy: '类珐琅质、齿质与细胞骨',
    ecospace: ['远洋 / 近底游泳', '尾鳍高速摆动推进', '吸食 / 掠食性食鱼者'],
    elements: ['散落硬鳞或齿骨单齿', '离散齿骨与鳃盖骨', '三维脑颅与肩带骨骼', '纹层岩板关节相连全鱼', '保留眼晶体色素与胃容物标本'],
  },
  marine_reptile: {
    name: '中生代海生爬行动物',
    breadcrumb: '脊索动物门 · 蜥形纲 · 鱼龙目 / 蛇颈龙目 / 沧龙超科',
    mineralogy: '海绵状羟基磷灰石骨骼与牙釉质',
    ecospace: ['大洋远洋带', '金枪鱼式尾鳍 / 四鳍肢划水', '肺呼吸海洋顶级掠食者'],
    elements: ['圆锥纵棱齿冠', '双凹型椎体与鳍肢指骨', '吻部与巩膜环关联头骨', '鳍肢与肋骨完整骨架', '碳化背鳍尾叶轮廓与体内胚胎'],
  },
  dinosaur: {
    name: '非鸟恐龙与翼龙目',
    breadcrumb: '脊索动物门 · 主龙类 · 恐龙总目 / 翼龙目',
    mineralogy: '纤维板层羟基磷灰石骨骼',
    ecospace: ['陆生巨型动物 / 天空翱翔', '直立双足 / 柱状四足', '锯齿刃齿肉食 / 巨型植食者'],
    elements: ['脱落锯齿状侧扁齿冠', '单枚背椎或股骨残段', '部分关联头骨与腰带', '河道砂岩关节相连骨架', '丝状原始羽毛与黑素体晕圈'],
  },
  avialae: {
    name: '中生代反鸟类与新生代今鸟类',
    breadcrumb: '脊索动物门 · 兽脚亚目 · 鸟翼类 / 鸟纲',
    mineralogy: '薄壁含气骨骼与β-角蛋白羽轴',
    ecospace: ['空中 / 滨岸 / 树栖林冠', '羽毛扑翼主动飞行', '猛禽掠食 / 食鱼 / 食果者'],
    elements: ['跗跖骨远端滑车残段', '中空腕掌骨与乌喙骨', '压扁角质喙与综荐骨', '湖相岩板完整关节鸟骨', '不对称飞羽及虹彩黑素体羽衣'],
  },
  synapsid: {
    name: '非哺乳合弓纲（盘龙、兽孔类）与哺乳纲',
    breadcrumb: '脊索动物门 · 合弓纲 · 兽孔目 / 哺乳纲',
    mineralogy: '棱柱状牙釉质与哈弗斯骨组织',
    ecospace: ['陆生奔跑 / 掘穴生活', '高代谢恒温动物', '异型齿精准咀嚼'],
    elements: ['鉴定级多尖臼齿单颗', '带颊齿下颌骨残段', '三维合颅与颧弓头骨', '洞穴或泛滥平原完整骨架', '碳化针毛皮毛轮廓与胃内植物种子'],
  },
  plant: {
    name: '维管孢子植物与种子植物',
    breadcrumb: '维管植物门 · 石松纲 / 真蕨纲 / 种子植物超纲',
    mineralogy: '蜡质角质层、孢粉素与木质化管胞',
    ecospace: ['陆生泥炭沼泽 / 森林冠层', '深根固着生长', '维管组织光合自养'],
    elements: ['离散孢粉素微体孢粉', '叶脉清晰角质化羽片', '硅化年轮木质树干', '完整蕨叶与生殖球果岩板', '三维细胞级气孔角质层与虫瘿'],
  },
  graptolite: {
    name: '浮游正笔石与底栖树形笔石',
    breadcrumb: '半索动物门 · 羽鳃纲 · 笔石亚纲',
    mineralogy: '交联半索胶原蛋白周皮',
    ecospace: ['中层远洋水体 / 海底固着', '胎管线管顺流漂浮', '群体个虫羽鳃微滤食'],
    elements: ['散落胎管顶刺单枚', '折断锯齿状笔石枝段', '压扁双列胞管笔石体', '多枝音叉状完整笔石群体', '三维黄铁矿化胞管与浮胞'],
  },
  conodont_agnatha: {
    name: '牙形石动物与无颌甲胄鱼类',
    breadcrumb: '脊索动物门 · 无颌超纲 · 牙形石纲 · 骨甲鱼纲',
    mineralogy: '玻璃质氟磷灰石齿器与无细胞甲胄骨',
    ecospace: ['远洋游泳 / 近底浅滩', '尾鳍波动游动', '磷灰石梳齿微剪切 / 食泥底栖'],
    elements: ['散落梳状牙形石单枚齿元', '镶嵌状无细胞骨甲鳞片', '自然成对咬合牙形石齿器簇', '完整骨甲鱼新月形头甲盾', '保留软躯体肌节与眼囊的牙形石全虫'],
  },
  bryozoa_ssfs: {
    name: '窗格苔藓虫、软舌螺与早期小壳动物',
    breadcrumb: '苔藓动物门 · 狭唇纲 · 窗格苔藓虫目',
    mineralogy: '片状低镁方解石群体虫室',
    ecospace: ['直立表生滤食层', '钙质群体固着结壳', '纤毛总担水流障壁滤食'],
    elements: ['显微虫室口孔残屑', '叠套圆锥小壳与口盖', '镂空窗格状苔藓虫扇叶', '阿基米德螺旋中轴群体岩板', '钙化保存的总担触手冠'],
  },
  fungi_lichen: {
    name: '远古巨型真菌、菌丝体与地衣',
    breadcrumb: '真菌界 · 担子菌门 · 盘菌亚门',
    mineralogy: '几丁质–葡聚糖菌丝细胞壁',
    ecospace: ['陆相古土壤 / 腐木林地', '分枝菌丝网固着蔓延', '吸收式腐生分解 / 菌根共生'],
    elements: ['散落几丁质真菌厚垣孢子', '硅化分枝菌丝束残段', '硅化原杉菌巨柱横切楔块', '菌褶清晰完整伞菌菌盖印痕', '三维琥珀蘑菇子实体与寄生菌丝'],
  },
  amphibian: {
    name: '基干四足动物、离片椎类与滑体两栖类',
    breadcrumb: '脊索动物门 · 两栖纲 · 离片椎目',
    mineralogy: '迷齿褶皱牙釉质与蜂窝纹膜质骨',
    ecospace: ['水陆交界河岸 / 古湖泊', '五趾四肢匍匐爬行 / 划水', '水边潜伏伏击肉食者'],
    elements: ['迷宫状内褶迷齿单冠', '麻点雕纹锁间骨腹甲片', '压扁抛物线形或回旋镖头骨', '湖相岩板四肢完整关节骨架', '保留幼体外鳃丝与皮肤黑影全躯'],
  },
  turtle_croc: {
    name: '古龟鳖类、海生巨龟与鳄形超目',
    breadcrumb: '脊索动物门 · 爬行纲 · 龟鳖目 · 鳄形超目',
    mineralogy: '骨缝愈合骨板（皮内成骨）与羟基磷灰石骨骼',
    ecospace: ['近岸浅海 / 河湖 / 陆生', '重甲背腹甲防御 / 半水生伏击', '角质硬喙压碎 / 圆锥齿掠食'],
    elements: ['麻点皮内成骨盾片 / 肋板', '愈合腹甲骨桥与缘板段', '完整穹窿背甲或具齿长吻颅', '背甲与四鳍肢关节相连骨架', '保留角质盾片鞘与胃石标本'],
  },
  ichnofossil: {
    name: '遗迹化石、恐龙蛋窝与消化粪化石',
    breadcrumb: '遗迹化石界 · 行为学遗迹 · 化石蛋与消化石',
    mineralogy: '方解石柱状蛋壳、磷酸盐粪化石与沉积铸模',
    ecospace: ['水底沉积界面 / 陆相营巢面', '原位古生物行为印记', '行走奔跑足迹 / 筑巢孵卵 / 捕食消化遗迹'],
    elements: ['柱状恐龙蛋壳残片 / 粪粒印模', '砂岩底面凸起单枚清晰足迹', '磷酸盐螺旋粪化石 / 觅食潜穴', '交替多步连续行迹板 / 环形蛋窝', '蛋内蜷曲骨骼胚胎 / 琥珀捕食瞬间'],
  },
};

export const ADAPTATION_ZH: Record<string, { name: string; desc?: string }> = {
  // 59 Procedural Adaptations
  'Oxygenic Photosynthesis': { name: '产氧光合作用体系', desc: '利用光系统 II 裂解水分子释放氧气，彻底重塑地球大气氧化还原状态。' },
  'Concentric Opal-A Silica Lattice': { name: '同心蛋白石硅质网格', desc: '从海水中汲取硅酸沉淀出高度几何对称的玻璃质镂空内骨骼。' },
  'Microgranular Fusiform Septa': { name: '微粒纺锤形褶皱隔壁', desc: '复杂褶皱的钙质房室结构，为光合内共生藻类提供绝佳透光温室。' },
  'Perforate Hyaline Calcite Test': { name: '具孔玻璃质方解石壳壁', desc: '光学辐射排列的低镁方解石壁上布满气体与伪足交换微孔。' },
  'Self-Similar Fractal Frondlets': { name: '自相似分形羽状叶体', desc: '多达四级的自相似分形模块，使表皮直接渗透吸收溶解有机碳的表面积最大化。' },
  'Quadripartite Rugose Septa': { name: '四分羽状插入隔壁', desc: '古生代四射珊瑚特有的四个主象限序列式方解石隔壁生长模式。' },
  'Hexameral Aragonitic Corallites': { name: '六辐射文石珊瑚个体', desc: '六分周期排列的文石隔壁，支撑起中–新生代高生长率热带生物礁。' },
  'Coiled Calcitic Spiralium': { name: '钙质双螺旋腕棒支架', desc: '成对矿化螺旋支架在壳腔内撑起巨大的纤毛环滤食器官。' },
  'Concavo-Convex Quasi-Infaunal Valve': { name: '凹凸型半内生浮舟壳', desc: '杯状深凹腹壳如冰山般半浮于古生代松软灰泥基底之上。' },
  'Fused Mantle & Muscular Siphons': { name: '愈合外套膜与肌肉质出入水管', desc: '可伸缩的呼吸与滤食“通气管”，使双壳类得以深潜泥沙逃避捕食者。' },
  'Interlocking Heterodont Hinge': { name: '互锁异齿型铰合齿板', desc: '主齿与侧齿紧密咬合，防止甲壳类与鱼类撬动错位双壳。' },
  'Mineralized Radular Rasping Ribbon': { name: '矿化齿舌刮磨齿带', desc: '镶嵌矿化小齿的几丁质传送带，用于刮食藻席或钻穿猎物硬壳。' },
  'Fractal Ammonitic Septal Sutures': { name: '分形菊石型隔壁缝合线', desc: '高度分形褶皱的气室隔膜边缘，大幅增强壳体抗深水静水压能力。' },
  'Ventral Siphuncle Buoyancy Pump': { name: '腹侧体管渗透压浮力泵', desc: '借主动离子转运排空气室液体，实现精准的中性浮力悬停。' },
  'Calcitic Holochroal Compound Eyes': { name: '方解石全色眼多晶复眼', desc: '数千枚沿光轴精密排列的方解石单晶透镜组成的广角视觉阵列。' },
  'Achromatic Schizochroal Doublet Eyes': { name: '消球差裂色眼双合透镜', desc: '镜眼虫类独有的折光率双层复合方解石晶状体，精准校正水下球面像差。' },
  'Biramous Gill-And-Walking Limbs': { name: '双枝型鳃足复合附肢', desc: '背侧羽状呼吸外肢与腹侧带颚基步行内肢协同运作的经典节肢体制。' },
  'Pentameral Stereom & Water-Vascular Ring': { name: '五辐射单晶网骨与水管系统', desc: '多孔高镁方解石骨板内贯穿液压驱动的管足与环水管网络。' },
  'Five-Jawed Aristotle’s Lantern': { name: '五颚亚里士多德提灯咀嚼器', desc: '五辐射对称的自锐式方解石齿磨，可啃刮钙藻甚至岩石硬底。' },
  'Corrugated Pterygote Flight Wings': { name: '褶皱翅脉昆虫动力飞行翅', desc: '具刚性前缘脉的铰接几丁质翅——地球生命史上最早的主动飞行器官。' },
  'Complete Holometabolous Pupation': { name: '全变态蛹期发育革新', desc: '通过静止蛹期彻底解耦幼虫取食生态位与成虫有翅扩散阶段。' },
  'Ball-And-Socket Cranio-Thoracic Joint': { name: '球窝状头甲–躯甲关节', desc: '允许背侧头甲在张口瞬间向上仰起，大幅扩张盾皮鱼剪咬张角。' },
  'Polyphyodont Conveyor Dentition': { name: '多出齿传送带式终身换齿', desc: '颌骨内侧齿列如履带般终生向前更替，一生可脱落上万枚氟磷灰石利齿。' },
  'Hydrostatic Swim-Bladder Control': { name: '静水压鳔器官浮力控制', desc: '背侧充气囊腔随水深调节容积，使鱼体无需耗能即可悬停水层。' },
  'Perforate Acetabulum Erect Gait': { name: '穿孔髋臼直立矢状步态', desc: '四肢垂直收拢于躯干正下方，彻底解除奔跑弯曲对肺部呼吸的压迫。' },
  'Pneumatized Cervical Air-Sac Sinuses': { name: '骨骼含气腔与单向呼吸气囊', desc: '呼吸气囊侵入中空椎骨形成蜂窝骨小梁，令数十吨巨躯依旧轻盈高效。' },
  'Asymmetric Aerodynamic Flight Remiges': { name: '不对称空气动力飞羽羽片', desc: '羽小钩互锁且前窄后宽的初级飞羽，单根羽毛即可产生稳定升力。' },
  'Tribosphenic Mortar-And-Pestle Molar': { name: '三尖齿杵臼式精准咬合臼齿', desc: '原尖与下次小盆精密对合，在同一咀嚼动作中兼顾剪切与研磨。' },
  'Lignified Tracheid Vascular Conduit': { name: '木质化管胞维管输水系统', desc: '木质素加厚的次生壁抵抗负压塌陷，支撑陆生植物向高空树冠攀升。' },
  'Angiosperm Double Fertilization & Carpel': { name: '被子植物心皮包被与双受精', desc: '心皮保护胚珠并快速合成胚乳，引爆白垩纪陆地生态革命。' },
  'Tubular Mud-Stabilizing Spines': { name: '中空防沉陷锚定泥刺', desc: '细长中空的方解石壳刺向四周伸展，防止壳体沉入稀软灰泥。' },
  'Zigzag Anti-Silt Commissure': { name: '锯齿状防泥沙折曲接合缘', desc: '波状起伏的双壳闭合缝在不增大缝宽的前提下倍增进水面积并阻挡粗砂。' },
  'Acid-Radula Durophagous Drilling': { name: '酸液–齿舌协同穿壳钻孔', desc: '穿孔腺分泌酸液软化贝壳后由齿舌刮穿规整圆孔，留下典型捕食痕迹。' },
  'Thickened Anti-Crushing Shell Varix': { name: '防碎壳加厚纵胀肋', desc: '周期性增厚的壳口纵肋，有效抵御螃蟹巨螯与压碎食性鱼类咬合。' },
  'Hyponome Funnel Jet Propulsion': { name: '肉质漏斗高速喷水推进', desc: '外套膜强力收缩经可转向腹漏斗喷出水流，实现迅捷机动与后退闪避。' },
  'Locked Sphaeroidal Enrollment': { name: '锁扣式球状防御卷曲', desc: '尾甲边缘严丝合缝地扣入头甲腹缘槽内，化作无懈可击的钙质圆球。' },
  'Hypertrophied Anti-Predator Genal Spines': { name: '特化超长防捕食颊刺', desc: '向后大幅延展的头甲侧刺显著增大有效吞咽直径，令捕食者无从下口。' },
  'Raptorial Serrated Chelae': { name: '掠食性锯齿巨螯附肢', desc: '特化膨大的带齿前附肢，可轻易剪断早期甲胄鱼与三叶虫外甲。' },
  'Mutable Catch-Collagen Ligaments': { name: '可变刚度抓握胶原韧带', desc: '受神经调控的可变结缔组织，无需消耗 ATP 即可将滤食腕扇锁定数日。' },
  'Self-Sharpening Bone Gnathal Blades': { name: '自锐式膜质骨颚咬合刃', desc: '上下颌半齿质骨板每次闭合相互研磨出剃刀般锋利的剪切刃口。' },
  'Protrusible Suction-Feeding Premaxilla': { name: '可前伸负压吸食前颌机构', desc: '四连杆颅骨运动瞬间向前弹出管状口吻，以强大水流吸入敏捷猎物。' },
  'Thunniform Lunate Caudal Hydrofoil': { name: '金枪鱼式新月形高速尾鳍', desc: '高展弦比新月尾叶配合局部恒温红肌，实现跨大洋高速巡航。' },
  'Giant Deep-Diving Sclerotic Ring': { name: '深潜巨型骨质巩膜环', desc: '巨大的环形眼眶骨片支撑超大角膜抗击水压，在幽暗中层海捕捉微光乌贼。' },
  'Serrated Ziphodont Blade Dentition': { name: '侧扁锯齿状刃齿齿列', desc: '刀片状齿冠前后缘密布显微小锯齿，高效撕裂大型猎物肌纤维。' },
  'Multi-Row Occlusal Dental Battery': { name: '多排叠瓦状高冠齿板', desc: '数百枚紧密堆叠的自磨蚀牙齿组成研磨矩阵，粉碎木贼与针叶硬纤维。' },
  'Dermal Osteoderm Armor Shield': { name: '真皮骨板装甲背盾', desc: '皮肤内成骨交织成兼具柔韧度与抗冲击力的复合生物装甲。' },
  'Maxilloturbinate Endothermy': { name: '鼻甲骨卷曲恒温保湿结构', desc: '鼻腔内精密卷曲的薄骨片在高强度有氧呼吸中回收热量与水分。' },
  'Ultrasonic Biosonar Echolocation': { name: '高频超声生物声呐回声定位', desc: '发射并解析高频声波回波，在暗夜天空或浑浊河海中锁定猎物。' },
  'C4 Kranz Carbon-Concentrating Pathway': { name: 'C4 花环结构碳浓缩途径', desc: '在中新世低 CO2 与干旱环境下抑制光呼吸，推动全球草原生态系统扩张。' },
  'Planktotrophic Larval Dispersal': { name: '浮游营养型远洋幼虫扩散', desc: '长期随洋流漂浮取食的幼虫维持跨洋盆基因流，赋予物种广域分布（Jablonski 效应）。' },
  'Direct-Developing Lecithotrophic Brood': { name: '卵黄营养直达发育策略', desc: '低扩散能力的大型富卵黄胚胎促使地方性快速成种与高特有度。' },
  'Photosymbiotic Reef Framework': { name: '光共生三维造礁骨架', desc: '内共生藻类光能驱动快速钙化，构筑海洋生物多样性热点礁体。' },
  'Post-Extinction Disaster Opportunist': { name: '大灭绝后灾难泛滥先锋种', desc: '在生物大灭绝清空生态位后的荒芜海陆中呈爆发式优势扩繁。' },
  'Bradytelic Morphological Stasis': { name: '迟缓演化形态停滞（活化石）', desc: '历经数千万乃至数亿年沧海桑田而骨骼形态几乎保持不变。' },
  'High-Turnover Biostratigraphic Zone Marker': { name: '高更替生物地层标准化石', desc: '演化更替极快且全球广布，可将岩层年代精确标定在百万年之内。' },
  'Floral Pollination Mutualism': { name: '显花传粉协同演化互惠', desc: '特化口器与感觉器官同被子植物花部结构深度耦合协同辐射。' },
  'Eusocial Caste Division': { name: '真社会性品级分工体系', desc: '繁殖蚁后/蜂后与不育工品级高度协作，主导陆地生态系统生物量。' },
  'Viviparous Pelagic Live Birth': { name: '远洋胎生繁殖适应', desc: '在海中直接分娩幼体，使海生爬行动物或盾皮鱼彻底摆脱上岸产卵束缚。' },
  'High-Latitude Polar-Winter Deciduousness': { name: '高纬极夜同步落叶策略', desc: '在漫长温暖但黑暗的温室极夜来临前同步落叶休眠以降低呼吸损耗。' },

  // Curated Signature Tags (44 PBDB Taxa)
  'Archean Cellular Trichome': { name: '太古宙细胞丝状体列', desc: '保存于 34.6 亿年前燧石中的早期原核微生物链状结构。' },
  '3.46 Ga Oldest Microfossil Horizon': { name: '34.6 亿年最古老微体层位', desc: '地球最早期生命演化的关键岩石地球化学与形态学窗口。' },
  'First Macroscopic Eukaryote Jump': { name: '真核生物首次宏体化飞跃', desc: '突破原核微生物尺寸上限，肉眼可见的螺旋碳质带状化石。' },
  'Post-GOE Oxygen Threshold': { name: '大氧化事件后氧阈值突破', desc: '大气游离氧上升为有氧呼吸与大型真核细胞提供能量基础。' },
  'Aphotic Non-Photosynthetic Giant': { name: '无光带非光合深水巨型生物', desc: '栖息于透光层以下深海火山灰斜坡，完全不依赖光合作用。' },
  'Precambrian Holotype Landmark': { name: '前寒武纪宏体化石里程碑正模', desc: '首件被确认为前寒武纪深时地层产出的大型复杂生物正模标本。' },
  'Cholesterol Animal-Biomarker Proof': { name: '胆固醇动物分子生物标志物实证', desc: '化石有机膜检出高丰度胆甾烷，一锤定音证实其后生动物属性。' },
  'Glide-And-Digest Mat Footprints': { name: '菌席滑行外消化连续足迹', desc: '在微生物席表面留下一连串原地贴附消化有机质的幽灵印痕。' },
  'Stalked 16,000-Lens Compound Eyes': { name: '具柄一万六千小眼巨型复眼', desc: '寒武纪海洋中最敏锐的顶级掠食视觉器官之一。' },
  'Segmented Spiny Frontal Appendages': { name: '分节带刺掠食性前附肢', desc: '灵活卷曲抓取猎物的一对多节腹刺捕食大附肢。' },
  'Radial Oral Cone': { name: '辐射对称齿板口锥', desc: '由环形带齿骨板组成的菠萝圈状吸吮压碎口器。' },
  'Five Mushroom-Stalked Eyes': { name: '五枚蘑菇柄状复眼', desc: '头部顶端排列五枚有柄眼睛，视野覆盖整个上方水体。' },
  'Flexible Claw-Tipped Frontal Nozzle': { name: '前端带螯可弯曲吻管', desc: '长鼻状柔韧吻端生有对合分叉爪，可将泥中猎物送入口中。' },
  'Paired Dorsal Cone-In-Cone Spines': { name: '成对背侧叠锥状防御硬刺', desc: '背部耸立七对磷酸盐硬刺，曾被早期学者误认为行走步足。' },
  'Circumoral Pharyngeal Teeth': { name: '环口齿与针状咽齿环', desc: '电镜揭示其头部前端具微笑状单眼对及环形吸食咽齿。' },
  'Cambrian Trilobite Gigantism': { name: '寒武纪大型三叶虫巨型化', desc: '体长近四十厘米的寒武纪中期阿瓦隆外陆棚巨型三叶虫。' },
  'Swept-Back Librigenal Spines': { name: '后掠长剑状活动颊刺', desc: '活动颊向后延伸出修长颊刺，稳定泥面姿态并威慑捕食者。' },
  'Calcitic Endosiphuncular Ballast': { name: '体管内方解石重锤配重锥', desc: '壳尖内部沉淀致密钙质内锥，使数米长的直壳在水中保持水平姿态。' },
  'Pre-Gnathostome Apex Giant': { name: '有颌鱼类崛起前的海洋巨霸', desc: '奥陶纪热带浅海食物链顶端的巨型头足类霸主。' },
  'Blade-Spined Raptorial Forelimbs': { name: '刃刺成排掠食性特化前肢', desc: '第三对步足密布长剑状捕食刺，如捕兽夹般合拢锁死猎物。' },
  'Cercal Grasping Telson': { name: '钳状可动尾剑（尾节）', desc: '尾部特化出罕见的对握分叉尾节结构。' },
  'First Lignified Water-Conducting Xylem': { name: '最早的木质化输水木质部', desc: '显微镜下可见环纹管胞，开启维管植物登陆大陆的历史序幕。' },
  'Dichotomous Trumpet Sporangia': { name: '二歧分枝喇叭状顶生孢子囊', desc: '无叶无根的光滑绿茎等分分叉，顶端托起散播孢子的杯状囊体。' },
  'Four-Bar Linkage 5,000-N Bite': { name: '四连杆机构五千牛顿超强咬合', desc: '泥盆纪海洋最具毁灭性的瞬时开合剪咬力学结构。' },
  'Weight-Bearing Distal Fin-Wrist': { name: '承重型远端鳍腕关节', desc: '肉鳍内部具备桡骨、尺骨与原始腕骨同源结构，可在浅水河床撑起身体。' },
  'Mobile Neck (Operculum Lost)': { name: '鳃盖骨退化与可自由转动颈部', desc: '头颅首次与肩带脱离，可在浅滩独立转头捕食。' },
  'Expanded Spiracular Lung Tract': { name: '扩大喷水孔与肺呼吸通道', desc: '头顶宽大喷水孔配合原始肺囊，适应泥盆纪低氧沼泽水体。' },
  'Rostral Three-Pronged Combat Trident': { name: '吻端超长三叉戟状格斗角', desc: '头部前端伸出精巧的三叉长角，推测用于种内求偶角力。' },
  'Schizochroal Eye Towers': { name: '高耸塔状裂色复眼', desc: '高抬于颊部之上的潜望镜式高分辨率复眼。' },
  'Rigid Transverse Eyestalk Bar': { name: '刚性横向双端眼柄杆', desc: '躯干前部横亘一根细棒，两端各托举一枚富含黑素体的杯状眼。' },
  'Stylet-Armed Grasping Trunk': { name: '前端带齿吻爪柔韧长吻', desc: '长吻末端具带小齿的铰接钳口，系统发育归属至今成谜。' },
  '32%-O2 Tracheal Gigantism': { name: '32% 高氧大气气管巨型化', desc: '石炭纪极高大气氧分压使昆虫盲端气管扩散效率足以支撑鹰隼级翼展。' },
  'Corrugated Raptorial Wings': { name: '波纹加强型掠食长翅', desc: '强劲翅脉支撑高速巡弋，在空中捕食其他大型古生代昆虫。' },
  'Diamond Leaf-Cushion Photosynthetic Bark': { name: '菱形叶座光合作用树皮', desc: '树干表面布满菱形叶座气孔，整株巨树树干均可直接进行光合作用。' },
  'Global Atmospheric CO2 Drawdown': { name: '全球大气二氧化碳巨量封存', desc: '难降解木质树皮大规模埋藏成煤，抽空温室气体并诱发晚古生代大冰期。' },
  'Logarithmic Symphyseal Tooth-Saw Whorl': { name: '下颌联合部对数螺线旋齿轮', desc: '终生不脱落的下颌中线牙齿卷成电锯状螺旋齿盘，令古生物学家困惑百年。' },
  'Soft-Cephalopod Shucking Bite': { name: '头足类软体剥壳切割咬合', desc: '旋齿闭合时将菊石或鹦鹉螺软体从壳口钩拉并切片吞食。' },
  'Vascularized Neural-Spine Sail': { name: '富血管神经棘体温调节背帆', desc: '高耸棘刺间张开富含血管的皮膜，在清晨日照下快速提升核心体温。' },
  'Tear-Drop Ziphodont Caniniforms': { name: '泪滴截面异型犬齿化利齿', desc: '颌骨分化出大小迥异的门齿与长犬齿形齿——其名“异齿龙”由此而来。' },
  'Continental-Drift Proof Distribution': { name: '大陆漂移学说铁证跨洋分布', desc: '横跨南美、非洲、印度、澳洲与南极洲的陆生种子化石，印证冈瓦纳古陆拼合。' },
  'Hypercapnic Burrow Torpor': { name: '高碳酸血洞穴蛰伏耐受力', desc: '桶状胸廓与掘穴习性助其耐受大灭绝早三叠世极端缺氧酷热环境。' },
  'Viviparous Tail-First Live Birth': { name: '尾部先出远洋胎生分娩化石实证', desc: '多件霍尔茨马登标本定格了幼崽尾部率先滑出产道的防溺水分娩瞬间。' },
  'Clawed Three-Fingered Wing + Toothed Jaws': { name: '具三指利爪飞翼与具齿颌骨', desc: '兼具兽脚类恐龙骨骼牙齿与现代鸟类不对称飞羽的经典过渡体制。' },
  'Wide-Gape Ventroflexion Neck Strike': { name: '超大张角颈肌下劈斩击咬合', desc: '头骨可张开近 80 度，借强健颈肌如战斧般向下猛劈大型猎物。' },
  'Lacrimal Cranial Display Horns': { name: '泪骨眶前展示角冠', desc: '眼眶前上方耸立一对角质覆盖的泪骨嵴突，用于种内识别与炫耀。' },
  'Shaggy 20-cm Filamentous Coat on 1.4-t Giant': { name: '1.4 吨巨躯披覆 20 厘米丝状长羽', desc: '已知体型最大的全身保存羽毛印痕恐龙，印证大型暴龙超科保温羽衣。' },
  'Midline Rugose Nasal Crest': { name: '吻背中线褶皱鼻骨冠', desc: '吻部背侧发育粗糙隆起的装饰性骨质中嵴。' },
  'Snout Neurovascular Pressure-Pore Array': { name: '吻端神经血管水压感受孔阵列', desc: '修长吻端密布连通三叉神经的感压微孔，可在浑水中感知鱼群游动波纹。' },
  'Tall Finned Caudal Propulsion Tail': { name: '高耸桨状尾神经棘推进尾鳍', desc: '尾椎发育极高神经棘构成宽阔扁平尾桨，以波状摆动在河道推进。' },
  'Dense Pachyostotic Ballast Bones': { name: '致密骨硬化潜水配重肢骨', desc: '四肢长骨髓腔实心致密化，如同企鹅与海牛般增加水中潜伏比重。' },
  'All-Time Cephalopod Shell Size Maximum': { name: '地质史有壳头足类体型之巅', desc: '壳径近两米、活体总重逾吨，创下卷曲菊石演化史最大体型纪录。' },
  '35,000-N Osteophagous Bone-Pulverizing Bite': { name: '3.5 万牛顿食骨碎骨终极咬合', desc: '粗壮圆锥形D字截面巨齿配合愈合鼻骨，可直接咬碎角龙与鸭嘴龙骨骼。' },
  '55° Binocular Stereoscopic Vision': { name: '55 度广角双目立体视觉', desc: '宽阔后颅与前向眼眶赋予超越现代猛禽的景深测距视野。' },
  'Vertical Upward-Snapping Mandible Trap': { name: '垂直向上弹射镰刀状捕食上颚', desc: '不同于现生蚂蚁水平咬合，其长镰刀状上颚向上翻起将猎物钉向额角。' },
  'Metal-Reinforced Clypeal Horn': { name: '金属元素富集加固唇基额角', desc: '同步辐射扫描证实其头顶独角边缘富集锌锰元素以强化穿刺硬度。' },
  'Underwater Mandibular Sound-Conduction Pad': { name: '下颌骨水下声波传导脂肪垫槽', desc: '下颌大孔容纳导音脂肪垫，开启鲸类水下定向听觉演化之路。' },
  'Hoof-Tipped Webbed Hind Feet': { name: '趾端具小蹄蹼状大型后足', desc: '强健后掌兼备陆地行走小蹄与划水蹼足，完美衔接偶蹄类与早期鲸类。' },
  '180,000-N Whale-Rib Shearing Bite': { name: '18 万牛顿剪断鲸肋极限咬合', desc: '地球生命史上咬合力最惊人的掠食巨颚，专司猎杀新近纪须鲸。' },
  'Regional Mesothermic Swimming Muscles': { name: '局部中温恒温游泳红肌', desc: '维持高于海水温度的核心游泳肌群，拓宽温带高生产力捕食海域。' },
  'Largest Known Land Mammal Ceiling': { name: '陆生哺乳动物生理体型上限', desc: '肩高近五米、体重近二十吨，触及胎盘类哺乳动物陆地繁衍极限。' },
  'Prehensile Tapir-Like Upper Lip': { name: '貘状灵活卷握取食上唇', desc: '深缩鼻切迹表明其具肌肉发达的卷握长唇，卷食高大乔木嫩枝。' },
  '120° Gape & Knife-Edged Upper Canines': { name: '120 度超大张口与匕首状扁平剑齿', desc: '特化颌关节允许大角度张口，以 28 厘米锯齿上犬齿精准切断猎物颈部血管气管。' },
  'Hypertrophied Forelimb Wrestling Power': { name: '极度粗壮搏击型锁控前肢', desc: '强壮前肢先将野牛或大地懒死死按倒固定，再施以致命剑齿刺击，避免折断扁薄犬齿。' },
  'Organophosphatic Stratiform Valves': { name: '几丁磷灰石层状弹性壳瓣', desc: '由几丁质有机层与磷灰石交替叠合的特殊腕足动物壳质。' },
  '66-Million-Year Lazarus Fossil Gap': { name: '跨越 6600 万年“拉撒路”化石空白', desc: '自白垩纪末从全球地层记录中彻底消失，却于 1938 年在深海现生重现人间。' },
  'Intracranial Hinged Braincase Joint': { name: '颅内可动铰链关节脑颅', desc: '肉鳍鱼纲祖征性的前后脑颅可动关节，现生脊椎动物中唯矛尾鱼独存。' },
  'Rostral Organ Electroreception': { name: '吻部胶质电感受器腔', desc: '吻端中央腔室充满导电胶质，在漆黑火山溶洞中探测猎物微弱生物电场。' },
  'All-Time Terrestrial Arthropod Size Maximum': { name: '陆生节肢动物地质史最大体型', desc: '体长逾两米五、宽逾半米，石炭纪森林地表无可匹敌的披甲倍足类巨人。' },
  'Diplosegmental Parallel Trackways': { name: '双体节双轨平行巨型足迹带', desc: '在石炭纪河岸砂坝上留下宽达一米的双排密集步足印痕（Diplichnites）。' },
  'Transverse Furrowed Nasal Display Comb': { name: '横向扇形波纹鼻泪骨头冠', desc: '两眼上方横立一面精致如折扇的薄骨冠，赢得“猫王龙”昵称。' },
  'Polar-Winter Forest Predator': { name: '南极高纬季节性温凉森林顶级猎手', desc: '适应早侏罗世南纬 65 度漫长冬季极夜森林的兽脚类巨兽。' },
  '1.6-Meter Camellate Dorsal Vertebrae': { name: '1.6 米蜂窝状含气背椎巨骨', desc: '单节背椎高达一米六，内部遍布减重气腔小室以支撑三十余米身躯。' },
  'Absolute Land-Animal Biomechanical Limit': { name: '陆生动物生物力学绝对质量极限', desc: '体重逾七十吨，逼近骨骼抗压与心血管供血物理极限。' },
  'Metatarsal Hindlimb Flight Remiges': { name: '跖骨长飞羽双翼四翅构型', desc: '不仅前肢具羽翼，后肢小腿与足部亦生有长而不对称的飞羽，构成双翼滑翔面。' },
  'Blue-Black Iridescent Melanosome Array': { name: '蓝黑色金属虹彩杆状黑素体阵列', desc: '扫描电镜下高长径比杆状黑素体还原出如乌鸦般闪耀的蓝黑色金属光泽羽毛。' },
  'Hyperextensible Digit-II Sickle Claw': { name: '高仰伸第二趾镰刀形捕食巨爪', desc: '平时高高抬离地面免受磨损，搏杀时猛然扣刺固定猎物要害。' },
  'Combat-Burial Behavior Fossil': { name: '“搏斗恐龙”瞬间活埋行为学奇观', desc: '湿沙丘坍塌将正在生死缠斗的伶盗龙与原角龙定格在同一块砂岩中。' },
  'All-Time Powered Flight Size Ceiling': { name: '地球生命主动飞行体型巅峰', desc: '翼展逾十米、站立如长颈鹿般高耸，刷新动力飞行生物尺寸上限。' },
  'Vaulting Forelimb Launch Mechanics': { name: '前肢撑跳弹射起飞生物力学', desc: '利用强壮翼掌四足猛力撑地弹跳近三米高空，随即展开巨翼拍击升空。' },
  'Ectothermic Greenhouse Paleothermometer': { name: '古新世热带温室古温度计巨蟒', desc: '巨型变温动物的代谢物理定律反演出当时赤道雨林年均温高达 32°C。' },
  '250+ Articulated Constriction Vertebrae': { name: '逾 250 节粗壮缠杀椎骨列', desc: '长达十三米的躯干由数百枚粗大前凹型椎骨串联，足以绞杀史前鳄类。' },
  'Cold-Adapted Hemoglobin Amino-Acid Shift': { name: '抗寒血红蛋白氨基酸适应性突变', desc: '古 DNA 证实其血红蛋白携特定突变，在极寒肢端仍能高效释放氧气。' },
  '26-Plate Enamel Ridge Grazing Molars': { name: '26 片密集釉质脊草食高冠臼齿', desc: '如搓衣板般密集排列的牙釉质齿板，一生六次换齿以磨碎冰原干硬苔草。' },
  '200-Myr Foliar Stasis & CO2 Stomatal Proxy': { name: '两亿年叶形停滞与古大气 CO2 气孔指标', desc: '扇形二歧叶脉自侏罗纪延续至今，其表皮气孔指数成为重建古气候的金标准。' },
  'Motile Multiflagellate Sperm': { name: '具游动多鞭毛精子原始生殖特征', desc: '保留种子植物早期演化阶段极为罕见的游动精子受精机制。' },

  // Expanded Procedural & Curated PBDB Adaptations (Clades + Ichnology + 56 New Holotypes)
  'Peridermal Cortical-Band Rhabdosome': { name: '半环状胶原皮层笔石体骨架', desc: '群体个虫分泌交联胶原蛋白半环叠合而成轻盈坚韧的浮游锯齿状群体。' },
  'Nema Vane & Pneumatophore Float': { name: '胎管线管风帆与浮胞悬停器', desc: '笔石体顶端延伸的线管与充气浮囊使其悬停于富营养贫氧上升流带。' },
  'Multi-Element Fluorapatite Denticle Apparatus': { name: '多齿元氟磷灰石精密咬合齿器', desc: '前端抓取刺棒与咽部臼齿状切片齿元协同运作——脊椎动物最早的精密牙齿系统。' },
  'Tessellated Aspidin Sensory Headshield': { name: '无细胞骨质镶嵌电感头甲盾', desc: '无细胞膜质骨头盾内密布侧线管与震动感受区，保护早期无颌鱼脑颅。' },
  'Polymorphic Colonial Autozooids & Avicularia': { name: '多型分工群体自个虫与鸟头体', desc: '滤食个虫、育卵室与钳状防御个虫高度模块化分工协作。' },
  'Helical Screw-Axis Fenestrate Baffle': { name: '阿基米德螺旋中轴窗格导流扇', desc: '钙质螺旋轴引导微弱海流沿网状扇叶旋转上升，大幅提升滤食效率。' },
  'Saprotrophic Lignin-Degrading Hyphal Network': { name: '木质素降解腐生菌丝网络', desc: '分泌胞外过氧化物酶分解顽固植物多聚物，驱动陆地碳循环与古土壤形成。' },
  'Giant Columnar Nematophyte Trunk': { name: '八米巨柱状原杉菌管状菌髓', desc: '粗细菌丝交织成高达八米的陆地巨塔，在乔木演化前称霸泥盆纪天际线。' },
  'Pentadactyl Weight-Bearing Chiridium': { name: '承重型五趾化陆生四肢（手足型附肢）', desc: '分化完备的腕踝关节与指趾骨首次将脊椎动物体重稳稳传递至陆地泥滩。' },
  'Infolded Labyrinthodont Enamel': { name: '迷宫状内褶迷齿牙釉质结构', desc: '齿质与釉质呈复杂迷宫状向内折叠交锁，赋予大型水边捕食者极高的抗扭折牙冠强度。' },
  'Hydrofoil Boomerang Cranial Horns': { name: '回旋镖翼型水动力升力头角', desc: '风洞与水槽实验证实其后掠扁平头角在迎流微抬时即可产生稳定上浮升力。' },
  'Rib-Fused Costal Carapace & Plastron': { name: '肋骨加宽愈合背甲与腹甲堡垒', desc: '背肋向外扩展与真皮骨板愈合成坚不可摧的移动骨甲。' },
  'Secondary Bony Palate & Death-Roll Torque': { name: '次生骨质硬腭与水下“死亡翻滚”扭矩', desc: '骨质次生腭彻底分隔鼻咽道与口腔，允许水下咬死猎物并高速翻滚撕裂。' },
  'Parietal Neck-Frill & Brow-Horn Display': { name: '顶鳞骨巨型颈盾与眶上长角阵列', desc: '富血管骨质头盾配合角质长角，兼顾种内决斗防御与视觉展示。' },
  'Caudal Thagomizer & Osteoderm Tail Club': { name: '尾端骨质尖刺簇（尾刺）与重型尾锤', desc: '骨化肌腱牵引沉重骨锤或尖锐尾刺横扫，足以击碎大型兽脚类胫骨。' },
  'Xenarthrous Supplemental Vertebral Joints': { name: '异关节腰椎附加咬合突结构', desc: '腰背椎间特有的额外互锁关节突，为大地懒直立扯枝与掘土提供刚性支撑。' },
  'Systematic Sediment-Mining Spreiten': { name: '系统性回填觅食潜穴纹层（觅食迹）', desc: '沿等深线不重复地往返犁食富有机质海泥，留下精密的几何状回填构造。' },
  'Colonial Nesting & Avian-Style Egg Brooding': { name: '集群营巢与鸟类式展翼抱窝孵卵', desc: '成对环形排列恐龙蛋窝，亲龙张开带羽前肢覆盖蛋环恒温孵化。' },
  'Bone-Crushing Phosphatic Scatology': { name: '碎骨食性磷酸盐矿化粪化石', desc: '富含骨磷的捕食者粪便在成岩早期快速磷酸盐化，完整封存猎物骨片与鳞片。' },

  // Signature Tags of 56 Expanded Curated PBDB Species
  'Oldest Fossil Record of Meiotic Sex': { name: '十亿年前最早减数分裂有性生殖实证', desc: '四分体楔形排列的孢子团块记录了真核生物有性基因重组的黎明。' },
  'Differentiated Holdfast & Spore Packets': { name: '多细胞固着器与生殖孢子分化', desc: '已具备基部固着细胞与繁殖细胞明确分工的早期多细胞红藻。' },
  'Earliest Metazoan Skeletal Armor': { name: '地球最早的动物生物矿化硬壳', desc: '埃迪卡拉纪末期率先分泌高镁方解石叠套锥管以抵御早期捕食压力。' },
  'Predatory Borehole Escalation': { name: '寒武纪前夜钻孔捕食军备竞赛', desc: '多达五分之一的钙质管壁留有规整圆形钻孔，见证最早的攻防协同演化。' },
  'Paired Radular Fan Scratch-Traces': { name: '成对扇形齿舌刮食遗迹（金伯拉迹）', desc: '身体前端与放射状成对刮痕相连，证实其已用原始齿舌刮食微生物席。' },
  'Frilled Respiratory Mantle Margin': { name: '褶边呼吸外套膜周缘构型', desc: '椭圆形背部硬韧外套膜边缘环绕精细呼吸褶，展现干群软体动物面貌。' },
  'Sigmoid Muscle Myomeres & Dorsal Notochord': { name: 'S 形分节肌节与背部弹性脊索', desc: '沿身体两侧排列近百对人字形肌节与背脊索，奠定脊索动物游泳原型。' },
  'Cambrian Chordate Bodyplan Anchor': { name: '寒武纪脊索动物门体制坐标', desc: '伯吉斯页岩中最著名的基干脊索动物代表，见证脊椎动物远祖的低调起步。' },
  'Chainmail Sclerite Coat + Sabre Spines': { name: '锁子甲骨片外衣与双排军刀长刺', desc: '全身覆满瓦状几丁质鳞片，背侧竖立两排弯刀状防御长棘。' },
  'Bipartite Odontophore Radula': { name: '双排齿舌软骨刮磨口器', desc: '口部内藏两排锯齿状角质刮齿，在寒武纪海绵草甸上刮食菌藻。' },
  'Four Swept-Back Cephalic Shield Horns': { name: '四枚大角度后掠头盾长刺角', desc: '狭小头甲向后伸出两对修长弯角，是伯吉斯页岩最具辨识度的剪影。' },
  'Structural Cuticular Diffraction Iridescence': { name: '表皮纳米光栅衍射彩虹结构色', desc: '几丁质微观刻纹可在幽暗海底散射出金属般炫目的结构虹彩。' },
  'Earliest Paired Eyes, Nasal Sacs & Braincase': { name: '最早成对相机眼、鼻囊与软骨脑颅', desc: '5.18 亿年前澄江海口鱼已齐备脊椎动物头部感官与脑颅核心蓝图。' },
  'Cartilaginous Vertebral Arcualia': { name: '脊索背侧原始软骨弓片（雏形椎骨）', desc: '在弹性脊索上方成对排列软骨小弓片，迈出真脊椎演化的关键一步。' },
  'Headlight-Like Front-Facing Paired Orbits': { name: '车灯般并列朝前呆萌双眶', desc: '成对圆眼紧挨吻部最前端，搭配永远微张的无颌圆口而风靡全球。' },
  'Comb-Setose Plankton-Sieving Appendages': { name: '密排刚毛梳状浮游生物滤食网', desc: '前附肢内侧排列毫米级精细滤水刚毛，将掠食凶器改造为巨型滤食器。' },
  'Dual Dorsal & Ventral Swimming Flap Rows': { name: '背腹双排成对波状游泳侧叶', desc: '三维立体保存的摩洛哥标本首次揭示恐虾类具有上下两排游泳翼瓣。' },
  'Pendent Tuning-Fork Two-Stipe Colony': { name: '下垂音叉形双枝笔石群体', desc: '两根锯齿状胞管枝自胎管向下对称分叉，形似一枚精致的金属音叉。' },
  'Clay-Replaced Trunk Myomeres & Eye Capsules': { name: '黏土矿物交代鳗形肌节与大眼囊', desc: '苏姆页岩罕见软体印痕终结了牙形石长达百余年的真实本体之谜。' },
  'Herringbone Endopodite Scratch Ridges': { name: '人字形三叶虫内肢掘泥抓痕脊', desc: '双叶沟槽上规整排列的 V 形斜脊精细记录了三叶虫多对步足向内刨砂的节律。' },
  'Gondwanan Shoreline Stratigraphic Key': { name: '环冈瓦纳古陆浅海陆棚地层钥匙', desc: '即使在毫无壳体留存的纯石英砂岩中，仍可凭此遗迹锁定奥陶纪海岸线。' },
  'Uniserial Down-Hooked Thecal Apertures': { name: '单列向下弯钩状胞管口缘', desc: '志留纪正笔石简化为单枝结构，每个个虫管口弯曲成防淤流体力学弯钩。' },
  'Lateral-Line Vibratory Cephalic Fields': { name: '头甲背侧马赛克感震感觉区', desc: '新月形骨甲两侧嵌有微骨片覆盖的淋巴感觉场，敏锐捕捉泥底水流微颤。' },
  'Paired Muscular Pectoral Fins Before Jaws': { name: '先于上下颌演化出的肌肉质胸鳍', desc: '骨甲鱼类虽无上下颌，却已生出灵活摆动的成对胸鳍实现精准升降转向。' },
  'Heterotrophic Carbon-Isotope Signature': { name: '异养腐生碳同位素地球化学铁证', desc: '不同植株碳同位素比值随底物剧烈波动，一举证实其并非植物而是巨型真菌。' },
  '3D Cellular Stomata & Mycorrhizal Fungi': { name: '三维硅化保卫细胞气孔与共生菌根', desc: '薄片下清晰可见四亿年前植物表皮气孔及侵入皮层的丛枝菌根真菌。' },
  'Alternation of Gametophyte Generations': { name: '孢子体与配子体世代交替同层实证', desc: '莱尼热泉燧石同时封存了带颈卵器的配子体阶段，揭示早期陆生植物生活史。' },
  'Octodactyl Eight-Fingered Forelimb': { name: '八指桨状基干四足动物前掌', desc: '棘螈每只前肢生有八根手指，证实早期四足动物在定型为五指前曾经历多指实验。' },
  'Ossified Fish-Like Internal Gill Bars': { name: '保留鱼类骨质内鳃弓水生呼吸', desc: '虽已长出四肢手指，咽部仍具完整鱼鳃沟槽，证明手指最初在水下水草间演化。' },
  'Broad Overlapping Ribcage Corset': { name: '宽阔叠瓦状承重胸廓肋骨笼', desc: '粗扁肋骨前后层叠如铠甲般托住内脏，防止离开水体浮力后肺部受压塌陷。' },
  'Heptadactyl Seven-Toed Hind Paddle': { name: '七趾鳍桨状后足构型', desc: '后肢生有七根粗壮脚趾并以皮蹼相连，兼顾泥滩匍匐与划水推进。' },
  'Clonal Tip-Breakage Asexual Propagation': { name: '风暴折断螺旋轴无性克隆扩繁', desc: '螺旋中轴折断落地后可继续向上旋生新扇叶，迅速铺满石炭纪浅海。' },
  'Hollow Bamboo-Like Nodal Pith Cavity': { name: '竹节状中空髓腔轮生分枝乔木', desc: '树干具明显横节与宽大中空髓心，死后泥沙灌入常形成精美的纵肋髓模化石。' },
  'Rapid Silt-Burial Adventitious Rooting': { name: '抗淤埋节部速生不定根系', desc: '洪泛泥沙掩埋茎干基部时可迅速自茎节萌出新根，稳固占领曲流河沙洲。' },
  'Three Pairs of Enlarged Palatal Fangs': { name: '口腔腭骨三对巨型锁猎獠牙', desc: '不仅颌缘密布迷齿，口腔顶壁更矗立三对粗大腭牙，令滑溜猎物插翅难逃。' },
  'Gape-Proof Lateral Skull Span': { name: '防吞咽超宽横向头角翼展', desc: '成体头角左右翼展远超同期大型掠食鱼与异齿龙咽喉宽度，提供被动物理防御。' },
  '15-cm Serrated Gorgonopsian Sabers': { name: '15 厘米锯齿扁平丽齿兽巨型剑齿', desc: '早在剑齿虎出现两亿五千万年前，合弓纲丽齿兽便已演化出致命的长剑犬齿。' },
  'Terminal Permian Apex Predator Turnover': { name: '二叠纪最末期陆地顶级掠食者绝唱', desc: '统治晚二叠世北方大陆与卡鲁盆地，最终消逝于大灭绝地层界线之下。' },
  'Thumb-Like Outturned Fifth Pedal Digit': { name: '外翻似拇指状第五后趾掌印', desc: '后足外侧第五趾向外弯曲如人类大拇指，令十九世纪早期学者误以为巨兽“反掌行走”。' },
  'Narrow-Gauge Erect Archosaur Gait Proof': { name: '窄轨直立行走伪鳄类步态铁证', desc: '左右足迹紧贴中线延伸，证明三叠纪早期主龙类已告别爬行类两侧匍匐步态。' },
  'Full Ventral Plastron Before Dorsal Carapace': { name: '腹甲率先完整愈合而背部仅具宽肋', desc: '揭晓龟壳起源百年谜题：龟类先演化出腹甲防御水下偷袭，随后才闭合背甲。' },
  'Marginal Palatal & Jaw Teeth Retained': { name: '上下颌与腭部保留原始细齿列', desc: '不同于现生龟鳖完全无齿的角质喙，半甲齿龟口中仍排列着尖细真齿。' },
  'Blue-Whale-Scale Marine Reptile Gigantism': { name: '媲美蓝鲸体型的三叠纪海爬巨化', desc: '体长二十一米，仅用三千余万年便从陆生祖先演化为大洋巨无霸。' },
  'Juvenile-Only Teeth → Adult Suction Jaws': { name: '幼体具齿至成体无齿负压吸食转化', desc: '成年个体颌骨完全退化牙齿，如现代抹香鲸与突吻鲸般深潜吸食头足类。' },
  'Monodominant Drought-Flood Bonebed': { name: '干旱水源地聚集与山洪单种尸骨层', desc: '新墨西哥幽灵牧场单层富集上千具不同年龄腔骨龙骨架，完整重构恐龙种群生态。' },
  'Double Mammalian-Reptilian Jaw Articulation': { name: '齿骨–鳞骨与关节骨–方骨双颌关节', desc: '下颌同时保留旧爬行类颌关节与新哺乳类颌关节，见证旧颌骨退化为中耳听小骨的前夜。' },
  'Single Milk-To-Adult Tooth Replacement': { name: '乳齿至恒齿一生仅换一次齿（双出齿）', desc: '终结爬行类终身换齿模式，表明幼崽早期依赖母乳喂养，待颌骨定型后长出精准咬合恒齿。' },
  'Pseudoplanktonic Driftwood Rafting Life': { name: '倒悬针叶浮木跨洋假浮游生活', desc: '长达十余米的柔韧海百合茎锚定在漂浮圆木下方，随洋流在表层富氧海水中滤食。' },
  'Meter-Wide Pinnulate Filtration Crown': { name: '直径逾一米的羽枝密织滤食花冠', desc: '多级分叉腕枝张开如银色巨伞，沉入霍尔茨马登缺氧海底后毫发毕现。' },
  'Four-Hydrofoil Underwater Flight': { name: '四枚水翼鳍肢交替拍击水下飞行', desc: '前后两对宽大鳍肢均如企鹅翼般水下扑动，赋予上龙惊人的瞬时冲刺爆发力。' },
  '1.5-Meter Skull & Trihedral Caniniforms': { name: '一米五巨颅与三棱柱穿刺巨齿', desc: '粗壮吻部前端镶嵌三角形截面的穿甲犬齿形巨牙，轻松撕裂大型海爬与巨鱼。' },
  'Alternating Vascularized Dorsal Plates': { name: '双排交错排列富血管菱形背板', desc: '背部耸立十七枚布满血管沟槽的巨大骨板，兼具炫耀威慑与散热调温功能。' },
  'Gular Chainmail Throat Ossicles': { name: '咽喉部密集锁子甲圆粒护甲骨', desc: '颈腹柔软咽喉皮肤下密布数百枚扁圆小骨粒，精准防范异特龙锁喉咬击。' },
  '80-Vertebra Whip-Lash Caudal Tip': { name: '八十节细长尾椎超音速尾鞭', desc: '长达十余米的纤细尾端挥舞时可突破音障发出巨响，威慑捕食者并联络同伴。' },
  'Bifid Nuchal-Ligament Neural Spines': { name: 'V 字分叉神经棘悬索桥韧带槽', desc: '颈背椎神经棘顶端呈双叉槽，容纳粗壮弹性项韧带以省力悬吊修长脖颈。' },
  'Aktinofibril Stiffened Patagium Membrane': { name: '放射纤维加固高张力飞行翼膜', desc: '索伦霍芬微晶灰岩清晰拓印出翼膜内部平行排列的抗撕裂结构纤维。' },
  'Caudal Rudder Vane + Ganoid-Fish Bite Slabs': { name: '长尾菱形尾舵与掠食鱼类凌空反杀板', desc: '多块传奇标本定格了喙嘴翼龙刚吞下小鱼，便被大型尖嘴鱼跃出水面咬住翼膜拖入海底的瞬间！' },
  'First Non-Avian Dinosaur Protofeather Proof': { name: '全球首件非鸟恐龙原始丝状羽毛铁证', desc: '1996 年辽西出土的正模副模彻底平息百年争论，证实羽毛起源于不会飞的兽脚类恐龙。' },
  'Chestnut-And-White Striped Tail Melanosomes': { name: '栗红与纯白相间环纹长尾黑素体复原', desc: '褐黑素球状小体首次为人类还原出史前恐龙真实的栗色虎斑尾环与面部“眼罩”。' },
  'Earliest Toothless Keratinous Bird Beak': { name: '地质史最早的无齿角质鸟喙', desc: '较始祖鸟更进一步彻底退化颌齿，披覆流线型角质喙鞘并演化出尾综骨。' },
  'Paired Pintail Courtship Streamer Feathers': { name: '成对绶带状超长求偶中央尾羽', desc: '部分个体尾端拖曳两根长逾体长的飘带状饰羽，展现一亿两千万年前的求偶炫耀。' },
  'Baby Psittacosaurus Skeleton in Stomach!': { name: '胃腔内惊现鹦鹉嘴龙幼崽骨骼胃容物！', desc: '直接推翻中生代哺乳类全为弱小食虫者的成见——白垩纪古兽已在主动猎食幼年恐龙。' },
  'Shearing Eutriconodont Carnassial Incisors': { name: '粗壮切肉门齿与三尖剪切颊齿', desc: '膨大的前门齿负责咬住撕扯猎物，三尖排成一线的臼齿将肉块大口剪碎吞咽。' },
  'Petal-Less Emergent Reproductive Shoot': { name: '无花瓣原始水生裸露心皮花序轴', desc: '尚未演化出艳丽花瓣与花萼，成对雄蕊与豆荚状心皮沿出水茎轴朴素排列。' },
  '3D Keratin Armor + Reddish Countershading': { name: '三维立体角质甲鞘与红棕反荫蔽伪装色', desc: '连体表角质刺鞘与有机红棕色素分子均完好留存，证明五米重甲巨龙仍需伪装防备巨型兽脚类！' },
  'Cololite Last Meal of 85% Leptosporangiate Ferns': { name: '胃结石定格生前最后一餐（85% 薄囊蕨叶片）', desc: '腹腔内拳头大的石化胃容物包含火烧林地新生的嫩蕨叶与木炭碎屑。' },
  '3D Meandering Lattice Coiling Program': { name: '三维正交U形回折数学螺线盘绕程序', desc: '看似杂乱无章的绳结菊石壳体，实则遵循精密的三维周期摆动生长方程以维持水中姿态。' },
  '72-Vertebra All-Time Longest Plesiosaur Neck': { name: '72 节颈椎创脊椎动物颈部节数巅峰', desc: '长达七米的细颈占去体长逾三分之二，使小巧头颅能在鱼群察觉巨躯前悄然突袭。' },
  'Gizzard Gastrolith Ballast Mill': { name: '腹腔磨盘胃石与静水浮力压舱石', desc: '肋笼内常伴出数十枚磨圆光滑的外源鹅卵石，兼顾研磨猎物与调节潜水横摇。' },
  'Lightened Fenestrate Leather-Covered Shell': { name: '镂空肋骨减重革质海龟背甲', desc: '摒弃沉重实心骨板而改用肋骨桁架披覆厚革质皮肤，适应白垩纪大洋远航。' },
  'Five-Meter Pelagic Foreflipper Span': { name: '翼展逾五米的信天翁式划水前鳍肢', desc: '硕大无朋的前桨肢驱动两吨巨躯在北美西部内陆海道巡游捕食硬骨鱼与软体类。' },
  '100,000-N Bite + Unhealed Marks on Dinosaur Bones': { name: '十万牛顿碎骨咬合力及恐龙骨骼实证咬痕', desc: '北美多件鸭嘴龙尾椎与暴龙肢骨上留有与恐鳄钝圆后齿完全吻合的穿刺凹坑。' },
  'Bulbous Fenestrated Nasal Snout': { name: '球状膨大具对穿鼻窗宽阔吻端', desc: '宽扁吻尖隆起独特的球形骨鼻包，为其提供极强的抗扭转拖拽结构强度。' },
  '1.8-m Looping Nasal Acoustic Resonator': { name: '1.8 米U形回环中空鼻管低频共鸣器', desc: 'CT 三维重建与声学仿真证实其修长中空头冠可吹奏穿透密林的 30 赫兹浑厚号角声。' },
  'Vindicated “Egg-Thief” Parental Care': { name: '洗刷百年“窃蛋龙”冤屈的慈母护巢铁证', desc: '曾因伴生原角龙巢穴被误名“偷蛋贼”，戈壁抱窝正模终于证实它是在用生命守护亲生骨肉。' },
  'Longest Claws of Any Animal in Earth History': { name: '长达近一米的地球动物史最长指爪纪录', desc: '三根前指各披覆弯曲如长柄大镰刀的角质巨爪，用于拉拢高处树冠枝叶并威慑特暴龙。' },
  'Carnivore-To-Herbivore Theropod Reversal': { name: '掠食兽脚类彻底转向植食巨兽的演化奇观', desc: '宽阔盆骨容纳巨大发酵肠道、嘴前端化作角质叶喙，演绎恐龙版“大熊猫与大地懒”合体。' },
  'Ratcheting Palatal Pterygoid Teeth': { name: '上颚翼骨倒钩双排棘轮吞咽齿', desc: '除颌缘巨齿外，口腔顶壁另生两排向后弯曲的翼骨齿，配合可动颅骨将大型猎物整吞入喉。' },
  '1770s Extinction-Discovery Historical Icon': { name: '十八世纪启发居维叶“物种灭绝论”科学图腾', desc: '1780 年马斯特里赫特地下白垩矿洞出土的这具巨颚，彻底唤醒了人类对“失落史前世界”的认知。' },
  'Solid Unfenestrated Combat Cranial Shield': { name: '无开窗实心厚骨近身格斗颈盾', desc: '不同于其他具大窗减重的角龙，三角龙演化出全实心骨盾，盾面常见同类长角刺伤愈合痕。' },
  'Cross-Woven Collagen Armor Osteoderms': { name: '胶原纤维正交编织防弹复合骨板', desc: '显微切片显示其骨板内部胶原束呈三维防弹衣式交错编织，抗冲击韧性远超普通骨骼。' },
  'Flat Grooming/Grasping Nails + Opposable Hallux': { name: '扁平指趾甲与对握大足趾灵长类特征', desc: '指端由尖爪演变为扁平指甲并配以灵活对握后足，稳稳抓握始新世雨林细枝。' },
  'Furry Body Halo + Last Meal of Leaves & Berries': { name: '完整毛发碳质外轮廓与腹中树叶浆果残餐', desc: '梅塞尔油页岩以 95% 骨骼完整度连同耳廓毛影与生前最后一餐嫩叶果实一并定格。' },
  'Complete 50-cm Vestigial Three-Toed Hindlimbs!': { name: '保留完整膝盖与三趾的 50 厘米退化小后肢！', desc: '十八米蜿蜒鲸躯后部仍悬着带有髌骨、踝骨与三趾的袖珍后腿——陆生偶蹄祖先无可辩驳的烙印。' },
  'Serrated Two-Rooted Cheek Teeth': { name: '双齿根山峰状锯齿切肉颊齿', desc: '异型分化的捕食臼齿曾令十九世纪学者误以为它是海怪爬行类，实为早期顶级捕食古鲸。' },
  'Largest Known Terrestrial Mammalian Carnivore Skull': { name: '长达 83.4 厘米的陆生食肉哺乳动物最大头颅', desc: '安德鲁斯中亚考察队发掘的孤品巨颅长达八十三厘米，令棕熊与狮虎头骨相形见绌。' },
  'Cetancodontan Whippomorpha Cousin': { name: '鲸河马形类偶蹄目巨型食肉演化支', desc: '现代系统发育将其归入与河马、鲸类亲缘甚近的巨型杂食–食肉有蹄类旁支。' },
  '71.6-cm All-Time Largest Avian Skull': { name: '长达 71.6 厘米的地球鸟类史最大头骨', desc: '2007 年巴塔哥尼亚高中生偶然发现的完整巨颅，刷新了恐龙时代之后鸟类掠食者上限。' },
  'Rigid Fused Hatchet-Strike Cranium': { name: '颅骨骨缝刚性愈合战斧劈击鹰喙', desc: '舍弃普通鸟类灵活可动上喙，将弯钩巨喙与脑颅焊成一体，高速奔跑中垂直猛劈猎物脊柱。' },
  'Largest Primate in Earth History': { name: '站立高达三米的地球灵长类体型之冠', desc: '体重近三百公斤的森林巨猿，在华南亚热带喀斯特丛林中与大熊猫祖先比邻而居。' },
  '1.9-Ma Enamel Paleoproteomic Pongine Link': { name: '190 万年牙釉质古蛋白质组学红毛猩猩亲缘铁证', desc: '突破古 DNA 降解极限，从广西吹风洞臼齿釉质提取古蛋白序列，锁定其亚洲猩猩亚科身世。' },
  'Bipedal Human-Coexisting Trackways (Pehuen-Có)': { name: '与晚更新世人类并肩留存的双足直立行迹', desc: '阿根廷海岸化石足迹证实四吨重的大地懒常以后肢双足行走，并与早期美洲先民同处一片天地。' },
  '1,000-Scute Immovable Domed Bone Carapace': { name: '逾千枚梅花纹骨板焊合圆顶重装甲壳', desc: '全身由上千块厚达寸许的玫瑰花饰皮内成骨严密拼接，连脊椎亦愈合成拱桥承重梁。' },
  'Darwin’s Beagle “Law of Succession” Inspiration': { name: '启发青年达尔文“类型演替律”的贝格尔号关键化石', desc: '达尔文在潘帕斯河岸亲手发掘雕齿兽背甲并对比现生犰狳，埋下《物种起源》思想火种。' },
  'Named as Extinct Fossil 3 Years Before Living Tree!': { name: '先以灭绝化石命名三年后竟在中国深山发现活树！', desc: '1941 年日本学者据化石建立绝灭水杉属，1943–1948 年中国植物学家在鄂西磨刀溪寻获参天古树，轰动世界科学界。' },
};

export const TAPHONOMIC_SIG_ZH: Record<string, [string, string]> = {
  amber: ['三维树脂生物包体', '聚合松柏树脂在隔绝氧气与微生物条件下，将亚微米级几丁质刚毛与细胞组织三维封存。'],
  pyrite: ['黄铁矿化软组织置换', '早成岩期铁单硫化物在腐败发生前将未矿化附肢与鳃丝精细置换成金色黄铁矿（愚人金）。'],
  bst: ['伯吉斯型碳质铝硅酸盐薄膜', '自生铝硅酸盐黏土矿物迅速包裹遗体抑制细菌降解，完整保留肠道盲囊与神经索印痕。'],
  siderite: ['自生菱铁矿结核保护晕', '埋藏数日内快速沉淀的碳酸亚铁在遗体周围凝结成致密铁石结核，抵御后期压实变形。'],
  phosphatic: ['三维磷酸盐化亚细胞保真', '磷酸钙在压实前包覆细胞膜与表皮，以微米级三维精度定格胚胎或微体节肢动物。'],
  chert: ['细胞级硅化矿化封存', '富硅热泉或海水中微晶石英逐分子渗透细胞壁，完整保留植物与微生物内部显微解剖。'],
  plumage: ['黑素体羽毛 / 毛发碳质晕圈', '真黑素与褐黑素微粒在关节相连的骨架外围勾勒出栩栩如生的羽毛或皮毛轮廓。'],
  obrution: ['风暴/火山灰瞬间活埋姿态', '突发风暴浊流或火山灰沉降在数分钟内将生物原地掩埋，完整定格生前关节连接状态。'],
};

export const CURATED_ZH: Record<
  number,
  {
    commonName: string;
    paleoLocality: string;
    modernOutcrop: string;
    lithology: string;
    mineralogy: string;
    ecospace: [string, string, string];
    abundanceDesc: string;
    vignette: string;
  }
> = {
  18420109: {
    commonName: '阿佩克斯燧石丝状微体化石',
    paleoLocality: '皮尔巴拉热液浅海盆地 · 南纬22°（温室气候）',
    modernOutcrop: '西澳大利亚皮尔巴拉阿佩克斯燧石层',
    lithology: '富碳黑色燧石',
    mineralogy: '干酪根有机质细胞壁',
    ecospace: ['表生微生物席', '固着丝状体', '推定厌氧/早期光合自养'],
    abundanceDesc: '单一太古宙燧石层位',
    vignette: '富硅热液扫过无游离氧的太古宙浅海潟湖，将肉眼难辨的原核细胞链封存在三十四亿年后的古老燧石深处。',
  },
  64110882: {
    commonName: '卷曲古元古代早期真核生物（卷曲藻）',
    paleoLocality: '阿尼米基富铁陆棚 · 北纬19°（冰室气候）',
    modernOutcrop: '美国密歇根州尼高尼铁建造',
    lithology: '条带状含铁建造粉砂岩',
    mineralogy: '碳质宏体螺旋薄膜',
    ecospace: ['透光带底栖表生', '盘绕固着', '早期宏观真核生物'],
    abundanceDesc: '劳伦古陆、印度与华北克拉通',
    vignette: '如一枚深色钟表发条静卧于古元古代富铁海底泥面——大氧化事件提升的大气氧浓度，刚刚解锁生命体型百万倍的跨越。',
  },
  171904331: {
    commonName: '梅森恰尼虫（埃迪卡拉分形叶状体）',
    paleoLocality: '阿瓦隆深水无光火山碎屑斜坡 · 南纬42°（温室气候）',
    modernOutcrop: '英国查恩伍德森林 / 加拿大错点保护区',
    lithology: '火山碎屑凝灰质粉砂岩',
    mineralogy: '未矿化绗缝状柔韧表皮',
    ecospace: ['深水直立滤食层', '球状固着器锚定', '表皮直接渗透营养'],
    abundanceDesc: '阿瓦隆、白海与西伯利亚地台',
    vignette: '扎根在阳光无法触及的漆黑深海斜坡，直到一场海底火山灰沉降将整片分形“叶林”顺水流推倒定格在同一层面上。',
  },
  188502714: {
    commonName: '肋状狄更逊虫（埃迪卡拉先驱动物）',
    paleoLocality: '波罗的古陆浅海石英砂微生物席 · 南纬24°（温室气候）',
    modernOutcrop: '俄罗斯白海峭壁 / 南澳埃迪卡拉山',
    lithology: '细粒铁质石英砂岩',
    mineralogy: '含胆固醇分子标志物软组织',
    ecospace: ['微生物席表面', '间歇滑行移动', '腹面贴席外消化取食'],
    abundanceDesc: '白海沿岸与南澳大利亚',
    vignette: '在前寒武纪微生物席上留下一串浅浅的取食幻影足迹，旋即被风暴细砂铸成底面负模——有机膜中至今留存着五亿五千万年前的动物胆甾烷。',
  },
  242881004: {
    commonName: '加拿大奇虾（寒武纪放射齿目顶级霸主）',
    paleoLocality: '劳伦古陆大教堂陡崖前缘斜坡 · 南纬8°（极热温室）',
    modernOutcrop: '加拿大不列颠哥伦比亚省伯吉斯页岩',
    lithology: '钙质铝硅酸盐黑色页岩',
    mineralogy: '非钙化骨片化几丁质表皮',
    ecospace: ['远洋主动游泳', '侧叶波状推进', '顶级掠食性巨型肉食者'],
    abundanceDesc: '劳伦、冈瓦纳与华南板块广布',
    vignette: '被海底泥石流卷下大教堂碳酸盐陡崖；在长达九十年的岁月里，它离散的捕食前附肢、菠萝圈口器与躯干曾被误归入三个截然不同的动物门。',
  },
  251330912: {
    commonName: '王氏欧巴宾海蝎（五眼长吻干群泛节肢动物）',
    paleoLocality: '劳伦古陆外碎屑泥质带 · 南纬9°（极热温室）',
    modernOutcrop: '加拿大伯吉斯页岩沃尔科特采石场',
    lithology: '钙质铝硅酸盐黑色页岩',
    mineralogy: '完全未矿化软躯体',
    ecospace: ['近底游泳层', '侧叶摆动游泳', '愈合长吻探泥捕食者'],
    abundanceDesc: '全球已知标本不足 40 件！',
    vignette: '1972 年牛津大学古生物研讨会上，当惠廷顿爵士首次展示这只长着五只蘑菇眼与吸尘器长爪的复原图时，满堂学者哄堂大笑——随后为演化早期的奇异实验深深折服。',
  },
  263719405: {
    commonName: '稀疏幻躯虫（披刺寒武纪叶足动物）',
    paleoLocality: '劳伦与扬子近岸外陆棚泥底 · 南纬11°（极热温室）',
    modernOutcrop: '加拿大伯吉斯页岩与中国云南澄江',
    lithology: '铝硅酸盐黑色泥页岩',
    mineralogy: '柔韧表皮 + 磷酸盐背刺',
    ecospace: ['海绵表面栖居', '带爪叶足攀爬', '吸吮咽部微体捕食者'],
    abundanceDesc: '劳伦古陆与华南澄江生物群',
    vignette: '曾被上下颠倒、前后反置复原了整整数十年，直至电子显微镜在另一端照出那一排微笑般的单眼与环形咽齿。',
  },
  289104228: {
    commonName: '大卫奇异虫（阿瓦隆巨型三叶虫）',
    paleoLocality: '阿瓦隆冷水外陆棚 · 南纬48°（极热温室）',
    modernOutcrop: '英国威尔士圣大卫斯与加拿大纽芬兰',
    lithology: '深色含黄铁矿泥岩',
    mineralogy: '柱状低镁方解石背甲',
    ecospace: ['海底表面底栖', '20 胸节爬行者', '颚基掠食–食腐动物'],
    abundanceDesc: '阿瓦隆生物省标准化石带分子',
    vignette: '作为寒武纪最庞大的节肢动物之一犁开幽暗的阿瓦隆海泥，在蜕壳生长后留下了厚重的方解石背盾。',
  },
  412605890: {
    commonName: '特伦顿房角石（奥陶纪巨型直壳鹦鹉螺）',
    paleoLocality: '劳伦古陆热带碳酸盐浅海 · 南纬15°（温室气候）',
    modernOutcrop: '美国纽约州–辛辛那提特伦顿灰岩',
    lithology: '生物碎屑粒泥灰岩',
    mineralogy: '文石直壳 + 体管方解石配重内锥',
    ecospace: ['近底伏击游泳', '喷水推进直锥壳', '奥陶纪海洋超级掠食者'],
    abundanceDesc: '劳伦、波罗的与西伯利亚板块',
    vignette: '依靠壳尖内沉淀的致密钙质配重锥，将近六米长的巨型圆锥壳水平悬停于三叶虫密集的海床上方，最终在奥陶纪末赫南特大冰期中谢幕。',
  },
  448920117: {
    commonName: '俄亥俄巨笔石鲎（多刺板足鲎/海蝎）',
    paleoLocality: '辛辛那提浅水碳酸盐潟湖 · 南纬20°（温室气候）',
    modernOutcrop: '美国俄亥俄州埃尔克霍恩层',
    lithology: '白云质页状泥岩',
    mineralogy: '半透明骨片化几丁质表皮',
    ecospace: ['浅海近底游泳', '桨足划水推进', '梳状刺肢伏击猎手'],
    abundanceDesc: '劳伦古陆陆表海盆地',
    vignette: '挥动密布长刃刺的特化前肢扫过温暖的辛辛那提灰泥，将三叶虫与腕足类揽入怀中，又在平静潟湖底留下薄如蝉翼的棕珀色蜕壳。',
  },
  615402339: {
    commonName: '珀顿库克逊蕨（最早的陆生维管植物先驱）',
    paleoLocality: '阿瓦隆潮汐泥质河岸 · 南纬18°（温室气候）',
    modernOutcrop: '英国赫里福德郡珀顿小径',
    lithology: '细粒云母粉砂岩',
    mineralogy: '管胞木质素与抗降解孢粉素',
    ecospace: ['滨岸潮湿泥坪', '无叶无根二歧绿茎', '先锋陆生光合自养植物'],
    abundanceDesc: '劳俄古陆、冈瓦纳与西伯利亚',
    vignette: '在志留纪荒芜的河口泥滩上仅有脚踝高、无叶亦无真根——但茎中那几束微米宽的环纹管胞，却拉开了染绿整颗地球大陆的序幕。',
  },
  688120445: {
    commonName: '泰氏邓氏鱼（巨型节甲鱼目盾皮鱼）',
    paleoLocality: '阿巴拉契亚前陆远洋海道 · 南纬16°（温室气候）',
    modernOutcrop: '美国俄亥俄州克利夫兰黑色页岩',
    lithology: '黄铁矿化富碳黑色页岩',
    mineralogy: '细胞膜质骨甲与半齿质咬合刃',
    ecospace: ['开阔远洋水层', '尾鳍巡航巨兽', '超强剪咬有颌类顶级霸主'],
    abundanceDesc: '劳俄古陆、冈瓦纳北缘与欧洲',
    vignette: '沉入晚泥盆世充满硫化氢的缺氧海底黑泥；未骨化的软骨躯干在岁月里消融殆尽，唯有重甲包裹的巨颅与剃刀骨颚傲然存世。',
  },
  710829510: {
    commonName: '罗氏提塔利克鱼（鱼类登陆四足动物演化桥梁）',
    paleoLocality: '赤道劳俄古陆曲流河浅滩 · 南纬4°（温室气候）',
    modernOutcrop: '加拿大北极埃尔斯米尔岛弗拉姆组',
    lithology: '泥盆系河流相粉砂岩',
    mineralogy: '齿鳞质骨与类珐琅质',
    ecospace: ['洪泛平原浅水河道', '肉鳍腕部撑底爬行', '具喷水孔伏击食鱼者'],
    abundanceDesc: '单一理论预测泥盆纪层位',
    vignette: '用生有原始腕关节的肉鳍在赤道辫状河浅滩撑起扁平头颅；古生物学家依地层与演化第一性原理按图索骥，在三亿七千五百万年后的北极冰崖将它精准寻获。',
  },
  732551090: {
    commonName: '三叉戟瓦利斯三叶虫',
    paleoLocality: '冈瓦纳外碳酸盐缓坡 · 南纬38°（温室气候）',
    modernOutcrop: '摩洛哥小阿特拉斯山富姆兹吉德',
    lithology: '泥质微晶灰岩',
    mineralogy: '柱状低镁方解石外甲',
    ecospace: ['外陆棚表生底栖', '多刺步足爬行', '底栖食腐–微肉食'],
    abundanceDesc: '摩洛哥泥盆纪特有属种',
    vignette: '一场突如其来的碳酸盐泥流将它连同吻端那柄夸张的三叉长戟完整封存——连最纤细的眼塔与颊刺尖端都毫发无损。',
  },
  882940112: {
    commonName: '格氏塔利怪物（马宗溪谜之软躯体动物）',
    paleoLocality: '欧美古陆赤道冰川融水辫状三角洲 · 北纬3°（冰室气候）',
    modernOutcrop: '美国伊利诺伊州马宗溪化石库',
    lithology: '自生菱铁矿铁石结核',
    mineralogy: '完全未矿化软躯体',
    ecospace: ['河口湾近底游泳', '菱形尾鳍推进', '长吻端爪捕食者'],
    abundanceDesc: '仅在单一石炭纪三角洲大量富集',
    vignette: '被冰川融水三角洲泥沙迅速包裹进菱铁矿结核之中，完好留存下横杆双眼的黑素体，以及至今令脊椎动物与软体动物学者争论不休的奇异解剖。',
  },
  912440815: {
    commonName: '莫氏巨脉蜻蜓（石炭纪巨型原蜻蜓目）',
    paleoLocality: '高氧山间含煤湖泊 · 北纬4°（冰室气候）',
    modernOutcrop: '法国阿列省科芒特里煤盆',
    lithology: '细粒湖相含煤系页岩',
    mineralogy: '骨片化几丁质翅膜与翅脉',
    ecospace: ['石松沼泽林冠空域', '四翅高速巡弋', '空中大型掠食昆虫'],
    abundanceDesc: '欧洲华力西山间含煤盆地',
    vignette: '曾在氧气浓度高达 32% 的石炭纪沼泽上空振翅盘旋，最终坠入静谧湖泥，将堪比苍鹰翼展的每一根细密横脉清晰拓印在页岩之上。',
  },
  945118302: {
    commonName: '尖鳞木（石炭纪巨型乔木状石松类）',
    paleoLocality: '赤道近海泥炭沼泽森林 · 南纬2°（冰室气候）',
    modernOutcrop: '北美乔金斯化石崖与欧洲鲁尔煤田',
    lithology: '富碳煤层顶板页岩',
    mineralogy: '厚周皮菱形叶座树皮与木质素',
    ecospace: ['沼泽森林超高林冠层', '根座式浅根锚定', '一次性结实巨型孢子乔木'],
    abundanceDesc: '欧美古陆与华夏古陆泛热带广布',
    vignette: '轰然倒伏进缺氧酸性的泥炭沼泽水中，分解木质素的真菌尚未充分演化，成千上万亿吨碳随鳞木树皮深埋地下，将地球推入晚古生代冰河世纪。',
  },
  1042883901: {
    commonName: '贝氏旋齿鲨（螺旋齿盘尤金齿目软骨鱼）',
    paleoLocality: '乌拉尔–磷矿组上升流外陆棚 · 北纬18°（温室气候）',
    modernOutcrop: '俄罗斯乌拉尔山脉与美国爱达荷州磷矿组',
    lithology: '磷质钙质结核',
    mineralogy: '氟磷灰石螺旋齿盘与棱柱钙化软骨',
    ecospace: ['外陆棚远洋水体', '大型巡游游泳者', '头足类软体专食猎手'],
    abundanceDesc: '环盘古大陆上升流富营养海域',
    vignette: '从幼鱼到七米巨鲨终生未曾脱落一枚下颌中线牙齿，百余枚锯齿利刃向内卷成一道对数螺线圆锯，困扰了比较解剖学界整整一个世纪。',
  },
  1088310442: {
    commonName: '巨型异齿龙（高棘背帆楔齿龙科合弓类）',
    paleoLocality: '盘古大陆赤道红层三角洲 · 北纬6°（温室气候）',
    modernOutcrop: '美国得克萨斯州克利尔福克群红层',
    lithology: '氧化河流相紫红色泥岩',
    mineralogy: '富血管骨组织与异型锯齿釉质',
    ecospace: ['陆生季节性泛滥平原', '匍匐向半直立过渡步态', '早二叠世陆地顶级肉食者'],
    abundanceDesc: '劳俄古陆西南部红层盆地',
    vignette: '比第一只恐龙诞生早整整六千万年便在二叠纪朝阳下展开高耸背帆升温——它并非恐龙，而是我们哺乳动物演化支系远古的干群近亲。',
  },
  1129774019: {
    commonName: '布朗舌羊齿（冈瓦纳大陆漂移铁证种子蕨）',
    paleoLocality: '高纬冈瓦纳沼泽落叶林 · 南纬68°（温室气候）',
    modernOutcrop: '澳洲、印度、南非、南美与南极洲五大洲共出',
    lithology: '二叠系富碳粉砂岩',
    mineralogy: '网状叶脉角质层与硅化木',
    ecospace: ['温凉极地沼泽森林', '分室气腔根系（脊椎根）', '落叶裸子植物乔木'],
    abundanceDesc: '横跨南半球五大洲（板块构造关键证据！）',
    vignette: '在漫长南极冬夜降临前洒下满地舌形落叶；1912 年斯科特南极探险队绝笔雪橇上拖回的正是这批岩石标本，向世人证明南方诸大陆曾血脉相连。',
  },
  1219044812: {
    commonName: '穆氏水龙兽（二叠纪末大灭绝幸存二齿兽类）',
    paleoLocality: '南冈瓦纳干旱泛滥平原 · 南纬54°（极热温室）',
    modernOutcrop: '南非卡鲁盆地卡特伯格组',
    lithology: '干裂紫红色粉砂岩',
    mineralogy: '羟基磷灰石骨骼与角质喙鞘',
    ecospace: ['陆生掘穴生活', '粗壮四足掘土者', '具长牙根茎啃食植食动物'],
    abundanceDesc: '一度占早三叠世最早期陆生脊椎动物个体数约 90%！',
    vignette: '当西伯利亚暗色岩超级火山将盘古大陆炙烤成焦土、九成以上物种灰飞烟灭之际，蜷缩在地下洞穴中的水龙兽却接管了劫后空荡荡的地球陆地。',
  },
  1512309884: {
    commonName: '四裂狭翼鱼龙（霍尔茨马登胎生鱼龙）',
    paleoLocality: '托阿尔期缺氧事件分层陆表海 · 北纬34°（温室气候）',
    modernOutcrop: '德国巴登-符腾堡州霍尔茨马登油页岩',
    lithology: '沥青质波西多尼亚油页岩',
    mineralogy: '骨骼、碳化皮肤轮廓与胃内箭石腕钩',
    ecospace: ['开阔远洋水层', '新月形尾叶高速推进', '中层海头足类捕食者'],
    abundanceDesc: '欧洲早侏罗世陆表海广布',
    vignette: '在分娩幼崽尾部刚滑出产道的那一刹那沉入托阿尔期无氧海底软泥，以一抹深邃的黑色碳质躯体轮廓将海生爬行动物胎生瞬间化作永恒。',
  },
  1688902311: {
    commonName: '印石板始祖鸟（索伦霍芬早期鸟翼类）',
    paleoLocality: '弗兰肯高盐度礁后群岛潟湖 · 北纬28°（温室气候）',
    modernOutcrop: '德国巴伐利亚索伦霍芬–朗根阿尔特海姆',
    lithology: '超细粒微晶石印板状灰岩',
    mineralogy: '含气薄壁骨骼与飞羽精细印痕',
    ecospace: ['海岛灌丛低空与树栖', '扑翼飞行与三爪攀爬', '具齿食虫–小型肉食者'],
    abundanceDesc: '全球仅存 13 件骨骼标本',
    vignette: '《物种起源》问世仅两年后，这具飘落进高盐无菌潟湖灰泥的带羽骨架便重见天日，成为生命演化过渡环节最震撼人心的经典见证。',
  },
  1720441609: {
    commonName: '脆弱异特龙（莫里森组侏罗纪顶级兽脚类）',
    paleoLocality: '莫里森季节性稀树草原河道 · 北纬36°（温室气候）',
    modernOutcrop: '美国犹他州克利夫兰-劳埃德恐龙采石场',
    lithology: '河流相河道砂岩与泥岩',
    mineralogy: '含气纤维板层骨',
    ecospace: ['陆生冲积泛滥平原', '双足快速奔跑', '战斧式大张口巨型掠食者'],
    abundanceDesc: '晚侏罗世北美莫里森组优势大型肉食恐龙',
    vignette: '深陷于旱季浓缩的河漫滩泥沼捕食现场，肋骨与肩胛骨上累累的愈合骨痂无声诉说着侏罗纪荒原残酷的搏杀岁月。',
  },
  2104882771: {
    commonName: '华丽羽王龙（热河生物群巨型披羽暴龙超科）',
    paleoLocality: '温凉山地针叶林火山湖畔 · 北纬42°（极热温室）',
    modernOutcrop: '中国辽宁北票义县组',
    lithology: '凝灰质纹层状湖相页岩',
    mineralogy: '完整骨骼与长达 20 厘米丝状羽毛印痕',
    ecospace: ['温带火山山地森林', '结群活动双足掠食', '披羽顶级暴龙超科猎手'],
    abundanceDesc: '辽西义县组三具关联个体',
    vignette: '一场突发的火山碎屑泥流将一大两小三具个体同时掩埋，铁证如山地宣告：即便重达吨半的巨型暴龙超科，在辽西凛冽山林中也身披蓬松长羽。',
  },
  2289510334: {
    commonName: '埃及棘龙（半水生帆背巨型兽脚类）',
    paleoLocality: '卡姆卡姆巨型红树林辫状河系 · 北纬14°（极热温室）',
    modernOutcrop: '北非埃及拜哈里耶绿洲与摩洛哥卡姆卡姆层',
    lithology: '铁质交错层理河流相砂岩',
    mineralogy: '致密骨硬化肢骨与圆锥形直齿釉质',
    ecospace: ['巨型内陆河道与三角洲', '高耸桨状尾半水生推进', '巨型锯鳐专食掠食者'],
    abundanceDesc: '森诺曼期跨撒哈拉巨型河流三角洲',
    vignette: '1944 年春慕尼黑空袭令其正模标本化为灰烬；七十年后摩洛哥荒漠红崖新出土的宽大尾桨，彻底改写了非鸟恐龙踏入水生生态位的演化史。',
  },
  2410993812: {
    commonName: '塞彭拉德副普若斯菊石（史上最大有壳菊石）',
    paleoLocality: '明斯特兰白垩泥灰岩海盆 · 北纬40°（极热温室）',
    modernOutcrop: '德国威斯特法伦州塞彭拉德',
    lithology: '坎帕期钙质砂质泥灰岩',
    mineralogy: '方解石充填气室内核模',
    ecospace: ['开阔外陆棚远洋', '喷水巡航巨型盘壳', '远洋大型掠食头足类'],
    abundanceDesc: '晚白垩世欧洲与北美陆表海',
    vignette: '比成年人还要高大的螺旋巨壳竖直沉入柔软的坎帕期泥灰——若缺失的住室前段完整留存，其活体直径将突破惊人的两米大关。',
  },
  2788102999: {
    commonName: '君王暴龙 / 霸王龙（马斯特里赫特期碎骨暴君）',
    paleoLocality: '拉拉米迪亚亚热带滨海冲积平原 · 北纬48°（极热温室）',
    modernOutcrop: '北美洲西部地狱溪组与兰斯组',
    lithology: '曲流河点坝砂岩',
    mineralogy: '愈合鼻骨与D形截面厚牙釉质',
    ecospace: ['陆生开阔泛滥平原', '并跖骨高效追踪步态', '碎骨食性陆地超级掠食者'],
    abundanceDesc: '马斯特里赫特最末期拉拉米迪亚广泛分布',
    vignette: '统御拉拉米迪亚河谷直至那颗十公里宽的碳质球粒陨石撞击尤卡坦碳酸盐台地——一亿六千五百万年的非鸟恐龙王朝在漫天撞击玻璃雨中落幕。',
  },
  2815660412: {
    commonName: '缅甸角蚁（白垩纪琥珀独角地狱蚁）',
    paleoLocality: '西缅热带南洋杉潮湿森林 · 北纬10°（极热温室）',
    modernOutcrop: '缅甸北部胡康河谷琥珀矿区',
    lithology: '森诺曼期克钦琥珀',
    mineralogy: '三维几丁质表皮与金属强化额角刚毛',
    ecospace: ['树皮与落叶层微生境', '独行潜伏捕猎', '垂直弹射镰刀颚捕食者'],
    abundanceDesc: '白垩纪干群蚁科特有演化支',
    vignette: '两片垂直翻起的镰刀大颚刚刚将猎物死死钉向富含金属微粒的锯齿独角，温热的南洋杉树脂便滚落而下，将捕食瞬间封入一滴金珀。',
  },
  3412880105: {
    commonName: '游走鲸（陆生偶蹄类向海洋鲸类过渡关键种）',
    paleoLocality: '东特提斯半咸水红树林海湾 · 北纬12°（冰室气候）',
    modernOutcrop: '巴基斯坦旁遮普省库尔达纳组',
    lithology: '灰绿色滨岸泥岩与粉砂岩',
    mineralogy: '骨硬化致密骨与厚重外鼓骨听泡',
    ecospace: ['河口湾两栖伏击', '骨盆上下波状划水', '鳄鱼生态位大型肉食者'],
    abundanceDesc: '早始新世东特提斯沿岸局限分布',
    vignette: '牙釉质氧同位素证实它既饮河水亦涉海水——在短短百万年的演化弹指间，架起了陆生奔跑偶蹄类通往蔚蓝深海的桥梁。',
  },
  4118902664: {
    commonName: '巨齿耳齿鲨 / 巨齿鲨（新近纪噬鲸巨鲨）',
    paleoLocality: '全球温暖上升流大陆架海域 · 南纬22°（冰室气候）',
    modernOutcrop: '秘鲁皮斯科盆地与美国卡尔弗特崖',
    lithology: '磷质贝壳滞留层与硅藻土',
    mineralogy: '长达 18 厘米锯齿氟磷灰石齿冠',
    ecospace: ['近岸至大洋远洋层', '局部恒温巡航巨兽', '大型须鲸专食超级掠食者'],
    abundanceDesc: '中新世–上新世全球泛热带温带海洋',
    vignette: '在中新世须鲸育幼海域散落下成千上万枚巴掌大的锯齿三角利齿，直至上新世全球变冷与巴拿马地峡闭合切断暖流，终结了它的海洋霸权。',
  },
  4580221773: {
    commonName: '外乌拉尔巨犀（史上最大陆生哺乳动物）',
    paleoLocality: '中亚渐新世疏林草原走廊 · 北纬38°（冰室气候）',
    modernOutcrop: '亚欧大陆图尔盖–准噶尔–布格蒂盆地',
    lithology: '河流相交错层理河道砂岩',
    mineralogy: '柱状四肢哈弗斯致密骨',
    ecospace: ['疏林高大树冠层', '重脚型柱状四足行走', '高冠层嫩枝嫩叶取食者'],
    abundanceDesc: '渐新世跨欧亚大陆内陆走廊',
    vignette: '在隆升初期的青藏高原北麓昂首啃食树冠嫩叶，以近二十吨的巍峨身躯触及了胎盘类陆生哺乳动物生理演化的质量天花板。',
  },
  4890114209: {
    commonName: '致命刃齿虎（美洲更新世剑齿虎代表种）',
    paleoLocality: '更新世滨海灌丛天然沥青渗漏区 · 北纬34°（冰室气候）',
    modernOutcrop: '美国加利福尼亚州拉布雷亚沥青坑',
    lithology: '沥青浸染胶结砂层',
    mineralogy: '沥青染黑骨骼与 28 厘米扁平上犬齿',
    ecospace: ['林缘伏击猎场', '强壮前肢擒抱潜行者', '精准割喉大型食肉兽'],
    abundanceDesc: '北美洲与南美洲西部广布',
    vignette: '被受困乳齿象的哀鸣诱入薄薄雨水掩盖的黏稠更新世天然沥青，与两千余头同类一道沉入乌黑锃亮的碳氢化合物陷阱。',
  },
  4991409928: {
    commonName: '鸭嘴海豆芽（达尔文“活化石”舌形贝）',
    paleoLocality: '印太潮间带泥质滩涂 · 北纬18°（冰室气候）',
    modernOutcrop: '日本与东南亚中新世–全新世滨岸粉砂岩',
    lithology: '生物扰动滨岸粉砂岩',
    mineralogy: '有机几丁磷灰石双壳',
    ecospace: ['浅层内生U形垂直潜穴', '可收缩肉茎锚定', '三裂口纤毛环滤食者'],
    abundanceDesc: '印度–西太平洋温暖潮间带广布',
    vignette: '遇风暴泥沙掩埋时迅速缩回黏液衬里的垂直潜穴深处，以几乎跨越五次生物大灭绝未曾大改的壳形诠释着形态停滞的演化传奇。',
  },
  4998771002: {
    commonName: '印尼矛尾鱼 / 拉蒂迈鱼（跨越 6600 万年拉撒路活化石）',
    paleoLocality: '深海火山溶洞礁斜坡 · 南纬6°（极热温室→冰室）',
    modernOutcrop: '白垩系灰岩（新生代 66–0 Ma 零化石记录）/ 印太深海溶洞',
    lithology: '深水陆棚钙质泥岩',
    mineralogy: '齿鳞质圆鳞与颅内可动关节脑颅',
    ecospace: ['半深海火山岩洞穴', '肉鳍对角缓慢划水', '吻部电感受器伏击食鱼者'],
    abundanceDesc: '深海斜坡隐秘拉撒路孑遗支系',
    vignette: '自白垩纪末大灭绝后便从全球新生代地层露头中销声匿迹，当科学界早已宣告整个腔棘鱼目灭绝时，它却在幽暗的深海火山岩洞中静静游弋至今。',
  },
  966204118: {
    commonName: '武装节胸蜈蚣（轿车级巨型石炭纪倍足类）',
    paleoLocality: '欧美古陆开阔冲积林地 · 北纬4°（冰室气候）',
    modernOutcrop: '英国诺森伯兰郡与法国蒙索莱米讷',
    lithology: '三角洲砂岩与巨型足迹岩板',
    mineralogy: '骨片化几丁质背甲节片',
    ecospace: ['陆生沼泽森林地表', '30 体节波状推进食腐植食', '地质史最大陆生无脊椎动物'],
    abundanceDesc: '赤道欧美古陆滨海冲积平原',
    vignette: '在石炭纪河口沙洲上留下宽达一米的双轨平行足印长链，蜕落下的中空背甲节片宛如一块块宽阔的冲浪板。',
  },
  1610402881: {
    commonName: '埃氏冰脊龙（南极早侏罗世扇冠兽脚类）',
    paleoLocality: '高纬冈瓦纳裂谷季节性森林 · 南纬65°（温室气候）',
    modernOutcrop: '南极洲横贯南极山脉柯克帕特里克山汉森组',
    lithology: '硬结凝灰质粉砂岩',
    mineralogy: '含气兽脚类骨骼与横向波纹鼻冠',
    ecospace: ['亚极地温凉季节性森林', '双足快速奔跑', '高纬度森林顶级掠食者'],
    abundanceDesc: '横贯南极裂谷盆地特有种',
    vignette: '由古生物学家在海拔四千米的南极冰峰上用风镐凿出——一亿九千万年前的这里并非万里冰封，而是摇曳在南纬 65 度极昼阳光下的温凉森林。',
  },
  2310774502: {
    commonName: '温库尔阿根廷龙（陆生动物体型巅峰泰坦巨龙类）',
    paleoLocality: '巴塔哥尼亚辫状冲积平原 · 南纬46°（极热温室）',
    modernOutcrop: '阿根廷内乌肯省温库尔组',
    lithology: '氧化河流相红砂岩',
    mineralogy: '蜂窝状含气小室巨型背椎骨',
    ecospace: ['超高南洋杉树冠层', '柱状重脚四足行进', '地球陆生动物质量上限巨兽'],
    abundanceDesc: '巴塔哥尼亚内乌肯盆地巨型动物群',
    vignette: '巴塔哥尼亚牧场主起初将它露出地表的石化胫骨误认作一截巨型硅化树干——发掘结果揭晓了地球陆地有史以来最沉重的生命巨躯。',
  },
  2519008412: {
    commonName: '顾氏小盗龙（四翼虹彩驰龙科恐龙）',
    paleoLocality: '热河亚热带火山湖岸森林 · 北纬41°（极热温室）',
    modernOutcrop: '中国辽宁朝阳九佛堂组',
    lithology: '纹层状凝灰质湖相页岩',
    mineralogy: '骨骼、双翼飞羽与杆状黑素体微粒',
    ecospace: ['森林树冠立体空间', '前后肢双翼四翅滑翔扑翼', '小型脊椎动物与鱼类猎手'],
    abundanceDesc: '辽西九佛堂组湖相层位逾百件标本',
    vignette: '坠入火山灰弥漫的热河古湖底，肋腔内尚留存着整只未消化的反鸟，微米级黑素体更在亿万年后还原出它一身闪烁金属蓝黑光泽的羽衣。',
  },
  2690315778: {
    commonName: '蒙古伶盗龙（戈壁沙漠镰刀爪驰龙类）',
    paleoLocality: '戈壁风成沙丘荒漠绿洲 · 北纬40°（极热温室）',
    modernOutcrop: '蒙古国戈壁火焰崖贾多赫塔组',
    lithology: '风成交错层理红砂岩',
    mineralogy: '含气骨骼与尺骨羽茎瘤',
    ecospace: ['干旱沙丘间洼地', '双足扑压锁控猎物', '高仰伸镰刀趾爪掠食者'],
    abundanceDesc: '晚白垩世戈壁沙漠特有优势猎手',
    vignette: '暴雨诱发的湿沙丘坍塌瞬间活埋了一具正将镰刀巨爪深深刺入原角龙咽喉的个体，将七千两百万年前的生死搏杀永恒定格。',
  },
  2795812404: {
    commonName: '诺氏风神翼龙（长颈鹿般高耸的神龙翼龙科巨翼）',
    paleoLocality: '内陆半干旱碱性泛滥平原 · 北纬30°（极热温室）',
    modernOutcrop: '美国得克萨斯州大弯国家公园哈韦利纳组',
    lithology: '含钙质结核漫滩泥岩',
    mineralogy: '壁厚仅 1 毫米内部骨小梁支撑中空骨',
    ecospace: ['跨大陆热气流翱翔与地面阔步觅食', '四足撑跳弹射升空', '巨鹳式陆地肉食掠食者'],
    abundanceDesc: '马斯特里赫特最末期拉拉米迪亚南部',
    vignette: '借肌肉虬结的前翼掌猛力撑地跃起两米余高，随即乘白垩纪上升热气流横越大陆；薄如蛋壳的修长翼指骨最终在洪泛泥沙下压扁成珍稀化石。',
  },
  3110552908: {
    commonName: '塞雷洪泰坦巨蟒（古新世热带雨林一吨级巨蚺）',
    paleoLocality: '新热带滨海含煤沼泽巨河 · 北纬5°（冰室向古新世极热过渡）',
    modernOutcrop: '哥伦比亚瓜希拉省塞雷洪露天煤矿',
    lithology: '富碳黏土岩',
    mineralogy: '粗壮前凹型蛇类椎骨',
    ecospace: ['赤道沼泽宽阔河道', '水体浮力辅助蜿蜒游动', '绞杀鳄类与巨鱼的顶级掠食者'],
    abundanceDesc: '古新世新热带最早热带雨林群落',
    vignette: '在希克苏鲁伯陨石撞击仅六百万年后新生的地球最早新热带雨林中繁盛一时，32°C 的湿热赤道水系令冷血巨蟒得以突破一吨体重。',
  },
  4940228615: {
    commonName: '真猛犸象 / 长毛猛犸（更新世冰原冻土巨象）',
    paleoLocality: '猛犸草原冰缘苔原带 · 北纬68°（冰室气候）',
    modernOutcrop: '西伯利亚雅库特多年冻土与弗兰格尔岛',
    lithology: '冰缘富冰黄土（耶多玛）与冰楔',
    mineralogy: '具施雷格线象牙、骨骼与冰封长毛',
    ecospace: ['干冷猛犸草原苔原', '集群迁徙牧食', '多齿板高冠臼齿食草巨兽'],
    abundanceDesc: '晚更新世全北区欧亚大陆与白令陆桥',
    vignette: '当埃及吉萨大金字塔巍然矗立之时，北冰洋弗兰格尔岛上最后的矮化猛犸象群仍在低头啃草——西伯利亚永久冻土至今冰封着它们胃中未消化的毛茛小花。',
  },
  4995102884: {
    commonName: '铁线蕨叶银杏（跨越两亿年的裸子植物活化石）',
    paleoLocality: '温带冲积平原天然堤森林 · 北纬48°（冰室气候）',
    modernOutcrop: '美国北达科他州古新统与中国浙江天目山冰期避难所',
    lithology: '古新统粉砂质页岩',
    mineralogy: '厚蜡质角质层与气孔乳突细胞',
    ecospace: ['溪流沿岸疏林冠层', '木质瘤无性萌蘖深根系', '扇形叶雌雄异株裸子乔木'],
    abundanceDesc: '全北区广泛化石记录 → 中国第四纪冰川避难所孑遗',
    vignette: '曾为北半球每一块大陆上的恐龙投下扇形绿荫，直至第四纪冰川南侵将其野生血脉逼入中国南方云雾缭绕的深山峡谷，再随人类脚步重返世界。',
  },

  // === 56 EXPANDED CURATED PBDB HOLOTYPES IN SIMPLIFIED CHINESE (100 TOTAL) ===
  118304501: {
    commonName: '毛红毛菜（十亿年前最早有性生殖红藻）',
    paleoLocality: '拜洛特潮间碳酸盐台地 · 北纬14°（冰室气候）',
    modernOutcrop: '加拿大北极萨默塞特岛亨廷组',
    lithology: '早成岩硅化黑色燧石',
    mineralogy: '三维硅化细胞壁与基部固着器',
    ecospace: ['潮间带硬底', '单列固着生长', '多细胞有性光合红藻'],
    abundanceDesc: '加拿大北极群岛硅化透镜体',
    vignette: '四分楔形排列的生殖孢子封存在十亿年前的北极黑色燧石薄片中，记录下真核生命首次发明有性基因重组与细胞分工的里程碑。',
  },
  194610208: {
    commonName: '哈氏克劳德管（最早分泌矿化硬壳的后生动物）',
    paleoLocality: '纳马凝块石–叠层石生物礁 · 南纬32°（温室气候）',
    modernOutcrop: '纳米比亚南部纳马群灰岩',
    lithology: '凝块石生物碎屑灰岩',
    mineralogy: '高镁方解石叠套漏斗状锥管',
    ecospace: ['微生物礁裂隙', '钙质胶结群居', '悬滤食微型管居动物'],
    abundanceDesc: '埃迪卡拉纪最末期全球标准化石',
    vignette: '在微生物礁旁叠起一节节钙质小漏斗——其中近五分之一的管壁留有规整圆孔，见证了五亿五千万年前最早的钻孔捕食攻防战。',
  },
  197208415: {
    commonName: '方形金伯拉虫（刮食菌席的埃迪卡拉干群软体动物）',
    paleoLocality: '波罗的古陆浅潮下微生物砂坪 · 南纬25°（温室气候）',
    modernOutcrop: '俄罗斯白海沿岸冬山剖面',
    lithology: '细粒石英粉砂岩',
    mineralogy: '未矿化硬韧背侧外套膜',
    ecospace: ['微生物席表面', '肌肉腹足缓慢爬行', '具齿舌刮食藻席者'],
    abundanceDesc: '白海与南澳逾千件印模标本',
    vignette: '身体前端紧连着一排排扇形对偶齿舌刮痕（Kimberichnus），证实早在寒武纪爆发前夕，三胚层两侧对称动物便已在辛勤刮食海底藻席。',
  },
  218405119: {
    commonName: '纤细皮卡虫（伯吉斯页岩基干肌节脊索动物）',
    paleoLocality: '大教堂陡崖前缘缺氧泥裙 · 南纬8°（极热温室）',
    modernOutcrop: '加拿大幽鹤国家公园伯吉斯页岩叶足层',
    lithology: '钙质铝硅酸盐黑色页岩',
    mineralogy: '纯软组织背部脊索与百对S形肌节',
    ecospace: ['近底游泳层', '肌节波状摆动游泳', '咽部微粒滤食者'],
    abundanceDesc: '伯吉斯页岩约 114 件珍稀标本',
    vignette: '最初被沃尔科特误判为多毛类环节蠕虫，直到康威·莫里斯辨认出那根贯穿背部的弹性脊索与锯齿肌节——照亮了脊椎动物门卑微的寒武纪起点。',
  },
  229770314: {
    commonName: '皱纹威瓦西虫（披覆剑刺骨片的寒武纪铠甲蛞蝓）',
    paleoLocality: '劳伦与华南外陆棚软泥海床 · 南纬9°（极热温室）',
    modernOutcrop: '加拿大伯吉斯页岩与中国贵州凯里组',
    lithology: '铝硅酸盐黑色页岩',
    mineralogy: '几丁质叶状骨片与背侧防御长刺',
    ecospace: ['海绵草甸泥面', '肌肉腹足匍匐', '双排齿舌刮食者'],
    abundanceDesc: '劳伦、冈瓦纳与华南板块广布',
    vignette: '浑身覆满锁子甲鳞片并竖起两排迎向奇虾的弯刀长棘——个别化石长刺上甚至还固着着生前搭便车的小腕足动物。',
  },
  236912608: {
    commonName: '华美马尔拉虫（伯吉斯“蕾丝蟹”节肢动物）',
    paleoLocality: '大教堂陡崖前缘泥裙 · 南纬8°（极热温室）',
    modernOutcrop: '加拿大伯吉斯页岩沃尔科特采石场',
    lithology: '铝硅酸盐黑色页岩',
    mineralogy: '未矿化纳米光栅衍射几丁质表皮',
    ecospace: ['近底掠水游泳', '26 对羽状鳃肢划水', '海底碎屑与微体食腐者'],
    abundanceDesc: '伯吉斯页岩逾 25,000 件（丰度第一！）',
    vignette: '1909 年 8 月最先闯入沃尔科特野外笔记的“蕾丝小蟹”，许多岩板上仍晕染着泥流掩埋瞬间自虫体挤出的一团暗色体液印迹。',
  },
  274510822: {
    commonName: '耳材村海口鱼（澄江五亿年前最早有头脊椎动物）',
    paleoLocality: '扬子浅海风暴影响陆棚 · 南纬12°（极热温室）',
    modernOutcrop: '中国云南昆明海口与澄江帽天山页岩',
    lithology: '风化浅黄绿色粉砂质泥页岩',
    mineralogy: '未矿化软骨脑颅、鳃弓与背鳍条',
    ecospace: ['浅海集群近底游泳', '背鳍波动游弋', '鳃囊悬浮滤食者'],
    abundanceDesc: '澄江风暴事件层成群富集',
    vignette: '五亿一千八百万年前的云南浅海风暴泥流掩埋下整群寸许小鱼——它们已长出成对相机眼、软骨脑颅与雏形椎骨，绘就包括人类在内一切脊椎动物的蓝图。',
  },
  384120509: {
    commonName: '让维耶萨卡班巴鱼（冈瓦纳呆萌无颌甲胄鱼）',
    paleoLocality: '环冈瓦纳近岸滨海浅湾 · 南纬46°（温室气候）',
    modernOutcrop: '玻利维亚科恰班巴省萨卡班巴安萨尔多组',
    lithology: '铁质滨岸细砂岩',
    mineralogy: '橡叶状瘤纹无细胞骨质头胸甲',
    ecospace: ['近岸浅水沙泥底', '蝌蚪状歪尾摆动', '无颌负压吸泥滤食者'],
    abundanceDesc: '玻利维亚、阿根廷、阿曼与澳洲',
    vignette: '三十余尾因突发淡水涌入而集体搁浅在同一块玻利维亚红砂岩上——那对紧挨鼻尖的车灯圆眼与微张圆嘴，在四亿七千万年后意外风靡全球博物馆。',
  },
  398441206: {
    commonName: '本穆拉海神盔虾（奥陶纪两米巨型滤食恐虾）',
    paleoLocality: '高纬冈瓦纳浮游生物繁盛陆棚 · 南纬65°（温室气候）',
    modernOutcrop: '摩洛哥扎戈拉费祖瓦塔生物群',
    lithology: '三维绿泥石粉砂岩大结核',
    mineralogy: '三维立体未压扁几丁质头盔与滤刺',
    ecospace: ['远洋浮游生物水华带', '背腹双排翼瓣滑翔', '须鲸生态位巨型滤食者'],
    abundanceDesc: '摩洛哥早奥陶世极地陆棚特有',
    vignette: '在奥陶纪生物大辐射浪潮中由寒武纪顶级杀手华丽转型为身长逾两米的温和滤食巨人，比须鲸早整整四亿五千万年占领海洋浮游滤食生态位。',
  },
  425809311: {
    commonName: '莫氏对笔石（奥陶纪音叉形标准化石笔石）',
    paleoLocality: '阿瓦隆贫氧外陆棚深水海盆 · 南纬52°（温室气候）',
    modernOutcrop: '英国威尔士彭布罗克郡阿伯里迪湾',
    lithology: '劈理发育黑色笔石板岩',
    mineralogy: '碳化胶原蛋白周皮与黄铁矿薄膜',
    ecospace: ['中层海浮游带', '胎管线管顺流漂浮', '双枝群体个虫滤食'],
    abundanceDesc: '中奥陶世达瑞威尔阶经典带化石',
    vignette: '成千上万枚银白色锯齿状“小音叉”如铅笔素描般闪耀在威尔士黑色板岩层面上，助地质学家以百万年精度对比全球奥陶纪海床。',
  },
  436915704: {
    commonName: '秀丽普罗米修斯牙形石（保存软躯体与大眼的巨型牙形刺）',
    paleoLocality: '赫南特冰期后寒冷缺氧海湾 · 南纬60°（冰室气候）',
    modernOutcrop: '南非塞德伯格山脉苏姆黑色页岩',
    lithology: '黑色伊利石纹层状粉砂岩',
    mineralogy: '氟磷灰石多齿元齿器 + 黏土交代肌节与眼囊',
    ecospace: ['冷水陆棚游泳层', '鳗形肌节摆动', '19 枚齿元精密剪切捕食者'],
    abundanceDesc: '奥陶纪末冰海避难所特异保存',
    vignette: '整整一个半世纪里人类只见过散落的微米级神秘“牙形石”，直到南非寒冷冰海页岩显露出这条四十厘米长、长着一对大眼睛的真身鳗形动物。',
  },
  462108933: {
    commonName: '皱纹十字迹（奥陶纪三叶虫双叶掘泥觅食行迹）',
    paleoLocality: '冈瓦纳风暴砂–泥交替浅海陆棚 · 南纬55°（温室气候）',
    modernOutcrop: '伊比利亚、摩洛哥与安第斯阿莫里坎石英岩',
    lithology: '风暴砂岩底面凸起石英岩板',
    mineralogy: '极坚硬纯石英砂天然底面凸模',
    ecospace: ['泥砂沉积界面', '多步足节律掘进', '三叶虫底栖犁泥觅食遗迹'],
    abundanceDesc: '环冈瓦纳古地理对比标志遗迹',
    vignette: '被风暴石英砂精准浇铸在岩层底面——在酸性孔隙水溶尽所有钙质外壳的地层里，依然完好留存着奥陶纪三叶虫数十只步足交替扒泥的人字形韵律。',
  },
  588304112: {
    commonName: '锯形单笔石（志留纪弯钩胞管全球带化石）',
    paleoLocality: '伊阿珀托斯洋外陆棚缺氧海槽 · 南纬24°（温室气候）',
    modernOutcrop: '英国温洛克页岩与捷克波希米亚盆地',
    lithology: '含钙质结核暗色笔石泥岩',
    mineralogy: '三维黄铁矿充填胶原周皮管',
    ecospace: ['大洋表层远洋带', '单枝流线漂浮', '弯钩管口微滤食群体'],
    abundanceDesc: '全球志留系生物地层对比金标',
    vignette: '劫后余生的正笔石在志留纪精简为一根坚韧单枝，每一枚个虫管口都弯成优雅的流体力学小钩，随洋流漂遍志留纪每一片大洋。',
  },
  604719508: {
    commonName: '莱氏头甲鱼（新月头盾感震无颌骨甲鱼）',
    paleoLocality: '老红砂岩大陆辫状河泛滥平原 · 南纬18°（温室气候）',
    modernOutcrop: '苏格兰安格斯郡格拉姆斯老红砂岩',
    lithology: '含云母河流相红砂岩',
    mineralogy: '细胞软骨周骨与齿质新月头盾',
    ecospace: ['河床砂坝近底', '肌肉质胸鳍贴底滑行', '感震场探测食泥底栖鱼'],
    abundanceDesc: '劳俄古陆早泥盆世红层盆地',
    vignette: '用马蹄铁般的宽扁骨质头盾犁开苏格兰泥盆纪河砂，头顶与两颊镶嵌着密布神经的马赛克感震板，在浑浊水底精准捕捉蠕虫微颤。',
  },
  638905217: {
    commonName: '洛根原杉菌（泥盆纪高达八米的陆地巨柱真菌）',
    paleoLocality: '早期劳俄古陆地衣–苔藓低矮平原 · 南纬15°（温室气候）',
    modernOutcrop: '加拿大魁北克加斯佩湾与沙特阿拉伯泥盆系',
    lithology: '硅化河流相燧石与砂岩',
    mineralogy: '三维硅化粗细三型交织菌丝髓干',
    ecospace: ['傲立于及踝植物之上的孤塔', '直立无枝巨柱', '异养腐生吸收陆地有机碳'],
    abundanceDesc: '劳俄、冈瓦纳与阿拉伯板块广布',
    vignette: '在真正高大森林诞生前的四千万年里，矗立在地球各大陆天际线最高处的既非树木亦非巨蕨，而是一根根高达八米的巨型真菌菌丝塔柱。',
  },
  654218803: {
    commonName: '格温–沃恩莱尼蕨（热泉硅华细胞级三维早期陆生植物）',
    paleoLocality: '火山间歇泉硅华喷泉阶地 · 南纬22°（温室气候）',
    modernOutcrop: '苏格兰阿伯丁郡莱尼燧石层',
    lithology: '葡萄状热液喷泉燧石',
    mineralogy: '微晶石英逐分子置换植物细胞壁',
    ecospace: ['地热湿地泉华坪', '匍匐根状茎克隆丛生', '具气孔早期维管光合植物'],
    abundanceDesc: '苏格兰世界级单点特异化石库',
    vignette: '滚烫富硅泉水的瞬间浇灌将直立嫩茎原位石化——四亿一千万年后的今天，光学显微镜下仍能数清每一对气孔保卫细胞与细胞内共生的菌根菌丝。',
  },
  758402916: {
    commonName: '冈纳棘螈（生有八根手指的水生带鳃基干四足动物）',
    paleoLocality: '东格陵兰水草丛生曲流河道 · 南纬8°（温室气候）',
    modernOutcrop: '东格陵兰高斯半岛布里塔谷组',
    lithology: '紫红色含云母河流相粉砂岩',
    mineralogy: '蜂窝雕纹膜质头骨与迷齿牙列',
    ecospace: ['水下茂密水生植物河道', '八指桨状四肢拨草攀爬', '保留内鳃水生伏击捕食者'],
    abundanceDesc: '东格陵兰晚泥盆世集群埋藏层',
    vignette: '彻底改写了“鱼类因干旱被迫爬上陆地才长出四肢”的旧说——它的八指手掌与鱼类内鳃证明，手指与脚趾最初是在泥盆纪水底拨开茂密水草演化而来的。',
  },
  772615409: {
    commonName: '斯氏鱼石螈（披叠瓦胸肋登陆河滩的泥盆纪先锋）',
    paleoLocality: '赤道季风河流泛滥平原 · 南纬9°（温室气候）',
    modernOutcrop: '东格陵兰塞尔修斯山群红砂岩',
    lithology: '河流漫滩紫红色细砂岩',
    mineralogy: '宽扁叠瓦肋骨笼与具鳍条真尾骨',
    ecospace: ['沼泽浅滩水陆交界', '前肢弹涂鱼式撑地拖行', '滨水大型伏击肉食者'],
    abundanceDesc: '东格陵兰法门期标志四足类',
    vignette: '依靠宽扁重叠如铠甲胸衣般的粗肋骨护住肺脏，像重装海豹般用前肢将一米五身躯拖上泥盆纪河岸，身后却仍摆动着一叶真正的鱼鳍条尾鳍。',
  },
  894112605: {
    commonName: '沃森阿基米德苔藓虫（石炭纪螺旋轴窗格苔藓虫）',
    paleoLocality: '密西西比世清澈海百合碳酸盐浅滩 · 南纬12°（冰室气候）',
    modernOutcrop: '美国伊利诺伊–爱荷华州华沙灰岩',
    lithology: '生物碎屑海百合–苔藓虫灰岩',
    mineralogy: '致密纤维状低镁方解石螺旋中轴',
    ecospace: ['平静潮下碳酸盐滩', '螺旋导流固着滤食', '群体个虫总担滤食者'],
    abundanceDesc: '北美早石炭世高丰度标准化石',
    vignette: '因神似阿基米德螺旋提水器而得名；即便海底风暴折断了外围纤巧如蕾丝的滤食扇网，坚固的钙质螺丝轴芯仍密密麻麻铺满了早石炭世浅海。',
  },
  928507319: {
    commonName: '苏氏芦木（二十米高竹节状木贼类乔木）',
    paleoLocality: '赤道三角洲曲流河沙坝天然堤 · 北纬2°（冰室气候）',
    modernOutcrop: '加拿大乔金斯化石崖与欧美含煤盆地',
    lithology: '含菱铁矿煤系细砂岩',
    mineralogy: '纵肋砂岩髓腔内模与次生木质部',
    ecospace: ['季节洪水河岸密林', '地下横走根茎克隆成林', '轮生叶楔叶纲高大乔木'],
    abundanceDesc: '晚石炭世赤道成煤森林优势树种',
    vignette: '当季风洪水掩埋其直立中空的竹节状树干，泥沙自折断顶端灌满髓心，铸成一根根至今仍巍然直立在新斯科舍海岸峭壁中的纵肋石柱。',
  },
  1142608511: {
    commonName: '巨首引螈（二叠纪宽颅顶级离片椎两栖巨兽）',
    paleoLocality: '盘古大陆低地河湾与牛轭湖 · 北纬5°（温室气候）',
    modernOutcrop: '美国得克萨斯州威奇托红层群',
    lithology: '赤铁矿化河流相紫红色泥岩',
    mineralogy: '粗糙雕纹厚重头骨与腭部巨型迷齿獠牙',
    ecospace: ['河湖岸边水陆两栖', '粗壮四肢低姿缓行', '具腭牙水边伏击肉食霸主'],
    abundanceDesc: '早二叠世北美红层经典顶级两栖类',
    vignette: '与异齿龙分庭抗礼于二叠纪河湾沼泽，半米长的宽扁巨颅口腔顶壁耸立三对倒钩般的大腭牙，将滑溜的肺鱼与早期四足类死死咬锁。',
  },
  1168903214: {
    commonName: '大角笠头螈（回旋镖水翼头壳椎两栖动物）',
    paleoLocality: '克利尔福克常年水塘与缓流溪道 · 北纬7°（温室气候）',
    modernOutcrop: '美国得克萨斯州贝勒县阿罗约组红层',
    lithology: '钙质红层池塘相泥岩',
    mineralogy: '蜂窝麻点膜质骨回旋镖状头盾',
    ecospace: ['河湖泥砂水底', '迎流水翼升力滑翔', '水底突袭食小鱼及昆虫者'],
    abundanceDesc: '劳俄古陆西南部早二叠世红层',
    vignette: '流体力学家将它怪异的回旋镖头骨送入风洞测试，发现只要迎着河水微微昂头，向两侧横展的宽扁骨角便会产生干脆利落的上浮升力。',
  },
  1188415907: {
    commonName: '亚历山大狼蜥兽（猛虎体型的晚二叠世剑齿丽齿兽）',
    paleoLocality: '高纬盘古大陆温带曲流河岸 · 北纬42°（温室气候）',
    modernOutcrop: '俄罗斯北德维纳河索科尔基与南非卡鲁盆地',
    lithology: '河流相砂体钙质大结核',
    mineralogy: '致密兽孔类骨骼与 15 厘米锯齿上犬齿',
    ecospace: ['陆相河漫滩疏林', '半直立高速扑击', '猎杀锯齿龙类的第一代剑齿霸主'],
    abundanceDesc: '俄罗斯与长兴晚期南非卡鲁盆地',
    vignette: '地球历史上第一代长剑犬齿超级掠食者，在二叠纪落幕前的最后百万年里跨越极地与赤道扩散，最终随西伯利亚火山烈焰定格于古生代终点。',
  },
  1334209615: {
    commonName: '巴氏手兽足迹（三叠纪直立行走伪鳄类五趾行迹板）',
    paleoLocality: '日耳曼盆地季节性干涸沙漠泥坪 · 北纬20°（极热温室）',
    modernOutcrop: '德国图林根希尔德布尔格豪森斑砂岩',
    lithology: '具泥裂紫红色石英砂岩底面凸模',
    mineralogy: '石英砂岩天然浇铸底面足迹高浮雕',
    ecospace: ['内陆盐湖湿泥岸', '窄轨直立大步慢行', '劳氏鳄级伪鳄类造迹巨兽'],
    abundanceDesc: '全球早–中三叠世红层标志足迹',
    vignette: '外翻的第五趾酷似人类反手按下的五指掌印——比任何三叠纪主龙实体骨架出土早整整二十年，便已在干裂泥面上宣告了直立行走时代的来临。',
  },
  1378514802: {
    commonName: '半甲齿龟（具齿且仅有腹甲的龟壳起源过渡龟）',
    paleoLocality: '东特提斯滨海碳酸盐海湾 · 北纬18°（极热温室）',
    modernOutcrop: '中国贵州关岭法郎组瓦窑段',
    lithology: '黑色泥质微晶灰岩',
    mineralogy: '完整骨化腹甲 + 背部横向展宽肋骨与细齿',
    ecospace: ['温暖近岸浅海', '蹼足划水游弋', '具边缘颌齿杂食性基干龟类'],
    abundanceDesc: '贵州关岭晚三叠世三具完整骨架',
    vignette: '一举解开困扰演化生物学两百年的“龟壳起源之谜”：它在浅海中最先焊合腹甲以抵御来自水体下方的偷袭，而背部肋骨此时才刚刚开始横向加宽。',
  },
  1422806319: {
    commonName: '西卡尼秀尼鱼龙（体长二十一米的蓝鲸级三叠纪巨型鱼龙）',
    paleoLocality: '泛大洋大陆坡开阔远洋水体 · 北纬32°（极热温室）',
    modernOutcrop: '加拿大不列颠哥伦比亚省西卡尼河帕多内特组',
    lithology: '深灰色钙质远洋粉砂岩',
    mineralogy: '圆盘状双凹巨型椎体与成体无齿长吻',
    ecospace: ['中层至深海大洋', '四枚等大长鳍肢巡航', '抹香鲸生态位无齿吸食头足类巨兽'],
    abundanceDesc: '泛大洋东北缘晚三叠世诺利期',
    vignette: '距陆生爬行类重返海洋不过三千余万年，三叠纪大洋便已孕育出体长逾二十米、成年后褪去牙齿专司深潜吸食乌贼的史前“海爬巨鲸”。',
  },
  1489112704: {
    commonName: '鲍氏腔骨龙（幽灵牧场千具集群埋藏早期兽脚类恐龙）',
    paleoLocality: '钦利季风山洪冲沟泛滥平原 · 北纬10°（极热温室）',
    modernOutcrop: '美国新墨西哥州幽灵牧场采石场',
    lithology: '钙质河流相粉砂岩尸骨层',
    mineralogy: '薄壁中空肢骨与愈合叉骨（许愿骨）',
    ecospace: ['季节性干旱河漫滩', '轻盈双足疾速奔跑', '集群狩猎小型脊椎动物肉食者'],
    abundanceDesc: '幽灵牧场单层富集逾千具完整骨架！',
    vignette: '从幼龙到成体的数百只纤巧猎手在晚三叠世旱季水源地集中罹难，旋即被突发的季风泥流温柔封入新墨西哥红岩，连胸前纤细的鸟式叉骨都清晰可见。',
  },
  1542908116: {
    commonName: '沃氏摩根兽（一生仅换一次齿的最早基干哺乳形类）',
    paleoLocality: '亚热带喀斯特灰岩裂隙孤岛 · 北纬28°（极热温室）',
    modernOutcrop: '英国威尔士格拉摩根郡圣布赖德岛洞穴裂隙堆积',
    lithology: '喀斯特溶洞裂隙红泥灰岩',
    mineralogy: '棱柱釉质三尖齿与双颌关节纤细齿骨',
    ecospace: ['夜间森林落叶层', '敏捷攀援食虫者', '乳齿–恒齿精准咬合哺乳先驱'],
    abundanceDesc: '英国威尔士、中国禄丰与西欧裂隙层',
    vignette: '在早期恐龙脚下的喀斯特溶洞暗夜里悄然穿梭；针尖大小的臼齿磨耗面证实它一生只换一次牙——幼崽已在温暖巢穴中吮吸母乳长大。',
  },
  1634712508: {
    commonName: '微棱诗罗海百合（十八米长倒悬浮木远航的侏罗纪海百合群）',
    paleoLocality: '托阿尔期缺氧海盆表层含氧水体 · 北纬34°（温室气候）',
    modernOutcrop: '德国霍尔茨马登波西多尼亚油页岩',
    lithology: '沥青质黑色油页岩巨板',
    mineralogy: '银灰色高镁方解石骨板与煤玉化针叶浮木',
    ecospace: ['表层跨洋假浮游', '浮木锚定倒悬拖曳', '巨伞状羽枝被动滤食群落'],
    abundanceDesc: '德国霍尔茨马登至日本早侏罗世广布',
    vignette: '整丛海百合倒挂在漂浮大洋的侏罗纪圆木下方跨海旅行，直至吸饱海水的沉木坠入无氧毒水海底，将宽逾数米的银灰色海百合花海永恒铺展在博物馆巨墙之上。',
  },
  1662305914: {
    commonName: '凶猛滑齿龙（牛津黏土层四翼水下飞行的顶级上龙）',
    paleoLocality: '亚北方泥质陆表深海 · 北纬38°（温室气候）',
    modernOutcrop: '英国彼得伯勒牛津黏土组与法国北部',
    lithology: '富有机质钙质暗色黏土岩',
    mineralogy: '三棱纵槽穿刺釉质巨齿与一米五长颅',
    ecospace: ['陆棚坡折远洋带', '四枚水翼鳍肢水下扑翼', '内鼻孔水下嗅迹伏击巨兽'],
    abundanceDesc: '中–晚侏罗世欧洲陆表海顶级霸主',
    vignette: '挥动前后四枚企鹅翼般的宽大鳍肢在幽暗的侏罗纪海水中悄无声息地“飞行”，借口腔内鼻孔嗅探猎物血腥踪迹后瞬间加速撕碎鱼龙与巨型菊石。',
  },
  1754819203: {
    commonName: '狭脸剑龙（双排菱形背板与四刺尾锤武装的侏罗纪植食龙）',
    paleoLocality: '莫里森苏铁–真蕨河岸廊道林 · 北纬35°（温室气候）',
    modernOutcrop: '美国科罗拉多花园公园与怀俄明科莫崖',
    lithology: '河流漫滩泥岩与河道砂岩',
    mineralogy: '富血管沟槽菱形骨板、咽部骨粒与四枚长尾刺',
    ecospace: ['泛滥平原低矮灌丛', '四足稳重漫步', '尾刺横扫自卫的苏铁啃食者'],
    abundanceDesc: '北美莫里森组逾 80 具个体记录',
    vignette: '曾与带圆锥形刺穿骨洞的异特龙尾椎同层出土——铁证如山地宣告那四根一米长的骨质尾刺绝非摆设，而是足以令顶级兽脚类丧命的重武器。',
  },
  1792406811: {
    commonName: '卡内基梁龙（挥动超音速尾鞭的二十六米悬索桥巨龙）',
    paleoLocality: '莫里森季节性稀树泛滥平原 · 北纬36°（温室气候）',
    modernOutcrop: '美国怀俄明州奥尔巴尼县绵羊溪莫里森组',
    lithology: '钙质河流相交错砂岩',
    mineralogy: '侧凹减重蜂窝椎骨与前端铅笔状梳齿',
    ecospace: ['广幅林缘蕨丛与树冠', '悬索桥式四足巨兽', '前颌钉状齿整枝捋叶植食者'],
    abundanceDesc: '莫里森盆地标志巨龙（石膏模型遍布全球十一座首都博物馆！）',
    vignette: '以分叉神经棘牵引的强韧项韧带悬吊起二十六米长的颈尾横梁；它的等比骨架石膏模在二十世纪初跨洋运往伦敦、巴黎与柏林，成为全人类共同的恐龙启蒙记忆。',
  },
  1845610329: {
    commonName: '明斯特喙嘴翼龙（尾端拖曳菱形舵叶的索伦霍芬长尾翼龙）',
    paleoLocality: '索伦霍芬礁后群岛潟湖空域 · 北纬28°（温室气候）',
    modernOutcrop: '德国巴伐利亚艾希施泰特与索伦霍芬',
    lithology: '微晶石印板状灰岩',
    mineralogy: '中空翼指骨与放射纤维翼膜印痕',
    ecospace: ['海岛潟湖水面低空', '狭长翼动态滑翔', '前倾长齿掠水捕鱼者'],
    abundanceDesc: '索伦霍芬逾百件完整生长序列标本',
    vignette: '几块举世闻名的石印灰岩定格了惊心动魄的双重悲剧：喙嘴翼龙喉中刚吞下一尾小鱼，一条跃出水面的大型尖嘴鱼便死死咬穿它的翼膜，将双方一同拖入缺氧湖底！',
  },
  2078314605: {
    commonName: '原始中华龙鸟（人类发现的第一只带羽毛非鸟恐龙）',
    paleoLocality: '热河火山湖畔针叶林下灌丛 · 北纬41°（极热温室）',
    modernOutcrop: '中国辽宁北票四合屯义县组尖山沟层',
    lithology: '凝灰质纸状纹层粉砂岩',
    mineralogy: '完整兽脚类骨骼、原始丝状羽与褐黑素尾环',
    ecospace: ['湖岸林下地面', '长尾疾奔捕猎', '捕食蜥蜴与小型哺乳类的美颌龙科'],
    abundanceDesc: '辽西热河生物群改写科学史国宝级正模',
    vignette: '1996 年辽西北票农家一锤劈开的正副两半岩板，以一圈细密的绒羽晕圈轰动全球，不仅证实非鸟恐龙身披羽毛，更借黑素体还原出栗白相间的虎斑长尾。',
  },
  2128905418: {
    commonName: '圣贤孔子鸟（最早彻底退化牙齿披覆角质喙的绶带古鸟）',
    paleoLocality: '热河山地火山口针叶湖林 · 北纬41°（极热温室）',
    modernOutcrop: '中国辽宁北票与朝阳义县组–九佛堂组',
    lithology: '凝灰质湖相泥页岩',
    mineralogy: '具尾综骨鸟骨、角质喙鞘与成对长尾羽',
    ecospace: ['湖畔树冠集群栖息', '翼爪攀爬与扑翼飞行', '无齿角质喙杂食古鸟'],
    abundanceDesc: '火山毒气突发事件层成百上千具集群保存',
    vignette: '突发火山气体喷溢令整群繁殖期古鸟坠落宁静湖面，不仅完好保留下最早的无齿角质鸟喙，更在雄鸟尾端定格了两根飘逸如绶带的求偶长尾羽。',
  },
  2156412709: {
    commonName: '巨爬兽（白垩纪主动猎食幼年恐龙的獾形凶猛古兽）',
    paleoLocality: '陆家屯火山泥流掩埋森林 · 北纬41°（极热温室）',
    modernOutcrop: '中国辽宁北票义县组陆家屯层（“东方庞贝”）',
    lithology: '三维凝灰质火山碎屑砂岩',
    mineralogy: '未压扁三维真三尖齿兽头骨与腹腔猎物骨',
    ecospace: ['林下洞穴与地面伏击', '粗壮四足獾形掠食', '吞食幼年恐龙的中生代肉食兽'],
    abundanceDesc: '热河生物群陆家屯三维火山灰层',
    vignette: '彻底击碎了“恐龙时代哺乳动物只能鼠窜食虫”的刻板印象：其近亲标本腹腔肋笼之内，赫然躺着一具被大块撕咬吞下的鹦鹉嘴龙幼崽骨架！',
  },
  2184709312: {
    commonName: '辽宁古果（一亿两千五百万年前的水生早期显花被子植物）',
    paleoLocality: '火山破火山口浅水清澈淡水湖 · 北纬41°（极热温室）',
    modernOutcrop: '中国辽宁北票黄半吉沟义县组下部',
    lithology: '浅米黄色微细湖相粉砂岩',
    mineralogy: '碳化心皮果荚、成对雄蕊与细裂水生叶',
    ecospace: ['湖湾浅水沉水–挺水带', '纤弱草本水生固着', '尚未演化花瓣的早期开花植物'],
    abundanceDesc: '辽西早白垩世淡水湖湾特有',
    vignette: '将未披花瓣的朴素雄蕊与小豆荚般的心皮悄悄举出白垩纪湖面——彼时被子植物才刚起步，姹紫嫣红的花冠与传粉蜂蝶大辐射正蓄势待发。',
  },
  2219504816: {
    commonName: '马克米切尔北方盾龙（三维立体保存角质甲与伪装色的结节龙木乃伊）',
    paleoLocality: '北美西部内陆海道近岸海绿石陆棚 · 北纬55°（极热温室）',
    modernOutcrop: '加拿大艾伯塔省麦克默里堡克利尔沃特组油砂矿',
    lithology: '早成岩三维菱铁矿–海绿石海相巨结核',
    mineralogy: '三维骨板、角质刺鞘、鳞片皮肤与红棕色素分子',
    ecospace: ['滨海针叶蕨林（死后漂流入海）', '低矮重装甲四足漫步', '择食火烧迹地嫩蕨叶植食者'],
    abundanceDesc: '全球唯一三维未压扁重甲恐龙木乃伊正模！',
    vignette: '遗体顺河漂入两百公里外的大海后仰面沉入缺氧海绿石软泥；清修师耗时七千小时剔开坚硬铁石，唤醒了一尊连眼周细鳞与胃中嫩蕨都宛若沉睡的装甲巨龙。',
  },
  2364118507: {
    commonName: '奇异日本菊石（如三维绳结般盘绕的晚白垩世异形菊石）',
    paleoLocality: '西北太平洋外陆棚上升流斜坡 · 北纬38°（极热温室）',
    modernOutcrop: '日本北海道小平町与三笠市虾夷群',
    lithology: '三维钙质泥岩结核',
    mineralogy: '虹彩珍珠质文石三维U形回折螺管',
    ecospace: ['外陆棚中层海水体', '中性浮力缓慢旋转悬停', '微体甲壳与浮游猎手'],
    abundanceDesc: '日本北海道、库页岛与北美俄勒冈土伦–康尼亚克阶',
    vignette: '曾被误认为病态退化的“乱麻怪胎”，现代计算机流体静力学建模却惊叹地发现：它看似随意的U形回折精准遵循三维振荡方程，令壳口始终稳稳朝向水流。',
  },
  2458302914: {
    commonName: '扁尾薄板龙（拥有七十二节颈椎的超长颈蛇颈龙）',
    paleoLocality: '北美西部内陆温暖远洋海道 · 北纬42°（极热温室）',
    modernOutcrop: '美国堪萨斯州华莱士堡皮埃尔页岩',
    lithology: '含石膏暗色海相页岩',
    mineralogy: '72 节超长颈椎列、交错长齿头骨与腹腔胃石',
    ecospace: ['内陆海道开阔表层水', '四鳍肢巡航游弋', '七米长颈隐蔽突袭鱼群猎手'],
    abundanceDesc: '晚白垩世坎帕期北美西部内陆海道',
    vignette: '1868 年科普大师匆忙复原时竟将头骨装在了尾巴尖上，死对头马什当众指出这一乌龙，由此引爆了美国古生物学史上著名的“化石战争”。',
  },
  2492715603: {
    commonName: '强壮帝龟（体长逾四米半的白垩纪海生原盖巨龟）',
    paleoLocality: '温暖坎帕期陆表内陆海道 · 北纬44°（极热温室）',
    modernOutcrop: '美国南达科他州夏延河皮埃尔黑色页岩',
    lithology: '暗色含结核海相泥页岩',
    mineralogy: '镂空减重肋骨背甲框架与弯钩巨喙',
    ecospace: ['开阔远洋水层', '五米翼展前鳍肢划水翱翔', '钩喙咬碎乌贼与薄壳菊石'],
    abundanceDesc: '北美西部内陆海道晚白垩世代表种',
    vignette: '展开逾五米宽的信天翁式前鳍肢翱翔于白垩纪内陆海，最终在海底泥面冬眠长眠，留下足以一喙剪碎大型远洋菊石的鹦鹉状弯钩巨颅。',
  },
  2548906118: {
    commonName: '格兰德恐鳄（伏击鸭嘴龙与暴龙的十米白垩纪巨鳄）',
    paleoLocality: '滨海半咸水河口湾与盐沼水道 · 北纬32°（极热温室）',
    modernOutcrop: '美国得克萨斯阿古哈组与犹他凯帕罗维茨组',
    lithology: '含褐煤滨海沼泽相砂岩',
    mineralogy: '半球形厚重骨板与香蕉粗细的碎骨圆钝巨齿',
    ecospace: ['河口潮汐水道', '水线以下潜伏突袭', '捕食鸭嘴龙与海龟的半水生霸主'],
    abundanceDesc: '坎帕期北美东西两岸河口三角洲广布',
    vignette: '北美多具鸭嘴龙尾椎与暴龙超科腿骨上留有未愈合的深圆齿坑，与这头十米巨鳄十万牛顿咬合力的钝圆后齿严丝合缝。',
  },
  2584211709: {
    commonName: '沃克氏副栉龙（头顶一米八长号共鸣管冠的鸭嘴龙）',
    paleoLocality: '滨海落羽杉–针叶冲积三角洲平原 · 北纬52°（极热温室）',
    modernOutcrop: '加拿大艾伯塔省红鹿河恐龙公园组',
    lithology: '交错层理河流相河道砂岩',
    mineralogy: '内部U形回环中空鼻骨长冠与千枚叠瓦齿板',
    ecospace: ['冲积平原集群漫游', '双足–四足兼行', '低频声波通讯巨型植食恐龙'],
    abundanceDesc: '拉拉米迪亚坎帕期滨海走廊',
    vignette: '科学家用 CT 扫描复原它向后弯曲近两米的中空鼻管并导入数字气流，让博物馆大厅再度回荡起七千五百万年前穿透白垩纪密林的 30 赫兹低沉号角声。',
  },
  2624809415: {
    commonName: '奥氏葬火龙（沙尘暴活埋下展翼护住二十二枚蛋窝的慈母窃蛋龙）',
    paleoLocality: '戈壁沙丘间季节性绿洲营巢地 · 北纬40°（极热温室）',
    modernOutcrop: '蒙古国南戈壁乌哈托喀贾多赫塔组',
    lithology: '无层理沙流崩塌红砂岩',
    mineralogy: '展翼抱窝亲体骨架 + 双环排列 22 枚方解石长形蛋',
    ecospace: ['风成沙丘集群营巢地', '鸟类式展翼恒温抱窝', '护卵育雏兽脚类恐龙'],
    abundanceDesc: '蒙古戈壁多座原位抱窝孵卵国宝级蛋巢',
    vignette: '哪怕暴雨浸湿的沙丘轰然坍塌将它活埋，这只曾被冤枉一个世纪的“窃蛋龙”依然保持着双翼张开紧紧护住二十二枚亲生恐龙蛋的现代鸟类抱窝姿态。',
  },
  2658114902: {
    commonName: '龟形镰刀龙（挥舞近一米长巨爪的高冠植食兽脚类异类）',
    paleoLocality: '耐梅盖特曲流河岸高大廊道林 · 北纬44°（极热温室）',
    modernOutcrop: '蒙古国戈壁沙漠耐梅盖特组',
    lithology: '河流点坝交错砂岩',
    mineralogy: '含气椎骨与长达 95 厘米的侧扁镰刀形指爪骨芯',
    ecospace: ['河岸高耸树冠林缘', '大腹便便双足直立', '巨爪拉枝啃叶的植食兽脚类'],
    abundanceDesc: '蒙古耐梅盖特马斯特里赫特期特有巨兽',
    vignette: '1954 年初出土时曾被误判为巨型海龟的划水肋骨与利爪，直至近亲骨架拼出全貌：一支凶猛肉食兽脚类竟演化成了披羽大肚、手执一米长镰刀拉树枝吃的“恐龙版大地懒”。',
  },
  2724508316: {
    commonName: '霍夫曼沧龙（唤醒人类“物种灭绝”认知的马斯特里赫特海怪）',
    paleoLocality: '温暖浅海白垩群岛海道 · 北纬38°（极热温室）',
    modernOutcrop: '荷兰马斯特里赫特圣彼得山地下白垩矿洞',
    lithology: '疏松生物碎屑凝灰质白垩岩',
    mineralogy: '多棱切面釉质巨齿、翼骨倒钩齿与一米六巨颅',
    ecospace: ['浅海–远洋白垩海道', '新月尾叶爆发冲刺', '口腔双排翼骨齿整吞猎物的海洋霸主'],
    abundanceDesc: '白垩纪最末期北大西洋、特提斯与美洲海域',
    vignette: '1780 年在荷兰圣彼得山地下烛光矿道中凿出，又被法国大革命军队作为国宝运抵巴黎交予居维叶研究——首次令人类确信地球上曾存在现已彻底灭绝的恢弘古世界。',
  },
  2752903611: {
    commonName: '怖畏三角龙（顶实心骨盾直面霸王龙的白垩纪终章巨兽）',
    paleoLocality: '拉拉米迪亚亚热带棕榈–真蕨泛滥平原 · 北纬48°（极热温室）',
    modernOutcrop: '美国蒙大拿–怀俄明州地狱溪组与兰斯组',
    lithology: '河流漫滩泥岩与河道砂岩',
    mineralogy: '无窗实心顶鳞骨大颈盾、球窝颈枕与一米眉角',
    ecospace: ['低地开阔灌木蕨原', '球窝灵活转向重装四足', '剪刀状角质喙切碎棕榈苏铁'],
    abundanceDesc: '占地狱溪组大型脊椎动物化石总量约 40%！',
    vignette: '在希克苏鲁伯小行星撞击前的最后岁月里与霸王龙正面抗衡，两米宽的实心骨质颈盾上常留有同类公龙长角顶撞决斗后愈合的骨痂伤痕。',
  },
  2771408219: {
    commonName: '大腹甲龙（连眼睑都骨化、尾悬六十公斤碎骨巨锤的重装坦克）',
    paleoLocality: '拉拉米迪亚排水良好的高地林缘 · 北纬48°（极热温室）',
    modernOutcrop: '美国蒙大拿地狱溪组与加拿大艾伯塔斯科拉德组',
    lithology: '河流相河道砂岩',
    mineralogy: '正交胶原纤维防弹骨板与骨化肌腱巨型尾锤',
    ecospace: ['陆相林缘低矮灌丛', '超宽躯干重装甲四足', '复杂迷宫鼻腔散热低矮植食者'],
    abundanceDesc: '地狱溪组高地稀少重装巨龙',
    vignette: '全身披覆胶原纤维正交编织的防弹骨板，连上下眼睑都化作了骨质百叶窗；一旦受袭，硬化肌腱牵引的六十公斤实心骨锤横扫而出，足以一击粉碎霸王龙脚踝。',
  },
  3245809114: {
    commonName: '麦氏达尔文猴“艾达”（保留毛晕与腹中浆果的始新世完整灵长类）',
    paleoLocality: '始新世亚热带火山口分层玛珥湖 · 北纬36°（冰室气候）',
    modernOutcrop: '德国黑森州达姆施塔特梅塞尔化石坑',
    lithology: '树脂转印保存沥青质油页岩',
    mineralogy: '95% 完整幼年骨骼、黑色体毛外晕与胃中树叶果实',
    ecospace: ['亚热带常绿雨林冠层', '具扁平指趾甲枝间跳跃', '食果食叶兔猴型早期灵长类'],
    abundanceDesc: '梅塞尔油页岩举世无双的正副模全尸孤品',
    vignette: '手腕旧伤初愈的小灵长类在梅塞尔火山湖畔饮水时吸入逸出的二氧化碳窒息落水，沉入无氧油泥，将软毛轮廓与腹中最后一餐森林浆果完好封存了四千七百万年。',
  },
  3518402709: {
    commonName: '鲸形龙王鲸（身长十八米仍悬着袖珍三趾后腿的始新世顶级古鲸）',
    paleoLocality: '特提斯洋与墨西哥湾温暖红树林浅海 · 北纬24°（冰室气候）',
    modernOutcrop: '埃及法尤姆鲸鱼谷与美国亚拉巴马州雅祖黏土',
    lithology: '海绿石货币虫钙质砂岩与泥灰岩',
    mineralogy: '拉长柱状椎体、锯齿双根颊齿与 50 厘米退化后肢',
    ecospace: ['近岸开阔表层海', '鳗状背腹波浪游弋', '猎杀矛齿鲸等小型古鲸的顶级霸主'],
    abundanceDesc: '埃及世界遗产鲸鱼谷与北美湾岸广布',
    vignette: '初出土时因修长身躯被误名“帝王蜥蜴”，直至欧文爵士据双根锯齿臼齿正名其哺乳动物身份；埃及大漠风蚀沙丘上，十八米长的鲸骨末端至今仍挂着长有膝盖与三根脚趾的小巧后腿。',
  },
  3684915302: {
    commonName: '蒙古安氏兽（仅凭一具八十三厘米巨颅震撼百年的始新世食肉有蹄兽）',
    paleoLocality: '中亚亚热带滨海河口冲积平原 · 北纬38°（冰室气候）',
    modernOutcrop: '中国内蒙古二连盆地伊尔丁曼哈组',
    lithology: '河流相交错层理长石砂岩',
    mineralogy: '长达 83.4 厘米的宽颧弓合颅与粗钝碎骨前臼齿',
    ecospace: ['河口滨岸泛滥平原', '具蹄趾行大型巡游', '碎骨裂壳顶级杂食–掠食巨兽'],
    abundanceDesc: '中亚考察团传奇孤品巨型正模头骨！',
    vignette: '1923 年安德鲁斯中亚考察队在内蒙古荒原掘出这具长达八十三厘米的惊世巨颅；百年系统发育追索揭示，这位陆地食肉巨无霸竟是河马与鲸类远古的近亲。',
  },
  4285604811: {
    commonName: '吉氏卡林肯骇鸟（头骨逾七十厘米的巴塔哥尼亚顶级掠食巨鸟）',
    paleoLocality: '南美孤岛大陆火山灰稀树草原 · 南纬41°（冰室气候）',
    modernOutcrop: '阿根廷内格罗河省科马约科욘库拉组',
    lithology: '凝灰质河流相粉砂岩',
    mineralogy: '71.6 厘米刚性愈合头骨、战斧鹰喙与修长跗跖骨',
    ecospace: ['开阔火山灰草原', '时速五十公里双足疾驰', '战斧式猛劈猎物的鸟类顶级霸主'],
    abundanceDesc: '中新世南美洲“孤岛大陆”特有霸主',
    vignette: '当南美洲作为孤悬大洋的岛屿大陆尚未迎来北方狮虎与犬科入侵时，恐龙的直系后裔化身三米高的骇鸟，用七十一厘米长的战斧鹰喙再度统治了陆地食物链顶端。',
  },
  4692318504: {
    commonName: '步氏巨猿（站立高达三米的华南喀斯特雨林巨型人科古猿）',
    paleoLocality: '亚热带竹林–榕树喀斯特季雨林 · 北纬23°（冰室气候）',
    modernOutcrop: '中国广西崇左与柳城巨猿洞穴角砾岩',
    lithology: '豪猪搬运富集溶洞钙华角砾岩',
    mineralogy: '超厚牙釉质宽大臼齿（留存 190 万年古蛋白质组！）',
    ecospace: ['密林地表灌丛', '陆生四足指背行走', '专食竹笋硬茎与热带浆果的巨猿'],
    abundanceDesc: '华南溶洞逾两千枚“龙骨”巨齿与四具下颌骨',
    vignette: '1935 年孔尼华在香港中药铺“龙齿”堆里一眼认出这枚寸许宽的巨型灵长类臼齿；八十余年后，科学家从其牙釉质提取出近两百万年前的古蛋白，确证它是红毛猩猩失落的巨人远亲。',
  },
  4784509216: {
    commonName: '美洲大地懒（可双足直立高达六米、与古人类并肩留迹的象级巨懒）',
    paleoLocality: '潘帕斯温带草原与河岸疏林 · 南纬36°（冰室气候）',
    modernOutcrop: '阿根廷布宜诺斯艾利斯卢汉河黄土层',
    lithology: '钙质潘帕斯风成粉砂黄土',
    mineralogy: '盆宽逾一米的粗壮骨骼、巨爪骨芯与终生生长柱状齿',
    ecospace: ['开阔疏林与草原', '尾撑三脚架式双足直立与行走', '巨爪拉扯树冠枝叶巨兽'],
    abundanceDesc: '南美潘帕斯与安第斯晚更新世标志巨兽',
    vignette: '1788 年自布宜诺斯艾利斯装箱运抵马德里并由居维叶定名，开启古脊椎动物比较解剖学纪元；而在阿根廷海滩一万两千年前的泥层上，四吨巨懒的双足脚印正与远古人类足迹并排同行。',
  },
  4832107609: {
    commonName: '棒尾雕齿兽（披覆千枚梅花纹骨板、启发达尔文进化论的装甲巨兽）',
    paleoLocality: '潘帕斯湿润草甸与泛滥平原 · 南纬35°（冰室气候）',
    modernOutcrop: '阿根廷、乌拉圭与巴西南部潘帕斯组',
    lithology: '潘帕斯黄土状粉砂岩',
    mineralogy: '逾千枚玫瑰花纹骨缝焊合圆顶背甲皮内成骨',
    ecospace: ['河漫滩开阔草地', '愈合脊柱重装四足坦克', '三叶形高冠齿食草巨兽'],
    abundanceDesc: '南美更新世最具代表性的重甲哺乳动物',
    vignette: '青年达尔文乘贝格尔号考察潘帕斯河岸时，惊讶地发现这些甲壳虫轿车大小的石化骨穹竟与脚边奔跑的小犰狳共享一模一样的梅花骨板——“同一大陆古今物种演替”的灵感由此点燃。',
  },
  4993804117: {
    commonName: '水杉（先以灭绝化石发表、三年后在中国鄂西深山寻获活树的传奇活化石）',
    paleoLocality: '极地始新世温暖沼泽落叶针叶林 · 北纬78°（冰室向极热过渡）',
    modernOutcrop: '北极阿克塞尔海伯格岛木乃伊林 → 中国湖北利川小河避难所',
    lithology: '北极未矿化褐煤木与湖相页岩',
    mineralogy: '对生羽状落叶小枝、交互对生球果与木质树干',
    ecospace: ['山地溪谷湿地冠层', '板根高耸落叶乔木', '适应漫长极夜同步落叶的柏科活化石'],
    abundanceDesc: '北极圈广布化石 → 1943 年中国鄂西发现现生古树！',
    vignette: '1941 年刚被古植物学界作为早已灭绝的新生代化石属正式命名，仅仅三年后中国学者便在湖北利川磨刀溪祠堂旁撞见一株活生生的参天水杉古树，成就二十世纪植物学最动人的重逢。',
  },
};

const _ivByIdZh = new Map(INTERVALS.map(iv => [iv.id, iv]));
const _fmByIdZh = new Map(FORMATIONS.map(fm => [fm.id, fm]));
for (const [sid, meta] of EXPANDED_ZH_BY_ID) {
  if (CURATED_ZH[sid]) continue;
  const fmZh = FORMATION_ZH[meta.fmId];
  const mgZh = MORPHOGROUP_ZH[meta.mgCode];
  const iv = _ivByIdZh.get(meta.ivId);
  const fm = _fmByIdZh.get(meta.fmId);
  const climZh = iv ? CLIMATE_ZH[iv.climate] : '温室气候';
  const abundanceZh = !meta.extinct
    ? '现存生物圈与第四纪化石记录'
    : fm?.isLagerstatte
    ? '特异埋藏化石库基准种'
    : meta.tier >= 3
    ? '古生物数据库馆藏重器种'
    : meta.tier === 2
    ? '经典地层代表种'
    : '生物地层对比带化石种';
  CURATED_ZH[sid] = {
    commonName: meta.zhName,
    paleoLocality: `${fmZh?.paleoEnv ?? '远古沉积盆地'}（${climZh}）`,
    modernOutcrop: fmZh?.modernOutcrop ?? '全球基准露头',
    lithology: fmZh?.lithology ?? '化石层沉积岩',
    mineralogy: mgZh?.mineralogy ?? '矿化骨骼与壳体',
    ecospace: mgZh?.ecospace ?? ['浅海至陆相生境', '自由活动或固着', '典型生态功能群'],
    abundanceDesc: abundanceZh,
    vignette: meta.zhNote,
  };
}

export function formatMaZh(ma: number): string {
  if (!Number.isFinite(ma) || ma <= 0) return '现今';
  if (ma >= 100) {
    const yi = Number((ma / 100).toFixed(2));
    return `${yi} 亿年前`;
  }
  if (ma >= 0.01) {
    const wan = ma * 100;
    const num = wan >= 100 ? Math.round(wan) : wan >= 10 ? Number(wan.toFixed(1)) : Number(wan.toFixed(2));
    return `${num} 万年前`;
  }
  const yrs = ma * 1_000_000;
  const num = yrs >= 1000 ? Math.round(yrs / 100) * 100 : Math.max(10, Math.round(yrs / 10) * 10);
  return `${num} 年前`;
}

export function formatMaSpanZh(fadMa: number, ladMa: number): string {
  if (ladMa <= 0) {
    if (fadMa <= 0) return '现今';
    return `${formatMaZh(fadMa)}–现今`;
  }
  if (fadMa >= 100 && ladMa >= 100) {
    const f = Number((fadMa / 100).toFixed(2));
    const l = Number((ladMa / 100).toFixed(2));
    return f === l ? `${f} 亿年前` : `${f}–${l} 亿年前`;
  }
  if (fadMa >= 0.01 && fadMa < 100 && ladMa >= 0.01 && ladMa < 100) {
    const fmtWan = (m: number) => {
      const w = m * 100;
      return w >= 100 ? Math.round(w) : w >= 10 ? Number(w.toFixed(1)) : Number(w.toFixed(2));
    };
    const f = fmtWan(fadMa);
    const l = fmtWan(ladMa);
    return f === l ? `${f} 万年前` : `${f}–${l} 万年前`;
  }
  return `${formatMaZh(fadMa)}–${formatMaZh(ladMa)}`;
}

export function formatMyrZh(myr: number): string {
  if (!Number.isFinite(myr) || myr <= 0) return '延续至今';
  if (myr >= 100) {
    return `${Number((myr / 100).toFixed(2))} 亿年`;
  }
  if (myr >= 1) {
    return `${Math.round(myr * 100)} 万年`;
  }
  if (myr >= 0.01) {
    return `${Number((myr * 100).toFixed(1))} 万年`;
  }
  const yrs = Math.max(100, Math.round((myr * 1_000_000) / 100) * 100);
  return `${yrs} 年`;
}

export function formatMaEn(ma: number): string {
  if (!Number.isFinite(ma) || ma <= 0) return 'Present';
  if (ma < 0.01) {
    const ky = Number((ma * 1000).toFixed(2));
    return `${ky} ka`;
  }
  return `${ma} Ma`;
}

export function formatMaSpanEn(fadMa: number, ladMa: number): string {
  if (ladMa <= 0) {
    if (fadMa <= 0) return 'Present';
    return `${formatMaEn(fadMa)}–Present`;
  }
  if (fadMa >= 0.01 && ladMa >= 0.01) {
    return `${fadMa}–${ladMa} Ma`;
  }
  return `${formatMaEn(fadMa)}–${formatMaEn(ladMa)}`;
}

function formatSizeZh(str: string): string {
  return str
    .replace(' wingspan', ' 翼展')
    .replace(' shell dia.', ' 壳径')
    .replace(' shoulder', ' 肩高')
    .replace(' standing', ' 站高')
    .replace(' rearing', ' 直立高')
    .replace(' colony', ' 群体')
    .replace(' crown', ' 冠幅')
    .replace(' frond', ' 叶体')
    .replace(' carapace', ' 背甲')
    .replace(' skull', ' 头长')
    .replace(' tall', ' 高');
}

function localizeExtinctionFateZh(fate: string, intervalId: string): string {
  if (fate === 'Background Lineage Turnover') return '背景谱系自然更替绝灭';
  if (fate === '† Extinct Lineage') return '† 绝灭演化支系';
  if (fate === 'Extant Lazarus / Bradytelic') return '现存物种 / 跨纪延续谱系';
  if (fate === 'Extant Modern Biosphere') return '现存物种 · 当代地球生物圈';
  if (fate.startsWith('† ')) {
    const ivZh = INTERVAL_ZH[intervalId];
    if (ivZh?.crisis) return `† ${ivZh.crisis}`;
    return `† ${fate.slice(2)}`;
  }
  return fate;
}

function localizeAbundanceZh(label: string): string {
  switch (label) {
    case 'Single-Basin Endemic':
      return '单一沉积盆地特有种';
    case 'Regional Province':
      return '区域古生物省分布种';
    case 'Multi-Basin Marker':
      return '跨盆地生物地层标志种';
    case 'Cosmopolitan Zone Taxon':
      return '全球广布带化石种';
    default:
      return label;
  }
}

export function localizeSpecimen(card: SpecimenCard, lang: Lang): SpecimenCard {
  if (lang === 'en') return card;

  const ivZh = INTERVAL_ZH[card.intervalId];
  const mgZh = MORPHOGROUP_ZH[card.morphogroup];
  const regionName = REGIONS_ZH[card.regionIndex] ?? card.regionName;
  const gradeLabel = GRADE_LABELS_ZH[card.grade] ?? card.gradeLabel;

  const localizedTags = card.tags.map(tg => {
    // Check taphonomic signature first if guild === 'Taphonomy'
    if (tg.guild === 'Taphonomy') {
      for (const [, [enName]] of Object.entries({
        amber: ['3D Resin Bioinclusion'],
        pyrite: ['Pyritized Labile Soft Tissue'],
        bst: ['Burgess-Type Carbonaceous Film'],
        siderite: ['Authigenic Siderite Concretion Halo'],
        phosphatic: ['3D Phosphatized Subcellular Fidelity'],
        chert: ['Pertrified Cellular Silicification'],
        plumage: ['Melanosome Feather / Pelage Halo'],
        obrution: ['Articulated Rapid-Obrution Pose'],
      })) {
        if (tg.name === enName) {
          const k = Object.keys(TAPHONOMIC_SIG_ZH).find(
            key =>
              (key === 'amber' && enName.includes('Resin')) ||
              (key === 'pyrite' && enName.includes('Pyritized')) ||
              (key === 'bst' && enName.includes('Burgess')) ||
              (key === 'siderite' && enName.includes('Siderite')) ||
              (key === 'phosphatic' && enName.includes('Phosphatized')) ||
              (key === 'chert' && enName.includes('Silicification')) ||
              (key === 'plumage' && enName.includes('Melanosome')) ||
              (key === 'obrution' && enName.includes('Obrution'))
          );
          if (k) {
            return {
              ...tg,
              name: TAPHONOMIC_SIG_ZH[k][0],
              desc: TAPHONOMIC_SIG_ZH[k][1],
            };
          }
        }
      }
    }
    const ad = ADAPTATION_ZH[tg.name];
    return ad ? { ...tg, name: ad.name, desc: ad.desc ?? tg.desc } : tg;
  });

  if (card.isCurated && CURATED_ZH[card.speciesId]) {
    const cz = CURATED_ZH[card.speciesId];
    const elemZh = mgZh?.elements[card.grade] ?? card.specimenElement;
    const axesZh = card.axes.map((ax, idx) => {
      const nameZh = AXIS_NAMES_ZH[ax.key]?.name ?? ax.name;
      let detail = ax.detail;
      if (idx === 0) detail = formatSizeZh(detail);
      else if (idx === 1) detail = `延续 ${formatMyrZh(card.durationMyr)}（${formatMaSpanZh(card.fadMa, card.ladMa)}）`;
      else if (idx === 2) detail = `${card.grade}级 · ${elemZh}`;
      else if (idx === 3) detail = cz.abundanceDesc;
      else if (idx === 4) detail = cz.ecospace[2];
      else if (idx === 5) {
        detail = detail.includes('Holotype')
          ? '正模地标种 / 关键演化过渡种'
          : detail.includes('Classic')
          ? '经典地层代表种'
          : detail.includes('Index')
          ? '古生物数据库标准化石种'
          : '演化里程碑代表种';
      }
      return { ...ax, name: nameZh, detail };
    });

    return {
      ...card,
      commonName: cz.commonName,
      authority: card.authority
        .replace('(Clade >400 Myr)', '（支系延续逾 4 亿年）')
        .replace('(Lineage >200 Myr)', '（谱系延续逾 2 亿年）')
        .replace('(Clade >95 Myr)', '（支系延续逾 9500 万年）'),
      breadcrumb: CURATED_TAXONOMY[card.speciesId]?.zh ?? mgZh?.breadcrumb ?? card.breadcrumb,
      era: card.era, // keep internal era union type for filters; display uses ERA_ZH[card.era]
      period: ivZh?.name ?? card.period,
      stage: ivZh?.stage ?? card.stage,
      extinctionFate: localizeExtinctionFateZh(card.extinctionFate, card.intervalId),
      paleoLocality: cz.paleoLocality,
      modernOutcrop: cz.modernOutcrop,
      regionName,
      lithology: cz.lithology,
      mineralogy: cz.mineralogy,
      gradeLabel,
      specimenElement: elemZh,
      physicalSize: formatSizeZh(card.physicalSize),
      ecospace: cz.ecospace,
      abundanceLabel: cz.abundanceDesc,
      axes: axesZh,
      tags: localizedTags,
      vignette: cz.vignette,
    };
  }

  // Procedural 5B Specimen Localization
  const fmId = OUTCROP_TO_FM_ID.get(`${card.intervalId}|${card.modernOutcrop}`);
  const fmZh = fmId ? FORMATION_ZH[fmId] : undefined;

  // Parse lat/climate out of card.paleoLocality: e.g. "Pilbara ... · 22°S (Greenhouse)"
  const coordMatch = card.paleoLocality.match(/·\s*(\d+)°([NS])\s*\(([^)]+)\)/);
  const latNum = coordMatch ? coordMatch[1] : '20';
  const hemiZh = coordMatch?.[2] === 'N' ? '北纬' : '南纬';
  const climRaw = (coordMatch?.[3] ?? 'Greenhouse') as ClimateState;
  const climZh = CLIMATE_ZH[climRaw] ?? climRaw;
  const paleoEnvZh = fmZh?.paleoEnv ?? card.paleoLocality.split(' · ')[0];
  const lithZh = fmZh?.lithology ?? card.lithology;
  const outcropZh = fmZh?.modernOutcrop ?? card.modernOutcrop;
  const elemZh = mgZh?.elements[card.grade] ?? card.specimenElement;
  const abundZh = localizeAbundanceZh(card.abundanceLabel);
  const ecoZh = mgZh?.ecospace ?? card.ecospace;

  // Reconstruct sedimentologically accurate Chinese burial / living-biosphere vignette
  const isMarine = !['insect', 'plant', 'fungi_lichen', 'dinosaur', 'synapsid', 'amphibian'].includes(card.morphogroup);
  let vignetteZh: string;
  if (!card.extinct) {
    vignetteZh = card.lithStyle === 'amber'
      ? `定格于${paleoEnvZh}（${hemiZh}${latNum}°）的第四纪亚化石柯巴树脂内，其同种现生种群至今仍繁衍于当代地球生物圈。`
      : `留存于${paleoEnvZh}（${hemiZh}${latNum}°）的${lithZh}亚化石记录中，跨越第四纪冰期旋回延续至今，活跃于现代生物圈。`;
  } else if (card.lithStyle === 'amber') {
    vignetteZh = `深陷于${paleoEnvZh}树干渗出的温热树脂之中；聚合萜烯在隔绝氧气的条件下将纤细的几丁质表皮与微结构三维定格。`;
  } else if (card.grade === 4) {
    vignetteZh = `沉入${paleoEnvZh}缺氧化学跃变层以下；自生矿物在食腐动物与分解菌抵达前迅速交代并复刻了脆弱的软组织解剖。`;
  } else if (card.grade === 3) {
    vignetteZh = `在${paleoEnvZh}（${hemiZh}${latNum}°）被突发的${isMarine ? '远端风暴浊流沉积' : '漫滩洪水粉砂与火山灰'}瞬间掩埋，使整副骨骼保持生前关节相连状态。`;
  } else if (card.extinctionFate.startsWith('†')) {
    const crisisZh = ivZh?.crisis ?? '全球生物危机';
    vignetteZh = `沉积于${crisisZh}爆发前夕的${hemiZh}${latNum}°${lithZh}层位之中；其上覆岩层记录了大灭绝后骤然剧变的生物面貌。`;
  } else if (card.grade <= 1) {
    vignetteZh = `经${isMarine ? '海底底流淘洗分选' : '季节性河道水流搬运'}穿过${paleoEnvZh}（${hemiZh}${latNum}°），最终令这件${elemZh}沉降固结于${lithZh}之内。`;
  } else {
    vignetteZh = `埋藏于${paleoEnvZh}（${hemiZh}${latNum}°）的${lithZh}基质中，早期孔隙水胶结作用完好保存下清晰的${elemZh}。`;
  }

  let authorityZh = card.authority;
  let eponymPrefixZh = '';
  if (card.isEponymous) {
    const m = card.authority.match(/\(Named for ([^)]+)\)/);
    if (m) {
      authorityZh = `sp. nov.（献名新种：致敬 ${m[1]}）`;
      eponymPrefixZh = `${m[1]}氏`;
    } else {
      authorityZh = 'sp. nov.（献名模式新种）';
    }
  } else if (card.authority === 'recens (Extant Lineage)') {
    authorityZh = 'recens（现存延续谱系）';
  } else if (card.authority === 'gen. et sp. indet.') {
    authorityZh = 'gen. et sp. indet.（未定属种）';
  }

  const axesZh = card.axes.map((ax, idx) => {
    const nameZh = AXIS_NAMES_ZH[ax.key]?.name ?? ax.name;
    let detail = ax.detail;
    if (idx === 0) detail = formatSizeZh(detail);
    else if (idx === 1) detail = `延续 ${formatMyrZh(card.durationMyr)}（${formatMaSpanZh(card.fadMa, card.ladMa)}）`;
    else if (idx === 2) detail = `${card.grade}级 · ${elemZh}`;
    else if (idx === 3) detail = abundZh;
    else if (idx === 4) detail = ecoZh[2];
    else if (idx === 5) detail = detail.includes('Stem') ? '干群 / 孑遗体制构型' : '冠群辐射演化支';
    return { ...ax, name: nameZh, detail };
  });

  const subcladeZh = card.subcladeId ? SUBCLADE_BY_ID.get(card.subcladeId) : undefined;

  const periodPrefixZh = card.intervalId === 'modern' ? '现代' : (ivZh?.name ?? '');
  return {
    ...card,
    commonName: subcladeZh
      ? `${eponymPrefixZh}${periodPrefixZh}${subcladeZh.commonZh}`
      : mgZh
      ? `${eponymPrefixZh}${periodPrefixZh}${mgZh.name}`
      : card.commonName,
    authority: authorityZh,
    breadcrumb: subcladeZh?.breadcrumbZh ?? mgZh?.breadcrumb ?? card.breadcrumb,
    period: ivZh?.name ?? card.period,
    stage: ivZh?.stage ?? card.stage,
    extinctionFate: localizeExtinctionFateZh(card.extinctionFate, card.intervalId),
    paleoLocality: `${paleoEnvZh} · ${hemiZh}${latNum}°（${climZh}）`,
    modernOutcrop: outcropZh,
    regionName,
    lithology: lithZh,
    mineralogy: mgZh?.mineralogy ?? card.mineralogy,
    gradeLabel,
    specimenElement: elemZh,
    physicalSize: formatSizeZh(card.physicalSize),
    ecospace: ecoZh,
    abundanceLabel: abundZh,
    axes: axesZh,
    tags: localizedTags,
    vignette: vignetteZh,
  };
}
