import { EXPANDED_CURATED_TAXONOMY } from './curatedExpanded.ts';
import { BANNED_REAL_GENERA } from './morphogroups.ts';
import type { SalinityRealm, SpriteArchetype } from './types.ts';

export interface SubcladeDef {
  id: string;
  morphogroup: string;
  fadMa: number;
  ladMa: number;
  breadcrumbEn: string; // Strictly slash-free: Phylum · Class · Order · Family
  breadcrumbZh: string; // Strictly slash-free: 门 · 纲 · 目 · 科
  commonZh: string;     // Specific Chinese vernacular clade label
  artOverride?: SpriteArchetype;
  prefixes: string[];   // Clean Greco-Latin compounding prefixes matching this subclade
  stems: [string, 'm' | 'f' | 'n'][]; // Subclade-authentic taxonomic stems
}

// 62 temporally-gated, slash-free taxonomic subclades covering all 26 morphogroups
export const SUBCLADES: SubcladeDef[] = [
  // 1. stromatolite
  {
    id: 'strom_arch', morphogroup: 'stromatolite', fadMa: 4000, ladMa: 1600,
    breadcrumbEn: 'Cyanobacteria · Cyanophyceae · Chroococcales · Entophysalidaceae',
    breadcrumbZh: '蓝细菌门 · 蓝藻纲 · 色球藻目 · 内生藻科', commonZh: '叠层石蓝细菌',
    prefixes: ['Archaeo', 'Eo', 'Palaeo', 'Strati', 'Lamello', 'Crypto', 'Cono', 'Sphaero'],
    stems: [['stroma', 'n'], ['collenia', 'f'], ['thallus', 'm'], ['nema', 'n']],
  },
  {
    id: 'strom_phan', morphogroup: 'stromatolite', fadMa: 1600, ladMa: 0,
    breadcrumbEn: 'Cyanobacteria · Cyanophyceae · Oscillatoriales · Phormidiaceae',
    breadcrumbZh: '蓝细菌门 · 蓝藻纲 · 颤藻目 · 席藻科', commonZh: '纹层席藻叠层石',
    prefixes: ['Cyano', 'Strati', 'Onco', 'Lamello', 'Thallo', 'Calcari', 'Halo', 'Lepto'],
    stems: [['stroma', 'n'], ['oncus', 'm'], ['matta', 'f'], ['thrix', 'f']],
  },

  // 2. radiolarian
  {
    id: 'rad_spum', morphogroup: 'radiolarian', fadMa: 540, ladMa: 0,
    breadcrumbEn: 'Retaria · Polycystinea · Spumellaria · Actinommidae',
    breadcrumbZh: '网足门 · 多囊虫纲 · 泡沫虫目 · 辐球虫科', commonZh: '泡沫虫目放射虫',
    prefixes: ['Actino', 'Hexa', 'Stylo', 'Hyalo', 'Sphaero', 'Ceno', 'Xipho', 'centro'],
    stems: [['sphaera', 'f'], ['omma', 'n'], ['discus', 'm'], ['ellipsis', 'f']],
  },
  {
    id: 'rad_nass', morphogroup: 'radiolarian', fadMa: 415, ladMa: 0,
    breadcrumbEn: 'Retaria · Polycystinea · Nassellaria · Theoperidae',
    breadcrumbZh: '网足门 · 多囊虫纲 · 罩笼虫目 · 神罩虫科', commonZh: '罩笼虫目放射虫',
    prefixes: ['Dictyo', 'Theco', 'Cyrt', 'Litho', 'Sticho', 'Eucyrt', 'Ptero', 'Cono'],
    stems: [['mitra', 'f'], ['capsula', 'f'], ['cyrtis', 'f'], ['campana', 'f']],
  },

  // 3. foram_paleo
  {
    id: 'foram_endo', morphogroup: 'foram_paleo', fadMa: 530, ladMa: 251.9,
    breadcrumbEn: 'Retaria · Tubothalamea · Endothyrida · Endothyridae',
    breadcrumbZh: '网足门 · 管室纲 · 内卷虫目 · 内卷虫科', commonZh: '内卷虫目有孔虫',
    prefixes: ['Endo', 'Palaeo', 'Plano', 'Ammo', 'Glomo', 'Brady', 'Tetratax', 'Trocho'],
    stems: [['thyra', 'f'], ['spira', 'f'], ['locula', 'f'], ['testa', 'f']],
  },
  {
    id: 'foram_fusu', morphogroup: 'foram_paleo', fadMa: 325, ladMa: 251.9,
    breadcrumbEn: 'Retaria · Globothalamea · Fusulinida · Schwagerinidae',
    breadcrumbZh: '网足门 · 球室纲 · 纺锤虫目 · 希瓦格䗴科', commonZh: '纺锤虫目有孔虫',
    prefixes: ['Fuso', 'Para', 'Eo', 'Pro', 'Pseudo', ' Rugoso', 'Alveolo', 'mino'],
    stems: [['fusus', 'm'], ['fusulina', 'f'], ['spira', 'f'], ['cella', 'f']],
  },

  // 4. foram_modern
  {
    id: 'foram_rot', morphogroup: 'foram_modern', fadMa: 200, ladMa: 0,
    breadcrumbEn: 'Retaria · Globothalamea · Rotaliida · Nummulitidae',
    breadcrumbZh: '网足门 · 球室纲 · 轮虫目 · 货币虫科', commonZh: '底栖轮虫目有孔虫',
    prefixes: ['Rotalo', 'Orbito', 'Nummulo', 'Cibico', 'Lenticulo', 'Disco', 'Uviger', 'Planulo'],
    stems: [['rotula', 'f'], ['lentis', 'f'], ['camerata', 'f'], ['nummus', 'm']],
  },
  {
    id: 'foram_glob', morphogroup: 'foram_modern', fadMa: 170, ladMa: 0,
    breadcrumbEn: 'Retaria · Globothalamea · Globigerinida · Globigerinidae',
    breadcrumbZh: '网足门 · 球室纲 · 抱球虫目 · 抱球虫科', commonZh: '浮游抱球虫目有孔虫',
    prefixes: ['Globo', 'Pelago', 'Thalasso', 'Plano', 'Acarino', 'Morozov', 'Sphaero', 'Hantken'],
    stems: [['gerina', 'f'], ['bulla', 'f'], ['sphaerula', 'f'], ['konus', 'm']],
  },

  // 5. ediacaran
  {
    id: 'edia_rang', morphogroup: 'ediacaran', fadMa: 585, ladMa: 538.8,
    breadcrumbEn: 'Petalonamae · Rangeomorpha · Rangeida · Charniidae',
    breadcrumbZh: '叶状体门 · 兰格虫纲 · 兰格虫目 · 恰尼虫科', commonZh: '兰格分形叶状体',
    prefixes: ['Rangeo', 'Frondo', 'Avalo', 'Plumo', 'Pectini', 'Ramo', 'Vendo', 'Phyllo'],
    stems: [['frons', 'f'], ['phyllon', 'n'], ['plumula', 'f'], ['cladus', 'm']],
  },
  {
    id: 'edia_dick', morphogroup: 'ediacaran', fadMa: 565, ladMa: 538.8,
    breadcrumbEn: 'Proarticulata · Cephalozoa · Dickinsoniida · Dickinsoniidae',
    breadcrumbZh: '前分节动物门 · 头动物纲 · 狄更逊虫目 · 狄更逊虫科', commonZh: '前分节双侧动物',
    prefixes: ['Vendo', 'Pleuro', ' Lato', 'Plano', 'Costo', 'Proto', 'Disco', ' Rugo'],
    stems: [['plax', 'f'], ['scutum', 'n'], ['discus', 'm'], ['soma', 'n']],
  },

  // 6. sponge
  {
    id: 'spng_arch', morphogroup: 'sponge', fadMa: 542, ladMa: 505,
    breadcrumbEn: 'Porifera · Archaeocyatha · Ajacicyathida · Ajacicyathidae',
    breadcrumbZh: '多孔动物门 · 古杯纲 · 阿雅克古杯目 · 阿雅克古杯科', commonZh: '造礁古杯动物',
    prefixes: ['Archaeo', 'Proto', 'Coscino', ' Ethmo', 'Ajaci', 'Loculo', 'Septo'],
    stems: [['cyathus', 'm'], ['poculum', 'n'], ['calyx', 'm']],
  },
  {
    id: 'spng_hex', morphogroup: 'sponge', fadMa: 542, ladMa: 0,
    breadcrumbEn: 'Porifera · Hexactinellida · Lyssacinosida · Euplectellidae',
    breadcrumbZh: '多孔动物门 · 六放海绵纲 · 松骨海绵目 · 偕老同穴科', commonZh: '六放玻璃海绵',
    prefixes: ['Hyalo', 'Reticulo', 'Clathro', 'Astraeo', 'Ventriculo', 'Coelo', 'Hexa'],
    stems: [['spongia', 'f'], ['dictyon', 'n'], ['plectella', 'f']],
  },
  {
    id: 'spng_strom', morphogroup: 'sponge', fadMa: 485, ladMa: 66,
    breadcrumbEn: 'Porifera · Stromatoporoidea · Actinostromatida · Actinostromatidae',
    breadcrumbZh: '多孔动物门 · 层孔虫纲 · 放射层孔虫目 · 放射层孔虫科', commonZh: '造礁层孔虫海绵',
    prefixes: ['Actino', 'Clathro', 'Stomato', 'Lamello', 'Pachy', ' Parallel', ' Amphip'],
    stems: [['stroma', 'n'], ['pora', 'f'], ['spongia', 'f']],
  },

  // 7. coral_paleo
  {
    id: 'cor_tab', morphogroup: 'coral_paleo', fadMa: 486, ladMa: 251.9,
    breadcrumbEn: 'Cnidaria · Anthozoa · Favositida · Favositidae',
    breadcrumbZh: '刺胞动物门 · 珊瑚纲 · 蜂巢珊瑚目 · 蜂巢珊瑚科', commonZh: '蜂巢床板珊瑚',
    prefixes: ['Tabulo', 'Syringo', 'Aulaco', 'Halys', 'Palaeo', 'Alveolo', ' Heliol'],
    stems: [['favus', 'm'], ['tubulus', 'm'], ['pora', 'f'], ['corallum', 'n']],
  },
  {
    id: 'cor_rug', morphogroup: 'coral_paleo', fadMa: 478, ladMa: 251.9,
    breadcrumbEn: 'Cnidaria · Anthozoa · Stauriida · Zaphrentidae',
    breadcrumbZh: '刺胞动物门 · 珊瑚纲 · 十字珊瑚目 · 内沟珊瑚科', commonZh: '角状四射珊瑚',
    prefixes: ['Cyatho', 'Calyco', 'Rugoso', 'Litho', 'Zaphrento', ' Amplexo', ' Strepto'],
    stems: [['phyllum', 'n'], ['calyx', 'm'], ['conus', 'm'], ['corallum', 'n']],
  },

  // 8. coral_modern
  {
    id: 'cor_scler', morphogroup: 'coral_modern', fadMa: 245, ladMa: 0,
    breadcrumbEn: 'Cnidaria · Anthozoa · Scleractinia · Montlivaltiidae',
    breadcrumbZh: '刺胞动物门 · 珊瑚纲 · 石珊瑚目 · 剑珊瑚科', commonZh: '六射造礁石珊瑚',
    prefixes: ['Astro', 'Dendro', 'Thamno', 'Stylino', 'Meandro', 'Isastro', 'Monti', ' Placo'],
    stems: [['astraea', 'f'], ['coenia', 'f'], ['seris', 'f'], ['gemmula', 'f']],
  },

  // 9. spiriferid
  {
    id: 'bra_atryp', morphogroup: 'spiriferid', fadMa: 468, ladMa: 372,
    breadcrumbEn: 'Brachiopoda · Rhynchonellata · Atrypida · Atrypidae',
    breadcrumbZh: '腕足动物门 · 小嘴贝纲 · 无洞贝目 · 无洞贝科', commonZh: '细肋无洞贝类',
    prefixes: ['Costi', 'Creni', 'Desquamo', 'Spin', 'Liss', ' Vari', ' Carino'],
    stems: [['trypa', 'f'], ['valva', 'f'], ['conchula', 'f']],
  },
  {
    id: 'bra_spir', morphogroup: 'spiriferid', fadMa: 444, ladMa: 175,
    breadcrumbEn: 'Brachiopoda · Rhynchonellata · Spiriferida · Spiriferidae',
    breadcrumbZh: '腕足动物门 · 小嘴贝纲 · 石燕贝目 · 石燕科', commonZh: '长翼石燕贝类',
    prefixes: ['Alato', 'Mucro', 'Sulci', 'Plicato', 'Cyrto', 'Brachy', ' Choristo'],
    stems: [['thyris', 'f'], ['spirula', 'f'], ['pteron', 'n'], ['valva', 'f']],
  },

  // 10. productid
  {
    id: 'bra_stro', morphogroup: 'productid', fadMa: 512, ladMa: 251.9,
    breadcrumbEn: 'Brachiopoda · Strophomenata · Strophomenida · Rafinesquinidae',
    breadcrumbZh: '腕足动物门 · 扭月贝纲 · 扭月贝目 · 拉氏贝科', commonZh: '扁平扭月贝类',
    prefixes: ['Lepto', 'Stropho', 'Plano', 'Ortho', ' Rugo', 'Douvill', ' Schuchert'],
    stems: [['strophia', 'f'], ['mena', 'f'], ['valva', 'f']],
  },
  {
    id: 'bra_prod', morphogroup: 'productid', fadMa: 418, ladMa: 251.9,
    breadcrumbEn: 'Brachiopoda · Strophomenata · Productida · Productidae',
    breadcrumbZh: '腕足动物门 · 扭月贝纲 · 长身贝目 · 长身贝科', commonZh: '多刺长身贝类',
    prefixes: ['Dictyo', 'Lino', 'Spino', 'Echino', 'Margini', ' Horrido', ' Buxto'],
    stems: [['chonetes', 'm'], ['ductus', 'm'], ['spinella', 'f']],
  },
  {
    id: 'bra_rhyn', morphogroup: 'productid', fadMa: 470, ladMa: 0,
    breadcrumbEn: 'Brachiopoda · Rhynchonellata · Rhynchonellida · Pugnacidae',
    breadcrumbZh: '腕足动物门 · 小嘴贝纲 · 小嘴贝目 · 拳贝科', commonZh: '折缘小嘴贝类',
    prefixes: ['Rhyncho', 'Pugna', 'Terebra', 'Cyclo', ' Kalli', ' Acantho', ' Trigon'],
    stems: [['rhynchia', 'f'], ['forella', 'f'], ['rostra', 'f']],
  },

  // 11. bivalve
  {
    id: 'biv_pteri', morphogroup: 'bivalve', fadMa: 512, ladMa: 0,
    breadcrumbEn: 'Mollusca · Bivalvia · Pectinida · Aviculopectinidae',
    breadcrumbZh: '软体动物门 · 双壳纲 · 海扇目 · 燕海扇科', commonZh: '表生翼形双壳类',
    prefixes: ['Aviculo', 'Ptero', 'Chlamy', 'Lima', ' Costi', ' Streblo', ' Oxytomo'],
    stems: [['pecten', 'm'], ['pinna', 'f'], ['teria', 'f']],
  },
  {
    id: 'biv_hetero', morphogroup: 'bivalve', fadMa: 480, ladMa: 0,
    breadcrumbEn: 'Mollusca · Bivalvia · Venerida · Astartidae',
    breadcrumbZh: '软体动物门 · 双壳纲 · 帘蛤目 · 爱神蛤科', commonZh: '潜穴异齿双壳类',
    prefixes: ['Sulco', 'Crenato', 'Calli', 'Glycy', 'Trigon', ' Pleuro', ' Crassi'],
    stems: [['cardium', 'n'], ['myaria', 'f'], ['concha', 'f'], ['donax', 'm']],
  },

  // 12. gastropod
  {
    id: 'gas_pleu', morphogroup: 'gastropod', fadMa: 512, ladMa: 0,
    breadcrumbEn: 'Mollusca · Gastropoda · Pleurotomariida · Eotomariidae',
    breadcrumbZh: '软体动物门 · 腹足纲 · 翁戎螺目 · 古翁戎螺科', commonZh: '古腹足翁戎螺类',
    prefixes: ['Eo', 'Trocho', 'Belleropho', 'Loxo', ' Euomphalo', ' Worthen', ' Callio'],
    stems: [['tomaria', 'f'], ['trochus', 'm'], ['spira', 'f']],
  },
  {
    id: 'gas_caeno', morphogroup: 'gastropod', fadMa: 380, ladMa: 0,
    breadcrumbEn: 'Mollusca · Gastropoda · Caenogastropoda · Turritellidae',
    breadcrumbZh: '软体动物门 · 腹足纲 · 新生腹足目 · 锥螺科', commonZh: '高塔新生腹足类',
    prefixes: ['Turrito', 'Fusino', 'Strombo', 'Cancello', 'Ceritho', ' Murexo', ' Striato'],
    stems: [['fusus', 'm'], ['cochlea', 'f'], ['voluta', 'f'], ['buccinum', 'n']],
  },

  // 13. ammonoid
  {
    id: 'amm_gon', morphogroup: 'ammonoid', fadMa: 408, ladMa: 251.9,
    breadcrumbEn: 'Mollusca · Cephalopoda · Goniatitida · Goniatitidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 棱菊石目 · 棱菊石科', commonZh: '棱菊石目头足类',
    prefixes: ['Manti', 'Tornoc', 'Sporado', 'Gastrio', ' Imitoc', ' Craveno', ' Goniato'],
    stems: [['lobites', 'm'], ['clymenia', 'f'], ['spira', 'f']],
  },
  {
    id: 'amm_cer', morphogroup: 'ammonoid', fadMa: 272, ladMa: 201.4,
    breadcrumbEn: 'Mollusca · Cephalopoda · Ceratitida · Ceratitidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 齿菊石目 · 齿菊石科', commonZh: '齿菊石目头足类',
    prefixes: ['Trachy', 'Meeko', 'Ophio', 'Gymno', ' Tropito', ' Tirolo', ' Xenodisc'],
    stems: [['ceras', 'n'], ['discus', 'm'], ['lobites', 'm']],
  },
  {
    id: 'amm_amm', morphogroup: 'ammonoid', fadMa: 201.4, ladMa: 66.0,
    breadcrumbEn: 'Mollusca · Cephalopoda · Ammonitida · Perisphinctidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 真菊石目 · 旋菊石科', commonZh: '旋菊石科真菊石',
    prefixes: ['Acantho', 'Stephano', 'Harpoc', 'Hoplito', 'Scapho', ' Ptycho', ' Macro'],
    stems: [['ammon', 'm'], ['phinctes', 'm'], ['ceras', 'n'], ['scapha', 'f']],
  },

  // 14. nautiloid
  {
    id: 'nau_ortho', morphogroup: 'nautiloid', fadMa: 498, ladMa: 201.4,
    breadcrumbEn: 'Mollusca · Cephalopoda · Orthocerida · Orthoceratidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 直角石目 · 直角石科', commonZh: '直壳鹦鹉螺类',
    prefixes: ['Actino', 'Endo', 'Ortho', 'Michelin', ' Ormo', ' Siphono', ' Dawson'],
    stems: [['conus', 'm'], ['ceras', 'n'], ['siphon', 'm']],
  },
  {
    id: 'nau_belem', morphogroup: 'nautiloid', fadMa: 240, ladMa: 66.0, artOverride: 'coleoid',
    breadcrumbEn: 'Mollusca · Cephalopoda · Belemnitida · Belemnitellidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 箭石目 · 小箭石科', commonZh: '内壳箭石类',
    prefixes: ['Cylindro', 'Hiboli', 'Atracto', 'Pachy', ' Acro', ' Duval', ' Oxy'],
    stems: [['rostrum', 'n'], ['belus', 'm'], ['teuthis', 'f']],
  },
  {
    id: 'nau_naut', morphogroup: 'nautiloid', fadMa: 245, ladMa: 0,
    breadcrumbEn: 'Mollusca · Cephalopoda · Nautilida · Nautilidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 鹦鹉螺目 · 鹦鹉螺科', commonZh: '盘卷鹦鹉螺类',
    prefixes: ['Cymato', 'Eutrepho', 'Cenoc', 'Aturo', ' Hercoglo', ' Pelago'],
    stems: [['nautilus', 'm'], ['gyrus', 'm'], ['concha', 'f']],
  },

  // 15. trilobite_camb
  {
    id: 'tri_red', morphogroup: 'trilobite_camb', fadMa: 525, ladMa: 500,
    breadcrumbEn: 'Arthropoda · Trilobita · Redlichiida · Redlichiidae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 莱得利基虫目 · 莱得利基虫科', commonZh: '莱得利基三叶虫',
    prefixes: ['Eored', 'Olenello', 'Xystro', 'Protolen', ' Neored', ' Acantho', ' Bathy'],
    stems: [['aspis', 'f'], ['pleura', 'f'], ['ellus', 'm']],
  },
  {
    id: 'tri_pty', morphogroup: 'trilobite_camb', fadMa: 515, ladMa: 485.4,
    breadcrumbEn: 'Arthropoda · Trilobita · Ptychopariida · Olenidae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 褶颊虫目 · 油栉虫科', commonZh: '褶颊虫目三叶虫',
    prefixes: ['Ptycho', 'Elratho', 'Conocory', 'Ellipso', ' Agnosto', ' Dikelo', ' Thalasso'],
    stems: [['peltis', 'f'], ['cephalus', 'm'], ['coryphe', 'f']],
  },

  // 16. trilobite_post
  {
    id: 'tri_phac', morphogroup: 'trilobite_post', fadMa: 485.4, ladMa: 358.9,
    breadcrumbEn: 'Arthropoda · Trilobita · Phacopida · Phacopidae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 镜眼虫目 · 镜眼虫科', commonZh: '镜眼虫目三叶虫',
    prefixes: ['Dalmano', 'Cheiruro', 'Calymeno', 'Encrin', ' Asterop', ' Ceraur', ' Odontochil'],
    stems: [['ops', 'm'], ['urus', 'm'], ['glabella', 'f']],
  },
  {
    id: 'tri_proe', morphogroup: 'trilobite_post', fadMa: 470, ladMa: 251.9,
    breadcrumbEn: 'Arthropoda · Trilobita · Proetida · Phillipsiidae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 砑头虫目 · 菲利普虫科', commonZh: '砑头虫目三叶虫',
    prefixes: ['Proeto', 'Griffitho', 'Ditomo', 'Brachymet', ' Paladin', ' Tropido'],
    stems: [['pyge', 'f'], ['aspis', 'f'], ['cephalus', 'm']],
  },

  // 17. chelicerate
  {
    id: 'che_euryp', morphogroup: 'chelicerate', fadMa: 512, ladMa: 251.9,
    breadcrumbEn: 'Arthropoda · Merostomata · Eurypterida · Eurypteridae',
    breadcrumbZh: '节肢动物门 · 肢口纲 · 板足鲎目 · 板足鲎科', commonZh: '板足鲎（海蝎）',
    prefixes: ['Eury', 'Pterygo', 'Stylonuro', 'Slimono', ' Mixo', ' Hughmill', ' carcino'],
    stems: [['pterus', 'm'], ['chela', 'f'], ['soma', 'n']],
  },
  {
    id: 'che_deca', morphogroup: 'chelicerate', fadMa: 358.9, ladMa: 0, artOverride: 'crustacean',
    breadcrumbEn: 'Arthropoda · Malacostraca · Decapoda · Erymidae',
    breadcrumbZh: '节肢动物门 · 软甲纲 · 十足目 · 古螯虾科', commonZh: '十足目虾蟹甲壳类',
    prefixes: ['Erymo', 'Palaeo', 'Glypheo', 'Mecochir', ' Callian', ' Hoplop', ' Branchio'],
    stems: [['caris', 'f'], ['astacus', 'm'], ['chela', 'f']],
  },

  // 18. crinoid
  {
    id: 'cri_cam', morphogroup: 'crinoid', fadMa: 486, ladMa: 251.9,
    breadcrumbEn: 'Echinodermata · Crinoidea · Camerata · Actinocrinitidae',
    breadcrumbZh: '棘皮动物门 · 海百合纲 · 双环海百合目 · 辐海百合科', commonZh: '双环有柄海百合',
    prefixes: ['Actino', 'Cyatho', 'Platy', 'Rhodocrino', ' Dimeroc', ' Amphor', ' Calyco'],
    stems: [['crinites', 'm'], ['crinus', 'm'], ['calyx', 'm']],
  },
  {
    id: 'cri_art', morphogroup: 'crinoid', fadMa: 251.9, ladMa: 0,
    breadcrumbEn: 'Echinodermata · Crinoidea · Isocrinida · Isocrinidae',
    breadcrumbZh: '棘皮动物门 · 海百合纲 · 等海百合目 · 等海百合科', commonZh: '关节海百合类',
    prefixes: ['Iso', 'Encrino', 'Pentacrino', 'Seiro', ' Milleric', 'Uintac', ' Comatulo'],
    stems: [['crinus', 'm'], ['coma', 'f'], ['stella', 'f']],
  },

  // 19. echinoid
  {
    id: 'ech_cid', morphogroup: 'echinoid', fadMa: 458, ladMa: 0,
    breadcrumbEn: 'Echinodermata · Echinoidea · Cidaroida · Cidaridae',
    breadcrumbZh: '棘皮动物门 · 海胆纲 · 头帕目 · 头帕科', commonZh: '规则重棘头帕海胆',
    prefixes: ['Cidaro', 'Archaeocid', 'Rhabdo', 'stereocid', ' Diademo', ' Salenio', ' Hemicid'],
    stems: [['cidaris', 'f'], ['echinus', 'm'], ['diadema', 'n']],
  },
  {
    id: 'ech_spat', morphogroup: 'echinoid', fadMa: 195, ladMa: 0,
    breadcrumbEn: 'Echinodermata · Echinoidea · Spatangoida · Micrasteridae',
    breadcrumbZh: '棘皮动物门 · 海胆纲 · 心形海胆目 · 小星海胆科', commonZh: '潜沙心形海胆',
    prefixes: ['Micras', 'Schizo', ' Toxaster', 'Echinocorys', 'Scutello', ' Clypeo', ' Hemi'],
    stems: [['clypeus', 'm'], ['spatangus', 'm'], ['echinus', 'm']],
  },

  // 20. insect
  {
    id: 'ins_odon', morphogroup: 'insect', fadMa: 368, ladMa: 0,
    breadcrumbEn: 'Arthropoda · Insecta · Odonatoptera · Protomyrmeleontidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 蜻蜓总目 · 原蚁蛉蜻蜓科', commonZh: '古翅蜻蜓类昆虫',
    prefixes: ['Palaeo', 'Mega', 'Isophlebo', 'aeschno', 'Libello', ' Stenophleb', ' Archi'],
    stems: [['neura', 'f'], ['ptera', 'f'], ['lestes', 'm']],
  },
  {
    id: 'ins_cole', morphogroup: 'insect', fadMa: 298, ladMa: 0,
    breadcrumbEn: 'Arthropoda · Insecta · Coleoptera · Cupedidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 鞘翅目 · 原鞘甲科', commonZh: '鞘翅目甲虫',
    prefixes: ['Xantho', 'Electro', 'Cupedo', 'Ommato', 'Carabo', 'Bupresto', ' Silvo'],
    stems: [['coleus', 'm'], ['elytron', 'n'], ['cantharus', 'm']],
  },
  {
    id: 'ins_hyme', morphogroup: 'insect', fadMa: 235, ladMa: 0,
    breadcrumbEn: 'Arthropoda · Insecta · Hymenoptera · Sphecomyrmidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 膜翅目 · 蜂蚁科', commonZh: '膜翅目蜂蚁昆虫',
    prefixes: ['Myrmeco', 'Spheco', 'Electro', 'Oxy', ' Aculeo', ' Priono', ' Chryso'],
    stems: [['myrma', 'f'], ['sphex', 'm'], ['vespa', 'f']],
  },

  // 21. placoderm
  {
    id: 'pla_arth', morphogroup: 'placoderm', fadMa: 435, ladMa: 358.9,
    breadcrumbEn: 'Chordata · Placodermi · Arthrodira · Coccosteidae',
    breadcrumbZh: '脊索动物门 · 盾皮鱼纲 · 节甲鱼目 · 粒骨鱼科', commonZh: '掠食节甲盾皮鱼',
    prefixes: ['Cocco', 'Brachy', 'Plourd', 'Eastmano', ' Titan', ' Aspido', ' Din'],
    stems: [['steus', 'm'], ['gnathus', 'm'], ['thorax', 'm']],
  },
  {
    id: 'pla_anti', morphogroup: 'placoderm', fadMa: 472, ladMa: 358.9,
    breadcrumbEn: 'Chordata · Placodermi · Antiarchi · Bothriolepididae',
    breadcrumbZh: '脊索动物门 · 盾皮鱼纲 · 胴甲鱼目 · 沟鳞鱼科', commonZh: '底栖披甲胴甲鱼',
    prefixes: ['Aster', 'Ptero', 'Microbrach', 'Remigo', ' Sinolep', ' Yunnan'],
    stems: [['lepis', 'f'], ['aspis', 'f'], ['scutum', 'n']],
  },

  // 22. chondrichthyes
  {
    id: 'cho_hybo', morphogroup: 'chondrichthyes', fadMa: 418, ladMa: 66.0,
    breadcrumbEn: 'Chordata · Chondrichthyes · Hybodontiformes · Hybodontidae',
    breadcrumbZh: '脊索动物门 · 软骨鱼纲 · 弓鲛目 · 弓鲛科', commonZh: '背刺弓鲛类软骨鱼',
    prefixes: ['Hybo', 'Clado', 'Xeno', 'Acro', 'Liss', ' Polyacro', ' Priohyb'],
    stems: [['odus', 'm'], ['acanthus', 'm'], ['selache', 'f']],
  },
  {
    id: 'cho_lamn', morphogroup: 'chondrichthyes', fadMa: 195, ladMa: 0,
    breadcrumbEn: 'Chordata · Chondrichthyes · Lamniformes · Cretoxyrhinidae',
    breadcrumbZh: '脊索动物门 · 软骨鱼纲 · 鼠鲨目 · 白垩刺甲鲨科', commonZh: '鼠鲨目远洋鲨类',
    prefixes: ['Carcharo', 'Oxyrhino', 'Squalicor', 'Striato', 'Isur', ' Odontas', ' Pelago'],
    stems: [['lamna', 'f'], ['odon', 'm'], ['rhinus', 'm']],
  },

  // 23. osteichthyes
  {
    id: 'ost_sarc', morphogroup: 'osteichthyes', fadMa: 420, ladMa: 251.9,
    breadcrumbEn: 'Chordata · Sarcopterygii · Osteolepiformes · Megalichthyidae',
    breadcrumbZh: '脊索动物门 · 肉鳍鱼纲 · 扇鳍鱼目 · 巨鱼科', commonZh: '扇鳍目肉鳍鱼类',
    prefixes: ['Osteo', 'Eustheno', 'Gyro', 'Strepsi', 'Holoptycho', ' Rhizod', ' Diptero'],
    stems: [['lepis', 'f'], ['pterus', 'm'], ['ichthys', 'm']],
  },
  {
    id: 'ost_pala', morphogroup: 'osteichthyes', fadMa: 415, ladMa: 145,
    breadcrumbEn: 'Chordata · Actinopterygii · Palaeonisciformes · Palaeoniscidae',
    breadcrumbZh: '脊索动物门 · 辐鳍鱼纲 · 古鳕目 · 古鳕科', commonZh: '硬鳞古鳕辐鳍鱼',
    prefixes: ['Palaeo', ' Semiono', 'Lepidoto', 'Dapedio', ' Perledo', ' Platysomo'],
    stems: [['niscus', 'm'], ['lepis', 'f'], ['somus', 'm']],
  },
  {
    id: 'ost_tele', morphogroup: 'osteichthyes', fadMa: 185, ladMa: 0,
    breadcrumbEn: 'Chordata · Actinopterygii · Ichthyodectiformes · Ichthyodectidae',
    breadcrumbZh: '脊索动物门 · 辐鳍鱼纲 · 乞丐鱼目 · 乞丐鱼科', commonZh: '真骨辐鳍鱼类',
    prefixes: ['Xiphacto', 'Lycoptero', 'Diplomysto', 'Enchodo', 'Argento', ' Pachyrhizo'],
    stems: [['ichthys', 'm'], ['clupea', 'f'], ['rhynchus', 'm']],
  },

  // 24. marine_reptile
  {
    id: 'mrep_ichth', morphogroup: 'marine_reptile', fadMa: 250, ladMa: 90,
    breadcrumbEn: 'Chordata · Reptilia · Ichthyosauria · Ophthalmosauridae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 鱼龙目 · 大眼鱼龙科', commonZh: '远洋鱼龙类',
    prefixes: ['Ophthalmo', 'Platypteryg', 'Temno', 'Mixosaur', 'Leptone', ' Californ'],
    stems: [['pterygius', 'm'], ['delphis', 'm'], ['nectes', 'm']],
  },
  {
    id: 'mrep_ples', morphogroup: 'marine_reptile', fadMa: 215, ladMa: 66.0, artOverride: 'plesiosaur',
    breadcrumbEn: 'Chordata · Reptilia · Plesiosauria · Elasmosauridae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 蛇颈龙目 · 薄板龙科', commonZh: '四鳍蛇颈龙类',
    prefixes: ['Thalasso', 'Elasmo', 'Crypto', 'Styxo', ' Muraeno', ' Hydrothero'],
    stems: [['nectes', 'm'], ['cleidus', 'm'], ['pleurus', 'm']],
  },
  {
    id: 'mrep_mosa', morphogroup: 'marine_reptile', fadMa: 98, ladMa: 66.0, artOverride: 'squamate',
    breadcrumbEn: 'Chordata · Reptilia · Squamata · Mosasauridae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 有鳞目 · 沧龙科', commonZh: '沧龙科海生巨蜥',
    prefixes: ['Tylo', 'Platecarpo', 'Prognatho', 'Clidasto', ' Globidens', ' Halisaur'],
    stems: [['gnathus', 'm'], ['odon', 'm'], ['nectes', 'm']],
  },

  // 25. dinosaur (with distinct artOverrides for Theropods, Sauropods & Pterosaurs!)
  {
    id: 'din_ther', morphogroup: 'dinosaur', fadMa: 235, ladMa: 66.0, artOverride: 'theropod',
    breadcrumbEn: 'Chordata · Reptilia · Saurischia · Megalosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 蜥臀目 · 斑龙科', commonZh: '掠食性兽脚类恐龙',
    prefixes: ['Dromaeo', 'allo', 'Carcharo', 'Boreo', 'Sino', ' Zephyro', ' Daspleto'],
    stems: [['venator', 'm'], ['raptor', 'm'], ['lestes', 'm']],
  },
  {
    id: 'din_saur', morphogroup: 'dinosaur', fadMa: 228, ladMa: 66.0, artOverride: 'sauropod',
    breadcrumbEn: 'Chordata · Reptilia · Saurischia · Titanosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 蜥臀目 · 泰坦巨龙科', commonZh: '长颈蜥脚类巨龙',
    prefixes: ['Bronto', 'Alamo', 'Saltasaur', 'Camara', ' Patago', ' Giraffo', ' Lusitano'],
    stems: [['titan', 'm'], ['colossus', 'm'], ['pus', 'm']],
  },
  {
    id: 'din_orni', morphogroup: 'dinosaur', fadMa: 205, ladMa: 66.0, artOverride: 'ornithischian',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Hadrosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 鸭嘴龙科', commonZh: '植食鸟臀类恐龙',
    prefixes: ['Saurolopho', 'Nodoso', 'Edmonto', 'Corytho', 'Polacantho', 'Hadro'],
    stems: [['pelta', 'f'], ['lophus', 'm'], ['scuta', 'f']],
  },
  {
    id: 'din_pter', morphogroup: 'dinosaur', fadMa: 225, ladMa: 66.0, artOverride: 'pterosaur',
    breadcrumbEn: 'Chordata · Reptilia · Pterosauria · Ornithocheiridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 翼龙目 · 鸟掌翼龙科', commonZh: '有翼飞行翼龙',
    prefixes: ['Rhampho', 'Ornitho', 'Tapejaro', 'Azhdarcho', 'Anhanguer', 'Nycto'],
    stems: [['dactylus', 'm'], ['draco', 'm'], ['ptera', 'f']],
  },
  {
    id: 'din_cera', morphogroup: 'dinosaur', fadMa: 160, ladMa: 66.0, artOverride: 'ceratopsian',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Ceratopsidae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 角龙科', commonZh: '饰头盾颈角龙类',
    prefixes: ['Chasmo', 'Centro', 'Pachyrhino', 'Torosaur', 'Pentacerat', 'Nasuto'],
    stems: [['ceratops', 'm'], ['rhinus', 'm'], ['frons', 'f']],
  },
  {
    id: 'din_steg', morphogroup: 'dinosaur', fadMa: 175, ladMa: 100.0, artOverride: 'ornithischian',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Stegosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 剑龙科', commonZh: '背板尾刺剑龙类',
    prefixes: ['Kentro', 'Huayango', 'Dacentrur', 'Hespero', 'Tuojiango', 'Wuerho'],
    stems: [['plax', 'f'], ['centron', 'n'], ['scuta', 'f']],
  },
  {
    id: 'din_anky', morphogroup: 'dinosaur', fadMa: 168, ladMa: 66.0, artOverride: 'ornithischian',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Ankylosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 甲龙科', commonZh: '重甲尾锤甲龙类',
    prefixes: ['Pinaco', 'Saichanio', 'Tarchio', ' Sauropelto', ' Edmontonio', 'Gastonio'],
    stems: [['pelta', 'f'], ['scuta', 'f'], ['thorax', 'm']],
  },

  // 26. avialae
  {
    id: 'avi_enan', morphogroup: 'avialae', fadMa: 162, ladMa: 66.0,
    breadcrumbEn: 'Chordata · Aves · Enantiornithes · Bohaiornithidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 反鸟亚纲 · 渤海鸟科', commonZh: '具齿反鸟类',
    prefixes: ['Sino', 'Eo', 'Cathay', 'Longipteryg', ' Pengo', ' Iberomes'],
    stems: [['ornis', 'm'], ['pteryx', 'f'], ['avis', 'f']],
  },
  {
    id: 'avi_neor', morphogroup: 'avialae', fadMa: 66.0, ladMa: 0,
    breadcrumbEn: 'Chordata · Aves · Pelagornithiformes · Pelagornithidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 伪齿鸟目 · 伪齿鸟科', commonZh: '伪齿鸟类今鸟',
    prefixes: ['Pelago', 'Palaeo', 'Limno', 'Litho', ' Teratorn', ' Presby'],
    stems: [['ornis', 'm'], ['avis', 'f'], ['nisus', 'm']],
  },
  {
    id: 'avi_phor', morphogroup: 'avialae', fadMa: 62.0, ladMa: 0, artOverride: 'raptor',
    breadcrumbEn: 'Chordata · Aves · Cariamiformes · Phorusrhacidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 叫鹤目 · 骇鸟科', commonZh: '南美巨喙骇鸟类',
    prefixes: ['Bronto', 'Patago', 'Devincenzo', 'Andalgalo', 'Psiloptero', 'Titanis'],
    stems: [['rhamphus', 'm'], ['ornis', 'm'], ['avis', 'f']],
  },

  // 27. synapsid
  {
    id: 'syn_pely', morphogroup: 'synapsid', fadMa: 315, ladMa: 262,
    breadcrumbEn: 'Chordata · Synapsida · Pelycosauria · Sphenacodontidae',
    breadcrumbZh: '脊索动物门 · 合弓纲 · 盘龙目 · 楔齿龙科', commonZh: '楔齿龙科盘龙类',
    prefixes: ['Sphenaco', 'Ophiaco', 'Varanop', 'Secodonto', ' Ctenospondylo'],
    stems: [['odon', 'm'], ['gnathus', 'm'], ['spondyla', 'f']],
  },
  {
    id: 'syn_ther', morphogroup: 'synapsid', fadMa: 270, ladMa: 195,
    breadcrumbEn: 'Chordata · Therapsida · Cynodontia · Traversodontidae',
    breadcrumbZh: '脊索动物门 · 兽孔纲 · 犬齿兽目 · 横齿兽科', commonZh: '横齿兽科犬齿兽',
    prefixes: ['Gorgono', 'Thrinaxo', 'Diademo', ' Masseto', ' Dicynodonto', ' Probain'],
    stems: [['gnathus', 'm'], ['gomphus', 'm'], ['ops', 'm']],
  },
  {
    id: 'syn_meso', morphogroup: 'synapsid', fadMa: 205, ladMa: 66.0,
    breadcrumbEn: 'Chordata · Mammalia · Multituberculata · Djadochtatheriidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 多瘤齿兽目 · 贾多赫塔兽科', commonZh: '多瘤齿兽类古兽',
    prefixes: ['Ptilodonto', 'Kryptoba', 'Morganuco', 'Tricono', ' Repenomo', ' Volatico'],
    stems: [['lestes', 'm'], ['mys', 'm'], ['odon', 'm']],
  },
  {
    id: 'syn_carn', morphogroup: 'synapsid', fadMa: 66.0, ladMa: 0, artOverride: 'carnivoran',
    breadcrumbEn: 'Chordata · Mammalia · Carnivora · Nimravidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 食肉目 · 猎虎科', commonZh: '猎虎科掠食食肉兽',
    prefixes: ['Amphicyo', 'Nimravo', 'Hoplophono', 'Hyaeno', ' Borophago', ' Epicyo'],
    stems: [['cyon', 'm'], ['ailurus', 'm'], ['ictis', 'f']],
  },
  {
    id: 'syn_ungu', morphogroup: 'synapsid', fadMa: 66.0, ladMa: 0, artOverride: 'sauropod',
    breadcrumbEn: 'Chordata · Mammalia · Perissodactyla · Brontotheriidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 奇蹄目 · 雷兽科', commonZh: '雷兽科有蹄植食兽',
    prefixes: ['Megacero', 'Chalico', 'Palaeosy', 'Corypho', ' Anthracother', ' Uintather'],
    stems: [['therium', 'n'], ['lophus', 'm'], ['ops', 'm']],
  },
  {
    id: 'syn_xena', morphogroup: 'synapsid', fadMa: 58.0, ladMa: 0, artOverride: 'megatherium',
    breadcrumbEn: 'Chordata · Mammalia · Pilosa · Megatheriidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 披毛目 · 大地懒科', commonZh: '南美地懒与雕齿兽类',
    prefixes: ['Mylodonto', 'Scelidother', 'Eremother', 'Panochtho', 'Hoplophoro', 'Nothro'],
    stems: [['therium', 'n'], ['unguis', 'm'], ['plax', 'f']],
  },
  {
    id: 'syn_ceta', morphogroup: 'synapsid', fadMa: 53.0, ladMa: 0, artOverride: 'cetacean',
    breadcrumbEn: 'Chordata · Mammalia · Cetartiodactyla · Basilosauridae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 鲸偶蹄目 · 龙王鲸科', commonZh: '鲸类海生哺乳兽',
    prefixes: ['Dorudonto', 'Protoceto', 'Zygorhizo', ' Cynthiaceto', ' Remingtono', 'Squalodonto'],
    stems: [['cetus', 'm'], ['delphis', 'm'], ['odon', 'm']],
  },
  {
    id: 'syn_prim', morphogroup: 'synapsid', fadMa: 65.0, ladMa: 0,
    breadcrumbEn: 'Chordata · Mammalia · Primates · Adapidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 灵长目 · 兔猴科', commonZh: '古树栖灵长类',
    prefixes: ['Notharcto', 'Plesiadapo', 'Sivaladapo', 'Dryopitheco', 'Proconsulo', 'Omomyo'],
    stems: [['pithecus', 'm'], ['lemur', 'm'], ['archus', 'm']],
  },
  {
    id: 'syn_homi', morphogroup: 'synapsid', fadMa: 7.0, ladMa: 0, artOverride: 'hominin',
    breadcrumbEn: 'Chordata · Mammalia · Primates · Hominidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 灵长目 · 人科', commonZh: '直立行走人科灵长类',
    prefixes: ['Rifto', 'Savanno', 'Litho', 'steppo', 'Vetus', 'Prisc'],
    stems: [['homon', 'm'], ['anthropon', 'n'], ['bipedis', 'm']],
  },

  // 28. plant — Strictly separated paleobotanical classes & etymological stems!
  {
    id: 'plt_rhyn', morphogroup: 'plant', fadMa: 430, ladMa: 368,
    breadcrumbEn: 'Tracheophyta · Rhyniopsida · Rhyniales · Rhyniaceae',
    breadcrumbZh: '维管植物门 · 莱尼蕨纲 · 莱尼蕨目 · 莱尼蕨科', commonZh: '早期裸蕨维管植物',
    prefixes: ['Psilo', 'Zostero', 'Horneo', 'Aglaio', ' Sawdono', ' Drepanophyc'],
    stems: [['phyton', 'n'], ['caulon', 'n'], ['stachys', 'f']],
  },
  {
    id: 'plt_lyco', morphogroup: 'plant', fadMa: 395, ladMa: 251.9,
    breadcrumbEn: 'Tracheophyta · Lycopsida · Lepidodendrales · Lepidodendraceae',
    breadcrumbZh: '维管植物门 · 石松纲 · 鳞木目 · 鳞木科', commonZh: '乔木状石松鳞木',
    prefixes: ['Sigillo', 'Bothro', 'Ulodendro', ' Pleuromei', ' Lycopod', ' Sublepido'],
    stems: [['dendron', 'n'], ['phloios', 'm'], ['stigma', 'n']],
  },
  {
    id: 'plt_sphe', morphogroup: 'plant', fadMa: 385, ladMa: 66.0,
    breadcrumbEn: 'Tracheophyta · Sphenopsida · Equisetales · Calamitaceae',
    breadcrumbZh: '维管植物门 · 楔叶纲 · 木贼目 · 芦木科', commonZh: '轮叶木贼芦木植物',
    prefixes: ['Spheno', 'Annulario', 'Asterophyll', 'Equiseto', ' Phyllotheco', ' Schizoneur'],
    stems: [['calamus', 'm'], ['phyllum', 'n'], ['arthron', 'n']],
  },
  {
    id: 'plt_fern', morphogroup: 'plant', fadMa: 375, ladMa: 0,
    breadcrumbEn: 'Tracheophyta · Polypodiopsida · Marattiales · Psaroniaceae',
    breadcrumbZh: '维管植物门 · 真蕨纲 · 合囊蕨目 · 辉木科', commonZh: '羽叶真蕨植物',
    prefixes: ['Peco', 'Cladophlebo', 'Conioptero', 'Osmundo', ' Gleichenio', ' Matonio'],
    stems: [['pteris', 'f'], ['filix', 'f'], ['rachis', 'f']],
  },
  {
    id: 'plt_cono', morphogroup: 'plant', fadMa: 318, ladMa: 0, artOverride: 'conifer',
    breadcrumbEn: 'Tracheophyta · Pinopsida · Pinales · Araucariaceae',
    breadcrumbZh: '维管植物门 · 松柏纲 · 松柏目 · 南洋杉科', commonZh: '木质松柏类裸子植物',
    prefixes: ['Dado', 'Walchio', 'Brachyphyllo', 'Pagiophyllo', 'Cupresso', 'Taxodio'],
    stems: [['xylon', 'n'], ['strobus', 'm'], ['pitys', 'f']],
  },
  {
    id: 'plt_cyca', morphogroup: 'plant', fadMa: 295, ladMa: 0, artOverride: 'conifer',
    breadcrumbEn: 'Tracheophyta · Cycadopsida · Cycadales · Nilssoniaceae',
    breadcrumbZh: '维管植物门 · 苏铁纲 · 苏铁目 · 尼尔桑科', commonZh: '羽叶苏铁类裸子植物',
    prefixes: ['Ptero', 'Oto', 'Nilssono', 'Anomozam', 'Cycado', 'Dictyozam'],
    stems: [['zamites', 'm'], ['zamia', 'f'], ['ctenis', 'f']],
  },
  {
    id: 'plt_angi', morphogroup: 'plant', fadMa: 132, ladMa: 0, artOverride: 'angiosperm',
    breadcrumbEn: 'Tracheophyta · Magnoliopsida · Laurales · Lauraceae',
    breadcrumbZh: '维管植物门 · 木兰纲 · 樟目 · 樟科', commonZh: '阔叶显花被子植物',
    prefixes: ['Crednero', 'Platano', ' Daphno', 'Cinnamomo', ' Fagop', ' Sapindo'],
    stems: [['folia', 'f'], ['carpus', 'm'], ['anthium', 'n']],
  },

  // 29. graptolite
  {
    id: 'grp_dend', morphogroup: 'graptolite', fadMa: 505, ladMa: 315, artOverride: 'graptolite',
    breadcrumbEn: 'Hemichordata · Pterobranchia · Dendroidea · Dendrograptidae',
    breadcrumbZh: '半索动物门 · 羽鳃纲 · 树形笔石目 · 树笔石科', commonZh: '底栖网状树形笔石',
    prefixes: ['Dictyonemo', 'Callograp', 'Desmograp', 'Ptilograp', 'Acanthograp', 'Thallograp'],
    stems: [['graptus', 'm'], ['cladia', 'f'], ['theca', 'f']],
  },
  {
    id: 'grp_grap', morphogroup: 'graptolite', fadMa: 488, ladMa: 390, artOverride: 'graptolite',
    breadcrumbEn: 'Hemichordata · Pterobranchia · Graptoloidea · Didymograptidae',
    breadcrumbZh: '半索动物门 · 羽鳃纲 · 正笔石目 · 对笔石科', commonZh: '浮游音叉正笔石',
    prefixes: ['Tetragrap', 'Phyllograp', 'Climaco', 'Orthograp', 'Dicellograp', 'Nemagrap'],
    stems: [['graptus', 'm'], ['rhabdus', 'm'], ['nema', 'n']],
  },
  {
    id: 'grp_mono', morphogroup: 'graptolite', fadMa: 444, ladMa: 395, artOverride: 'graptolite',
    breadcrumbEn: 'Hemichordata · Pterobranchia · Graptoloidea · Monograptidae',
    breadcrumbZh: '半索动物门 · 羽鳃纲 · 正笔石目 · 单笔石科', commonZh: '螺旋单列笔石',
    prefixes: ['Spirograp', 'Cyrtograp', 'Pristiograp', 'Saetograp', 'Bohemograp', 'Rastrito'],
    stems: [['graptus', 'm'], ['spira', 'f'], ['theca', 'f']],
  },

  // 30. conodont_agnatha
  {
    id: 'con_ozar', morphogroup: 'conodont_agnatha', fadMa: 525, ladMa: 201.4, artOverride: 'conodont',
    breadcrumbEn: 'Chordata · Conodonta · Ozarkodinida · Gondolellidae',
    breadcrumbZh: '脊索动物门 · 牙形石纲 · 奥扎克刺目 · 舟牙形石科', commonZh: '梳齿牙形石动物',
    prefixes: ['Ozarko', 'Hindeo', 'Gondolello', 'Polygnatho', 'Idiognatho', 'Palmatolepo'],
    stems: [['gnathus', 'm'], ['odus', 'm'], ['prion', 'm']],
  },
  {
    id: 'agn_arand', morphogroup: 'conodont_agnatha', fadMa: 488, ladMa: 372, artOverride: 'agnathan',
    breadcrumbEn: 'Chordata · Pteraspidomorphi · Arandaspidida · Arandaspididae',
    breadcrumbZh: '脊索动物门 · 鳍甲鱼纲 · 阿兰达鱼目 · 阿兰达鱼科', commonZh: '奥陶纪无颌甲胄鱼',
    prefixes: ['Arando', 'Astraspido', 'Pteraspido', 'Doryaspido', 'Cyathaspido', 'Poraspido'],
    stems: [['aspis', 'f'], ['scutum', 'n'], ['thorax', 'm']],
  },
  {
    id: 'agn_oste', morphogroup: 'conodont_agnatha', fadMa: 435, ladMa: 358.9, artOverride: 'agnathan',
    breadcrumbEn: 'Chordata · Osteostraci · Cephalaspidiformes · Cephalaspididae',
    breadcrumbZh: '脊索动物门 · 骨甲鱼纲 · 头甲鱼目 · 头甲鱼科', commonZh: '新月头盾骨甲鱼',
    prefixes: ['Hemicyclas', 'Zenaspido', 'kiaeraspido', 'Bennevias', 'Galeaspido', 'Polybranchias'],
    stems: [['aspis', 'f'], ['cephalus', 'm'], ['cornu', 'n']],
  },

  // 31. bryozoa_ssfs
  {
    id: 'bry_ssfs', morphogroup: 'bryozoa_ssfs', fadMa: 550, ladMa: 485, artOverride: 'bryozoan',
    breadcrumbEn: 'Lophotrochozoa · Hyolitha · Hyolithida · Hyolithidae',
    breadcrumbZh: '冠轮动物超门 · 软舌螺纲 · 软舌螺目 · 软舌螺科', commonZh: '早期小壳与软舌螺',
    prefixes: ['Orthotheco', 'Circotheco', 'Anabarito', 'Halkierio', 'Tommotio', 'Conotheco'],
    stems: [['theca', 'f'], ['conus', 'm'], ['tubulus', 'm']],
  },
  {
    id: 'bry_fene', morphogroup: 'bryozoa_ssfs', fadMa: 485, ladMa: 251.9, artOverride: 'bryozoan',
    breadcrumbEn: 'Bryozoa · Stenolaemata · Fenestrida · Fenestellidae',
    breadcrumbZh: '苔藓动物门 · 狭唇纲 · 窗格苔藓虫目 · 窗格苔藓虫科', commonZh: '螺旋窗格苔藓虫',
    prefixes: ['Polyporo', 'Hemitrypo', 'Septoporo', 'Levifenestro', 'acanthoclad', 'Pennirete'],
    stems: [['pora', 'f'], ['rete', 'n'], ['frons', 'f']],
  },
  {
    id: 'bry_trep', morphogroup: 'bryozoa_ssfs', fadMa: 485, ladMa: 150, artOverride: 'bryozoan',
    breadcrumbEn: 'Bryozoa · Stenolaemata · Trepostomatida · Monticuliporidae',
    breadcrumbZh: '苔藓动物门 · 狭唇纲 · 变口目 · 丘孔苔藓虫科', commonZh: '枝状变口苔藓虫',
    prefixes: ['Monticulo', 'Prasoporo', 'Halloporo', 'Stenoporo', ' Batostomo', ' Dekayio'],
    stems: [['pora', 'f'], ['bryon', 'n'], ['ramus', 'm']],
  },
  {
    id: 'bry_chei', morphogroup: 'bryozoa_ssfs', fadMa: 160, ladMa: 0, artOverride: 'bryozoan',
    breadcrumbEn: 'Bryozoa · Gymnolaemata · Cheilostomatida · Membraniporidae',
    breadcrumbZh: '苔藓动物门 · 裸唇纲 · 唇口目 · 膜孔苔藓虫科', commonZh: '钙质唇口苔藓虫',
    prefixes: ['Membrani', 'Lunulito', 'Onychocello', 'Cheiloporo', 'Escharo', 'Cellario'],
    stems: [['pora', 'f'], ['cella', 'f'], ['reticulum', 'n']],
  },

  // 32. fungi_lichen
  {
    id: 'fun_prot', morphogroup: 'fungi_lichen', fadMa: 435, ladMa: 358, artOverride: 'fungus',
    breadcrumbEn: 'Fungi · Pezizomycotina · Prototaxitales · Prototaxitaceae',
    breadcrumbZh: '真菌界 · 盘菌亚门 · 原杉菌目 · 原杉菌科', commonZh: '巨柱原杉菌类',
    prefixes: ['Nematophyto', 'Pachytheco', 'Spongiophyto', 'Orestovio', 'Palaeomyco', ' Tortotubo'],
    stems: [['myces', 'm'], ['thallus', 'm'], ['truncus', 'm']],
  },
  {
    id: 'fun_agar', morphogroup: 'fungi_lichen', fadMa: 358, ladMa: 0, artOverride: 'fungus',
    breadcrumbEn: 'Fungi · Agaricomycetes · Agaricales · Agaricaceae',
    breadcrumbZh: '真菌界 · 伞菌纲 · 伞菌目 · 蘑菇科', commonZh: '古伞菌与琥珀真菌',
    prefixes: ['Palaeoagar', 'Archaeomaras', 'Gondwanagar', 'Succinomyco', 'Cretamyco', 'Xylomyco'],
    stems: [['myces', 'm'], ['agaricus', 'm'], ['pileus', 'm']],
  },

  // 33. amphibian
  {
    id: 'amp_icht', morphogroup: 'amphibian', fadMa: 380, ladMa: 325, artOverride: 'amphibian',
    breadcrumbEn: 'Chordata · Stegocephalia · Ichthyostegalia · Ichthyostegidae',
    breadcrumbZh: '脊索动物门 · 坚头类 · 鱼石螈目 · 鱼石螈科', commonZh: '登陆基干四足动物',
    prefixes: ['Ventastego', 'Tulerpeto', 'Pederpo', 'Whatcheerio', 'Crassigyrino', 'Bapheto'],
    stems: [['stega', 'f'], ['erpeton', 'n'], ['gyrinus', 'm']],
  },
  {
    id: 'amp_temn', morphogroup: 'amphibian', fadMa: 335, ladMa: 115, artOverride: 'amphibian',
    breadcrumbEn: 'Chordata · Amphibia · Temnospondyli · Eryopidae',
    breadcrumbZh: '脊索动物门 · 两栖纲 · 离片椎目 · 引螈科', commonZh: '巨颅离片椎两栖类',
    prefixes: ['Mastodonto', 'Metoposaur', 'Cycloto', 'Archegosaur', ' Platyopo', ' Koolasucho'],
    stems: [['cephalus', 'm'], ['batrachus', 'm'], ['ops', 'm']],
  },
  {
    id: 'amp_lepo', morphogroup: 'amphibian', fadMa: 340, ladMa: 252, artOverride: 'amphibian',
    breadcrumbEn: 'Chordata · Amphibia · Lepospondyli · Keraterpetontidae',
    breadcrumbZh: '脊索动物门 · 两栖纲 · 壳椎亚纲 · 角螈科', commonZh: '回旋镖头壳椎两栖类',
    prefixes: ['Keraterpeto', 'Dicerato', 'Urocordylo', 'Pantylo', 'Microbrach', 'Sauropleuro'],
    stems: [['caulus', 'm'], ['ceras', 'n'], ['nectes', 'm']],
  },
  {
    id: 'amp_liss', morphogroup: 'amphibian', fadMa: 200, ladMa: 0, artOverride: 'amphibian',
    breadcrumbEn: 'Chordata · Amphibia · Anura · Palaeobatrachidae',
    breadcrumbZh: '脊索动物门 · 两栖纲 · 无尾目 · 古蛙科', commonZh: '中新生代滑体两栖类',
    prefixes: ['Palaeobatrach', 'Liaobatrach', 'Karaur', 'Eodiscoglosso', ' Protopelo', 'Andriaso'],
    stems: [['batrachus', 'm'], ['rana', 'f'], ['salamandra', 'f']],
  },

  // 34. turtle_croc
  {
    id: 'tcr_test', morphogroup: 'turtle_croc', fadMa: 230, ladMa: 0, artOverride: 'turtle',
    breadcrumbEn: 'Chordata · Reptilia · Testudines · Protostegidae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 龟鳖目 · 原盖龟科', commonZh: '骨甲海龟与古龟鳖',
    prefixes: ['Progano', 'Protostego', 'Toxochelyo', 'Santanachelyo', 'Meiolanio', 'Carbonemyo'],
    stems: [['chelys', 'f'], ['emys', 'f'], ['testudo', 'f']],
  },
  {
    id: 'tcr_croc', morphogroup: 'turtle_croc', fadMa: 235, ladMa: 0, artOverride: 'croc',
    breadcrumbEn: 'Chordata · Reptilia · Crocodylomorpha · Alligatoridae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 鳄形超目 · 短吻鳄科', commonZh: '骨板披甲鳄形类',
    prefixes: ['Metriorhyncho', 'Teleosaur', 'Goniopholo', 'Baurusucho', 'Purussaur', 'dyrosaur'],
    stems: [['suchus', 'm'], ['champsa', 'f'], ['rhynchus', 'm']],
  },

  // 35. ichnofossil
  {
    id: 'ich_burr', morphogroup: 'ichnofossil', fadMa: 560, ladMa: 0, artOverride: 'coprolite',
    breadcrumbEn: 'Ichnofossilia · Repichnia · Cruzianida · Cruzianidae',
    breadcrumbZh: '遗迹化石界 · 爬行觅食迹纲 · 十字迹目 · 十字迹科', commonZh: '海底潜穴与觅食迹',
    prefixes: ['Thalassino', 'Chondrito', 'Nereito', 'Diplocrater', 'Rhizocorall', 'Helmintho'],
    stems: [['ichnus', 'm'], ['spreites', 'm'], ['gyrus', 'm']],
  },
  {
    id: 'ich_trac', morphogroup: 'ichnofossil', fadMa: 395, ladMa: 0, artOverride: 'trackway',
    breadcrumbEn: 'Ichnofossilia · Vertebrataichnia · Grallatorida · Grallatoridae',
    breadcrumbZh: '遗迹化石界 · 脊椎动物足迹纲 · 跷脚龙足迹目 · 跷脚龙足迹科', commonZh: '四足与恐龙行迹板',
    prefixes: ['Eubronto', 'Anomoepo', 'Otozoo', 'Brontopo', 'Caririchno', 'Batrachichno'],
    stems: [['pus', 'm'], ['ichnium', 'n'], ['podus', 'm']],
  },
  {
    id: 'ich_eggs', morphogroup: 'ichnofossil', fadMa: 225, ladMa: 0, artOverride: 'egg_clutch',
    breadcrumbEn: 'Ichnofossilia · Ootaxa · Elongatoolithida · Elongatoolithidae',
    breadcrumbZh: '遗迹化石界 · 化石蛋分类群 · 长形蛋目 · 长形蛋科', commonZh: '恐龙蛋窝与胚胎印记',
    prefixes: ['Prismatool', 'Spherool', 'Faveolool', 'Ovalool', 'Dendrool', ' Megalool'],
    stems: [['oolithus', 'm'], ['ovum', 'n'], ['testa', 'f']],
  },
  {
    id: 'ich_copr', morphogroup: 'ichnofossil', fadMa: 515, ladMa: 0, artOverride: 'coprolite',
    breadcrumbEn: 'Ichnofossilia · Bromalites · Coprolithida · Spiracoprolithidae',
    breadcrumbZh: '遗迹化石界 · 消化遗迹纲 · 粪化石目 · 螺旋粪化石科', commonZh: '磷酸盐螺旋粪化石',
    prefixes: ['Spiracopro', 'Osteocopro', 'Ichthyocopro', 'Enterospir', 'Phosphocopro', 'Bromalito'],
    stems: [['coprus', 'm'], ['bolus', 'm'], ['spira', 'f']],
  },

  // === 58 EXPANDED PROCEDURAL SUBCLADES ACROSS DEEP TIME & MODERN BIOSPHERE ===
  {
    id: 'spng_demo', morphogroup: 'sponge', fadMa: 540, ladMa: 0, artOverride: 'sponge',
    breadcrumbEn: 'Porifera · Demospongiae · Haplosclerida · Petrosiidae',
    breadcrumbZh: '多孔动物门 · 寻常海绵纲 · 单骨海绵目 · 岩海绵科', commonZh: '礁栖寻常海绵',
    prefixes: ['Petro', 'Haliclo', 'Spongio', ' Geodio', 'Clathro', 'Vauxio'],
    stems: [['spongia', 'f'], ['clona', 'f'], ['fibra', 'f']],
  },
  {
    id: 'cor_medu', morphogroup: 'coral_modern', fadMa: 520, ladMa: 0, artOverride: 'jellyfish',
    breadcrumbEn: 'Cnidaria · Scyphozoa · Semaeostomeae · Pelagiidae',
    breadcrumbZh: '刺胞动物门 · 钵水母纲 · 旗口水母目 · 游水母科', commonZh: '远洋钵水母',
    prefixes: ['Pelago', 'Aurelio', 'Chrysaoro', 'Cyaneo', 'Rhizosto', 'Meduso'],
    stems: [['medusa', 'f'], ['discus', 'm'], ['campana', 'f']],
  },
  {
    id: 'cor_octo', morphogroup: 'coral_modern', fadMa: 470, ladMa: 0, artOverride: 'frond',
    breadcrumbEn: 'Cnidaria · Anthozoa · Pennatulacea · Pennatulidae',
    breadcrumbZh: '刺胞动物门 · 珊瑚纲 · 海鳃目 · 海鳃科', commonZh: '八放海鳃与柳珊瑚',
    prefixes: ['Pennato', 'Gorgono', 'Corallio', 'Pteroeido', 'Virgulo', 'Renillo'],
    stems: [['penna', 'f'], ['gorgia', 'f'], ['frons', 'f']],
  },
  {
    id: 'biv_rud', morphogroup: 'bivalve', fadMa: 160, ladMa: 66.0, artOverride: 'bivalve',
    breadcrumbEn: 'Mollusca · Bivalvia · Hippuritida · Hippuritidae',
    breadcrumbZh: '软体动物门 · 双壳纲 · 马尾蛤目 · 马尾蛤科', commonZh: '造礁厚壳蛤类',
    prefixes: ['Hippuro', 'Radiolito', 'Caprino', 'Requieno', 'Vaccinito', 'Titanosarc'],
    stems: [['conus', 'm'], ['valva', 'f'], ['calyx', 'm']],
  },
  {
    id: 'biv_trid', morphogroup: 'bivalve', fadMa: 55, ladMa: 0, artOverride: 'bivalve',
    breadcrumbEn: 'Mollusca · Bivalvia · Cardiida · Cardiidae',
    breadcrumbZh: '软体动物门 · 双壳纲 · 鸟尾蛤目 · 鸟尾蛤科', commonZh: '光合共生砗磲蛤类',
    prefixes: ['Tridacno', 'Hippopo', 'Fragum', 'Cerasto', 'Clinocard', 'Laevicard'],
    stems: [['cardium', 'n'], ['concha', 'f'], ['valva', 'f']],
  },
  {
    id: 'gas_cono', morphogroup: 'gastropod', fadMa: 66.0, ladMa: 0, artOverride: 'gastropod',
    breadcrumbEn: 'Mollusca · Gastropoda · Neogastropoda · Conidae',
    breadcrumbZh: '软体动物门 · 腹足纲 · 新腹足目 · 芋螺科', commonZh: '毒齿芋螺与宝螺类',
    prefixes: ['Conorb', 'Cypraeo', 'Murico', 'Voluto', 'Harpo', 'Olivello'],
    stems: [['conus', 'm'], ['spira', 'f'], ['voluta', 'f']],
  },
  {
    id: 'amm_hete', morphogroup: 'ammonoid', fadMa: 145, ladMa: 66.0, artOverride: 'ammonite',
    breadcrumbEn: 'Mollusca · Cephalopoda · Ancyloceratida · Nostoceratidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 勾菊石目 · 异形菊石科', commonZh: '解卷异形菊石',
    prefixes: ['Ancylo', 'Baculito', 'Nostoc', 'Turrilito', 'Didymoc', 'Hamito'],
    stems: [['ceras', 'n'], ['spira', 'f'], ['hamus', 'm']],
  },
  {
    id: 'nau_cole', morphogroup: 'nautiloid', fadMa: 330, ladMa: 0, artOverride: 'coleoid',
    breadcrumbEn: 'Mollusca · Cephalopoda · Octopoda · Octopodidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 八腕目 · 章鱼科', commonZh: '八腕章鱼与幽灵蛸类',
    prefixes: ['Palaeocto', 'Vampyro', 'Argonauto', 'Grimpoteuth', 'Keuppia', 'Styleto'],
    stems: [['octopus', 'm'], ['teuthis', 'f'], ['brachium', 'n']],
  },
  {
    id: 'nau_teut', morphogroup: 'nautiloid', fadMa: 195, ladMa: 0, artOverride: 'coleoid',
    breadcrumbEn: 'Mollusca · Cephalopoda · Myopsida · Loliginidae',
    breadcrumbZh: '软体动物门 · 头足纲 · 闭眼目 · 枪乌贼科', commonZh: '十腕乌贼与大王乌贼类',
    prefixes: ['Plesioteuth', 'Architeuth', 'Sepio', 'Mastigoteuth', 'Trachyteuth', 'dosidico'],
    stems: [['teuthis', 'f'], ['loligo', 'f'], ['sepia', 'f']],
  },
  {
    id: 'bry_anne', morphogroup: 'bryozoa_ssfs', fadMa: 520, ladMa: 0, artOverride: 'worm',
    breadcrumbEn: 'Annelida · Polychaeta · Phyllodocida · Nereididae',
    breadcrumbZh: '环节动物门 · 多毛纲 · 叶须虫目 · 沙蚕科', commonZh: '多毛纲刚毛蠕虫',
    prefixes: ['Canadio', 'Burgesso', 'Nereido', 'Aphrodito', 'Riftio', 'Eunico'],
    stems: [['chaeta', 'f'], ['nereis', 'f'], ['vermis', 'm']],
  },
  {
    id: 'bry_pria', morphogroup: 'bryozoa_ssfs', fadMa: 535, ladMa: 0, artOverride: 'worm',
    breadcrumbEn: 'Priapulida · Priapulimorpha · Priapulida · Ottoiidae',
    breadcrumbZh: '鳃曳动物门 · 鳃曳虫纲 · 鳃曳虫目 · 奥托虫科', commonZh: '潜穴翻吻鳃曳虫',
    prefixes: ['Ottoio', 'Selkirko', 'Louisello', 'Palaeopria', 'Fieldio', 'Ancalago'],
    stems: [['scolex', 'm'], ['vermis', 'm'], ['soma', 'n']],
  },
  {
    id: 'tri_agno', morphogroup: 'trilobite_camb', fadMa: 515, ladMa: 445, artOverride: 'trilobite',
    breadcrumbEn: 'Arthropoda · Trilobita · Agnostida · Agnostidae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 球接子目 · 球接子科', commonZh: '远洋微体球接子三叶虫',
    prefixes: ['Peronop', 'Ptychagno', 'Glyptagno', 'Condylop', 'Hypagno', 'Homagno'],
    stems: [['agnostus', 'm'], ['pis', 'f'], ['discus', 'm']],
  },
  {
    id: 'tri_lich', morphogroup: 'trilobite_post', fadMa: 485, ladMa: 365, artOverride: 'trilobite',
    breadcrumbEn: 'Arthropoda · Trilobita · Lichida · Odontopleuridae',
    breadcrumbZh: '节肢动物门 · 三叶虫纲 · 裂肋虫目 · 齿肋虫科', commonZh: '多刺齿肋裂肋三叶虫',
    prefixes: ['Ceratarg', 'Dicranur', 'Koneprus', 'Leonasp', 'Radiasp', 'Hoplolich'],
    stems: [['aspis', 'f'], ['peltis', 'f'], ['acanthus', 'm']],
  },
  {
    id: 'che_arane', morphogroup: 'chelicerate', fadMa: 315, ladMa: 0, artOverride: 'arachnid',
    breadcrumbEn: 'Arthropoda · Arachnida · Araneae · Nephilidae',
    breadcrumbZh: '节肢动物门 · 蛛形纲 · 蜘蛛目 · 络新妇科', commonZh: '结网与捕鸟蜘蛛类',
    prefixes: ['Nephilo', 'Araneo', 'Saltico', 'Mygalo', 'Chimerarach', 'Mongolarach'],
    stems: [['arachne', 'f'], ['gaster', 'f'], ['tela', 'f']],
  },
  {
    id: 'che_scorp', morphogroup: 'chelicerate', fadMa: 435, ladMa: 0, artOverride: 'arachnid',
    breadcrumbEn: 'Arthropoda · Arachnida · Scorpiones · Pulmonoscorpiidae',
    breadcrumbZh: '节肢动物门 · 蛛形纲 · 蝎目 · 肺蝎科', commonZh: '毒针螯肢蝎类',
    prefixes: ['Pulmono', 'Palaeophon', 'Butho', 'Pandino', 'Electroscorp', 'Centruro'],
    stems: [['scorpius', 'm'], ['centron', 'n'], ['chela', 'f']],
  },
  {
    id: 'che_xipho', morphogroup: 'chelicerate', fadMa: 480, ladMa: 0, artOverride: 'eurypterid',
    breadcrumbEn: 'Arthropoda · Merostomata · Xiphosura · Limulidae',
    breadcrumbZh: '节肢动物门 · 肢口纲 · 剑尾目 · 鲎科', commonZh: '演化停滞剑尾鲎类',
    prefixes: ['Mesolimulo', 'Lunatasp', 'Euproopo', 'Tachypleo', 'Paleolimulo', 'Bellinuro'],
    stems: [['limulus', 'm'], ['aspis', 'f'], ['telson', 'n']],
  },
  {
    id: 'che_brach', morphogroup: 'chelicerate', fadMa: 195, ladMa: 0, artOverride: 'crustacean',
    breadcrumbEn: 'Arthropoda · Malacostraca · Decapoda · Portunidae',
    breadcrumbZh: '节肢动物门 · 软甲纲 · 十足目 · 梭子蟹科', commonZh: '短尾真蟹甲壳类',
    prefixes: ['Portuno', 'Callichim', 'Cancro', 'Macrocheir', 'Ranino', 'Xantho'],
    stems: [['carcinus', 'm'], ['pagurus', 'm'], ['chela', 'f']],
  },
  {
    id: 'che_stoma', morphogroup: 'chelicerate', fadMa: 340, ladMa: 0, artOverride: 'crustacean',
    breadcrumbEn: 'Arthropoda · Malacostraca · Stomatopoda · Odontodactylidae',
    breadcrumbZh: '节肢动物门 · 软甲纲 · 口足目 · 齿指虾蛄科', commonZh: '重锤掠食口足螳螂虾',
    prefixes: ['Sculdo', 'Tyrannophont', 'Odontodact', 'Squillo', 'Gonodact', 'Lysiosquill'],
    stems: [['caris', 'f'], ['squilla', 'f'], ['dactylus', 'm']],
  },
  {
    id: 'cri_blas', morphogroup: 'crinoid', fadMa: 470, ladMa: 251.9, artOverride: 'crinoid',
    breadcrumbEn: 'Echinodermata · Blastoidea · Spiraculata · Pentremitidae',
    breadcrumbZh: '棘皮动物门 · 海蕾纲 · 气孔海蕾目 · 五角海蕾科', commonZh: '花苞五辐射海蕾',
    prefixes: ['Pentremito', 'Deltoblasto', 'Orbitremit', 'Codastero', 'Nucleocrino', 'Caryocrino'],
    stems: [['blastus', 'm'], ['calyx', 'm'], ['gemma', 'f']],
  },
  {
    id: 'ech_aste', morphogroup: 'echinoid', fadMa: 480, ladMa: 0, artOverride: 'starfish',
    breadcrumbEn: 'Echinodermata · Asteroidea · Forcipulatida · Asteriidae',
    breadcrumbZh: '棘皮动物门 · 海星纲 · 钳棘目 · 海盘车科', commonZh: '五腕掠食海星',
    prefixes: ['Palaeaster', 'Pentaster', 'Astropecto', 'Solastero', 'Acanthast', 'Pycnopodo'],
    stems: [['aster', 'm'], ['stella', 'f'], ['actin', 'f']],
  },
  {
    id: 'ech_ophi', morphogroup: 'echinoid', fadMa: 480, ladMa: 0, artOverride: 'starfish',
    breadcrumbEn: 'Echinodermata · Ophiuroidea · Ophiurida · Ophiuridae',
    breadcrumbZh: '棘皮动物门 · 蛇尾纲 · 蛇尾目 · 蛇尾科', commonZh: '细腕底栖阳遂足蛇尾',
    prefixes: ['Geocomo', 'Ophiopet', 'Furcast', 'Gorgonoceph', 'Lapworthur', 'Ophiuro'],
    stems: [['ophiura', 'f'], ['aster', 'm'], ['brachium', 'n']],
  },
  {
    id: 'ins_lepi', morphogroup: 'insect', fadMa: 195, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Lepidoptera · Nymphalidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 鳞翅目 · 蛱蝶科', commonZh: '虹彩鳞翅蝶蛾类',
    prefixes: ['Prodryas', 'Morpho', 'Papiliono', 'Kalligram', 'Archaeolep', 'Saturnio'],
    stems: [['psyche', 'f'], ['ptera', 'f'], ['papilio', 'm']],
  },
  {
    id: 'ins_dipt', morphogroup: 'insect', fadMa: 242, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Diptera · Culicidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 双翅目 · 蚊科', commonZh: '平衡棒双翅蝇蚊类',
    prefixes: ['Tipulo', 'Culico', 'Tabano', 'Syrpho', 'Asilo', 'Drosophilo'],
    stems: [['myia', 'f'], ['empis', 'f'], ['culex', 'm']],
  },
  {
    id: 'ins_orth', morphogroup: 'insect', fadMa: 315, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Orthoptera · Tettigoniidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 直翅目 · 螽斯科', commonZh: '发音鸣叫直翅螽蝗类',
    prefixes: ['Archaboil', 'Tettigono', 'Gryllo', 'Locusto', 'Titanophasm', 'Pseudotettig'],
    stems: [['gryllus', 'm'], ['acris', 'f'], ['locusta', 'f']],
  },
  {
    id: 'ins_hemi', morphogroup: 'insect', fadMa: 310, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Hemiptera · Cicadidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 半翅目 · 蝉科', commonZh: '刺吸口器蝉与蜡蝉类',
    prefixes: ['Palaeontin', 'Cicado', 'Fulgoro', 'Cercopo', 'Notonecto', 'Belostomo'],
    stems: [['cicada', 'f'], ['coris', 'm'], ['psylla', 'f']],
  },
  {
    id: 'ins_mant', morphogroup: 'insect', fadMa: 145, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Mantodea · Mantidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 螳螂目 · 螳科', commonZh: '镰刀捕捉足螳螂类',
    prefixes: ['Santanamant', 'Jersimant', 'Hymenopo', 'Empuso', 'Creobroto', 'Hierodulo'],
    stems: [['mantis', 'f'], ['harpax', 'm'], ['chela', 'f']],
  },
  {
    id: 'ins_neur', morphogroup: 'insect', fadMa: 270, ladMa: 0, artOverride: 'insect',
    breadcrumbEn: 'Arthropoda · Insecta · Neuroptera · Kalligrammatidae',
    breadcrumbZh: '节肢动物门 · 昆虫纲 · 脉翅目 · 丽蛉科', commonZh: '眼斑拟蝶丽蛉与草蛉类',
    prefixes: ['Kalligram', 'Oregram', 'Sophogram', 'Chrysopo', 'Myrmeleo', 'Ascalapho'],
    stems: [['gramma', 'n'], ['neura', 'f'], ['ptera', 'f']],
  },
  {
    id: 'cho_bato', morphogroup: 'chondrichthyes', fadMa: 185, ladMa: 0, artOverride: 'shark',
    breadcrumbEn: 'Chordata · Chondrichthyes · Myliobatiformes · Mobulidae',
    breadcrumbZh: '脊索动物门 · 软骨鱼纲 · 鲼形目 · 蝠鲼科', commonZh: '翼状胸鳍鳐鲼类',
    prefixes: ['Heliobato', 'Cyclobato', 'Mobulo', 'Myliobato', 'Pristo', 'Rhinobato'],
    stems: [['batis', 'f'], ['raja', 'f'], ['trygon', 'f']],
  },
  {
    id: 'cho_chim', morphogroup: 'chondrichthyes', fadMa: 375, ladMa: 0, artOverride: 'shark',
    breadcrumbEn: 'Chordata · Chondrichthyes · Chimaeriformes · Chimaeridae',
    breadcrumbZh: '脊索动物门 · 软骨鱼纲 · 银鲛目 · 银鲛科', commonZh: '深海全头亚纲银鲛类',
    prefixes: ['Ischyodo', 'Edaphodo', 'Chimaero', 'inioptery', 'Squalorajo', 'Harriotto'],
    stems: [['chimaera', 'f'], ['odus', 'm'], ['rhynchus', 'm']],
  },
  {
    id: 'ost_coel', morphogroup: 'osteichthyes', fadMa: 410, ladMa: 0, artOverride: 'fish',
    breadcrumbEn: 'Chordata · Sarcopterygii · Coelacanthiformes · Mawsoniidae',
    breadcrumbZh: '脊索动物门 · 肉鳍鱼纲 · 腔棘鱼目 · 莫森氏鱼科', commonZh: '分叶肉鳍腔棘鱼类',
    prefixes: ['Mawsonio', 'Axelrod', 'Macropomo', 'Undino', 'Rebellatr', 'diplocerc'],
    stems: [['coelus', 'm'], ['ichthys', 'm'], ['poma', 'n']],
  },
  {
    id: 'ost_dipn', morphogroup: 'osteichthyes', fadMa: 412, ladMa: 0, artOverride: 'fish',
    breadcrumbEn: 'Chordata · Sarcopterygii · Ceratodontiformes · Ceratodontidae',
    breadcrumbZh: '脊索动物门 · 肉鳍鱼纲 · 角齿鱼目 · 角齿鱼科', commonZh: '夏眠齿板肺鱼类',
    prefixes: ['Ceratodo', 'Diptero', 'Neocerato', 'Lepidosir', 'Protoptero', 'Ptychocer'],
    stems: [['odus', 'm'], ['pneumon', 'm'], ['ichthys', 'm']],
  },
  {
    id: 'ost_perc', morphogroup: 'osteichthyes', fadMa: 66.0, ladMa: 0, artOverride: 'fish',
    breadcrumbEn: 'Chordata · Actinopterygii · Perciformes · Pomacanthidae',
    breadcrumbZh: '脊索动物门 · 辐鳍鱼纲 · 鲈形目 · 盖刺鱼科', commonZh: '珊瑚礁棘鳍真骨鱼类',
    prefixes: ['Mene', 'Eoplatax', 'Amphiprio', 'Chaetodo', 'Hippocampo', 'Thunno'],
    stems: [['perca', 'f'], ['ichthys', 'm'], ['acanthus', 'm']],
  },
  {
    id: 'amp_urod', morphogroup: 'amphibian', fadMa: 168, ladMa: 0, artOverride: 'amphibian',
    breadcrumbEn: 'Chordata · Amphibia · Urodela · Cryptobranchidae',
    breadcrumbZh: '脊索动物门 · 两栖纲 · 有尾目 · 隐鳃鲵科', commonZh: '溪流大鲵与蝾螈类',
    prefixes: ['Chunerpeto', 'Andriaso', 'Cryptobran', 'Ambystomo', 'Trituro', 'Jeholotrit'],
    stems: [['triton', 'm'], ['nectes', 'm'], ['erpeton', 'n']],
  },
  {
    id: 'mrep_plac', morphogroup: 'marine_reptile', fadMa: 247, ladMa: 201.4, artOverride: 'turtle',
    breadcrumbEn: 'Chordata · Reptilia · Sauropterygia · Placodontidae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 鳍龙超目 · 楯齿龙科', commonZh: '碎贝骨甲楯齿龙类',
    prefixes: ['Placodo', 'Cyamodo', 'Henodo', 'Psephoderm', 'Placochely', 'Paraplac'],
    stems: [['odus', 'm'], ['chelys', 'f'], ['derma', 'n']],
  },
  {
    id: 'tcr_squam', morphogroup: 'turtle_croc', fadMa: 175, ladMa: 0, artOverride: 'squamate',
    breadcrumbEn: 'Chordata · Reptilia · Squamata · Varanidae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 有鳞目 · 巨蜥科', commonZh: '有鳞目巨蜥与蜥蜴类',
    prefixes: ['Megalano', 'Varano', 'Chamaeleo', 'Iguano', 'Helodermo', 'Dracono'],
    stems: [['lacerta', 'f'], ['agama', 'f'], ['draco', 'm']],
  },
  {
    id: 'tcr_ophid', morphogroup: 'turtle_croc', fadMa: 112, ladMa: 0, artOverride: 'squamate',
    breadcrumbEn: 'Chordata · Reptilia · Squamata · Boidae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 有鳞目 · 蚺科', commonZh: '无足蟒蚺与毒牙蛇类',
    prefixes: ['Gigantoph', 'Palaeoph', 'Wonambio', 'Madtsoio', 'Pythono', 'Naja'],
    stems: [['ophis', 'm'], ['serpens', 'm'], ['vipera', 'f']],
  },
  {
    id: 'tcr_sphen', morphogroup: 'turtle_croc', fadMa: 238, ladMa: 0, artOverride: 'squamate',
    breadcrumbEn: 'Chordata · Reptilia · Rhynchocephalia · Sphenodontidae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 喙头目 · 楔齿蜥科', commonZh: '顶眼喙头蜥（楔齿蜥）类',
    prefixes: ['Pleurosaur', 'Homoeosaur', 'Kallimodo', 'Priospheno', 'Clevosaur', 'Opisthiam'],
    stems: [['odon', 'm'], ['rhynchus', 'm'], ['gnathus', 'm']],
  },
  {
    id: 'din_azhd', morphogroup: 'dinosaur', fadMa: 112, ladMa: 66.0, artOverride: 'pterosaur',
    breadcrumbEn: 'Chordata · Reptilia · Pterosauria · Azhdarchidae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 翼龙目 · 神龙翼龙科', commonZh: '超巨型神龙翼龙类',
    prefixes: ['Hatzegop', 'Arambourg', 'Cryodraco', 'Zhejiangop', 'Alanqo', 'Thanatos'],
    stems: [['pteryx', 'f'], ['draco', 'm'], ['titan', 'm']],
  },
  {
    id: 'din_ovir', morphogroup: 'dinosaur', fadMa: 130, ladMa: 66.0, artOverride: 'theropod',
    breadcrumbEn: 'Chordata · Reptilia · Theropoda · Oviraptoridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 窃蛋龙科', commonZh: '羽冠孵卵窃蛋龙与镰刀龙',
    prefixes: ['Anzu', 'Gigantorapt', 'Khaano', 'Heyuannio', 'Nothronych', 'Beipiaos'],
    stems: [['raptor', 'm'], ['cheirus', 'm'], ['ornis', 'm']],
  },
  {
    id: 'din_pach', morphogroup: 'dinosaur', fadMa: 105, ladMa: 66.0, artOverride: 'ceratopsian',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Pachycephalosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 厚头龙科', commonZh: '骨穹撞头厚头龙类',
    prefixes: ['Stygimol', 'Stegocero', 'Prenoceph', 'Homaloceph', 'Dracorex', 'Sphaerothol'],
    stems: [['cephalus', 'm'], ['tholus', 'm'], ['frons', 'f']],
  },
  {
    id: 'avi_rapt', morphogroup: 'avialae', fadMa: 50, ladMa: 0, artOverride: 'raptor',
    breadcrumbEn: 'Chordata · Aves · Accipitriformes · Accipitridae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 鹰形目 · 鹰科', commonZh: '钩喙掠食猛禽与鸮类',
    prefixes: ['Harpago', 'Aquilo', 'Argentav', 'Falcon', 'Strigo', 'Buteo'],
    stems: [['aetus', 'm'], ['hierax', 'm'], ['strix', 'f']],
  },
  {
    id: 'avi_sphe', morphogroup: 'avialae', fadMa: 62, ladMa: 0, artOverride: 'penguin',
    breadcrumbEn: 'Chordata · Aves · Sphenisciformes · Spheniscidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 企鹅目 · 企鹅科', commonZh: '翼鳍潜海企鹅类',
    prefixes: ['Kumimanu', 'Icadypt', 'inkayacu', 'Aptenodyt', 'Pachydypt', 'Anthroporn'],
    stems: [['dyptes', 'm'], ['spheniscus', 'm'], ['ornis', 'm']],
  },
  {
    id: 'avi_pass', morphogroup: 'avialae', fadMa: 52, ladMa: 0, artOverride: 'bird',
    breadcrumbEn: 'Chordata · Aves · Passeriformes · Paradisaeidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 雀形目 · 极乐鸟科', commonZh: '鸣管鸣禽与攀禽鹦鹉类',
    prefixes: ['Paradisae', 'Psittaco', 'Trochilo', 'Corvo', 'Bucero', 'Zygodact'],
    stems: [['ornis', 'm'], ['avis', 'f'], ['pitta', 'f']],
  },
  {
    id: 'avi_pala', morphogroup: 'avialae', fadMa: 60, ladMa: 0, artOverride: 'theropod',
    breadcrumbEn: 'Chordata · Aves · Dinornithiformes · Dinornithidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 恐鸟目 · 恐鸟科', commonZh: '平胸走禽恐鸟与象鸟类',
    prefixes: ['Dinornith', 'Aepyorn', 'Dromorn', 'Casuario', 'Struthio', 'Apterygo'],
    stems: [['ornis', 'm'], ['struthio', 'm'], ['pteryx', 'f']],
  },
  {
    id: 'avi_anse', morphogroup: 'avialae', fadMa: 68, ladMa: 0, artOverride: 'bird',
    breadcrumbEn: 'Chordata · Aves · Anseriformes · Anatidae',
    breadcrumbZh: '脊索动物门 · 鸟纲 · 雁形目 · 鸭科', commonZh: '湿地游禽与涉禽水鸟类',
    prefixes: ['Vegavio', 'Presbyorn', 'Phoenicopt', 'Anato', 'Cygnop', 'Gruip'],
    stems: [['ornis', 'm'], ['anas', 'f'], ['cygnus', 'm']],
  },
  {
    id: 'syn_prob', morphogroup: 'synapsid', fadMa: 56, ladMa: 0, artOverride: 'proboscidean',
    breadcrumbEn: 'Chordata · Mammalia · Proboscidea · Elephantidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 长鼻目 · 象科', commonZh: '长鼻目猛犸乳齿象与现代象',
    prefixes: ['Palaeoloxo', 'Deinother', 'Gomphother', 'Stegodonto', 'Mastodonto', 'Moerither'],
    stems: [['elephas', 'm'], ['lophodon', 'm'], ['therium', 'n']],
  },
  {
    id: 'syn_chir', morphogroup: 'synapsid', fadMa: 53, ladMa: 0, artOverride: 'bat',
    breadcrumbEn: 'Chordata · Mammalia · Chiroptera · Vespertilionidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 翼手目 · 蝙蝠科', commonZh: '回声定位蝙蝠与狐蝠类',
    prefixes: ['Onychonyct', 'Icaronyct', 'Palaeochir', 'Pteropo', 'Rhinolopho', 'Noctilio'],
    stems: [['nycteris', 'f'], ['myotis', 'm'], ['pteropus', 'm']],
  },
  {
    id: 'syn_feli', morphogroup: 'synapsid', fadMa: 34, ladMa: 0, artOverride: 'carnivoran',
    breadcrumbEn: 'Chordata · Mammalia · Carnivora · Felidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 食肉目 · 猫科', commonZh: '剑齿虎与现代猫科猛兽',
    prefixes: ['Machairo', 'Homother', 'Meganter', 'Panthero', 'Acinonycho', 'Neofelo'],
    stems: [['felis', 'f'], ['leo', 'm'], ['tigris', 'f']],
  },
  {
    id: 'syn_pinn', morphogroup: 'synapsid', fadMa: 26, ladMa: 0, artOverride: 'cetacean',
    breadcrumbEn: 'Chordata · Mammalia · Carnivora · Odobenidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 食肉目 · 海象科', commonZh: '鳍脚类海豹海狮与海象',
    prefixes: ['Puijilo', 'Enaliarcto', 'Odobeno', 'Miroungo', 'Phoco', 'Desmatoph'],
    stems: [['phoca', 'f'], ['otaria', 'f'], ['rosmarus', 'm']],
  },
  {
    id: 'syn_rode', morphogroup: 'synapsid', fadMa: 56, ladMa: 0, artOverride: 'synapsid',
    breadcrumbEn: 'Chordata · Mammalia · Rodentia · Castoridae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 啮齿目 · 河狸科', commonZh: '终身生长凿齿啮齿类',
    prefixes: ['Castoroid', 'Josephoart', 'Palaeocast', 'Sciuro', 'Ceratogau', 'Hystrico'],
    stems: [['mys', 'm'], ['castor', 'm'], ['glis', 'm']],
  },
  {
    id: 'syn_artio', morphogroup: 'synapsid', fadMa: 55, ladMa: 0, artOverride: 'synapsid',
    breadcrumbEn: 'Chordata · Mammalia · Cetartiodactyla · Bovidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 鲸偶蹄目 · 牛科', commonZh: '反刍偶蹄鹿牛长颈鹿类',
    prefixes: ['Megalocero', 'Sivather', 'Bisono', 'Giraffo', 'Synthetoc', 'Hippopot'],
    stems: [['cervus', 'm'], ['tragulus', 'm'], ['bos', 'm']],
  },
  {
    id: 'syn_sire', morphogroup: 'synapsid', fadMa: 50, ladMa: 0, artOverride: 'cetacean',
    breadcrumbEn: 'Chordata · Mammalia · Sirenia · Dugongidae',
    breadcrumbZh: '脊索动物门 · 哺乳纲 · 海牛目 · 儒艮科', commonZh: '海草植食海牛与大海牛类',
    prefixes: ['Pezosiren', 'Hydrodamal', 'Halither', 'Prorastom', 'Trichecho', 'Metaxyth'],
    stems: [['siren', 'f'], ['manatus', 'm'], ['cetother', 'n']],
  },
  {
    id: 'syn_mars', morphogroup: 'synapsid', fadMa: 66, ladMa: 0, artOverride: 'carnivoran',
    breadcrumbEn: 'Chordata · Marsupialia · Diprotodontia · Thylacoleonidae',
    breadcrumbZh: '脊索动物门 · 有袋亚纲 · 双门齿目 · 袋狮科', commonZh: '澳洲与美洲育儿袋有袋类',
    prefixes: ['Thylacoleo', 'Diprotodo', 'Procoptodo', 'Thylacino', 'Phascolarc', 'Macropodo'],
    stems: [['thylacus', 'm'], ['marsupium', 'n'], ['leon', 'm']],
  },
  {
    id: 'syn_mono', morphogroup: 'synapsid', fadMa: 125, ladMa: 0, artOverride: 'synapsid',
    breadcrumbEn: 'Chordata · Monotremata · Monotremata · Ornithorhynchidae',
    breadcrumbZh: '脊索动物门 · 单孔目 · 单孔亚目 · 鸭嘴兽科', commonZh: '卵生电感应鸭嘴兽与针鼹类',
    prefixes: ['Obdurodo', 'Steropodo', 'Teinolopho', 'Zaglosso', 'Ornithorhyn', 'achyglosso'],
    stems: [['rhynchus', 'm'], ['echidna', 'f'], ['odon', 'm']],
  },
  {
    id: 'plt_gink', morphogroup: 'plant', fadMa: 280, ladMa: 0, artOverride: 'conifer',
    breadcrumbEn: 'Tracheophyta · Ginkgoopsida · Ginkgoales · Ginkgoaceae',
    breadcrumbZh: '维管植物门 · 银杏纲 · 银杏目 · 银杏科', commonZh: '扇叶二分脉银杏类',
    prefixes: ['Baiero', 'Ginkgoid', 'Yimaio', 'Trichopit', 'Phoenicop', 'Karkenio'],
    stems: [['folium', 'n'], ['cladus', 'm'], ['carpus', 'm']],
  },
  {
    id: 'plt_seed', morphogroup: 'plant', fadMa: 365, ladMa: 145, artOverride: 'fern',
    breadcrumbEn: 'Tracheophyta · Pteridospermopsida · Glossopteridales · Glossopteridaceae',
    breadcrumbZh: '维管植物门 · 种子蕨纲 · 舌羊齿目 · 舌羊齿科', commonZh: '冈瓦纳舌羊齿与种子蕨',
    prefixes: ['Glossop', 'Gangamop', 'Neuropter', 'Medulloso', 'Dicroidio', 'Caytonio'],
    stems: [['pteris', 'f'], ['phyllum', 'n'], ['semen', 'n']],
  },
  {
    id: 'plt_monoc', morphogroup: 'plant', fadMa: 115, ladMa: 0, artOverride: 'angiosperm',
    breadcrumbEn: 'Tracheophyta · Magnoliopsida · Arecales · Arecaceae',
    breadcrumbZh: '维管植物门 · 木兰纲 · 棕榈目 · 棕榈科', commonZh: '单子叶棕榈兰花与禾草竹类',
    prefixes: ['Sabalito', 'Palmocarpo', 'Orchido', 'Bambuso', 'Musop', 'Nypo'],
    stems: [['palma', 'f'], ['calamus', 'm'], ['anthos', 'n']],
  },
  {
    id: 'plt_rosid', morphogroup: 'plant', fadMa: 110, ladMa: 0, artOverride: 'angiosperm',
    breadcrumbEn: 'Tracheophyta · Magnoliopsida · Fagales · Fagaceae',
    breadcrumbZh: '维管植物门 · 木兰纲 · 壳斗目 · 壳斗科', commonZh: '真双子叶阔叶乔木与奇花植物',
    prefixes: ['Querco', 'Rafflesia', 'Magnolio', 'Nelumbo', 'Adansono', 'Nepentho'],
    stems: [['folia', 'f'], ['flos', 'm'], ['dendron', 'n']],
  },
  {
    id: 'fun_lich', morphogroup: 'fungi_lichen', fadMa: 415, ladMa: 0, artOverride: 'fungus',
    breadcrumbEn: 'Fungi · Lecanoromycetes · Lecanorales · Parmeliaceae',
    breadcrumbZh: '真菌界 · 茶渍纲 · 茶渍目 · 梅衣科', commonZh: '藻菌共生叶状地衣与冬虫夏草',
    prefixes: ['Winfrenat', 'Chlorolich', 'Parmelio', 'Cladonio', 'Cordycep', 'Usneo'],
    stems: [['lichen', 'm'], ['myces', 'm'], ['thallus', 'm']],
  },
];

