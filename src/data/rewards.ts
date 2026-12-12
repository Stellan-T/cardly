/**
 * XP and pets, stored on the profile doc (users/{uid}.rewards).
 *
 * XP is added with increment() so two devices studying at once both count.
 * Like progress, XP is batched: it shows up instantly (pending XP is added to
 * the profile's XP in useTotalXp) and is written at most every 2 seconds, plus
 * when the page is hidden.
 */
import { increment, updateDoc } from 'firebase/firestore'
import { create } from 'zustand'
import type { OwnedPet, Rewards } from '../types'
import { newId, userRef } from './paths'
import { track } from './sync'

const FLUSH_MS = 2000

interface PendingXp {
  uid: string | null
  amount: number
}

export const usePendingXp = create<PendingXp>(() => ({ uid: null, amount: 0 }))

let timer: ReturnType<typeof setTimeout> | null = null

export function flushXp() {
  if (timer) clearTimeout(timer)
  timer = null
  const { uid, amount } = usePendingXp.getState()
  if (!uid || amount <= 0) return
  // The profile snapshot reflects the increment right away (latency compensation),
  // so the pending amount can be cleared in the same tick.
  usePendingXp.setState({ amount: 0 })
  void track(updateDoc(userRef(uid), { 'rewards.xp': increment(amount) }), 'save XP')
}

/** Adds XP for the signed-in user (batched). */
export function addXp(uid: string, amount: number) {
  if (amount <= 0) return
  const s = usePendingXp.getState()
  if (s.uid && s.uid !== uid) flushXp()
  usePendingXp.setState((p) => ({ uid, amount: (p.uid === uid ? p.amount : 0) + Math.round(amount) }))
  timer ??= setTimeout(flushXp, FLUSH_MS)
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushXp()
  })
  window.addEventListener('pagehide', flushXp)
}

function savePets(uid: string, pets: OwnedPet[], extra: Record<string, unknown> = {}) {
  return track(updateDoc(userRef(uid), { 'rewards.pets': pets, ...extra }), 'save pets')
}

/** Adopts a pet and makes it the active one. Returns its id. */
export function adoptPet(uid: string, rewards: Rewards, styleId: string, name: string): string {
  const pet: OwnedPet = { id: newId(), styleId, name: name.trim().slice(0, 30) || 'Buddy', adoptedAt: Date.now(), equipped: {} }
  void savePets(uid, [...rewards.pets, pet], { 'rewards.activePetId': pet.id, 'rewards.introSeen': true })
  return pet.id
}

export function setActivePet(uid: string, petId: string) {
  void track(updateDoc(userRef(uid), { 'rewards.activePetId': petId }), 'switch pet')
}

export function renamePet(uid: string, rewards: Rewards, petId: string, name: string) {
  const clean = name.trim().slice(0, 30)
  if (!clean) return
  void savePets(
    uid,
    rewards.pets.map((p) => (p.id === petId ? { ...p, name: clean } : p)),
  )
}

/** Puts an accessory on (itemId) or takes the slot's accessory off (null). */
export function equip(uid: string, rewards: Rewards, petId: string, slot: string, itemId: string | null) {
  void savePets(
    uid,
    rewards.pets.map((p) => {
      if (p.id !== petId) return p
      const equipped = { ...p.equipped }
      if (itemId) equipped[slot] = itemId
      else delete equipped[slot]
      return { ...p, equipped }
    }),
  )
}

export function clearOutfit(uid: string, rewards: Rewards, petId: string) {
  void savePets(
    uid,
    rewards.pets.map((p) => (p.id === petId ? { ...p, equipped: {} } : p)),
  )
}

export function markRewardsIntroSeen(uid: string) {
  void track(updateDoc(userRef(uid), { 'rewards.introSeen': true }), 'save')
}
