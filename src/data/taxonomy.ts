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
    id: 'nau_belem', morphogroup: 'nautiloid', fadMa: 240, ladMa: 66.0,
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
    id: 'che_deca', morphogroup: 'chelicerate', fadMa: 358.9, ladMa: 0,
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
    id: 'mrep_ples', morphogroup: 'marine_reptile', fadMa: 215, ladMa: 66.0,
    breadcrumbEn: 'Chordata · Reptilia · Plesiosauria · Elasmosauridae',
    breadcrumbZh: '脊索动物门 · 爬行纲 · 蛇颈龙目 · 薄板龙科', commonZh: '四鳍蛇颈龙类',
    prefixes: ['Thalasso', 'Elasmo', 'Crypto', 'Styxo', ' Muraeno', ' Hydrothero'],
    stems: [['nectes', 'm'], ['cleidus', 'm'], ['pleurus', 'm']],
  },
  {
    id: 'mrep_mosa', morphogroup: 'marine_reptile', fadMa: 98, ladMa: 66.0,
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
    id: 'din_orni', morphogroup: 'dinosaur', fadMa: 205, ladMa: 66.0, artOverride: 'sauropod',
    breadcrumbEn: 'Chordata · Reptilia · Ornithischia · Hadrosauridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 鸟臀目 · 鸭嘴龙科', commonZh: '植食鸟臀类恐龙',
    prefixes: ['Saurolopho', ' nodoso', ' Edmonto', 'Corytho', ' Polacantho', ' Stego'],
    stems: [['pelta', 'f'], ['lophus', 'm'], ['scuta', 'f']],
  },
  {
    id: 'din_pter', morphogroup: 'dinosaur', fadMa: 225, ladMa: 66.0, artOverride: 'bird',
    breadcrumbEn: 'Chordata · Reptilia · Pterosauria · Ornithocheiridae',
    breadcrumbZh: '脊索动物门 · 蜥形纲 · 翼龙目 · 鸟掌翼龙科', commonZh: '有翼飞行翼龙',
    prefixes: ['Rhampho', 'Ornitho', 'Tapejaro', 'Azhdarcho', ' Anhanguer', ' Nycto'],
    stems: [['dactylus', 'm'], ['draco', 'm'], ['ptera', 'f']],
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
    id: 'syn_carn', morphogroup: 'synapsid', fadMa: 66.0, ladMa: 0,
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
    id: 'plt_cono', morphogroup: 'plant', fadMa: 318, ladMa: 0,
    breadcrumbEn: 'Tracheophyta · Pinopsida · Pinales · Araucariaceae',
    breadcrumbZh: '维管植物门 · 松柏纲 · 松柏目 · 南洋杉科', commonZh: '木质松柏类裸子植物',
    prefixes: ['Dado', 'Walchio', 'Brachyphyllo', 'Pagiophyllo', ' Cupresso', ' Taxodio'],
    stems: [['xylon', 'n'], ['strobus', 'm'], ['pitys', 'f']],
  },
  {
    id: 'plt_cyca', morphogroup: 'plant', fadMa: 295, ladMa: 0,
    breadcrumbEn: 'Tracheophyta · Cycadopsida · Cycadales · Nilssoniaceae',
    breadcrumbZh: '维管植物门 · 苏铁纲 · 苏铁目 · 尼尔桑科', commonZh: '羽叶苏铁类裸子植物',
    prefixes: ['Ptero', 'Oto', 'Nilssono', 'Anomozam', ' Cycado', ' Dictyozam'],
    stems: [['zamites', 'm'], ['zamia', 'f'], ['ctenis', 'f']],
  },
  {
    id: 'plt_angi', morphogroup: 'plant', fadMa: 132, ladMa: 0,
    breadcrumbEn: 'Tracheophyta · Magnoliopsida · Laurales · Lauraceae',
    breadcrumbZh: '维管植物门 · 木兰纲 · 樟目 · 樟科', commonZh: '阔叶显花被子植物',
    prefixes: ['Crednero', 'Platano', ' Daphno', 'Cinnamomo', ' Fagop', ' Sapindo'],
    stems: [['folia', 'f'], ['carpus', 'm'], ['anthium', 'n']],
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
