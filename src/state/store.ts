import type { SpecimenCard } from '../data/types.ts';
import { cryptoUniform, weightedPick } from '../engine/bigintRNG.ts';
import { loadSpecimenByKey } from '../engine/generator.ts';
import { LEVEL_CELLS, LEVEL_CHARGE, PACK_KINDS, parsePackKey, type PackKindDef, type ShelfTier } from '../engine/packs.ts';

export const SAVE_STORAGE_KEY = 'strata_save_v1';
export const MARKET_REFRESH_MS = 5 * 60 * 1000; // 5 minutes
export const FREE_TALUS_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes
export const DAILY_GIFT_LIMIT = 3;
export const UNLOCK_ONE_PACK_OPEN_LV = 100;
export const UNLOCK_ALL_PACK_OPEN_LV = 200;

export interface MarketSlot {
  packKey: string;
  claimed: boolean;
}

export interface PlayerStats {
  nodulesSplit: number;
  specimensDrawn: number;
  batchSplits: number;
  goldNodulesOpened: number;
  lagerNodulesOpened: number;
  geodesCracked: number;
  hotStreak: number;
  hotMax: number;
  dryStreak: number;
  dryMax: number;
  nightDraws: number;
  dawnDraws: number;
  dayStreak: number;
  lastDay: string;
  marketClaims: number;
  sharesExported: number;
  giftsClaimed: number;
  dailyGiftDate: string;
  dailyGiftCount: number;
  openedPackIds: string[];
}

export interface GameState {
  version: 1;
  lang: 'zh' | 'en';
  theme: 'dark' | 'light';
  muted: boolean;
  packs: Record<string, number>;
  selectedPackKey: string;
  collected: string[];
  favorites: string[];
  giftedKeys: string[];
  eponyms: Record<string, string>;
  level: {
    lv: number;
    charge: number;
    tints: number[];
  };
  geodes: number;
  holotypeClaimedMilestone: number; // highest 10*k level claimed
  claimedTrophies: Record<string, number>;
  stats: PlayerStats;
  market: {
    slotEpoch: number;
    slots: MarketSlot[];
    lastTalusClaimMs: number;
  };
}

// Calibrated for 8 slots every 5 min (96 slots/hr): 1% Gold = 0.96 Gold packs/hr (exact 1:1 parity with 100B Cards' 6 slots / 15 min @ 4%)
const SHELF_WEIGHTS: [number, ShelfTier][] = [
  [72, 'normal'],
  [20, 'blue'],
  [7, 'purple'],
  [1, 'gold'],
];

const PACKS_BY_SHELF: Record<ShelfTier, PackKindDef[]> = {
  normal: [],
  blue: [],
  purple: [],
  gold: [],
};

for (const pk of Object.values(PACK_KINDS)) {
  PACKS_BY_SHELF[pk.shelf].push(pk);
}

