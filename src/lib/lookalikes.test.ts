import { describe, expect, it } from 'vitest'
import type { Card } from '../types'
import { lookalikeIds, MAX_LOOKALIKES, pruneLookalikes, setLookalike, withFreshIds } from './lookalikes'
import { buildMultipleChoice, buildTrueFalse, pickDistractors } from './questions'
import { createRng, type Rng } from './random'
import { generateTest } from './testGen'

const card = (id: string, term: string, definition: string, lookalikes?: string[]): Card => ({
  id,
  term,
  definition,
  order: 0,
  starred: false,
  lookalikes,
})

/** 20 unrelated cards plus three confusable ones linked to `x`. */
const pool = (): Card[] => [
  card('x', 'affect', 'to influence', ['y', 'z']),
  card('y', 'effect', 'a result'),
  card('z', 'effecting', 'bringing about'),
  card('w', 'affection', 'fondness', ['x']), // linked from the other side only
  ...Array.from({ length: 20 }, (_, i) => card(`r${i}`, `random${i}`, `meaning ${i}`)),
]

/** An Rng that replays `values` (then 0.5 forever). */
const scripted = (values: number[]): Rng => {
  let i = 0
  return () => (i < values.length ? values[i++] : 0.5)
}

describe('lookalikeIds', () => {
  it('reads links both ways and never includes the card itself', () => {
    const cards = pool()
    expect([...lookalikeIds(cards[0], cards)].sort()).toEqual(['w', 'y', 'z'])
    expect([...lookalikeIds(cards[1], cards)]).toEqual(['x'])
    expect(lookalikeIds(card('x', 'a', 'b', ['x']), [card('x', 'a', 'b', ['x'])]).size).toBe(0)
  })

  it('ignores links to cards that are gone', () => {
    const c = card('a', 'one', 'uno', ['deleted', 'b'])
    expect([...lookalikeIds(c, [c, card('b', 'two', 'dos')])]).toEqual(['b'])
  })
})

describe('pickDistractors with lookalikes', () => {
  it('always uses every lookalike when the chance is 1', () => {
    for (let seed = 0; seed < 30; seed++) {
      const cards = pool()
      const d = pickDistractors(cards[0], cards, 'term', 3, createRng(seed), 1)
      expect(d.map((c) => c.cardId).sort()).toEqual(['w', 'y', 'z'])
    }
  })

  it('matches the side being asked', () => {
    const cards = pool()
    const d = pickDistractors(cards[0], cards, 'definition', 3, createRng(1), 1)
    expect(d.map((c) => c.text).sort()).toEqual(['a result', 'bringing about', 'fondness'])
  })

  it('never uses a lookalike when the chance is 0 (unless nothing else is left)', () => {
    for (let seed = 0; seed < 30; seed++) {
      const cards = pool()
      const d = pickDistractors(cards[0], cards, 'term', 3, createRng(seed), 0)
      expect(d).toHaveLength(3)
      expect(d.some((c) => ['w', 'y', 'z'].includes(c.cardId))).toBe(false)
    }
    const tiny = [card('a', 'one', 'uno', ['b']), card('b', 'two', 'dos')]
    expect(pickDistractors(tiny[0], tiny, 'term', 1, createRng(1), 0).map((c) => c.cardId)).toEqual(['b'])
  })

  it('includes each lookalike with the given chance', () => {
    // Shuffle of [y, z, w] consumes 2 values, then one coin per lookalike: keep, skip, keep.
    const cards = pool()
    const d = pickDistractors(cards[0], cards, 'term', 3, scripted([0.9, 0.9, 0.1, 0.8, 0.2]), 0.75)
    expect(d).toHaveLength(3)
    expect(d.filter((c) => ['w', 'y', 'z'].includes(c.cardId))).toHaveLength(2)
    expect(d.slice(0, 2).every((c) => ['w', 'y', 'z'].includes(c.cardId))).toBe(true)
  })

  it('shows each lookalike roughly 75% of the time by default', () => {
    const cards = pool()
    const rng = createRng(42)
    const runs = 4000
    let hits = 0
    for (let i = 0; i < runs; i++) {
      // One wrong slot per lookalike, so none is crowded out.
      if (pickDistractors(cards[1], cards, 'term', 3, rng).some((c) => c.cardId === 'x')) hits++
    }
    expect(hits / runs).toBeGreaterThan(0.7)
    expect(hits / runs).toBeLessThan(0.8)
  })

  it('fills the remaining slots with other cards', () => {
    const cards = pool()
    const d = pickDistractors(cards[1], cards, 'term', 3, createRng(3), 1)
    expect(d[0].cardId).toBe('x')
    expect(d).toHaveLength(3)
    expect(new Set(d.map((c) => c.cardId)).size).toBe(3)
  })

  it('caps lookalikes at the number of wrong slots', () => {
    const cards = pool()
    expect(pickDistractors(cards[0], cards, 'term', 2, createRng(5), 1)).toHaveLength(2)
  })

  it('skips lookalikes whose text is blank or the same as the answer', () => {
    const cards = [card('a', 'same', 'x', ['b', 'c', 'd']), card('b', 'Same', 'y'), card('c', '', 'z'), card('d', 'other', 'w'), card('e', 'more', 'v')]
    const d = pickDistractors(cards[0], cards, 'term', 3, createRng(2), 1)
    expect(d.map((c) => c.cardId)).toEqual(['d', 'e'])
  })

  it('is unchanged for cards without lookalikes', () => {
    const cards = pool().map((c) => ({ ...c, lookalikes: undefined }))
    const a = pickDistractors(cards[5], cards, 'term', 3, createRng(9))
    const b = pickDistractors(cards[5], pool(), 'term', 3, createRng(9))
    expect(b).toEqual(a)
  })
})

