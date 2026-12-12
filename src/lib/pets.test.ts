import { describe, expect, it } from 'vitest'
import { toRewards } from '../data/mappers'
import { ACCESSORIES, ALL_STYLES, accessoryForLevel, MAX_PETS, SLOT_ORDER, SPECIES } from './pets'

describe('pet catalog', () => {
  it('has 5 species with 3 looks each', () => {
    expect(SPECIES.map((s) => s.styles.length)).toEqual([3, 3, 3, 3, 3])
    expect(new Set(ALL_STYLES.map((s) => s.id)).size).toBe(15)
    expect(MAX_PETS).toBe(15)
  })

  it('unlocks exactly one accessory per level from 2 to 40', () => {
    expect(ACCESSORIES).toHaveLength(39)
    for (let level = 2; level <= 40; level++) expect(accessoryForLevel(level)).toBeDefined()
    expect(accessoryForLevel(1)).toBeUndefined()
    expect(accessoryForLevel(41)).toBeUndefined()
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBe(39)
  })

  it('puts every accessory in a known slot', () => {
    for (const a of ACCESSORIES) expect(SLOT_ORDER).toContain(a.slot)
  })
})

describe('toRewards', () => {
  it('defaults for profiles from before pets existed', () => {
    expect(toRewards(undefined)).toEqual({ xp: 0, pets: [], activePetId: null, introSeen: false })
  })

  it('keeps valid pets and falls back to the first pet when the active one is gone', () => {
    const r = toRewards({
      xp: 250,
      pets: [{ id: 'a', styleId: 'cat-ginger', name: 'Mo', adoptedAt: 1, equipped: { head: 'cap', eyes: 3 } }, { bad: true }],
      activePetId: 'missing',
      introSeen: true,
    })
    expect(r.pets).toEqual([{ id: 'a', styleId: 'cat-ginger', name: 'Mo', adoptedAt: 1, equipped: { head: 'cap' } }])
    expect(r.activePetId).toBe('a')
    expect(r.xp).toBe(250)
  })
})
