/** Hooks for XP: the live total, and the award helpers every study activity uses. */
import { useCallback, useMemo, useRef } from 'react'
import { addXp, usePendingXp } from '../../data/rewards'
import { displayStreak } from '../../data/user'
import { answerXp, completionXp, levelFromXp, testXp } from '../../lib/xp'
import { useAuth } from '../auth/AuthProvider'

/** The user's XP including XP earned in the last seconds that hasn't been written yet. */
export function useTotalXp(): number {
  const { uid, profile } = useAuth()
  const pending = usePendingXp((s) => (s.uid === uid ? s.amount : 0))
  return profile.rewards.xp + pending
}

export function useLevel() {
  const xp = useTotalXp()
  return useMemo(() => ({ xp, ...levelFromXp(xp) }), [xp])
}

/**
 * XP for one study session. `answer()` after every graded answer (it tracks the
 * correct-in-a-row count for the session bonus), `complete()` after finishing
 * a whole set, `test()` after submitting a test.
 */
export function useXp() {
  const { uid, profile } = useAuth()
  const xp = useTotalXp()
  const inARow = useRef(0)
  const latest = useRef({ uid, streak: profile.streak, xp })
  latest.current = { uid, streak: profile.streak, xp }

  // Studying today keeps (or starts) the streak, so count today as a streak day.
  const streakDays = () => Math.max(1, displayStreak(latest.current.streak))

  const answer = useCallback((correct: boolean) => {
    const { uid } = latest.current
    inARow.current = correct ? inARow.current + 1 : 0
    if (uid) addXp(uid, answerXp(correct, inARow.current, streakDays()))
  }, [])

  const complete = useCallback((terms: number) => {
    const { uid, xp } = latest.current
    if (uid) addXp(uid, completionXp(terms, xp))
  }, [])

  const test = useCallback((scorePct: number, questions: number) => {
    const { uid } = latest.current
    if (uid) addXp(uid, testXp(scorePct, questions, streakDays()))
  }, [])

  return useMemo(() => ({ answer, complete, test }), [answer, complete, test])
}
