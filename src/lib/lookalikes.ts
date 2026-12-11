/**
 * "Lookalikes": cards in the same set that are easily confused with each
 * other. Multiple-choice questions prefer them as wrong options, so the
 * choices are close to the right answer instead of random.
 *
 * Links are stored on both cards (A lists B and B lists A), but are also read
 * both ways so a one-sided link still works. Ids of deleted cards are ignored.
 */
import type { Card } from '../types'

/** Chance that each linked lookalike is used as a wrong option in one question. */
export const LOOKALIKE_CHANCE = 0.75
/** At most this many lookalikes per card (matches firestore.rules). */
export const MAX_LOOKALIKES = 50

type Linkable = Pick<Card, 'id' | 'lookalikes'>

/** Ids of the cards in `pool` linked to `card` either way (never the card itself). */
export function lookalikeIds(card: Linkable, pool: readonly Linkable[]): Set<string> {
  const ids = new Set<string>()
  const own = new Set(card.lookalikes ?? [])
  for (const other of pool) {
    if (other.id === card.id) continue
    if (own.has(other.id) || other.lookalikes?.includes(card.id)) ids.add(other.id)
  }
  return ids
}

const without = (list: readonly string[] | undefined, id: string) => {
  const next = (list ?? []).filter((x) => x !== id)
  return next.length ? next : undefined
}

/** Links (or unlinks) two cards on both sides. Returns new card objects only where something changed. */
export function setLookalike<T extends Linkable>(cards: readonly T[], aId: string, bId: string, linked: boolean): T[] {
  if (aId === bId) return [...cards]
  return cards.map((c) => {
    const other = c.id === aId ? bId : c.id === bId ? aId : null
    if (!other) return c
    const has = c.lookalikes?.includes(other) ?? false
    if (has === linked) return c
    if (!linked) return { ...c, lookalikes: without(c.lookalikes, other) }
    if ((c.lookalikes?.length ?? 0) >= MAX_LOOKALIKES) return c
    return { ...c, lookalikes: [...(c.lookalikes ?? []), other] }
  })
}

/** Drops links to cards that are no longer in `cards` (e.g. after a delete). */
export function pruneLookalikes<T extends Linkable>(cards: readonly T[]): T[] {
  const ids = new Set(cards.map((c) => c.id))
  return cards.map((c) => {
    if (!c.lookalikes?.length) return c
    const kept = c.lookalikes.filter((id) => ids.has(id) && id !== c.id)
    if (kept.length === c.lookalikes.length) return c
    return { ...c, lookalikes: kept.length ? kept : undefined }
  })
}

/**
 * Gives every card a new id (for copies of a set) and points lookalike links
 * at the new ids; links to cards outside `cards` are dropped.
 */
export function withFreshIds<T extends { id?: string; lookalikes?: string[] }>(
  cards: readonly T[],
  makeId: () => string,
): (T & { id: string })[] {
  const ids = new Map<string, string>()
  const fresh = cards.map((c) => {
    const id = makeId()
    if (c.id) ids.set(c.id, id)
    return id
  })
  return cards.map((c, i) => {
    const lookalikes = (c.lookalikes ?? []).flatMap((old) => {
      const id = ids.get(old)
      return id && id !== fresh[i] ? [id] : []
    })
    return { ...c, id: fresh[i], lookalikes: lookalikes.length ? lookalikes : undefined }
  })
}

/** Every card's lookalike ids, both ways, limited to cards in `cards` (for listing many cards at once). */
export function lookalikeMap(cards: readonly Linkable[]): Map<string, string[]> {
  const ids = new Set(cards.map((c) => c.id))
  const map = new Map<string, Set<string>>()
  const add = (a: string, b: string) => {
    if (a === b || !ids.has(a) || !ids.has(b)) return
    if (!map.has(a)) map.set(a, new Set())
    map.get(a)!.add(b)
  }
  for (const c of cards) {
    for (const other of c.lookalikes ?? []) {
      add(c.id, other)
      add(other, c.id)
    }
  }
  return new Map([...map].map(([id, set]) => [id, [...set]]))
}
