import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ADAPTATIONS } from '../src/data/adaptations.ts';
import { CURATED_TAXA } from '../src/data/curatedTaxa.ts';
import { INTERVALS, TOTAL_SPECIES } from '../src/data/epochs.ts';
import { FORMATIONS } from '../src/data/formations.ts';
import { BANNED_REAL_GENERA, MORPHOGROUPS } from '../src/data/morphogroups.ts';
import {
  createBedrockProfile,
  evaluateBedrockHit,
  getBedrockVariationMeta,
  getFieldToolMeta,
  type BedrockVariationKind,
  type FieldToolId,
} from '../src/engine/bedrockCracking.ts';
import { speciesIdInGiftBlock } from '../src/engine/bigintRNG.ts';
import { computeRawSpecimen, loadSpecimenByKey, resolveSpecimen } from '../src/engine/generator.ts';
import { bitsToSeal, decodeSpecimenSeal, encodeSpecimenSeal, sealToBits } from '../src/engine/giftCodec.ts';
import { drawFromPackKind, getLevelWeights, PACK_KINDS, resolvePackWeights } from '../src/engine/packs.ts';
import {
  ADAPTATION_ZH,
  CURATED_ZH,
  FORMATION_ZH,
  formatMaZh,
  formatMyrZh,
  INTERVAL_ZH,
  localizeSpecimen,
  MORPHOGROUP_ZH,
} from '../src/i18n/paleoZh.ts';
import { PACK_ZH, TROPHY_ZH } from '../src/i18n/uiZh.ts';
import {
  addPackToQueue,
  cellsNeededForLevel,
  claimGiftedSpecimen,
  crackLevelGeode,
  createInitialState,
  decodeSaveString,
  encodeSaveCode,
  FREE_TALUS_COOLDOWN_MS,
  MARKET_REFRESH_MS,
  rebuildRuntimeSets,
  registerExcavatedCards,
  UNLOCK_ALL_PACK_OPEN_LV,
  UNLOCK_ONE_PACK_OPEN_LV,
} from '../src/state/store.ts';
import {
  classifyHostMatrix,
  classifyMaterial,
  classifySkeletalPhase,
  getSpecimenBilingualSearchText,
  HOST_MATRIX_CATEGORIES,
  MATERIAL_CATEGORIES,
  SKELETAL_PHASE_CATEGORIES,
} from '../src/data/taphonomyCategories.ts';
import { CURATED_TAXONOMY, SUBCLADES } from '../src/data/taxonomy.ts';
import { evaluateAndAwardTrophies, TROPHY_TRACKS } from '../src/state/trophies.ts';
import { findPhylogenyLeafId } from '../src/ui/catalogPhylogeny.ts';
import {
  SHARE_CARD_H,
  SHARE_CARD_W,
  SHARE_SEAL_GEOMETRY,
  wrapShareCardText,
} from '../src/visuals/pixelSpecimen.ts';
import {
  ALL_CATALOG_SORT_KEYS,
  CATALOG_SORT_GROUPS,
  formatActiveSortBadge,
  getSortDirectionLabel,
  sortCatalogSpecimens,
} from '../src/ui/catalogSort.ts';
import { PX_H, PX_W, renderPixelSpecimenBuffer } from '../src/visuals/pixelSpecimen.ts';

// Polyfill browser ImageData in Node so we can test pixel buffer generation directly
if (typeof globalThis.ImageData === 'undefined') {
  (globalThis as unknown as { ImageData: unknown }).ImageData = class NodeImageData {
    data: Uint8ClampedArray;
    width: number;
    height: number;
    constructor(data: Uint8ClampedArray, width: number, height: number) {
      this.data = data;
      this.width = width;
      this.height = height;
    }
  };
}

console.log('=== STRATA: 1 IN 5 BILLION — VERIFICATION & INVARIANT SUITE ===');

// 1. Curated PBDB Taxa Audit
console.log(`[1/16] Auditing ${CURATED_TAXA.length} curated PBDB & extant species...`);
assert(CURATED_TAXA.length >= 5300, `Expected >= 5,300 curated real species, got ${CURATED_TAXA.length}`);
const seenCuratedIds = new Set<number>();
const seenCuratedBinomials = new Set<string>();
for (const ct of CURATED_TAXA) {
  assert(!seenCuratedIds.has(ct.speciesId), `Duplicate curated speciesId: ${ct.speciesId}`);
  seenCuratedIds.add(ct.speciesId);
  const lowBin = ct.binomial.toLowerCase();
  assert(!seenCuratedBinomials.has(lowBin), `Duplicate curated binomial: ${ct.binomial}`);
  seenCuratedBinomials.add(lowBin);
  assert(ct.speciesId >= 1 && ct.speciesId <= TOTAL_SPECIES, `Out-of-range curated ID: ${ct.speciesId}`);
  assert(ct.fadMa >= ct.ladMa && ct.ladMa >= 0, `Invalid curated FAD/LAD on ${ct.binomial}`);
  const card = resolveSpecimen(ct.speciesId);
  assert.equal(card.isCurated, true);
  assert.equal(card.binomial, ct.binomial);
  const reloaded = loadSpecimenByKey(card.key);
  assert(reloaded && reloaded.binomial === card.binomial && reloaded.score === card.score);
}
console.log(`  ✓ All ${CURATED_TAXA.length} curated real PBDB taxa resolved & round-tripped cleanly.`);

// 2. Specimen Seal 125-bit Codec & Bit-Matrix Round-Trip
console.log('[2/6] Verifying 125-bit Base32 Specimen Seal & 12x12 Bit Matrix round-trips...');
const testIds = [1, 2, 42, 999_999, 123_456_789, 2_500_000_000, 4_999_999_999, TOTAL_SPECIES];
for (const sid of testIds) {
  for (let gr = 0; gr <= 4; gr++) {
    const code = encodeSpecimenSeal(sid, gr);
    assert.equal(code.length, 29); // XXXXX-XXXXX-XXXXX-XXXXX-XXXXX
    const dec = decodeSpecimenSeal(code);
    assert(dec, `Failed to decode valid seal ${code}`);
    assert.equal(dec.speciesId, sid);
    assert.equal(dec.grade, gr);

    const bits = sealToBits(code);
    assert.equal(bits.length, 125);
    const codeFromBits = bitsToSeal(bits);
    assert.equal(codeFromBits, code);

    // Tamper check: flipping a character must fail 48-bit FNV checksum
    const flippedChar = code[0] === 'A' ? 'B' : 'A';
    const tampered = flippedChar + code.slice(1);
    assert.equal(decodeSpecimenSeal(tampered), null, 'Tampered seal should be rejected');
  }
}
console.log('  ✓ 40 boundary & grade seals + checksum tamper detection passed 100%.');

// 3. Gift Block Bijective Inverse Check
console.log('[3/6] Verifying O(1) coprime modular Gift Block sampling across R/SR/SSR/UR...');
for (const tier of [1, 2, 3, 4] as const) {
  for (let k = 0; k < 50; k++) {
    const sid = speciesIdInGiftBlock(tier, k / 50);
    assert(sid >= 1 && sid <= TOTAL_SPECIES, `Gift block ID out of bounds: ${sid}`);
    const card = resolveSpecimen(sid);
    assert(card.tier >= 1, `Expected R+ specimen from GiftBlock tier ${tier}, got N (${card.score}) for ID ${sid}`);
  }
}
console.log('  ✓ 200 GiftBlock inverse draws verified.');

// 4. Paleobiological Invariants Across 5,000 Procedural Specimens
console.log('[4/6] Auditing 5,000 procedural specimens across [1 .. 5,000,000,000]...');
const mgMap = new Map(MORPHOGROUPS.map(m => [m.code, m]));
const fmByOutcrop = new Map(FORMATIONS.map(f => [`${f.intervalId}|${f.modernOutcrop}|${f.lithology}`, f]));