// Exact slash-free taxonomic breadcrumbs for all 44 Curated PBDB Holotype Species
export const CURATED_TAXONOMY: Record<number, { en: string; zh: string }> = {
  18420109:   { en: 'Cyanobacteria · Cyanophyceae · Oscillatoriales · Oscillatoriaceae', zh: '蓝细菌门 · 蓝藻纲 · 颤藻目 · 颤藻科' },
  64110882:   { en: 'Chlorophyta · Grypaniophyceae · Grypaniales · Grypaniaceae', zh: '绿藻门 · 卷曲藻纲 · 卷曲藻目 · 卷曲藻科' },
  171904331:  { en: 'Petalonamae · Rangeomorpha · Rangeida · Charniidae', zh: '叶状体门 · 兰格虫纲 · 兰格虫目 · 恰尼虫科' },
  188502714:  { en: 'Proarticulata · Cephalozoa · Dickinsoniida · Dickinsoniidae', zh: '前分节动物门 · 头动物纲 · 狄更逊虫目 · 狄更逊虫科' },
  242881004:  { en: 'Panarthropoda · Dinocaridida · Radiodonta · Anomalocarididae', zh: '泛节肢动物超门 · 恐虾纲 · 放射齿目 · 奇虾科' },
  251330912:  { en: 'Panarthropoda · Dinocaridida · Opabiniida · Opabiniidae', zh: '泛节肢动物超门 · 恐虾纲 · 欧巴宾海蝎目 · 欧巴宾海蝎科' },
  263719405:  { en: 'Panarthropoda · Xenusia · Archonychophora · Hallucigeniidae', zh: '泛节肢动物超门 · 异虫纲 · 古有爪目 · 幻躯虫科' },
  289104228:  { en: 'Arthropoda · Trilobita · Redlichiida · Paradoxididae', zh: '节肢动物门 · 三叶虫纲 · 莱得利基虫目 · 奇异虫科' },
  412605890:  { en: 'Mollusca · Cephalopoda · Endocerida · Endoceratidae', zh: '软体动物门 · 头足纲 · 内角石目 · 内角石科' },
  448920117:  { en: 'Arthropoda · Merostomata · Eurypterida · Megalograptidae', zh: '节肢动物门 · 肢口纲 · 板足鲎目 · 巨笔石鲎科' },
  615402339:  { en: 'Tracheophyta · Cooksoniopsida · Cooksoniales · Cooksoniaceae', zh: '维管植物门 · 库克逊蕨纲 · 库克逊蕨目 · 库克逊蕨科' },
  688120445:  { en: 'Chordata · Placodermi · Arthrodira · Dunkleosteidae', zh: '脊索动物门 · 盾皮鱼纲 · 节甲鱼目 · 邓氏鱼科' },
  710829510:  { en: 'Chordata · Sarcopterygii · Elpistostegalia · Elpistostegidae', zh: '脊索动物门 · 肉鳍鱼纲 · 希望螈目 · 希望螈科' },
  732551090:  { en: 'Arthropoda · Trilobita · Phacopida · Acastidae', zh: '节肢动物门 · 三叶虫纲 · 镜眼虫目 · 阿卡斯特虫科' },
  882940112:  { en: 'Bilateria · Problematica · Tullimonstrida · Tullimonstridae', zh: '两侧对称动物 · 分类未定纲 · 塔利怪物目 · 塔利怪物科' },
  912440815:  { en: 'Arthropoda · Insecta · Meganisoptera · Meganeuridae', zh: '节肢动物门 · 昆虫纲 · 原蜻蜓目 · 巨脉蜻蜓科' },
  945118302:  { en: 'Tracheophyta · Lycopsida · Lepidodendrales · Lepidodendraceae', zh: '维管植物门 · 石松纲 · 鳞木目 · 鳞木科' },
  966204118:  { en: 'Arthropoda · Diplopoda · Arthropleurida · Arthropleuridae', zh: '节肢动物门 · 倍足纲 · 节胸目 · 节胸科' },
  1042883901: { en: 'Chordata · Chondrichthyes · Eugeneodontida · Helicoprionidae', zh: '脊索动物门 · 软骨鱼纲 · 尤金齿目 · 旋齿鲨科' },
  1088310442: { en: 'Chordata · Synapsida · Pelycosauria · Sphenacodontidae', zh: '脊索动物门 · 合弓纲 · 盘龙目 · 楔齿龙科' },
  1129774019: { en: 'Tracheophyta · Pteridospermopsida · Glossopteridales · Glossopteridaceae', zh: '维管植物门 · 种子蕨纲 · 舌羊齿目 · 舌羊齿科' },
  1219044812: { en: 'Chordata · Therapsida · Dicynodontia · Lystrosauridae', zh: '脊索动物门 · 兽孔纲 · 二齿兽目 · 水龙兽科' },
  1512309884: { en: 'Chordata · Reptilia · Ichthyosauria · Stenopterygiidae', zh: '脊索动物门 · 爬行纲 · 鱼龙目 · 狭翼鱼龙科' },
  1610402881: { en: 'Chordata · Reptilia · Theropoda · Dilophosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 双脊龙科' },
  1688902311: { en: 'Chordata · Aves · Archaeopterygiformes · Archaeopterygidae', zh: '脊索动物门 · 鸟纲 · 始祖鸟目 · 始祖鸟科' },
  1720441609: { en: 'Chordata · Reptilia · Theropoda · Allosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 异特龙科' },
  2104882771: { en: 'Chordata · Reptilia · Theropoda · Proceratosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 原角鼻龙科' },
  2289510334: { en: 'Chordata · Reptilia · Theropoda · Spinosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 棘龙科' },
  2310774502: { en: 'Chordata · Reptilia · Sauropoda · Titanosauridae', zh: '脊索动物门 · 蜥形纲 · 蜥脚亚目 · 泰坦巨龙科' },
  2410993812: { en: 'Mollusca · Cephalopoda · Ammonitida · Desmoceratidae', zh: '软体动物门 · 头足纲 · 真菊石目 · 绳菊石科' },
  2519008412: { en: 'Chordata · Reptilia · Theropoda · Dromaeosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 驰龙科' },
  2690315778: { en: 'Chordata · Reptilia · Theropoda · Dromaeosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 驰龙科' },
  2788102999: { en: 'Chordata · Reptilia · Theropoda · Tyrannosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 暴龙科' },
  2795812404: { en: 'Chordata · Reptilia · Pterosauria · Azhdarchidae', zh: '脊索动物门 · 蜥形纲 · 翼龙目 · 神龙翼龙科' },
  2815660412: { en: 'Arthropoda · Insecta · Hymenoptera · Formicidae', zh: '节肢动物门 · 昆虫纲 · 膜翅目 · 蚁科' },
  3110552908: { en: 'Chordata · Reptilia · Squamata · Boidae', zh: '脊索动物门 · 爬行纲 · 有鳞目 · 蚺科' },
  3412880105: { en: 'Chordata · Mammalia · Cetartiodactyla · Ambulocetidae', zh: '脊索动物门 · 哺乳纲 · 鲸偶蹄目 · 游走鲸科' },
  4118902664: { en: 'Chordata · Chondrichthyes · Lamniformes · Otodontidae', zh: '脊索动物门 · 软骨鱼纲 · 鼠鲨目 · 耳齿鲨科' },
  4580221773: { en: 'Chordata · Mammalia · Perissodactyla · Paraceratheriidae', zh: '脊索动物门 · 哺乳纲 · 奇蹄目 · 巨犀科' },
  4890114209: { en: 'Chordata · Mammalia · Carnivora · Felidae', zh: '脊索动物门 · 哺乳纲 · 食肉目 · 猫科' },
  4940228615: { en: 'Chordata · Mammalia · Proboscidea · Elephantidae', zh: '脊索动物门 · 哺乳纲 · 长鼻目 · 象科' },
  4991409928: { en: 'Brachiopoda · Lingulata · Lingulida · Lingulidae', zh: '腕足动物门 · 舌形贝纲 · 舌形贝目 · 舌形贝科' },
  4995102884: { en: 'Tracheophyta · Ginkgoopsida · Ginkgoales · Ginkgoaceae', zh: '维管植物门 · 银杏纲 · 银杏目 · 银杏科' },
  4998771002: { en: 'Chordata · Sarcopterygii · Coelacanthiformes · Latimeriidae', zh: '脊索动物门 · 肉鳍鱼纲 · 腔棘鱼目 · 矛尾鱼科' },

  // 56 Expanded Iconic PBDB Holotypes (Total = 100)
  118304501:  { en: 'Rhodophyta · Bangiophyceae · Bangiales · Bangiaceae', zh: '红藻门 · 红毛菜纲 · 红毛菜目 · 红毛菜科' },
  194610208:  { en: 'Cnidaria · Incertae · Cloudinida · Cloudinidae', zh: '刺胞动物支系 · 分类未定纲 · 克劳德管目 · 克劳德管科' },
  197208415:  { en: 'Mollusca · Kimberellomorpha · Kimberellida · Kimberellidae', zh: '软体动物支系 · 金伯拉虫纲 · 金伯拉虫目 · 金伯拉虫科' },
  218405119:  { en: 'Chordata · Cephalochordata · Pikaiida · Pikaiidae', zh: '脊索动物门 · 头索纲 · 皮卡虫目 · 皮卡虫科' },
  229770314:  { en: 'Lophotrochozoa · Halwaxiida · Wiwaxiida · Wiwaxiidae', zh: '冠轮动物超门 · 哈尔瓦西虫纲 · 威瓦西虫目 · 威瓦西虫科' },
  236912608:  { en: 'Arthropoda · Marrellomorpha · Marrellida · Marrellidae', zh: '节肢动物门 · 马尔拉虫纲 · 马尔拉虫目 · 马尔拉虫科' },
  274510822:  { en: 'Chordata · Myllokunmingiida · Haikouichthyiformes · Myllokunmingiidae', zh: '脊索动物门 · 昆明鱼纲 · 海口鱼目 · 昆明鱼科' },
  384120509:  { en: 'Chordata · Pteraspidomorphi · Arandaspidida · Arandaspididae', zh: '脊索动物门 · 鳍甲鱼纲 · 阿兰达鱼目 · 阿兰达鱼科' },
  398441206:  { en: 'Panarthropoda · Dinocaridida · Radiodonta · Hurdiidae', zh: '泛节肢动物超门 · 恐虾纲 · 放射齿目 · 赫德虾科' },
  425809311:  { en: 'Hemichordata · Pterobranchia · Graptoloidea · Didymograptidae', zh: '半索动物门 · 羽鳃纲 · 正笔石目 · 对笔石科' },
  436915704:  { en: 'Chordata · Conodonta · Prioniodontida · Balognathidae', zh: '脊索动物门 · 牙形石纲 · 锯齿牙形石目 · 巴洛牙形石科' },
  462108933:  { en: 'Ichnofossilia · Repichnia · Cruzianida · Cruzianidae', zh: '遗迹化石界 · 爬行觅食迹纲 · 十字迹目 · 十字迹科' },
  588304112:  { en: 'Hemichordata · Pterobranchia · Graptoloidea · Monograptidae', zh: '半索动物门 · 羽鳃纲 · 正笔石目 · 单笔石科' },
  604719508:  { en: 'Chordata · Osteostraci · Cephalaspidiformes · Cephalaspididae', zh: '脊索动物门 · 骨甲鱼纲 · 头甲鱼目 · 头甲鱼科' },
  638905217:  { en: 'Fungi · Pezizomycotina · Prototaxitales · Prototaxitaceae', zh: '真菌界 · 盘菌亚门 · 原杉菌目 · 原杉菌科' },
  654218803:  { en: 'Tracheophyta · Rhyniopsida · Rhyniales · Rhyniaceae', zh: '维管植物门 · 莱尼蕨纲 · 莱尼蕨目 · 莱尼蕨科' },
  758402916:  { en: 'Chordata · Stegocephalia · Ichthyostegalia · Acanthostegidae', zh: '脊索动物门 · 坚头类 · 鱼石螈目 · 棘螈科' },
  772615409:  { en: 'Chordata · Stegocephalia · Ichthyostegalia · Ichthyostegidae', zh: '脊索动物门 · 坚头类 · 鱼石螈目 · 鱼石螈科' },
  894112605:  { en: 'Bryozoa · Stenolaemata · Fenestrida · Fenestellidae', zh: '苔藓动物门 · 狭唇纲 · 窗格苔藓虫目 · 窗格苔藓虫科' },
  928507319:  { en: 'Tracheophyta · Sphenopsida · Equisetales · Calamitaceae', zh: '维管植物门 · 楔叶纲 · 木贼目 · 芦木科' },
  1142608511: { en: 'Chordata · Amphibia · Temnospondyli · Eryopidae', zh: '脊索动物门 · 两栖纲 · 离片椎目 · 引螈科' },
  1168903214: { en: 'Chordata · Amphibia · Lepospondyli · Keraterpetontidae', zh: '脊索动物门 · 两栖纲 · 壳椎亚纲 · 角螈科' },
  1188415907: { en: 'Chordata · Therapsida · Gorgonopsia · Gorgonopsidae', zh: '脊索动物门 · 兽孔纲 · 丽齿兽目 · 丽齿兽科' },
  1334209615: { en: 'Ichnofossilia · Vertebrataichnia · Chirotheriida · Chirotheriidae', zh: '遗迹化石界 · 脊椎动物足迹纲 · 手兽足迹目 · 手兽足迹科' },
  1378514802: { en: 'Chordata · Reptilia · Testudines · Odontochelyidae', zh: '脊索动物门 · 爬行纲 · 龟鳖目 · 齿龟科' },
  1422806319: { en: 'Chordata · Reptilia · Ichthyosauria · Shonisauridae', zh: '脊索动物门 · 爬行纲 · 鱼龙目 · 秀尼鱼龙科' },
  1489112704: { en: 'Chordata · Reptilia · Theropoda · Coelophysidae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 腔骨龙科' },
  1542908116: { en: 'Chordata · Mammalia · Morganucodonta · Morganucodontidae', zh: '脊索动物门 · 哺乳形类 · 摩根兽目 · 摩根兽科' },
  1634712508: { en: 'Echinodermata · Crinoidea · Isocrinida · Pentacrinitidae', zh: '棘皮动物门 · 海百合纲 · 等节海百合目 · 五角海百合科' },
  1662305914: { en: 'Chordata · Reptilia · Plesiosauria · Pliosauridae', zh: '脊索动物门 · 爬行纲 · 蛇颈龙目 · 上龙科' },
  1754819203: { en: 'Chordata · Reptilia · Ornithischia · Stegosauridae', zh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 剑龙科' },
  1792406811: { en: 'Chordata · Reptilia · Sauropoda · Diplodocidae', zh: '脊索动物门 · 蜥形纲 · 蜥脚亚目 · 梁龙科' },
  1845610329: { en: 'Chordata · Reptilia · Pterosauria · Rhamphorhynchidae', zh: '脊索动物门 · 蜥形纲 · 翼龙目 · 喙嘴翼龙科' },
  2078314605: { en: 'Chordata · Reptilia · Theropoda · Compsognathidae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 美颌龙科' },
  2128905418: { en: 'Chordata · Aves · Confuciusornithiformes · Confuciusornithidae', zh: '脊索动物门 · 鸟纲 · 孔子鸟目 · 孔子鸟科' },
  2156412709: { en: 'Chordata · Mammalia · Eutriconodonta · Gobiconodontidae', zh: '脊索动物门 · 哺乳纲 · 真三尖齿兽目 · 戈壁尖齿兽科' },
  2184709312: { en: 'Tracheophyta · Magnoliopsida · Archaefructales · Archaefructaceae', zh: '维管植物门 · 木兰纲 · 古果目 · 古果科' },
  2219504816: { en: 'Chordata · Reptilia · Ornithischia · Nodosauridae', zh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 结节龙科' },
  2364118507: { en: 'Mollusca · Cephalopoda · Ammonitida · Nostoceratidae', zh: '软体动物门 · 头足纲 · 真菊石目 · 念珠菊石科' },
  2458302914: { en: 'Chordata · Reptilia · Plesiosauria · Elasmosauridae', zh: '脊索动物门 · 爬行纲 · 蛇颈龙目 · 薄板龙科' },
  2492715603: { en: 'Chordata · Reptilia · Testudines · Protostegidae', zh: '脊索动物门 · 爬行纲 · 龟鳖目 · 原盖龟科' },
  2548906118: { en: 'Chordata · Reptilia · Crocodylomorpha · Alligatoridae', zh: '脊索动物门 · 爬行纲 · 鳄形超目 · 短吻鳄科' },
  2584211709: { en: 'Chordata · Reptilia · Ornithischia · Hadrosauridae', zh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 鸭嘴龙科' },
  2624809415: { en: 'Ichnofossilia · Ootaxa · Elongatoolithida · Oviraptoridae', zh: '遗迹与古行为界 · 孵卵恐龙蛋窝 · 长形蛋目 · 窃蛋龙科' },
  2658114902: { en: 'Chordata · Reptilia · Theropoda · Therizinosauridae', zh: '脊索动物门 · 蜥形纲 · 兽脚亚目 · 镰刀龙科' },
  2724508316: { en: 'Chordata · Reptilia · Squamata · Mosasauridae', zh: '脊索动物门 · 爬行纲 · 有鳞目 · 沧龙科' },
  2752903611: { en: 'Chordata · Reptilia · Ornithischia · Ceratopsidae', zh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 角龙科' },
  2771408219: { en: 'Chordata · Reptilia · Ornithischia · Ankylosauridae', zh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 甲龙科' },
  3245809114: { en: 'Chordata · Mammalia · Primates · Adapidae', zh: '脊索动物门 · 哺乳纲 · 灵长目 · 兔猴科' },
  3518402709: { en: 'Chordata · Mammalia · Cetartiodactyla · Basilosauridae', zh: '脊索动物门 · 哺乳纲 · 鲸偶蹄目 · 龙王鲸科' },
  3684915302: { en: 'Chordata · Mammalia · Cetartiodactyla · Andrewsarchidae', zh: '脊索动物门 · 哺乳纲 · 鲸偶蹄目 · 安氏兽科' },
  4285604811: { en: 'Chordata · Aves · Cariamiformes · Phorusrhacidae', zh: '脊索动物门 · 鸟纲 · 叫鹤目 · 骇鸟科' },
  4692318504: { en: 'Chordata · Mammalia · Primates · Hominidae', zh: '脊索动物门 · 哺乳纲 · 灵长目 · 人科' },
  4784509216: { en: 'Chordata · Mammalia · Pilosa · Megatheriidae', zh: '脊索动物门 · 哺乳纲 · 披毛目 · 大地懒科' },
  4832107609: { en: 'Chordata · Mammalia · Cingulata · Chlamyphoridae', zh: '脊索动物门 · 哺乳纲 · 带甲目 · 倭犰狳科' },
  4993804117: { en: 'Tracheophyta · Pinopsida · Pinales · Cupressaceae', zh: '维管植物门 · 松柏纲 · 松柏目 · 柏科' },
  ...EXPANDED_CURATED_TAXONOMY,
};

// Context-gated Latin species epithets: [masculine, feminine, neuter]
type EpithetTriple = [string, string, string];

const EPITHETS_GIANT: EpithetTriple[] = [
  ['grandis', 'grandis', 'grande'],
  ['magnus', 'magna', 'magnum'],
  ['giganteus', 'gigantea', 'giganteum'],
  ['robustus', 'robusta', 'robustum'],
  ['crassus', 'crassa', 'crassum'],
  ['ingens', 'ingens', 'ingens'],
  ['validus', 'valida', 'validum'],
  ['major', 'major', 'majus'],
];

const EPITHETS_DWARF: EpithetTriple[] = [
  ['minutus', 'minuta', 'minutum'],
  ['parvus', 'parva', 'parvum'],
  ['exiguus', 'exigua', 'exiguum'],
  ['pusillus', 'pusilla', 'pusillum'],
  ['nanus', 'nana', 'nanum'],
  ['tenuis', 'tenuis', 'tenue'],
  ['gracilis', 'gracilis', 'gracile'],
  ['minor', 'minor', 'minus'],
];

const EPITHETS_MARINE: EpithetTriple[] = [
  ['pelagicus', 'pelagica', 'pelagicum'],
  ['marinus', 'marina', 'marinum'],
  ['thalassius', 'thalassia', 'thalassium'],
  ['neriticus', 'neritica', 'neriticum'],
  ['profundus', 'profunda', 'profundum'],
  ['littoralis', 'littoralis', 'littorale'],
];

const EPITHETS_FRESHWATER: EpithetTriple[] = [
  ['lacustris', 'lacustris', 'lacustre'],
  ['fluvialis', 'fluvialis', 'fluviale'],
  ['riparius', 'riparia', 'riparium'],
  ['limneticus', 'limnetica', 'limneticum'],
];

const EPITHETS_TERRESTRIAL: EpithetTriple[] = [
  ['silvestris', 'silvestris', 'silvestre'],
  ['palustris', 'palustris', 'palustre'],
  ['nemoralis', 'nemoralis', 'nemorale'],
  ['montanus', 'montana', 'montanum'],
  ['campestris', 'campestris', 'campestre'],
];

const EPITHETS_BOREAL: EpithetTriple[] = [
  ['borealis', 'borealis', 'boreale'],
  ['arcticus', 'arctica', 'arcticum'],
  ['septentrionalis', 'septentrionalis', 'septentrionale'],
];

const EPITHETS_AUSTRAL: EpithetTriple[] = [
  ['australis', 'australis', 'australe'],
  ['antarcticus', 'antarctica', 'antarcticum'],
  ['meridionalis', 'meridionalis', 'meridionale'],
];

const EPITHETS_TROPICAL: EpithetTriple[] = [
  ['tropicus', 'tropica', 'tropicum'],
  ['aequatorialis', 'aequatorialis', 'aequatoriale'],
  ['orientalis', 'orientalis', 'orientale'],
  ['occidentalis', 'occidentalis', 'occidentale'],
];

const EPITHETS_SCULPTURAL: EpithetTriple[] = [
  ['costatus', 'costata', 'costatum'],
  ['striatus', 'striata', 'striatum'],
  ['reticulatus', 'reticulata', 'reticulatum'],
  ['tuberculatus', 'tuberculata', 'tuberculatum'],
  ['carinatus', 'carinata', 'carinatum'],
  ['sulcatus', 'sulcata', 'sulcatum'],
  ['rugosus', 'rugosa', 'rugosum'],
  ['spinosus', 'spinosa', 'spinosum'],
  ['radiatus', 'radiata', 'radiatum'],
  ['punctatus', 'punctata', 'punctatum'],
  ['cristatus', 'cristata', 'cristatum'],
  ['serratus', 'serrata', 'serratum'],
  ['ornatus', 'ornata', 'ornatum'],
  ['angulatus', 'angulata', 'angulatum'],
  ['arcuatus', 'arcuata', 'arcuatum'],
  ['priscus', 'prisca', 'priscum'],
  ['antiquus', 'antiqua', 'antiquum'],
  ['vetustus', 'vetusta', 'vetustum'],
  ['elegans', 'elegans', 'elegans'],
  ['mirabilis', 'mirabilis', 'mirabile'],
  ['nobilis', 'nobilis', 'nobile'],
];

const SUBCLADES_BY_MORPH = new Map<string, SubcladeDef[]>();
for (const sc of SUBCLADES) {
  const arr = SUBCLADES_BY_MORPH.get(sc.morphogroup) ?? [];
  arr.push(sc);
  SUBCLADES_BY_MORPH.set(sc.morphogroup, arr);
}

const SUBCLADE_BY_ID = new Map<string, SubcladeDef>(SUBCLADES.map(s => [s.id, s]));
export { SUBCLADE_BY_ID };

export function joinGrecoLatin(rawPrefix: string, rawStem: string): string {
  let pref = rawPrefix.trim().toLowerCase();
  const stem = rawStem.trim().toLowerCase();

  // Ensure consonant-ending prefix gets standard connecting vowel 'o' unless stem starts with vowel
  const startsVowel = /^[aeiouy]/.test(stem);
  const endsVowel = /[aeiouy]$/.test(pref);

  if (startsVowel && endsVowel) {
    // Elide trailing 'o'/'a'/'i' before vowel-initial stem (e.g. Acantho + odus -> Acanthodus),
    // except short prefixes like eo-, neo-, pro-, mio- where elision obscures root unless same vowel
    if (pref.length > 3 && !(pref === 'palaeo' && !stem.startsWith('o'))) {
      pref = pref.slice(0, -1);
    } else if (pref[pref.length - 1] === stem[0]) {
      pref = pref.slice(0, -1);
    }
  } else if (!startsVowel && !endsVowel) {
    pref = `${pref}o`;
  }

  // Collapse accidental triple identical letters
  const joined = (pref + stem).replace(/([a-z])\1\1+/g, '$1$1');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

export interface TaxonNamingContext {
  morphogroup: string;
  fadMa: number;
  salinity: SalinityRealm;
  lat: number;
  hemi: 'N' | 'S';
  sizeZ: number; // (logV - vMu) / vSd
}

export function synthesizeTaxonIdentity(
  rng: () => number,
  ctx: TaxonNamingContext
): {
  subclade: SubcladeDef;
  binomial: string;
  gender: 'm' | 'f' | 'n';
} {
  const candidates = SUBCLADES_BY_MORPH.get(ctx.morphogroup) ?? SUBCLADES;
  let elig = candidates.filter(sc => sc.fadMa >= ctx.fadMa - 3.0 && sc.ladMa <= ctx.fadMa + 3.0);
  if (elig.length === 0) elig = candidates;

  const subclade = elig[Math.floor(rng() * elig.length)];

  // Build genus from subclade-pure prefix + stem
  let genus = 'Palaeoforma';
  let gender: 'm' | 'f' | 'n' = 'f';
  for (let attempt = 0; attempt < 20; attempt++) {
    const p = subclade.prefixes[Math.floor(rng() * subclade.prefixes.length)];
    const [st, g] = subclade.stems[Math.floor(rng() * subclade.stems.length)];
    // Avoid redundant tautological prefix=stem (e.g. Strombo + strombus, Spira + spira)
    if (p.trim().toLowerCase().startsWith(st.slice(0, 4).toLowerCase())) continue;
    const cand = joinGrecoLatin(p, st);
    gender = g;
    if (!BANNED_REAL_GENERA.has(cand)) {
      genus = cand;
      break;
    }
  }

  // Assemble ecologically, geographically & allometrically valid epithet pool!
  const epPool: EpithetTriple[] = [...EPITHETS_SCULPTURAL];
  if (ctx.sizeZ >= 0.75) {
    epPool.push(...EPITHETS_GIANT, ...EPITHETS_GIANT);
  } else if (ctx.sizeZ <= -0.75) {
    epPool.push(...EPITHETS_DWARF, ...EPITHETS_DWARF);
  }

  if (ctx.salinity === 'marine' || ctx.salinity === 'brackish') {
    epPool.push(...EPITHETS_MARINE);
  } else if (ctx.salinity === 'freshwater_lacustrine' || ctx.salinity === 'freshwater_fluvial') {
    epPool.push(...EPITHETS_FRESHWATER);
  } else {
    epPool.push(...EPITHETS_TERRESTRIAL);
  }

  if (ctx.lat >= 40 && ctx.hemi === 'N') {
    epPool.push(...EPITHETS_BOREAL);
  } else if (ctx.lat >= 40 && ctx.hemi === 'S') {
    epPool.push(...EPITHETS_AUSTRAL);
  } else if (ctx.lat <= 20) {
    epPool.push(...EPITHETS_TROPICAL);
  }

  const epTriple = epPool[Math.floor(rng() * epPool.length)];
  const epithet = gender === 'm' ? epTriple[0] : gender === 'f' ? epTriple[1] : epTriple[2];

  return {
    subclade,
    binomial: `${genus} ${epithet}`,
    gender,
  };
}

const SUBCLADE_NOUN_EN: Record<string, string> = {
  mrep_ichth: 'Ichthyosaur',
  mrep_ples: 'Plesiosaur',
  mrep_mosa: 'Mosasaur',
  din_ther: 'Theropod',
  din_saur: 'Sauropod',
  din_orni: 'Hadrosaur',
  din_pter: 'Pterosaur',
  din_cera: 'Ceratopsian',
  din_steg: 'Stegosaur',
  din_anky: 'Ankylosaur',
  avi_enan: 'Toothed Bird',
  avi_neor: 'Seabird',
  avi_phor: 'Terror Bird',
  syn_pely: 'Pelycosaur',
  syn_ther: 'Cynodont',
  syn_meso: 'Multituberculate',
  syn_carn: 'Carnivoran',
  syn_ungu: 'Brontothere',
  syn_xena: 'Ground Sloth',
  syn_ceta: 'Cetacean Whale',
  syn_prim: 'Primate',
  syn_homi: 'Bipedal Hominid',
  plt_rhyn: 'Early Land Plant',
  plt_lyco: 'Scale-Tree Lycopsid',
  plt_sphe: 'Horsetail Tree',
  plt_fern: 'Tree Fern',
  plt_cono: 'Conifer Tree',
  plt_cyca: 'Cycad Frond',
  plt_angi: 'Flowering Angiosperm',
  con_ozar: 'Conodont',
  agn_arand: 'Jawless Fish',
  agn_oste: 'Armored Jawless Fish',
  bry_ssfs: 'Hyolith Shell',
  bry_fene: 'Lacy Bryozoan',
  bry_trep: 'Branching Bryozoan',
  bry_chei: 'Encrusting Bryozoan',
  fun_prot: 'Spire Fungus',
  fun_agar: 'Fossil Mushroom',
  amp_icht: 'Stem-Tetrapod',
  amp_temn: 'Temnospondyl Amphibian',
  amp_lepo: 'Horned Lepospondyl',
  amp_liss: 'Crown Amphibian',
  tcr_test: 'Carapaced Turtle',
  tcr_croc: 'Armored Crocodylomorph',
  ich_burr: 'Marine Trace Burrow',
  ich_trac: 'Footprint Trackway',
  ich_eggs: 'Fossil Egg Clutch',
  ich_copr: 'Spiral Coprolite',
  spng_demo: 'Reef Demosponge',
  cor_medu: 'Pelagic Jellyfish',
  cor_octo: 'Sea Pen Octocoral',
  biv_rud: 'Reef-Building Rudist',
  biv_trid: 'Giant Clam',
  gas_cono: 'Venomous Cone Snail',
  amm_hete: 'Heteromorph Ammonite',
  nau_cole: 'Eight-Armed Octopus',
  nau_teut: 'Pelagic Squid',
  bry_anne: 'Polychaete Bristle Worm',
  bry_pria: 'Priapulid Burrowing Worm',
  tri_agno: 'Pelagic Agnostid Trilobite',
  tri_lich: 'Spiny Lichid Trilobite',
  che_arane: 'Orb-Weaving Spider',
  che_scorp: 'Venomous Scorpion',
  che_xipho: 'Horseshoe Crab',
  che_brach: 'Decapod True Crab',
  che_stoma: 'Raptorial Mantis Shrimp',
  cri_blas: 'Stalked Blastoid',
  ech_aste: 'Five-Armed Sea Star',
  ech_ophi: 'Brittle Star',
  ins_lepi: 'Butterfly / Moth',
  ins_dipt: 'Two-Winged Fly',
  ins_orth: 'Stridulating Katydid',
  ins_hemi: 'Singing Cicada',
  ins_mant: 'Raptorial Mantis',
  ins_neur: 'Eyespot Lacewing',
  cho_bato: 'Winged Manta / Ray',
  cho_chim: 'Deep-Sea Chimaera',
  ost_coel: 'Lobe-Finned Coelacanth',
  ost_dipn: 'Estivating Lungfish',
  ost_perc: 'Coral-Reef Ray-Fin',
  amp_urod: 'Giant Salamander',
  mrep_plac: 'Shell-Crushing Placodont',
  tcr_squam: 'Monitor Lizard',
  tcr_ophid: 'Constrictor Snake',
  tcr_sphen: 'Sphenodontian Tuatara',
  din_azhd: 'Giant Azhdarchid Pterosaur',
  din_ovir: 'Crested Oviraptorosaur',
  din_pach: 'Dome-Headed Pachycephalosaur',
  avi_rapt: 'Raptorial Eagle / Owl',
  avi_sphe: 'Diving Penguin',
  avi_pass: 'Perching Songbird',
  avi_pala: 'Flightless Ratite / Moa',
  avi_anse: 'Wetland Waterfowl',
  syn_prob: 'Tusked Proboscidean',
  syn_chir: 'Echolocating Bat',
  syn_feli: 'Saber-Tooth / Big Cat',
  syn_pinn: 'Marine Pinniped',
  syn_rode: 'Chisel-Toothed Rodent',
  syn_artio: 'Horned Artiodactyl',
  syn_sire: 'Seagrass Sirenian',
  syn_mars: 'Pouched Marsupial',
  syn_mono: 'Egg-Laying Monotreme',
  plt_gink: 'Fan-Leaved Ginkgo',
  plt_seed: 'Gondwanan Seed-Fern',
  plt_monoc: 'Palm / Orchid Monocot',
  plt_rosid: 'Broadleaf Flowering Tree',
  fun_lich: 'Symbiotic Lichen / Fungus',
};

const MORPH_NOUN_EN: Record<string, string> = {
  stromatolite: 'Stromatolite Cyanobacterium',
  radiolarian: 'Siliceous Radiolarian',
  foram_paleo: 'Fusulinid Foraminifer',
  foram_modern: 'Rotaliid Foraminifer',
  ediacaran: 'Ediacaran Frond',
  sponge: 'Reef Sponge',
  coral_paleo: 'Paleozoic Coral',
  coral_modern: 'Scleractinian Coral',
  spiriferid: 'Winged Brachiopod',
  productid: 'Spiny Brachiopod',
  bivalve: 'Bivalve Clam',
  gastropod: 'Coiled Sea Snail',
  ammonoid: 'Coiled Ammonoid',
  nautiloid: 'Chambered Nautiloid',
  trilobite_camb: 'Cambrian Trilobite',
  trilobite_post: 'Trilobite',
  chelicerate: 'Sea Scorpion / Crustacean',
  crinoid: 'Stalked Sea Lily',
  echinoid: 'Sea Urchin',
  insect: 'Winged Insect',
  placoderm: 'Armored Placoderm',
  chondrichthyes: 'Cartilaginous Shark',
  osteichthyes: 'Bony Fish',
  graptolite: 'Planktonic Graptolite',
};

export function buildProceduralCommonNameEn(
  periodName: string,
  subclade: SubcladeDef,
  morphogroupCode: string,
  eponymAuthor?: string
): string {
  const ranks = subclade.breadcrumbEn.split(' · ');
  const family = ranks[3] ?? '';
  const famAdj = family
    .replace(/idae$/, 'id')
    .replace(/aceae$/, 'acean')
    .replace(/ina$/, 'ine');
  const noun = SUBCLADE_NOUN_EN[subclade.id] ?? MORPH_NOUN_EN[morphogroupCode] ?? 'Fossil Taxon';
  const shortPeriod = periodName === 'Holocene–Modern' ? 'Modern' : periodName.split('–')[0];
  if (eponymAuthor) {
    return `${eponymAuthor}’s ${famAdj ? `${famAdj} ` : ''}${noun}`;
  }
  if (famAdj && !noun.toLowerCase().includes(famAdj.toLowerCase().slice(0, 5))) {
    return `${shortPeriod} ${famAdj} ${noun}`;
  }
  return `${shortPeriod} ${noun}`;
}
