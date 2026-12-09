export type RarityKey = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export type RarityTier = 0 | 1 | 2 | 3 | 4;

export type ClimateState = 'Icehouse' | 'Greenhouse' | 'Hothouse';

export type SalinityRealm =
  | 'marine'
  | 'brackish'
  | 'freshwater_lacustrine'
  | 'freshwater_fluvial'
  | 'terrestrial';

export type LithStyle =
  | 'blackShale'
  | 'limestone'
  | 'sandstone'
  | 'siderite'
  | 'amber'
  | 'chert'
  | 'chalk'
  | 'coal'
  | 'asphalt';

export type SpriteArchetype =
  | 'stromatolite'
  | 'radiolarian'
  | 'foram'
  | 'frond'
  | 'sponge'
  | 'coral'
  | 'brachiopod'
  | 'bivalve'
  | 'gastropod'
  | 'ammonite'
  | 'nautiloid'
  | 'trilobite'
  | 'eurypterid'
  | 'crinoid'
  | 'echinoid'
  | 'insect'
  | 'placoderm'
  | 'shark'
  | 'fish'
  | 'ichthyosaur'
  | 'theropod'
  | 'sauropod'
  | 'synapsid'
  | 'bird'
  | 'fern'
  | 'anomalocaris'
  | 'tullimonstrum'
  | 'opabinia'
  | 'tiktaalik'
  | 'helicoprion'
  | 'graptolite'
  | 'conodont'
  | 'agnathan'
  | 'bryozoan'
  | 'fungus'
  | 'amphibian'
  | 'turtle'
  | 'croc'
  | 'ceratopsian'
  | 'plesiosaur'
  | 'megatherium'
  | 'trackway'
  | 'egg_clutch'
  | 'coprolite'
  | 'hominin'
  | 'cetacean'
  | 'pterosaur'
  | 'squamate'
  | 'crustacean'
  | 'arachnid'
  | 'coleoid'
  | 'jellyfish'
  | 'angiosperm'
  | 'conifer'
  | 'ornithischian'
  | 'proboscidean'
  | 'carnivoran'
  | 'bat'
  | 'raptor'
  | 'penguin'
  | 'starfish'
  | 'worm';

export interface IntervalDef {
  id: string;
  name: string;
  era: 'Precambrian' | 'Paleozoic' | 'Mesozoic' | 'Cenozoic';
  stage: string;
  icsColor: string;
  startMa: number;
  endMa: number;
  origPct: number;
  climate: ClimateState;
  maxLogV: number;
  killProb: number;
  crisis: string | null;
}

export interface FormationDef {
  id: string;
  intervalId: string;
  paleoEnv: string;
  modernOutcrop: string;
  regionIndex: number; // 0..9 modern outcrop regions
  lithology: string;
  lithStyle: LithStyle;
  salinity: SalinityRealm;
  isAmber: boolean;
  isLagerstatte: boolean;
}

export interface MorphogroupDef {
  code: string;
  name: string;
  breadcrumb: string;
  art: SpriteArchetype;
  salinity: SalinityRealm[];
  mineralogy: string;
  pPres: number;
  fadMa: number;
  ladMa: number;
  vMu: number;
  vSd: number;
  cVol: number;
  durMed: number;
  tropMu: number;
  edMu: number;
  ecospace: [string, string, string];
  prefixes: string[];
  roots: [string, 'm' | 'f' | 'n'][];
  elements: [string, string, string, string, string]; // Grades 0..4
}

export interface AdaptationDef {
  id: number;
  name: string;
  guild: 'Bauplan' | 'Functional' | 'Ecological' | 'Taphonomy';
  fadMa: number;
  ladMa: number;
  morphogroups: string[] | 'all_marine' | 'all_terrestrial' | 'all';
  subclades?: string[];
  exclGroup?: string;
  desc: string;
}

export interface CuratedTaxonDef {
  speciesId: number;
  binomial: string;
  authority: string;
  commonName: string;
  extinct: boolean;
  meritTier: RarityTier; // 1=R, 2=SR, 3=SSR, 4=UR
  morphogroup: string;
  artOverride?: SpriteArchetype;
  intervalId: string;
  fadMa: number;
  ladMa: number;
  paleoLocality: string;
  modernOutcrop: string;
  regionIndex: number;
  lithology: string;
  lithStyle: LithStyle;
  mineralogy: string;
  preferredGrades: number[];
  lengthDesc: string;
  massDesc: string;
  logV: number;
  ecospace: [string, string, string];
  abundanceDesc: string;
  baseScores: [number, number, number, number, number, number]; // Size, Pers, Pres, Abun, Ecos, Dist
  signatureTags: [string, RarityTier, 'Bauplan' | 'Functional' | 'Ecological'][];
  vignette: string;
}

export interface ExpressedTag {
  name: string;
  tier: RarityTier;
  tierKey: RarityKey;
  guild: 'Bauplan' | 'Functional' | 'Ecological' | 'Taphonomy';
  rank: number;
  desc?: string;
}

export interface AxisStat {
  key: string;
  name: string;
  score: number;
  rank: number;
  tier: RarityTier;
  detail: string;
}

export interface SpecimenCard {
  key: string; // `${speciesId}:${grade}`
  speciesId: number;
  grade: number; // 0..4
  isCurated: boolean;
  isEponymous?: boolean;
  binomial: string;
  commonName?: string;
  authority: string;
  extinct: boolean;
  tier: RarityTier;
  tierKey: RarityKey;
  score: number;
  cardX: number;
  morphogroup: string;
  subcladeId?: string;
  breadcrumb: string;
  art: SpriteArchetype;
  intervalId: string;
  era: 'Precambrian' | 'Paleozoic' | 'Mesozoic' | 'Cenozoic';
  period: string;
  stage: string;
  icsColor: string;
  fadMa: number;
  ladMa: number;
  durationMyr: number;
  extinctionFate: string;
  paleoLocality: string;
  modernOutcrop: string;
  regionIndex: number;
  regionName: string;
  lithology: string;
  lithStyle: LithStyle;
  mineralogy: string;
  gradeLabel: string;
  specimenElement: string;
  physicalSize: string;
  ecospace: [string, string, string];
  abundanceLabel: string;
  axes: AxisStat[]; // 6 axes
  tags: ExpressedTag[];
  vignette: string;
}