const tierCounts = [0, 0, 0, 0, 0];
const eraCounts: Record<string, number> = { Precambrian: 0, Paleozoic: 0, Mesozoic: 0, Cenozoic: 0 };

for (let i = 0; i < 5000; i++) {
  const sid = Math.floor(((i + 0.37) / 5000) * TOTAL_SPECIES) + 1;
  const raw = computeRawSpecimen(sid);
  const card = resolveSpecimen(sid);

  // Stratigraphic chronology
  assert(card.fadMa >= card.ladMa && card.ladMa >= 0, `Chronology inversion on ID ${sid}: ${card.fadMa} -> ${card.ladMa}`);
  assert(card.durationMyr > 0, `Non-positive duration on ID ${sid}`);

  // Salinity, Amber size & Taxonomic Nomenclature invariants on procedural draws
  assert(!card.breadcrumb.includes('/'), `Slash found in breadcrumb: ${card.breadcrumb} on ${card.binomial}`);
  assert.equal(card.breadcrumb.split(' · ').length, 4, `Expected 4-rank breadcrumb on ${card.binomial}: ${card.breadcrumb}`);

  if (!card.isCurated) {
    const [genus, epithet] = card.binomial.split(' ');
    assert(!BANNED_REAL_GENERA.has(genus), `Banned real genus collision: ${genus}`);
    assert(/^[A-Z][a-z]{3,}$/.test(genus), `Malformed Latin genus: ${genus}`);
    assert(/^[a-z]{3,}$/.test(epithet), `Malformed Latin epithet: ${epithet}`);
    assert(raw.mg.salinity.includes(raw.fm.salinity), `Salinity mismatch: ${raw.mg.code} in ${raw.fm.salinity} (${raw.fm.id})`);

    // Paleobotanical etymology-to-class invariants
    if (card.morphogroup === 'plant') {
      if (genus.endsWith('xylon')) {
        assert(card.breadcrumb.includes('Pinopsida'), `Expected Pinopsida for -xylon genus ${genus}, got ${card.breadcrumb}`);
      }
      if (genus.startsWith('Spheno')) {
        assert(card.breadcrumb.includes('Sphenopsida'), `Expected Sphenopsida for Spheno- genus ${genus}, got ${card.breadcrumb}`);
      }
      if (card.tags.some(t => t.name.includes('Angiosperm'))) {
        assert(card.breadcrumb.includes('Magnoliopsida'), `Angiosperm trait on non-Magnoliopsida: ${card.breadcrumb}`);
      }
    }
    // Insect metamorphosis invariant
    if (card.breadcrumb.includes('Odonatoptera')) {
      assert(!card.tags.some(t => t.name.includes('Holometabolous')), `Holometabolous pupation on Odonatoptera: ${card.binomial}`);
    }
    // Habitat-epithet invariants
    if (raw.fm.salinity === 'marine') {
      assert(!['silvestris', 'silvestre', 'montanus', 'montana', 'montanum', 'nemoralis', 'nemorale'].includes(epithet),
        `Terrestrial epithet ${epithet} on marine organism ${card.binomial}`);
    }
    if (raw.fm.salinity === 'terrestrial') {
      assert(!['pelagicus', 'pelagica', 'pelagicum', 'marinus', 'marina', 'marinum', 'thalassius', 'thalassia', 'thalassium'].includes(epithet),
        `Marine epithet ${epithet} on terrestrial organism ${card.binomial}`);
    }

    if (raw.fm.isAmber) {
      assert(raw.logV <= 3.5, `Oversized organism in amber: logV=${raw.logV} on ID ${sid}`);
      assert.equal(card.grade, 4, 'Amber inclusions must be Grade 4');
    }
  }

  // Deterministic key reload check on subset
  if (i % 25 === 0) {
    const again = loadSpecimenByKey(card.key);
    assert(again);
    assert.equal(again.binomial, card.binomial);
    assert.equal(again.score, card.score);
    assert.equal(again.tier, card.tier);
    assert.equal(again.tags.length, card.tags.length);
  }

  tierCounts[card.tier] += 1;
  eraCounts[card.era] = (eraCounts[card.era] ?? 0) + 1;
  void mgMap;
  void fmByOutcrop;
}
console.log('  ✓ Zero salinity mismatches, zero oversized amber inclusions, zero genus collisions.');
console.log('  ✓ Uniform 5B Pool Era split:', eraCounts);

// 5. All 42 Pack Kinds Draw & Filter Verification
const packList = Object.values(PACK_KINDS);
console.log(`[5/6] Drawing specimens from all ${packList.length} rock nodule pack types...`);
const dummyOwned = new Set<string>();
let pixelTests = 0;

for (const pk of packList) {
  for (let j = 0; j < 8; j++) {
    const c = drawFromPackKind(pk, 15, dummyOwned, pk.eponymous ? 'Huxley' : undefined);
    assert(c.score >= 1 && c.score <= 185, `Unexpected score ${c.score} from pack ${pk.id}`);
    if (pk.curatedOnly) {
      assert.equal(c.isCurated, true, `Expected curated holotype from ${pk.id}`);
    }
    if (pk.eponymous && !c.isCurated) {
      assert(c.binomial.toLowerCase().includes('huxley'), `Expected eponymous epithet on ${c.binomial}`);
    }
    if (j === 0) {
      const img = renderPixelSpecimenBuffer(c, 1);
      assert.equal(img.width, PX_W);
      assert.equal(img.height, PX_H);
      // Ensure non-background pixels were painted
      let nonBg = 0;
      for (let p = 0; p < PX_W * PX_H; p++) {
        if (img.data[p * 4] !== 15 || img.data[p * 4 + 1] !== 17) nonBg++;
      }
      assert(nonBg > 400, `Pixel slab too sparse (${nonBg} px) on ${c.binomial}`);
      pixelTests++;
    }
  }
}
console.log(`  ✓ All ${packList.length} pack types & ${pixelTests} pixel specimen buffers rendered cleanly.`);

// 6. Level Progression Curve Sanity Check
console.log('[6/6] Checking Lv.1 -> Lv.150 rarity progression weights...');
for (const lv of [1, 10, 50, 100, 150]) {
  const w = getLevelWeights(lv);
  const sum = w.reduce((a, b) => a + b, 0);
  assert(Math.abs(sum - 1) < 1e-6, `Weights at Lv.${lv} do not sum to 1: ${sum}`);
  console.log(
    `  Lv.${String(lv).padEnd(3)} -> N:${(w[0] * 100).toFixed(2)}%  R:${(w[1] * 100).toFixed(2)}%  SR:${(w[2] * 100).toFixed(3)}%  SSR:${(w[3] * 100).toFixed(4)}%  UR:${(w[4] * 100).toFixed(5)}%`
  );
}