describe('question builders use lookalikes', () => {
  it('multiple choice offers the lookalikes', () => {
    const cards = pool()
    const q = buildMultipleChoice(cards[0], cards, 'term', createRng(1))
    expect(q.choices).toHaveLength(4)
    expect(q.choices[q.correctIndex].cardId).toBe('x')
    expect(q.choices.filter((c) => ['w', 'y', 'z'].includes(c.cardId)).length).toBeGreaterThanOrEqual(1)
  })

  it('a false true/false pairing usually shows a lookalike', () => {
    const cards = pool()
    let falses = 0
    let lookalike = 0
    for (let seed = 0; seed < 400; seed++) {
      const q = buildTrueFalse(cards[0], cards, 'term', createRng(seed))
      if (q.isTrue) continue
      falses++
      if (['w', 'y', 'z'].includes(q.shown.cardId)) lookalike++
    }
    expect(lookalike / falses).toBeGreaterThan(0.9)
  })

  it('Test multiple choice offers the lookalikes', () => {
    const cards = pool()
    const test = generateTest([cards[0]], { types: ['mc'], count: 1, answerWith: 'term' }, 1, cards)
    const q = test.questions[0] as { type: string; choices: { cardId: string }[] }
    expect(q.type).toBe('mc')
    expect(q.choices.some((c) => ['w', 'y', 'z'].includes(c.cardId))).toBe(true)
  })
})

describe('setLookalike', () => {
  const cards = [card('a', '1', '1'), card('b', '2', '2'), card('c', '3', '3')]

  it('links and unlinks both cards', () => {
    const linked = setLookalike(cards, 'a', 'b', true)
    expect(linked[0].lookalikes).toEqual(['b'])
    expect(linked[1].lookalikes).toEqual(['a'])
    expect(linked[2]).toBe(cards[2])
    const unlinked = setLookalike(linked, 'b', 'a', false)
    expect(unlinked[0].lookalikes).toBeUndefined()
    expect(unlinked[1].lookalikes).toBeUndefined()
  })

  it('ignores self links, repeats and full lists', () => {
    expect(setLookalike(cards, 'a', 'a', true)).toEqual(cards)
    const once = setLookalike(cards, 'a', 'b', true)
    expect(setLookalike(once, 'a', 'b', true)[0]).toBe(once[0])
    const full = [card('a', '1', '1', Array.from({ length: MAX_LOOKALIKES }, (_, i) => `z${i}`)), card('b', '2', '2')]
    expect(setLookalike(full, 'a', 'b', true)[0].lookalikes).toHaveLength(MAX_LOOKALIKES)
  })
})

describe('pruneLookalikes', () => {
  it('drops links to deleted cards', () => {
    const cards = [card('a', '1', '1', ['b', 'gone']), card('b', '2', '2', ['a'])]
    const pruned = pruneLookalikes(cards)
    expect(pruned[0].lookalikes).toEqual(['b'])
    expect(pruned[1]).toBe(cards[1])
    expect(pruneLookalikes([card('a', '1', '1', ['gone'])])[0].lookalikes).toBeUndefined()
  })
})

describe('withFreshIds', () => {
  it('gives copies new ids and keeps links between them', () => {
    let n = 0
    const input: { id?: string; term: string; lookalikes?: string[] }[] = [
      card('a', '1', '1', ['b', 'gone']),
      card('b', '2', '2', ['a']),
      { term: 'new' },
    ]
    const out = withFreshIds(input, () => `n${n++}`)
    expect(out.map((c) => c.id)).toEqual(['n0', 'n1', 'n2'])
    expect(out[0].lookalikes).toEqual(['n1'])
    expect(out[1].lookalikes).toEqual(['n0'])
    expect(out[2].lookalikes).toBeUndefined()
  })
})
