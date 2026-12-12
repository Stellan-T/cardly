/** App-wide reward UI: the level chip, level-up toasts and the "pets are here" announcement. */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Dialog } from '../../components/Dialog'
import { toast } from '../../components/toast'
import { markRewardsIntroSeen } from '../../data/rewards'
import { accessoryForLevel, MAX_PETS } from '../../lib/pets'
import { playSound } from '../../lib/sound'
import { petSlots } from '../../lib/xp'
import { useAuth } from '../auth/AuthProvider'
import { PetView } from './PetView'
import { useLevel } from './useXp'
import styles from './Pets.module.css'

/** Level ring with the XP just earned floating up. Links to the Pet tab, except inside a study activity. */
export function XpChip({ link = true }: { link?: boolean }) {
  const { xp, level, fraction } = useLevel()
  const last = useRef(xp)
  const [gain, setGain] = useState<{ n: number; key: number } | null>(null)
  useEffect(() => {
    const diff = xp - last.current
    last.current = xp
    if (diff > 0) setGain((g) => ({ n: diff, key: (g?.key ?? 0) + 1 }))
  }, [xp])
  const label = `Level ${level}, ${Math.round(fraction * 100)}% to the next level`
  const inner = (
    <>
      <span className={styles.chipRing} style={{ '--pct': Math.round(fraction * 100) } as React.CSSProperties}>
        <span>{level}</span>
      </span>
      <span className="hide-mobile">Lv {level}</span>
      {gain && (
        <span key={gain.key} className={styles.gain} aria-hidden="true">
          +{gain.n}
        </span>
      )}
    </>
  )
  return link ? (
    <Link to="/pet" className={styles.chip} aria-label={`${label}. Open your pet.`}>
      {inner}
    </Link>
  ) : (
    <span className={styles.chip} role="img" aria-label={label}>
      {inner}
    </span>
  )
}

/** Watches the level and celebrates level-ups (from this device or another). */
export function LevelUpWatcher() {
  const { profileLoaded, profile } = useAuth()
  const { level } = useLevel()
  const navigate = useNavigate()
  const prev = useRef<number | null>(null)
  const hasPet = profile.rewards.pets.length > 0
  const petCount = profile.rewards.pets.length

  useEffect(() => {
    if (!profileLoaded) return
    if (prev.current === null || level <= prev.current) {
      prev.current = level
      return
    }
    const from = prev.current
    prev.current = level
    const unlocked = []
    for (let l = from + 1; l <= level; l++) {
      const item = accessoryForLevel(l)
      if (item) unlocked.push(item.name)
    }
    const newPet = petSlots(level, MAX_PETS) > petSlots(from, MAX_PETS) && petCount < petSlots(level, MAX_PETS)
    const what = newPet
      ? 'You can adopt another pet!'
      : unlocked.length > 2
        ? `${unlocked.length} new items unlocked.`
        : unlocked.length
          ? `Unlocked: ${unlocked.join(' and ')}.`
          : 'Keep it up!'
    playSound('complete')
    toast(`Level ${level}! ${what}`, {
      kind: 'success',
      duration: 6000,
      action: { label: newPet ? 'Adopt' : hasPet ? 'Dress up' : 'Adopt a pet', onClick: () => navigate('/pet') },
    })
  }, [level, profileLoaded, navigate, hasPet, petCount])

  return null
}

/** One-time announcement for everyone who hasn't seen the pet system yet. */
export function RewardsIntro() {
  const { uid, profileLoaded, profile } = useAuth()
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(false)
  const open = !!uid && profileLoaded && !profile.rewards.introSeen && profile.rewards.pets.length === 0 && !dismissed

  const close = (go: boolean) => {
    setDismissed(true)
    if (uid) markRewardsIntroSeen(uid)
    if (go) navigate('/pet')
  }

  return (
    <Dialog
      open={open}
      onClose={() => close(false)}
      title="New: XP, levels and your own pet"
      footer={
        <>
          <button type="button" className="btn" onClick={() => close(false)}>
            Maybe later
          </button>
          <button type="button" className="btn btn-primary" onClick={() => close(true)}>
            Adopt a pet
          </button>
        </>
      }
    >
      <div className={styles.introPets} aria-hidden="true">
        <PetView styleId="dog-golden" equipped={{ head: 'grad-cap' }} size={96} />
        <PetView styleId="cat-ginger" equipped={{ eyes: 'sunglasses' }} size={96} />
        <PetView styleId="dragon-emerald" equipped={{ head: 'royal-crown' }} size={96} />
        <PetView styleId="bunny-snowball" equipped={{ neck: 'bow-tie' }} size={96} />
        <PetView styleId="duck-duckling" equipped={{ head: 'party-hat' }} size={96} />
      </div>
      <p style={{ marginTop: 0 }}>Studying now earns XP. Pick a study buddy and level it up:</p>
      <ul style={{ margin: '0 0 8px', paddingLeft: 20, lineHeight: 1.6 }}>
        <li>Every correct answer earns XP, in every activity.</li>
        <li>10 right in a row and your daily streak boost it (up to double).</li>
        <li>Finishing a set is worth a whole level; acing a test earns a big bonus.</li>
        <li>Every level up to 40 unlocks something to wear, from a tennis ball to a royal crown.</li>
        <li>From level 40 you can adopt more pets, a new one every 5 levels.</li>
      </ul>
      <p className="muted small" style={{ marginBottom: 0 }}>
        Your pet lives in the new Pet tab.
      </p>
    </Dialog>
  )
}