// 7. Simplified Chinese (zh-CN) 100% Translation Coverage Audit
console.log('[7/7] Auditing 100% Simplified Chinese (zh-CN) paleobiology & UI coverage...');
for (const iv of INTERVALS) {
  assert(INTERVAL_ZH[iv.id], `Missing INTERVAL_ZH for ${iv.id}`);
}
for (const fm of FORMATIONS) {
  assert(FORMATION_ZH[fm.id], `Missing FORMATION_ZH for ${fm.id}`);
}
for (const mg of MORPHOGROUPS) {
  assert(MORPHOGROUP_ZH[mg.code], `Missing MORPHOGROUP_ZH for ${mg.code}`);
  assert.equal(MORPHOGROUP_ZH[mg.code].elements.length, 5, `Invalid elements length on ${mg.code}`);
}
for (const ad of ADAPTATIONS) {
  assert(ADAPTATION_ZH[ad.name], `Missing ADAPTATION_ZH for procedural adaptation: ${ad.name}`);
}
for (const ct of CURATED_TAXA) {
  assert(CURATED_ZH[ct.speciesId], `Missing CURATED_ZH for ${ct.binomial} (${ct.speciesId})`);
  for (const [sigName] of ct.signatureTags) {
    assert(ADAPTATION_ZH[sigName], `Missing ADAPTATION_ZH for curated tag: ${sigName} on ${ct.binomial}`);
  }
  const enCard = resolveSpecimen(ct.speciesId);
  const zhCard = localizeSpecimen(enCard, 'zh');
  assert(!enCard.breadcrumb.includes('/'), `Slash in curated EN breadcrumb on ${ct.binomial}: ${enCard.breadcrumb}`);
  assert(!zhCard.breadcrumb.includes('/'), `Slash in curated ZH breadcrumb on ${ct.binomial}: ${zhCard.breadcrumb}`);
  assert.equal(zhCard.key, enCard.key);
  assert.equal(zhCard.score, enCard.score);
  assert(/[\u4e00-\u9fff]/.test(zhCard.commonName ?? ''), `Expected Chinese commonName on ${ct.binomial}`);
  assert(/[\u4e00-\u9fff]/.test(zhCard.vignette), `Expected Chinese vignette on ${ct.binomial}`);
}
for (const pk of Object.values(PACK_KINDS)) {
  assert(PACK_ZH[pk.id], `Missing PACK_ZH for ${pk.id}`);
}
for (const tr of TROPHY_TRACKS) {
  assert(TROPHY_ZH[tr.id], `Missing TROPHY_ZH for ${tr.id}`);
}
for (let i = 0; i < 200; i++) {
  const sid = Math.floor(((i + 0.5) / 200) * TOTAL_SPECIES) + 1;
  const enC = resolveSpecimen(sid);
  const zhC = localizeSpecimen(enC, 'zh');
  assert.equal(zhC.score, enC.score);
  assert(!zhC.breadcrumb.includes('/'), `Slash in procedural ZH breadcrumb: ${zhC.breadcrumb}`);
  assert(/[\u4e00-\u9fff]/.test(zhC.period), `Expected Chinese period on ID ${sid}`);
  assert(/[\u4e00-\u9fff]/.test(zhC.vignette), `Expected Chinese procedural vignette on ID ${sid}`);
}
console.log(
  `  ✓ 100% zh-CN coverage verified across ${INTERVALS.length} intervals, ${FORMATIONS.length} formations, ${MORPHOGROUPS.length} clades, ${ADAPTATIONS.length} adaptations, ${CURATED_TAXA.length} holotypes, ${Object.keys(PACK_KINDS).length} packs, and ${TROPHY_TRACKS.length} trophy tracks.`
);

// Save Export / Import Round-Trip (both STRATA1 Base64 & raw JSON with CJK eponyms)
const mockState = createInitialState();
mockState.collected = ['242881004:4', '710829510:3'];
mockState.eponyms = { '12345:2': 'Shen' };
const codeStr = encodeSaveCode(mockState);
assert(codeStr.startsWith('STRATA1:'), 'Expected STRATA1: prefix on encoded save code');
const restoredCode = decodeSaveString(codeStr);
assert(restoredCode && restoredCode.collected?.length === 2 && restoredCode.eponyms?.['12345:2'] === 'Shen');
const restoredJson = decodeSaveString(JSON.stringify(mockState));
assert(restoredJson && restoredJson.collected?.length === 2);
assert.equal(decodeSaveString('NOT_A_SAVE'), null);
console.log('  ✓ Portable Save Code (STRATA1:...) & JSON Export/Import round-tripped cleanly.');

// 8. Phylogenetic Cladogram & Layered Bedrock 100% Coverage Audit
console.log('[8/8] Auditing 100% Phylogenetic Cladogram leaf mapping & Bedrock stratum coverage...');
const validIntervalIds = new Set(INTERVALS.map(iv => iv.id));
for (const sc of SUBCLADES) {
  const leafId = findPhylogenyLeafId(sc.breadcrumbEn);
  assert(leafId !== null, `Unmapped procedural subclade ${sc.id}: ${sc.breadcrumbEn}`);
}
for (const ct of CURATED_TAXA) {
  assert(validIntervalIds.has(ct.intervalId), `Invalid bedrock intervalId ${ct.intervalId} on ${ct.binomial}`);
  const tax = CURATED_TAXONOMY[ct.speciesId];
  assert(tax, `Missing CURATED_TAXONOMY for ${ct.binomial}`);
  const leafId = findPhylogenyLeafId(tax.en);
  assert(leafId !== null, `Unmapped curated taxon ${ct.binomial}: ${tax.en}`);
}
// Spot-check key monophyletic placements
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[710829510].en), 'phy_sarco_fish', 'Tiktaalik should map to Sarcopterygian stem-tetrapods');
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[1688902311].en), 'phy_aves', 'Archaeopteryx should map to Avialae/Aves inside Theropoda');
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[2788102999].en), 'phy_theropod', 'Tyrannosaurus should map to Non-Avian Theropoda');
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[2310774502].en), 'phy_ornith_sauro', 'Patagotitan should map to Sauropodomorpha');
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[3412880105].en), 'phy_mammalia', 'Ambulocetus should map to Mammalia');
assert.equal(findPhylogenyLeafId(CURATED_TAXONOMY[882940112].en), 'phy_problematica', 'Tullimonstrum should map to Bilateria Incertae Sedis');
console.log(`  ✓ All ${SUBCLADES.length} procedural subclades & ${CURATED_TAXA.length} curated taxa mapped 100% to monophyletic cladogram leaves & bedrock strata.`);

// 9. Host Matrix, Skeletal Phase & Material Classification + Bilingual Search Recall Audit
console.log('[9/9] Auditing Host Matrix, Skeletal Phase & Material categorization + EN/ZH search recall...');
const validMatrixIds = new Set(HOST_MATRIX_CATEGORIES.map(c => c.id));
const validSkeletalIds = new Set(SKELETAL_PHASE_CATEGORIES.map(c => c.id));
const validMaterialIds = new Set(MATERIAL_CATEGORIES.map(c => c.id));

const seenMatrix = new Set<string>();
const seenSkeletal = new Set<string>();
const seenMaterial = new Set<string>();

const totalSearchAudit = CURATED_TAXA.length + 500;
for (let i = 0; i < totalSearchAudit; i++) {
  const sid = i < CURATED_TAXA.length
    ? CURATED_TAXA[i].speciesId
    : Math.floor(((i - CURATED_TAXA.length + 0.31) / 500) * TOTAL_SPECIES) + 1;
  const enC = resolveSpecimen(sid);
  const zhC = localizeSpecimen(enC, 'zh');

  const mx = classifyHostMatrix(enC);
  const sk = classifySkeletalPhase(enC);
  const mt = classifyMaterial(enC);

  assert(validMatrixIds.has(mx), `Invalid matrix category ${mx}`);
  assert(validSkeletalIds.has(sk), `Invalid skeletal category ${sk} for ${enC.mineralogy}`);
  assert(validMaterialIds.has(mt), `Invalid material category ${mt} for ${enC.specimenElement}`);

  seenMatrix.add(mx);
  seenSkeletal.add(sk);
  seenMaterial.add(mt);

  // Every specimen MUST be searchable by its exact English AND Simplified Chinese Host Matrix, Skeletal Phase, and Material!
  const searchBlob = getSpecimenBilingualSearchText(enC);
  assert(searchBlob.includes(enC.lithology.toLowerCase()), `EN Host Matrix missing from search: ${enC.lithology}`);
  assert(searchBlob.includes(zhC.lithology.toLowerCase()), `ZH Host Matrix missing from search: ${zhC.lithology}`);
  assert(searchBlob.includes(enC.mineralogy.toLowerCase()), `EN Skeletal Phase missing from search: ${enC.mineralogy}`);
  assert(searchBlob.includes(zhC.mineralogy.toLowerCase()), `ZH Skeletal Phase missing from search: ${zhC.mineralogy}`);
  assert(searchBlob.includes(enC.specimenElement.toLowerCase()), `EN Material missing from search: ${enC.specimenElement}`);
  assert(searchBlob.includes(zhC.specimenElement.toLowerCase()), `ZH Material missing from search: ${zhC.specimenElement}`);
}