export function todayStamp(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const MARKET_SLOT_COUNT = 8;

export function rollMarketSlots(): MarketSlot[] {
  const slots: MarketSlot[] = [];
  const usedIds = new Set<string>();
  for (let i = 0; i < MARKET_SLOT_COUNT; i++) {
    const shelf = weightedPick(SHELF_WEIGHTS, cryptoUniform);
    const pool = PACKS_BY_SHELF[shelf].filter(k => k.id !== 'talus' && !usedIds.has(k.id));
    const chosen = pool.length > 0
      ? pool[Math.floor(cryptoUniform() * pool.length)]
      : PACKS_BY_SHELF[shelf][Math.floor(cryptoUniform() * PACKS_BY_SHELF[shelf].length)];
    usedIds.add(chosen.id);
    slots.push({
      packKey: `${chosen.id}:${chosen.defaultCards}`,
      claimed: false,
    });
  }
  return slots;
}

export function createInitialState(): GameState {
  const epoch = Math.floor(Date.now() / MARKET_REFRESH_MS);
  return {
    version: 1,
    lang: 'zh',
    theme: 'dark',
    muted: false,
    packs: {
      'talus:1': 8,
      'trilobites:3': 1,
      'paleobot:3': 1,
      'holoceneSubfossil:3': 1,
      'amber:2': 1,
    },
    selectedPackKey: 'talus:1',
    collected: [],
    favorites: [],
    giftedKeys: [],
    eponyms: {},
    level: {
      lv: 1,
      charge: 0,
      tints: [],
    },
    geodes: 0,
    holotypeClaimedMilestone: 0,
    claimedTrophies: {},
    stats: {
      nodulesSplit: 0,
      specimensDrawn: 0,
      batchSplits: 0,
      goldNodulesOpened: 0,
      lagerNodulesOpened: 0,
      geodesCracked: 0,
      hotStreak: 0,
      hotMax: 0,
      dryStreak: 0,
      dryMax: 0,
      nightDraws: 0,
      dawnDraws: 0,
      dayStreak: 1,
      lastDay: todayStamp(),
      marketClaims: 0,
      sharesExported: 0,
      giftsClaimed: 0,
      dailyGiftDate: todayStamp(),
      dailyGiftCount: 0,
      openedPackIds: [],
    },
    market: {
      slotEpoch: epoch,
      slots: rollMarketSlots(),
      lastTalusClaimMs: 0,
    },
  };
}

// Runtime decoded card cache so Binder & Trophies run in sub-millisecond time
const cardCache = new Map<string, SpecimenCard>();
let ownedKeySet = new Set<string>();
let favoriteKeySet = new Set<string>();

export function rebuildRuntimeSets(state: GameState): void {
  ownedKeySet = new Set(state.collected);
  favoriteKeySet = new Set(state.favorites);
}

export function getOwnedSet(): Set<string> {
  return ownedKeySet;
}

export function isFavoriteKey(key: string): boolean {
  return favoriteKeySet.has(key);
}

export function getCachedSpecimen(key: string, state: GameState): SpecimenCard | null {
  const epo = state.eponyms[key];
  const cached = cardCache.get(key);
  if (cached && (!epo || cached.authority.includes(epo))) {
    return cached;
  }
  const loaded = loadSpecimenByKey(key, state.eponyms);
  if (loaded) cardCache.set(key, loaded);
  return loaded;
}

export function getAllCollectedSpecimens(state: GameState): SpecimenCard[] {
  const out: SpecimenCard[] = [];
  for (const key of state.collected) {
    const c = getCachedSpecimen(key, state);
    if (c) out.push(c);
  }
  return out;
}

export function loadGameState(): GameState {
  const fallback = createInitialState();
  if (typeof localStorage === 'undefined') {
    rebuildRuntimeSets(fallback);
    return fallback;
  }
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      rebuildRuntimeSets(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const merged: GameState = {
      ...fallback,
      ...parsed,
      lang: parsed.lang === 'en' ? 'en' : 'zh',
      packs: { ...(parsed.packs ?? fallback.packs) },
      level: { ...fallback.level, ...(parsed.level ?? {}) },
      stats: { ...fallback.stats, ...(parsed.stats ?? {}) },
      market: { ...fallback.market, ...(parsed.market ?? {}) },
      claimedTrophies: { ...(parsed.claimedTrophies ?? {}) },
      eponyms: { ...(parsed.eponyms ?? {}) },
      collected: Array.isArray(parsed.collected) ? parsed.collected : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      giftedKeys: Array.isArray(parsed.giftedKeys) ? parsed.giftedKeys : [],
    };
    if (merged.level.charge >= LEVEL_CELLS) {
      const carryLv = Math.floor(merged.level.charge / LEVEL_CELLS);
      merged.level.charge %= LEVEL_CELLS;
      merged.level.lv += carryLv;
      merged.geodes += carryLv;
    }
    ensureValidSelectedPack(merged);
    rebuildRuntimeSets(merged);
    return merged;
  } catch {
    rebuildRuntimeSets(fallback);
    return fallback;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function ensureValidSelectedPack(state: GameState): void {
  if ((state.packs[state.selectedPackKey] ?? 0) > 0) return;
  const available = Object.entries(state.packs).find(([, qty]) => qty > 0);
  if (available) {
    state.selectedPackKey = available[0];
  } else {
    state.selectedPackKey = 'talus:1';
  }
}

export function addPackToQueue(state: GameState, packKey: string, qty = 1): void {
  if (qty <= 0) return;
  state.packs[packKey] = (state.packs[packKey] ?? 0) + qty;
  if ((state.packs[state.selectedPackKey] ?? 0) <= 0) {
    state.selectedPackKey = packKey;
  }
}

export function consumePackFromQueue(state: GameState, packKey: string, qty = 1): boolean {
  const cur = state.packs[packKey] ?? 0;
  if (cur < qty) return false;
  if (cur === qty) {
    delete state.packs[packKey];
  } else {
    state.packs[packKey] = cur - qty;
  }
  ensureValidSelectedPack(state);
  return true;
}

export function totalQueuedNodules(state: GameState): number {
  let sum = 0;
  for (const qty of Object.values(state.packs)) {
    if (qty > 0) sum += qty;
  }
  return sum;
}

export function talusSingleCount(state: GameState): number {
  return state.packs['talus:1'] ?? 0;
}

export function cellsNeededForLevel(_lv: number): number {
  return LEVEL_CELLS; // Flat 10 cells per level across all levels (matching 100 Billion Cards)
}

export function addExpCharge(state: GameState, cells: number, tint: number): number {
  let levelsGained = 0;
  for (let i = 0; i < cells; i++) {
    const needed = cellsNeededForLevel(state.level.lv);
    state.level.tints.push(tint);
    if (state.level.tints.length > LEVEL_CELLS) {
      state.level.tints.shift();
    }
    state.level.charge += 1;
    if (state.level.charge >= needed) {
      state.level.charge -= needed;
      state.level.lv += 1;
      state.geodes += 1;
      levelsGained += 1;
      state.level.tints = [];
    }
  }
  return levelsGained;
}

export function updateDailyStreak(state: GameState, now = new Date()): void {
  const today = todayStamp(now);
  if (state.stats.lastDay === today) return;
  const prev = new Date(`${state.stats.lastDay}T00:00:00`);
  const curr = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
  state.stats.dayStreak = diffDays === 1 ? state.stats.dayStreak + 1 : 1;
  state.stats.lastDay = today;
}

export function registerExcavatedCards(
  state: GameState,
  cards: SpecimenCard[],
  packKind: PackKindDef,
  nodulesConsumed = 1,
  isBatch = false,
  eponymAuthor?: string
): { newKeys: Set<string>; levelsGained: number } {
  updateDailyStreak(state);
  const now = new Date();
  const hr = now.getHours();

  state.stats.nodulesSplit += nodulesConsumed;
  if (isBatch) state.stats.batchSplits += 1;
  if (packKind.shelf === 'gold') state.stats.goldNodulesOpened += nodulesConsumed;
  if ((packKind.minGrade ?? 0) >= 3 || packKind.amberMode) {
    state.stats.lagerNodulesOpened += nodulesConsumed;
  }
  if (!state.stats.openedPackIds.includes(packKind.id)) {
    state.stats.openedPackIds.push(packKind.id);
  }

  const newKeys = new Set<string>();
  let levelsGained = 0;

  for (const card of cards) {
    state.stats.specimensDrawn += 1;
    if (hr >= 0 && hr < 5) state.stats.nightDraws += 1;
    if (hr >= 5 && hr < 8) state.stats.dawnDraws += 1;

    if (card.tier >= 1) {
      state.stats.hotStreak += 1;
      state.stats.dryStreak = 0;
      if (state.stats.hotStreak > state.stats.hotMax) state.stats.hotMax = state.stats.hotStreak;
    } else {
      state.stats.dryStreak += 1;
      state.stats.hotStreak = 0;
      if (state.stats.dryStreak > state.stats.dryMax) state.stats.dryMax = state.stats.dryStreak;
    }

    if (eponymAuthor && card.isEponymous) {
      state.eponyms[card.key] = eponymAuthor;
    }
    cardCache.set(card.key, card);

    if (!ownedKeySet.has(card.key)) {
      ownedKeySet.add(card.key);
      state.collected.push(card.key);
      newKeys.add(card.key);
      // Full rarity-scaled discovery charge [1, 2, 4, 8, 16] matching 100 Billion Cards
      const bonusCells = LEVEL_CHARGE[card.tier] ?? 1;
      levelsGained += addExpCharge(state, bonusCells, card.tier);
    } else if (card.tier >= 2) {
      levelsGained += addExpCharge(state, 1, card.tier);
    }
  }

  return { newKeys, levelsGained };
}

export function toggleFavoriteSpecimen(state: GameState, key: string): boolean {
  if (favoriteKeySet.has(key)) {
    favoriteKeySet.delete(key);
    state.favorites = state.favorites.filter(k => k !== key);
    return false;
  }
  favoriteKeySet.add(key);
  state.favorites.push(key);
  return true;
}

export function refreshMarketIfNeeded(state: GameState, nowMs = Date.now()): boolean {
  const epoch = Math.floor(nowMs / MARKET_REFRESH_MS);
  if (state.market.slotEpoch !== epoch || state.market.slots.length !== MARKET_SLOT_COUNT) {
    state.market.slotEpoch = epoch;
    state.market.slots = rollMarketSlots();
    return true;
  }
  return false;
}

export function hasMarketReadyClaim(state: GameState, nowMs = Date.now()): boolean {
  if (state.level.lv < 2) return false;
  refreshMarketIfNeeded(state, nowMs);
  if (nowMs - state.market.lastTalusClaimMs >= FREE_TALUS_COOLDOWN_MS) return true;
  if (Math.floor(state.level.lv / 10) * 10 > state.holotypeClaimedMilestone && state.level.lv >= 10) return true;
  return state.market.slots.some(s => !s.claimed);
}

export function crackLevelGeode(state: GameState): { packKey: string; kind: PackKindDef; count: number } | null {
  if (state.geodes <= 0) return null;
  state.geodes -= 1;
  state.stats.geodesCracked += 1;

  const u = cryptoUniform();
  let packKey = 'talus:3';
  if (u < 0.62) {
    packKey = 'talus:3';
  } else if (u < 0.82) {
    const pool = PACKS_BY_SHELF.normal.filter(p => p.id !== 'talus');
    const pk = pool[Math.floor(cryptoUniform() * pool.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else if (u < 0.935) {
    const pk = PACKS_BY_SHELF.blue[Math.floor(cryptoUniform() * PACKS_BY_SHELF.blue.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else if (u < 0.985) {
    const pk = PACKS_BY_SHELF.purple[Math.floor(cryptoUniform() * PACKS_BY_SHELF.purple.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else {
    const pk = PACKS_BY_SHELF.gold[Math.floor(cryptoUniform() * PACKS_BY_SHELF.gold.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  }

  addPackToQueue(state, packKey, 1);
  const { kind, count } = parsePackKey(packKey);
  return { packKey, kind, count };
}

export function canClaimDailyGift(state: GameState, now = new Date()): { ok: boolean; remaining: number } {
  const today = todayStamp(now);
  if (state.stats.dailyGiftDate !== today) {
    state.stats.dailyGiftDate = today;
    state.stats.dailyGiftCount = 0;
  }
  const remaining = Math.max(0, DAILY_GIFT_LIMIT - state.stats.dailyGiftCount);
  return { ok: remaining > 0, remaining };
}

export function claimGiftedSpecimen(
  state: GameState,
  speciesId: number,
  grade: number
): { status: 'claimed' | 'duplicate' | 'limit_reached' | 'invalid'; card?: SpecimenCard; levelsGained?: number } {
  const check = canClaimDailyGift(state);
  if (!check.ok) return { status: 'limit_reached' };

  const key = `${speciesId}:${grade}`;
  const card = loadSpecimenByKey(key, state.eponyms);
  if (!card) return { status: 'invalid' };

  if (ownedKeySet.has(key)) {
    return { status: 'duplicate', card };
  }

  state.stats.dailyGiftCount += 1;
  state.stats.giftsClaimed += 1;
  ownedKeySet.add(key);
  state.collected.push(key);
  if (!state.giftedKeys.includes(key)) state.giftedKeys.push(key);
  cardCache.set(key, card);
  // EXP increases strictly when opening rock packages, never when claiming gifts/packages
  return { status: 'claimed', card, levelsGained: 0 };
}

// UTF-8 safe portable Save Code (`STRATA1:<base64>`) + raw JSON parser for Export / Import
export function encodeSaveCode(state: GameState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return `STRATA1:${btoa(bin)}`;
}

export function decodeSaveString(rawInput: string): Partial<GameState> | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  try {
    let jsonStr = trimmed;
    if (trimmed.startsWith('STRATA1:')) {
      const b64 = trimmed.slice('STRATA1:'.length).replace(/\s+/g, '');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      jsonStr = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonStr) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.collected)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
