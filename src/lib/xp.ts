/**
 * XP and levels for the pet rewards system. Pure functions only, so every
 * number here is easy to tune and to test.
 *
 * - A correct answer in any activity earns XP_PER_CORRECT; a wrong one earns 0.
 * - 10+ correct answers in a row (in one session) multiply XP by 1.1, and a
 *   daily study streak adds 10% per day on top; the total multiplier is capped at 2.
 * - Finishing a set (a Learn session, a Flashcards sorting round) is worth one
 *   whole level (a share of one for sets under COMPLETION_FULL_TERMS terms).
 * - Finishing a test earns a bonus that grows with the score.
 * - Levels get a little more expensive every 5 levels, up to a cap, so it never
 *   takes long to level up.
 */

export const XP_PER_CORRECT = 20
export const SESSION_STREAK_MIN = 10
export const SESSION_STREAK_BONUS = 1.1
export const DAILY_BONUS_PER_DAY = 0.1
export const MAX_MULTIPLIER = 2

export const BASE_LEVEL_XP = 100
export const LEVEL_XP_STEP = 30
export const LEVELS_PER_STEP = 5
export const MAX_LEVEL_XP = 400

/** Sets with at least this many terms get the whole completion level. */
export const COMPLETION_FULL_TERMS = 20
/** Tests with at least this many questions get the whole test bonus. */
export const TEST_FULL_QUESTIONS = 20

/** The last level that unlocks an accessory; the first that unlocks a second pet. */
export const FIRST_EXTRA_PET_LEVEL = 40
export const LEVELS_PER_EXTRA_PET = 5

/** XP needed to go from `level` to `level + 1`. */
export function levelCost(level: number): number {
  const step = Math.floor((Math.max(1, level) - 1) / LEVELS_PER_STEP)
  return Math.min(MAX_LEVEL_XP, BASE_LEVEL_XP + LEVEL_XP_STEP * step)
}

/** Total XP needed to reach `level` from level 1. */
export function xpForLevel(level: number): number {
  let total = 0
  for (let l = 1; l < level; l++) total += levelCost(l)
  return total
}

export interface LevelInfo {
  level: number
  /** XP earned inside the current level. */
  into: number
  /** XP the current level takes in total. */
  cost: number
  /** 0..1 progress through the current level. */
  fraction: number
}

export function levelFromXp(xp: number): LevelInfo {
  let level = 1
  let rest = Math.max(0, Math.floor(xp))
  while (rest >= levelCost(level)) {
    rest -= levelCost(level)
    level++
  }
  const cost = levelCost(level)
  return { level, into: rest, cost, fraction: rest / cost }
}

/** Multiplier from the daily study streak (in days). Day 1 has no bonus. */
export function dailyMultiplier(streakDays: number): number {
  return 1 + DAILY_BONUS_PER_DAY * Math.max(0, Math.floor(streakDays) - 1)
}

/** Multiplier from correct answers in a row in this session. */
export function sessionMultiplier(inARow: number): number {
  return inARow >= SESSION_STREAK_MIN ? SESSION_STREAK_BONUS : 1
}

export function totalMultiplier(inARow: number, streakDays: number): number {
  return Math.min(MAX_MULTIPLIER, sessionMultiplier(inARow) * dailyMultiplier(streakDays))
}

/**
 * XP for one answer. `inARow` counts this answer too (so the 10th correct
 * answer in a row is the first one with the session bonus).
 */
export function answerXp(correct: boolean, inARow: number, streakDays: number): number {
  if (!correct) return 0
  return Math.round(XP_PER_CORRECT * totalMultiplier(inARow, streakDays))
}

/** XP for finishing a set of `terms` terms while at `xp` total: one level's worth. */
export function completionXp(terms: number, xp: number): number {
  if (terms <= 0) return 0
  const { cost } = levelFromXp(xp)
  return Math.round(cost * Math.min(1, terms / COMPLETION_FULL_TERMS))
}

/** Base test bonus by score; scaled by test length and multiplied like answers. */
export function testBonusBase(scorePct: number): number {
  if (scorePct >= 100) return 600
  if (scorePct >= 90) return 450
  if (scorePct >= 75) return 250
  if (scorePct >= 60) return 100
  return 0
}

export function testXp(scorePct: number, questions: number, streakDays: number): number {
  if (questions <= 0) return 0
  const scale = Math.min(1, questions / TEST_FULL_QUESTIONS)
  return Math.round(testBonusBase(scorePct) * scale * Math.min(MAX_MULTIPLIER, dailyMultiplier(streakDays)))
}

/** How many pets someone at `level` may own: 1, then one more at 40 and every 5 levels after. */
export function petSlots(level: number, maxPets: number): number {
  const extra = level >= FIRST_EXTRA_PET_LEVEL ? 1 + Math.floor((level - FIRST_EXTRA_PET_LEVEL) / LEVELS_PER_EXTRA_PET) : 0
  return Math.min(maxPets, 1 + extra)
}

/** The level at which pet number `n` (1-based) unlocks. */
export function petUnlockLevel(n: number): number {
  return n <= 1 ? 1 : FIRST_EXTRA_PET_LEVEL + (n - 2) * LEVELS_PER_EXTRA_PET
}