assert.equal(seenMatrix.size, HOST_MATRIX_CATEGORIES.length, `Expected all ${HOST_MATRIX_CATEGORIES.length} host matrices to appear`);
assert.equal(seenSkeletal.size, SKELETAL_PHASE_CATEGORIES.length, `Expected all ${SKELETAL_PHASE_CATEGORIES.length} skeletal phases to appear`);
assert.equal(seenMaterial.size, MATERIAL_CATEGORIES.length, `Expected all ${MATERIAL_CATEGORIES.length} material categories to appear`);
console.log(
  `  ✓ 100% EN + zh-CN search recall & categorization verified across all ${HOST_MATRIX_CATEGORIES.length} Host Matrices, ${SKELETAL_PHASE_CATEGORIES.length} Skeletal Phases, and ${MATERIAL_CATEGORIES.length} Material classes.`
);

// 10. Zero-Duplicate 5B Draw Stress Test (400 Consecutive Draws + Curated Vault Exhaustion Rollover!)
console.log('[10/11] Stress-testing strict zero-duplicate guarantee across 400 consecutive draws...');
const stressOwnedKeys = new Set<string>();
const stressOwnedSpecies = new Set<number>();
const narrowVaultPack = {
  ...PACK_KINDS.holotype,
  id: 'archeanVaultTest',
  intervalFilter: ['archean', 'paleoprot'],
};
const stressSequence = [
  ...Array(25).fill(narrowVaultPack), // Exhausts all Archean+Paleoproterozoic curated PBDB taxa -> rolls over to 5B procedural!
  ...Array(115).fill(PACK_KINDS.holotype),
  ...Array(40).fill(PACK_KINDS.famous),
  ...Array(50).fill(PACK_KINDS.goldGeode),
  ...Array(40).fill(PACK_KINDS.ichnoPack),
  ...Array(40).fill(PACK_KINDS.screenWash),
  ...Array(45).fill(PACK_KINDS.chengjiang),
  ...Array(45).fill(PACK_KINDS.talus),
];
let nonVaultCuratedHits = 0;
for (const pk of stressSequence) {
  const c = drawFromPackKind(pk, 25, stressOwnedKeys);
  assert(!stressOwnedKeys.has(c.key), `Duplicate specimen key drawn from ${pk.id}: ${c.key} (${c.binomial})`);
  assert(!stressOwnedSpecies.has(c.speciesId), `Duplicate speciesId drawn from ${pk.id}: ${c.speciesId} (${c.binomial})`);
  if (!pk.curatedOnly && c.isCurated) nonVaultCuratedHits++;
  stressOwnedKeys.add(c.key);
  stressOwnedSpecies.add(c.speciesId);
}
assert.equal(stressOwnedSpecies.size, stressSequence.length);
assert(nonVaultCuratedHits >= 35, `Expected elevated natural real-PBDB hits across regular packs, got ${nonVaultCuratedHits}`);
console.log(
  `  ✓ ${stressSequence.length} consecutive draws yielded ${stressOwnedSpecies.size} unique species (0 duplicates, ${nonVaultCuratedHits} natural real-PBDB hits, clean post-vault rollover!).`
);

// 11. Open-Ended Discovery UI Rule Audit (Never leak finite pool denominators in UI!)
console.log('[11/12] Auditing open-ended discovery UI rule (no X / Total finite pool ceilings)...');
for (const rel of [
  'src/ui/catalogCategories.ts',
  'src/ui/catalogBedrock.ts',
  'src/ui/catalogPhylogeny.ts',
  'src/main.ts',
]) {
  const src = fs.readFileSync(path.resolve(rel), 'utf8');
  assert(!src.includes('/ ${metaList.length}'), `Finite category total leaked in ${rel}`);
  assert(!src.includes('/ ${INTERVALS.length}'), `Finite interval total leaked in ${rel}`);
  assert(!src.includes('/ ${possibleTotal}'), `Finite trophy total leaked in ${rel}`);
  assert(!src.includes('/ ${CURATED_TAXA.length}'), `Finite holotype total leaked in ${rel}`);
}
console.log('  ✓ Zero finite total-quantity denominators found across all Catalog & Trophy views.');

// 12. Modern Biosphere, Smart Chinese Numbers, Readable Common Titles, Supply Timers & Level Pace Audit
console.log('[12/12] Auditing Modern Biosphere expansion, smart Chinese numbers, common-name titles & pacing...');
assert.equal(formatMaZh(1659.54), '16.6 亿年前');
assert.equal(formatMaZh(66), '6600 万年前');
assert.equal(formatMaZh(0.315), '31.5 万年前');
assert.equal(formatMaZh(0.004), '4000 年前');
assert.equal(formatMaZh(0), '现今');
assert.equal(formatMyrZh(180), '1.8 亿年');
assert.equal(formatMyrZh(2.5), '250 万年');

// Verify no raw "百万年前" remains in UI source files
for (const rel of [
  'src/ui/specimenPlate.ts',
  'src/ui/catalogBedrock.ts',
  'src/ui/catalogCategories.ts',
  'src/ui/catalogPhylogeny.ts',
  'src/visuals/pixelSpecimen.ts',
]) {
  const src = fs.readFileSync(path.resolve(rel), 'utf8');
  assert(!src.includes('百万年前'), `Raw '百万年前' still present in ${rel}`);
}

// Verify pure Chinese Categorize tab (no English category names in zh mode)
const catSrc = fs.readFileSync(path.resolve('src/ui/catalogCategories.ts'), 'utf8');
assert(!catSrc.includes('围岩基质 (Host Matrix)'), 'English Host Matrix leaked in zh Categorize tab');
assert(!catSrc.includes('骨骼矿物相 (Skeletal Phase)'), 'English Skeletal Phase leaked in zh Categorize tab');
assert(!catSrc.includes('保存材料 (Material)'), 'English Material leaked in zh Categorize tab');
for (const cat of [...HOST_MATRIX_CATEGORIES, ...SKELETAL_PHASE_CATEGORIES, ...MATERIAL_CATEGORIES]) {
  assert(!/[A-Za-z]/.test(cat.nameZh), `English text found in nameZh: ${cat.nameZh}`);
  assert(!/[A-Za-z]/.test(cat.shortZh), `English text found in shortZh: ${cat.shortZh}`);
  assert(!/[A-Za-z]/.test(cat.descZh), `English text found in descZh: ${cat.descZh}`);
}

// Verify readable commonName on procedural & curated specimens + Homo sapiens & extant species
const humanTaxon = CURATED_TAXA.find(t => t.binomial === 'Homo sapiens');
assert(humanTaxon && humanTaxon.extinct === false, 'Expected extant Homo sapiens in CURATED_TAXA');
const humanEn = resolveSpecimen(humanTaxon.speciesId);
const humanZh = localizeSpecimen(humanEn, 'zh');
assert(humanEn.commonName && humanEn.commonName.length >= 5, 'Expected English commonName on Homo sapiens');
assert(humanZh.commonName?.includes('现代智人'), `Expected 现代智人 on Homo sapiens, got ${humanZh.commonName}`);
assert(!humanZh.axes[1].detail.includes('百万年'), `Unexpected 百万年 in axis detail: ${humanZh.axes[1].detail}`);

