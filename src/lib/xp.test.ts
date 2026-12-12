import { describe, expect, it } from 'vitest'
import {
  answerXp,
  completionXp,
  dailyMultiplier,
  levelCost,
  levelFromXp,
  petSlots,
  petUnlockLevel,
  testXp,
  totalMultiplier,
  xpForLevel,
} from './xp'

describe('level curve', () => {
  it('costs 100 XP per level at first and gets a bit harder every 5 levels', () => {
    expect([1, 5, 6, 10, 11].map(levelCost)).toEqual([100, 100, 130, 130, 160])
  })

  it('never costs more than 400 XP for one level', () => {
    expect(levelCost(200)).toBe(400)
  })

  it('round-trips between XP and levels', () => {
    for (const level of [1, 2, 7, 40, 63]) {
      expect(levelFromXp(xpForLevel(level)).level).toBe(level)
      expect(levelFromXp(xpForLevel(level) - 1).level).toBe(level - 1 || 1)
    }
    expect(levelFromXp(150)).toMatchObject({ level: 2, into: 50, cost: 100, fraction: 0.5 })
  })

  it('a 50-term set (answers + completion) takes a new learner to about level 10', () => {
    let xp = 0
    for (let i = 0; i < 50; i++) xp += answerXp(true, 1, 1)
    xp += completionXp(50, xp)
    expect(levelFromXp(xp).level).toBeGreaterThanOrEqual(9)
    expect(levelFromXp(xp).level).toBeLessThanOrEqual(11)
  })
})

describe('multipliers', () => {
  it('wrong answers earn nothing', () => {
    expect(answerXp(false, 20, 10)).toBe(0)
  })

  it('10 correct in a row gives 1.1x', () => {
    expect(answerXp(true, 9, 1)).toBe(20)
    expect(answerXp(true, 10, 1)).toBe(22)
  })

  it('the daily streak stacks on top, capped at 2x', () => {
    expect(dailyMultiplier(1)).toBe(1)
    expect(dailyMultiplier(3)).toBeCloseTo(1.2)
    expect(totalMultiplier(10, 3)).toBeCloseTo(1.32)
    expect(totalMultiplier(10, 30)).toBe(2)
    expect(answerXp(true, 12, 30)).toBe(40)
  })
})

describe('bonuses', () => {
  it('finishing a set is worth one level, scaled down for small sets', () => {
    expect(completionXp(50, 0)).toBe(100)
    expect(completionXp(10, 0)).toBe(50)
    expect(completionXp(30, xpForLevel(6))).toBe(130)
  })

  it('test bonus grows with the score and the test length', () => {
    expect(testXp(50, 20, 1)).toBe(0)
    expect(testXp(100, 20, 1)).toBe(600)
    expect(testXp(90, 10, 1)).toBe(225)
    expect(testXp(100, 20, 30)).toBe(1200)
  })
})

describe('pets', () => {
  it('one pet until level 40, then one more every 5 levels', () => {
    expect([1, 39, 40, 44, 45, 50].map((l) => petSlots(l, 15))).toEqual([1, 1, 2, 2, 3, 4])
    expect(petSlots(500, 15)).toBe(15)
  })

  it('knows when each pet unlocks', () => {
    expect([1, 2, 3, 15].map(petUnlockLevel)).toEqual([1, 40, 45, 105])
    expect(petSlots(petUnlockLevel(15), 15)).toBe(15)
  })
})