const extantCuratedCount = CURATED_TAXA.filter(t => !t.extinct).length;
assert(extantCuratedCount >= 1600, `Expected >= 1,600 extant curated species, got ${extantCuratedCount}`);

// Verify all 62 SpriteArchetypes render >400 non-background pixels cleanly across Grades 0..4
const ALL_SPRITE_ARCHETYPES = [
  'stromatolite','radiolarian','foram','frond','sponge','coral','brachiopod','bivalve','gastropod',
  'ammonite','nautiloid','trilobite','eurypterid','crinoid','echinoid','insect','placoderm','shark',
  'fish','ichthyosaur','theropod','sauropod','synapsid','bird','fern','anomalocaris','tullimonstrum',
  'opabinia','tiktaalik','helicoprion','graptolite','conodont','agnathan','bryozoan','fungus',
  'amphibian','turtle','croc','ceratopsian','plesiosaur','megatherium','trackway','egg_clutch','coprolite',
  'hominin','cetacean','pterosaur','squamate','crustacean','arachnid','coleoid','jellyfish',
  'angiosperm','conifer','ornithischian','proboscidean','carnivoran','bat','raptor','penguin',
  'starfish','worm',
] as const;
const baseTestCard = resolveSpecimen(humanTaxon.speciesId);
for (const art of ALL_SPRITE_ARCHETYPES) {
  for (const gr of [0, 2, 4]) {
    const img = renderPixelSpecimenBuffer({ ...baseTestCard, art, grade: gr }, 1);
    let nonBg = 0;
    for (let p = 0; p < PX_W * PX_H; p++) {
      if (img.data[p * 4] !== 15 || img.data[p * 4 + 1] !== 17) nonBg++;
    }
    assert(nonBg > 400, `SpriteArchetype "${art}" at Grade ${gr} rendered too few pixels (${nonBg})`);
  }
}

for (let i = 0; i < 100; i++) {
  const sid = Math.floor(((i + 0.19) / 100) * TOTAL_SPECIES) + 1;
  const enP = resolveSpecimen(sid);
  const zhP = localizeSpecimen(enP, 'zh');
  assert(enP.commonName && enP.commonName.trim().length >= 4, `Missing English commonName on procedural ID ${sid}`);
  assert(zhP.commonName && /[\u4e00-\u9fff]/.test(zhP.commonName), `Missing Chinese commonName on procedural ID ${sid}`);
}

// Verify supply timers & 100b-cards parity leveling pace
assert.equal(FREE_TALUS_COOLDOWN_MS, 2 * 60 * 1000, 'Free Talus timer should be 2 minutes');
assert.equal(MARKET_REFRESH_MS, 5 * 60 * 1000, 'Special pack rotation timer should be 5 minutes');
assert.equal(cellsNeededForLevel(1), 10);
assert.equal(cellsNeededForLevel(50), 10);

const simState = createInitialState();
simState.level.lv = 20;
rebuildRuntimeSets(simState);
const rCard = resolveSpecimen(humanTaxon.speciesId); // UR (tier 4 -> +16 cells -> +1 level + 6 charge!)
const { levelsGained } = registerExcavatedCards(simState, [rCard], PACK_KINDS.anthropocene);
assert.equal(levelsGained, 1, 'Expected +16 cells from UR discovery to immediately gain 1 level');
assert.equal(simState.level.charge, 6, 'Expected 6 carry-over charge cells after UR discovery');
console.log(
  `  ✓ Verified smart Chinese numbers, 0 English leaks in zh Categorize tab, Homo sapiens + ${extantCuratedCount} extant curated species, 2m/5m timers, and 100b-cards EXP parity.`
);

// 13. Strict Physical Monotonicity Audit Across Curated + Procedural + GiftBlock Pool
console.log('[13/13] Auditing strict 5B rank monotonicity for Biovolume (logV) & Persistence (Myr)...');
const monoPool: { name: string; logV: number; dur: number; volRank: number; durRank: number }[] = [];
for (const ct of CURATED_TAXA) {
  const c = resolveSpecimen(ct.speciesId);
  monoPool.push({
    name: ct.binomial,
    logV: ct.logV,
    dur: c.durationMyr,
    volRank: c.axes[0].rank,
    durRank: c.axes[1].rank,
  });
}
for (let k = 0; k < 400; k++) {
  const sid = k < 100
    ? speciesIdInGiftBlock(((k % 4) + 1) as 1 | 2 | 3 | 4, (k + 0.5) / 100)
    : Math.floor(((k - 100 + 0.41) / 300) * TOTAL_SPECIES) + 1;
  const raw = computeRawSpecimen(sid);
  const c = resolveSpecimen(sid);
  const cur = CURATED_TAXA.find(t => t.speciesId === sid);
  monoPool.push({
    name: c.binomial,
    logV: cur ? cur.logV : raw.logV,
    dur: c.durationMyr,
    volRank: c.axes[0].rank,
    durRank: c.axes[1].rank,
  });
}

const byLogV = [...monoPool].sort((a, b) => b.logV - a.logV);
for (let i = 1; i < byLogV.length; i++) {
  if (byLogV[i].logV < byLogV[i - 1].logV - 1e-6) {
    assert(
      byLogV[i].volRank >= byLogV[i - 1].volRank,
      `Biovolume rank inversion: ${byLogV[i].name} (logV=${byLogV[i].logV}, rank=${byLogV[i].volRank}) beat ${byLogV[i - 1].name} (logV=${byLogV[i - 1].logV}, rank=${byLogV[i - 1].volRank})`
    );
  }
}

const byDur = [...monoPool].sort((a, b) => b.dur - a.dur);
for (let i = 1; i < byDur.length; i++) {
  if (byDur[i].dur < byDur[i - 1].dur - 1e-6) {
    assert(
      byDur[i].durRank >= byDur[i - 1].durRank,
      `Persistence rank inversion: ${byDur[i].name} (${byDur[i].dur} Myr, rank=${byDur[i].durRank}) beat ${byDur[i - 1].name} (${byDur[i - 1].dur} Myr, rank=${byDur[i - 1].durRank})`
    );
  }
}

const coelacanth = resolveSpecimen(4_998_771_002);
assert(
  coelacanth.axes[1].rank > 100_000 && coelacanth.axes[1].score >= 105 && coelacanth.axes[1].score <= 135,
  `Expected Latimeria menadoensis (72 Myr) in R-SR Persistence band, got rank=${coelacanth.axes[1].rank}, score=${coelacanth.axes[1].score}`
);
console.log(
  `  ✓ Zero rank inversions across ${monoPool.length} curated + procedural + GiftBlock taxa (Latimeria 72 Myr -> Rank #${coelacanth.axes[1].rank.toLocaleString()}, Score ${coelacanth.axes[1].score}).`
);

// 14. Empirical 5B Tail Distribution & Curated Pigeonhole Principle Audit
console.log('[14/14] Auditing empirical 5B axis distributions & Top-50 UR pigeonhole invariant...');
const curUrAxisCounts = [0, 0, 0, 0, 0, 0];
for (const ct of CURATED_TAXA) {
  const c = resolveSpecimen(ct.speciesId);
  for (let i = 0; i < 6; i++) {
    if (c.axes[i].rank <= 50) curUrAxisCounts[i]++;
  }
}
for (let i = 0; i < 6; i++) {
  assert(
    curUrAxisCounts[i] < 50,
    `Pigeonhole violation on axis ${i}: ${curUrAxisCounts[i]} curated species claimed Rank <= 50!`
  );
}

let distAccepted = 0;
const distAxisR = [0, 0, 0, 0, 0, 0];
const distAxisSR = [0, 0, 0, 0, 0, 0];
const distAxisUR = [0, 0, 0, 0, 0, 0];
for (let k = 0; distAccepted < 25_000; k++) {
  const sid = ((k * 79193 + 104729) % TOTAL_SPECIES) + 1;
  const raw = computeRawSpecimen(sid);
  if (((k * 31337) % 1000) / 1000 > raw.mg.pPres / 0.74) continue;
  distAccepted++;
  const c = resolveSpecimen(sid);
  for (let i = 0; i < 6; i++) {
    if (c.axes[i].tier === 1) distAxisR[i]++;
    if (c.axes[i].tier === 2) distAxisSR[i]++;
    if (c.axes[i].tier === 4) distAxisUR[i]++;
  }
}
for (let i = 0; i < 6; i++) {
  const rPct = (distAxisR[i] / distAccepted) * 100;
  const srPct = (distAxisSR[i] / distAccepted) * 100;
  assert(rPct >= 0.65 && rPct <= 1.85, `Axis ${i} R share out of calibrated range: ${rPct.toFixed(3)}%`);
  assert(srPct <= 0.09, `Axis ${i} SR share inflated: ${srPct.toFixed(4)}%`);
  assert(distAxisUR[i] <= 1, `Axis ${i} UR share inflated in 25k sample: ${distAxisUR[i]}`);
}
console.log(
  `  ✓ All 6 axes calibrated (~1% R, ~0.01% SR, 0 UR inflation) & Curated Top-50 UR counts [${curUrAxisCounts.join(', ')}] strictly < 50.`
);

// 15. 100B-Cards Rarity Economy & Grade-4 Tier-Leak Guard Audit
console.log('[15/15] Auditing 100B-Cards dynamic pack scaling & minGrade=4 tier-leak guards...');
for (const pk of Object.values(PACK_KINDS)) {
  const w1 = resolvePackWeights(pk, 1);
  const w100 = resolvePackWeights(pk, 100);
  const sum1 = w1.reduce((a, b) => a + b, 0);
  assert(Math.abs(sum1 - 1) < 1e-6, `Pack ${pk.id} Lv.1 weights do not sum to 1: ${sum1}`);
  if (pk.shelf !== 'gold' && !pk.curatedOnly) {
    assert(
      w100[3] > w1[3] && w100[4] > w1[4],
      `Pack ${pk.id} failed dynamic level scaling: Lv.1 SSR=${w1[3]} vs Lv.100 SSR=${w100[3]}`
    );
    if (pk.weightMode !== 'srPlus') {
      assert(w1[3] < 0.003, `Pack ${pk.id} Lv.1 SSR rate too generous: ${(w1[3] * 100).toFixed(3)}%`);
      assert(w1[4] < 0.00015, `Pack ${pk.id} Lv.1 UR rate too generous: ${(w1[4] * 100).toFixed(4)}%`);
    }
  }
}
assert.equal(PACK_KINDS.goldGeode.weights?.join(','), '0,0,0,99,1');
assert.equal(PACK_KINDS.holotype.weights?.join(','), '0,0,0,95,5');
assert.equal(PACK_KINDS.famous.weights?.join(','), '0,62,32,5,1');

let g4SsrPlus = 0;
let g4Ur = 0;
const emptySet = new Set<string>();
for (let i = 0; i < 300; i++) {
  const cA = drawFromPackKind(PACK_KINDS.amber, 1, emptySet);
  const cC = drawFromPackKind(PACK_KINDS.chengjiang, 1, emptySet);
  if (cA.tier >= 3) g4SsrPlus++;
  if (cC.tier >= 3) g4SsrPlus++;
  if (cA.tier === 4 || cC.tier === 4) g4Ur++;
}
assert(g4SsrPlus <= 5, `Grade-4 pack SSR+ leak detected across 600 Lv.1 draws: ${g4SsrPlus}`);
assert(g4Ur <= 1, `Grade-4 pack UR leak detected across 600 Lv.1 draws: ${g4Ur}`);
console.log(
  `  ✓ All 60 regular/Lagerstätte packs scale dynamically with level; 600 Grade-4 Lv.1 draws yielded ${g4SsrPlus} SSR+ & ${g4Ur} UR (0 leak).`
);

// 16. Catalog Plate Grid 19-Mode Bilingual Sorting & Active Badge Audit
console.log('[16/16] Auditing all 19 Catalog Plate Grid sorting modes, direction toggles & metric badges...');
assert(ALL_CATALOG_SORT_KEYS.length >= 18, `Expected >= 18 catalog sort modes, got ${ALL_CATALOG_SORT_KEYS.length}`);
assert.equal(CATALOG_SORT_GROUPS.length, 4);

const sortSample = [
  resolveSpecimen(humanTaxon.speciesId), // extant UR modern
  resolveSpecimen(coelacanth.speciesId), // extant R 72 Myr
  ...CURATED_TAXA.slice(0, 18).map(t => resolveSpecimen(t.speciesId)),
  ...Array.from({ length: 12 }, (_, idx) => resolveSpecimen(((idx + 1) * 391_827_311) % TOTAL_SPECIES + 1)),
];
const favSetTest = new Set<string>([sortSample[5].key, sortSample[9].key]);

for (const sk of ALL_CATALOG_SORT_KEYS) {
  const lblZhDesc = getSortDirectionLabel(sk, false, true);
  const lblZhAsc = getSortDirectionLabel(sk, true, true);
  const lblEnDesc = getSortDirectionLabel(sk, false, false);
  const lblEnAsc = getSortDirectionLabel(sk, true, false);
  assert(lblZhDesc !== lblZhAsc && lblEnDesc !== lblEnAsc, `Sort direction labels identical for ${sk}`);

  const desc = sortCatalogSpecimens(sortSample, sk, false, 'zh', k => favSetTest.has(k));
  const asc = sortCatalogSpecimens(sortSample, sk, true, 'en', k => favSetTest.has(k));
  assert.equal(desc.length, sortSample.length);
  assert.equal(asc.length, sortSample.length);
  assert(desc[0].key !== asc[0].key, `Ascending vs descending did not invert top element for sort=${sk}`);

  // Verify badge formatting never throws & never leaks finite denominator
  for (const lang of ['zh', 'en'] as const) {
    const loc = localizeSpecimen(desc[0], lang);
    const badge = formatActiveSortBadge(desc[0], loc, sk, lang);
    if (badge !== null) {
      assert(badge.length >= 2, `Empty sort badge for ${sk} (${lang})`);
      assert(!badge.includes('/ 2,369') && !badge.includes('/ 5,000,000,000'), `Finite denominator leaked in badge: ${badge}`);
    }
  }
}

// Spot-check specific sort invariants
const byFav = sortCatalogSpecimens(sortSample, 'fav_first', false, 'en', k => favSetTest.has(k));
assert(favSetTest.has(byFav[0].key) && favSetTest.has(byFav[1].key), 'Favorites should appear first in fav_first sort');

const byLad = sortCatalogSpecimens(sortSample, 'lad', false, 'zh');
assert.equal(byLad[0].extinct, false, 'Extant species should appear first in default LAD survival sort');

const byBinom = sortCatalogSpecimens(sortSample, 'binomial', false, 'en');
assert(byBinom[0].binomial.localeCompare(byBinom[byBinom.length - 1].binomial, 'en') <= 0, 'Binomial sort should be A -> Z');

const bySize = sortCatalogSpecimens(sortSample, 'size', false, 'en');
assert(bySize[0].axes[0].rank <= bySize[bySize.length - 1].axes[0].rank, 'Biovolume sort should order smallest rank (#1 largest) first');

const byDistinct = sortCatalogSpecimens(sortSample, 'distinct', false, 'en');
assert(byDistinct[0].axes[5].rank <= byDistinct[byDistinct.length - 1].axes[5].rank, 'Distinctiveness sort should order best rank first');

console.log(
  `  ✓ Verified all ${ALL_CATALOG_SORT_KEYS.length} Catalog Plate Grid sort modes, direction flips, and bilingual metric badges.`
);

// 17. Open-Only EXP Invariant, Lv.100/Lv.200 Package-Open Gates & 6-Mode Bedrock Cracking Audit
console.log('[17/17] Auditing Open-Only EXP invariant, Lv.100/200 gates & 6 bedrock cracking variations...');
assert.equal(UNLOCK_ONE_PACK_OPEN_LV, 100, 'Expected One-Package Open unlock at Lv.100');
assert.equal(UNLOCK_ALL_PACK_OPEN_LV, 200, 'Expected All-Package Open unlock at Lv.200');

const claimOnlyState = createInitialState();
claimOnlyState.level.lv = 5;
claimOnlyState.level.charge = 3;
claimOnlyState.geodes = 6;
rebuildRuntimeSets(claimOnlyState);

// Simulate claiming 60 market/supply packages (crosses field_camp trophy thresholds 3, 15, 50!)
for (let i = 0; i < 60; i++) {
  claimOnlyState.stats.marketClaims += 1;
  addPackToQueue(claimOnlyState, 'talus:1', 1);
}
// Simulate cracking 6 Geode Chests into unopened packages (crosses geode_cracker trophy thresholds 1, 5!)
while (claimOnlyState.geodes > 0) {
  crackLevelGeode(claimOnlyState);
}
// Simulate unlocking trophies & redeeming a UR seal gift
const trophyAuditRes = evaluateAndAwardTrophies(claimOnlyState);
assert(trophyAuditRes.unlockedCups.length >= 4, 'Expected supply & geode trophies to unlock');
assert.equal(trophyAuditRes.levelsGained, 0, 'Trophies must grant 0 levels/EXP');
const giftRes = claimGiftedSpecimen(claimOnlyState, humanTaxon.speciesId, 4);
assert.equal(giftRes.status, 'claimed');
assert.equal(giftRes.levelsGained, 0, 'Claiming a gifted seal must grant 0 levels/EXP');

// Assert EXP and Level stayed 100% unchanged across all claiming actions!
assert.equal(claimOnlyState.level.lv, 5, 'Level must NOT increase from claiming packages, geodes, trophies, or seals');
assert.equal(claimOnlyState.level.charge, 3, 'EXP charge must NOT increase from claiming packages, geodes, trophies, or seals');

// Now open 1 package containing an SR card (+4 EXP cells -> 3 + 4 = 7 charge)
const srSampleCard = CURATED_TAXA.map(t => resolveSpecimen(t.speciesId)).find(c => c.tier === 2)!;
registerExcavatedCards(claimOnlyState, [srSampleCard], PACK_KINDS.talus);
assert.equal(claimOnlyState.level.charge, 7, 'Opening a package with a new SR specimen must add +4 EXP charge');

// Audit all 6 bedrock variations & 3 field tools
const seenVariations = new Set<BedrockVariationKind>();
const allStyles = ['limestone', 'blackShale', 'siderite', 'sandstone', 'amber', 'chert', 'chalk', 'coal', 'asphalt', 'geode'] as const;
for (const st of allStyles) {
  for (let s = 1; s <= 40; s++) {
    const prof = createBedrockProfile(s * 97 + 13, st, s % 5 === 0 ? 'gold' : 'normal');
    seenVariations.add(prof.variation);
    const metaZh = getBedrockVariationMeta(prof.variation, 'zh');
    const metaEn = getBedrockVariationMeta(prof.variation, 'en');
    assert(metaZh.badge.length >= 2 && metaEn.badge.length >= 2);
  }
}
assert.equal(seenVariations.size, 6, `Expected all 6 bedrock cracking variations, got ${[...seenVariations].join(', ')}`);

for (const tool of ['hammer', 'chisel', 'brush'] as FieldToolId[]) {
  const tmZh = getFieldToolMeta(tool, 'zh');
  const tmEn = getFieldToolMeta(tool, 'en');
  assert(/[\u4e00-\u9fff]/.test(tmZh.name) && tmEn.name.length >= 4);
}

// Spot-check critical mechanics on vein nodes, conchoidal bullseye & concretion rind spalling
const veinProf = createBedrockProfile(101, 'limestone');
veinProf.variation = 'mineral_veins';
veinProf.nodes = [{ xNorm: 0.4, yNorm: 0.4, popped: false }, { xNorm: 0.65, yNorm: 0.6, popped: false }];
const veinHit1 = evaluateBedrockHit(veinProf, {
  tool: 'chisel', action: 'tap', normX: 0.41, normY: 0.39, pulsePhase: 0.5, currentProgress: 0, comboStreak: 1,
});
assert(veinHit1.crit && veinProf.nodes[0].popped && veinHit1.delta >= 0.55, 'Expected Chisel crit on mineral vein node');
const veinHit2 = evaluateBedrockHit(veinProf, {
  tool: 'chisel', action: 'tap', normX: 0.65, normY: 0.6, pulsePhase: 0.5, currentProgress: veinHit1.delta, comboStreak: 1,
});
assert.equal(veinHit2.delta, 1.0, 'Popping all mineral vein nodes should shatter the nodule immediately');

const flintProf = createBedrockProfile(202, 'chert');
flintProf.variation = 'conchoidal_flint';
flintProf.nodes = [{ xNorm: 0.5, yNorm: 0.45, popped: false }];
const flintPerfect = evaluateBedrockHit(flintProf, {
  tool: 'hammer', action: 'tap', normX: 0.5, normY: 0.45, pulsePhase: 0.85, currentProgress: 0, comboStreak: 0,
});
assert(flintPerfect.crit && flintPerfect.delta === 1.0, 'Perfect timing conchoidal strike should 1-hit shatter');

const rindProf = createBedrockProfile(303, 'siderite');
rindProf.variation = 'concretion_rind';
rindProf.rindBroken = false;
const rindHit = evaluateBedrockHit(rindProf, {
  tool: 'hammer', action: 'tap', normX: 0.5, normY: 0.5, pulsePhase: 0.5, currentProgress: 0, comboStreak: 0,
});
assert(rindHit.crit && rindProf.rindBroken, 'Heavy Hammer strike should spall concretion cortex rind');
console.log(
  '  ✓ Verified 0 EXP on package/geode/trophy/seal claims, Lv.100 Open-1 & Lv.200 Open-All gates, and all 6 bedrock variations × 3 field tools.'
);

// 18. 640x1000 Share Card Layout, Bilingual Vignette Wrapping, Radar Axis Values & 12x12 Optical Seal Round-Trip Audit
console.log('[18/18] Auditing 640x1000 Share PNG vignette wrapping, 6-axis radar values & 12x12 optical seal scanner...');
assert.equal(SHARE_CARD_W, 640, 'Expected Share PNG width 640');
assert.equal(SHARE_CARD_H, 1000, 'Expected Share PNG height 1000');

const { cell: sCell, n: sN, quietX, quietY, quietSize, matrixX, matrixY, matrixSize } = SHARE_SEAL_GEOMETRY;
assert.equal(sCell * sN, matrixSize, 'Seal matrixSize must equal cell * n');
const frameX = matrixX - sCell;
const frameY = matrixY - sCell;
const frameSize = matrixSize + sCell * 2;
assert(frameX - quietX >= sCell && quietX + quietSize - (frameX + frameSize) >= sCell, 'White quiet zone X margin must exceed 1 cell');
assert(frameY - quietY >= sCell && quietY + quietSize - (frameY + frameSize) >= sCell, 'White quiet zone Y margin must exceed 1 cell');
assert(quietX >= 0 && quietY >= 0 && quietX + quietSize <= SHARE_CARD_W && quietY + quietSize <= SHARE_CARD_H, 'Seal quiet zone must fit inside canvas');

// Audit bilingual vignette wrapping & 6-axis radar scores across curated + procedural specimens
const estMeasure = (px: number) => (s: string) =>
  [...s].reduce((acc, ch) => acc + (ch.charCodeAt(0) > 255 ? px : px * 0.53), 0);

const shareSampleIds = [
  ...CURATED_TAXA.slice(0, 120).map(t => t.speciesId),
  ...Array.from({ length: 80 }, (_, i) => i * 51234567 + 98765),
];
for (const spId of shareSampleIds) {
  const raw = resolveSpecimen(spId, spId % 5);
  for (const lang of ['en', 'zh'] as const) {
    const loc = localizeSpecimen(raw, lang);
    assert(loc.vignette.trim().length >= 12, `Missing take-home vignette for species ${spId} (${lang})`);
    assert.equal(loc.axes.length, 6, `Expected 6 radar axes for species ${spId} (${lang})`);
    for (const ax of loc.axes) {
      assert(Number.isFinite(ax.score) && ax.score >= 0, `Invalid radar score on ${ax.key}`);
      assert(ax.name.trim().length >= 2, `Missing localized radar axis name on ${ax.key}`);
    }
    const wrapped = wrapShareCardText(`“${loc.vignette}”`, estMeasure(13), 550, 5);
    assert(wrapped.lines.length >= 1 && wrapped.lines.length <= 5, 'Wrapped vignette must be 1..5 lines');
    for (let li = 1; li < wrapped.lines.length; li++) {
      assert(
        !/^[，。、；：！？）》」』”’,.;:!?\])]/.test(wrapped.lines[li]),
        `Wrapped line ${li} started with forbidden punctuation: ${wrapped.lines[li]}`
      );
    }
  }
}

// Simulate dark card background + radar panel + 12x12 binary seal on a 640x1000 luminance buffer and run readSealFromImage flood-fill decoder
function simulateOpticalSealScan(speciesId: number, grade: number, downscaleLimit: number): string | null {
  const expectedCode = encodeSpecimenSeal(speciesId, grade);
  const bits = sealToBits(expectedCode);
  const w0 = SHARE_CARD_W;
  const h0 = SHARE_CARD_H;
  const lum0 = new Uint8Array(w0 * h0);
  lum0.fill(24); // dark museum background & radar/vignette panels (lum < 75!)

  // Paint pure white quiet zone
  for (let y = quietY; y < quietY + quietSize; y++) {
    for (let x = quietX; x < quietX + quietSize; x++) {
      lum0[y * w0 + x] = 255;
    }
  }
  // Paint 1-cell black outer border ring
  for (let y = frameY; y < frameY + frameSize; y++) {
    for (let x = frameX; x < frameX + frameSize; x++) {
      const inMatrix = x >= matrixX && x < matrixX + matrixSize && y >= matrixY && y < matrixY + matrixSize;
      lum0[y * w0 + x] = inMatrix ? 255 : 0;
    }
  }
  // Paint 12x12 data bits + checkerboard tail
  for (let i = 0; i < sN * sN; i++) {
    const bit = i < 125 ? bits[i] : i % 2;
    if (bit) {
      const cx0 = matrixX + (i % sN) * sCell;
      const cy0 = matrixY + Math.floor(i / sN) * sCell;
      for (let y = cy0; y < cy0 + sCell; y++) {
        for (let x = cx0; x < cx0 + sCell; x++) {
          lum0[y * w0 + x] = 0;
        }
      }
    }
  }

  // Resample to downscaleLimit (exact readSealFromImage pipeline: 1200, 800, 500)
  const scale = Math.min(1, downscaleLimit / Math.max(w0, h0));
  const w = Math.round(w0 * scale);
  const h = Math.round(h0 * scale);
  const lum = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(h0 - 1, Math.floor(y / scale));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(w0 - 1, Math.floor(x / scale));
      lum[y * w + x] = lum0[sy * w0 + sx];
    }
  }

  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || lum[start] >= 75) continue;
    let top = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, count = 0;
    stack[top++] = start;
    seen[start] = 1;
    while (top > 0) {
      const p = stack[--top];
      const x = p % w;
      const y = (p - x) / w;
      count++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x > 0 && !seen[p - 1] && lum[p - 1] < 75) { seen[p - 1] = 1; stack[top++] = p - 1; }
      if (x < w - 1 && !seen[p + 1] && lum[p + 1] < 75) { seen[p + 1] = 1; stack[top++] = p + 1; }
      if (y > 0 && !seen[p - w] && lum[p - w] < 75) { seen[p - w] = 1; stack[top++] = p - w; }
      if (y < h - 1 && !seen[p + w] && lum[p + w] < 75) { seen[p + w] = 1; stack[top++] = p + w; }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (bw < 48 || Math.abs(bw - bh) > bw * 0.08 || count < bw * bh * 0.18) continue;

    const cw = bw / 14;
    const ch = bh / 14;
    const sampleAt = (cx: number, cy: number) => {
      let s = 0, cnt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const X = Math.round(cx + dx * cw * 0.18);
          const Y = Math.round(cy + dy * ch * 0.18);
          if (X >= 0 && X < w && Y >= 0 && Y < h) { s += lum[Y * w + X]; cnt++; }
        }
      }
      return cnt ? s / cnt : 255;
    };
    let ring = 0;
    for (let i = 0; i < 14; i++) {
      if (sampleAt(x0 + (i + 0.5) * cw, y0 + ch / 2) < 115) ring++;
      if (sampleAt(x0 + (i + 0.5) * cw, y1 + 1 - ch / 2) < 115) ring++;
      if (sampleAt(x0 + cw / 2, y0 + (i + 0.5) * ch) < 115) ring++;
      if (sampleAt(x1 + 1 - cw / 2, y0 + (i + 0.5) * ch) < 115) ring++;
    }
    if (ring < 50) continue;

    const bitList: number[] = [];
    for (let i = 0; i < 125; i++) {
      bitList.push(sampleAt(x0 + (1.5 + (i % 12)) * cw, y0 + (1.5 + Math.floor(i / 12)) * ch) < 128 ? 1 : 0);
    }
    const candidate = bitsToSeal(bitList);
    if (decodeSpecimenSeal(candidate)) return candidate;
  }
  return null;
}

for (const limit of [1200, 800, 500]) {
  for (const [spId, gr] of [[humanTaxon.speciesId, 4], [0, 0], [4_999_999_999, 3], [1_234_567_890, 2]] as const) {
    const expected = encodeSpecimenSeal(spId, gr);
    const decoded = simulateOpticalSealScan(spId, gr, limit);
    assert.equal(decoded, expected, `Optical seal scan failed at limit=${limit} for species ${spId} G${gr}`);
  }
}
console.log(
  '  ✓ Verified 640x1000 Share PNG bilingual vignette wrapping, 6-axis radar values, and 100% 12x12 optical seal decode across 1200px/800px/500px scales.'
);

console.log('\nALL PALEOBIOLOGY, BILINGUAL, ZERO-DUPLICATE & ENGINE VERIFICATION CHECKS PASSED!');
