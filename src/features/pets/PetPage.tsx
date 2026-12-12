/** The Pet tab: adopt a pet, see the level and XP, switch pets and dress them up. */
import { useMemo, useState } from 'react'
import { Dialog } from '../../components/Dialog'
import { promptDialog } from '../../components/confirm'
import { Check, Flame, Lock, Pencil, Plus, Zap } from '../../components/icons'
import { ProgressBar } from '../../components/controls'
import { toast } from '../../components/toast'
import { adoptPet, clearOutfit, equip, setActivePet, renamePet } from '../../data/rewards'
import { displayStreak } from '../../data/user'
import { ACCESSORIES, MAX_PETS, RARITY_LABEL, SLOT_LABEL, accessoryForLevel, styleById, type Rarity } from '../../lib/pets'
import { dailyMultiplier, MAX_MULTIPLIER, petSlots, petUnlockLevel, SESSION_STREAK_MIN, XP_PER_CORRECT } from '../../lib/xp'
import { useAuth, useUid } from '../auth/AuthProvider'
import { AdoptPicker } from './AdoptPicker'
import { itemArt } from './art'
import { PetView } from './PetView'
import { useLevel } from './useXp'
import styles from './Pets.module.css'

const TIERS: { id: Rarity; range: string }[] = [
  { id: 'common', range: 'Levels 2–10' },
  { id: 'rare', range: 'Levels 11–20' },
  { id: 'epic', range: 'Levels 21–30' },
  { id: 'legendary', range: 'Levels 31–40' },
]

const fmt = (n: number) => n.toLocaleString()

export default function PetPage() {
  const uid = useUid()
  const { profile } = useAuth()
  const rewards = profile.rewards
  const { level, into, cost } = useLevel()
  const [adoptOpen, setAdoptOpen] = useState(false)
  const owned = useMemo(() => new Set(rewards.pets.map((p) => p.styleId)), [rewards.pets])
  const pet = rewards.pets.find((p) => p.id === rewards.activePetId) ?? rewards.pets[0]

  if (!pet)
    return (
      <div className="container page">
        <h1>Adopt your study buddy</h1>
        <p className="muted" style={{ maxWidth: 640 }}>
          Every correct answer earns XP. Each level up unlocks something new for your pet to wear, from a tennis ball at level 2 to a
          starlight aura at level 40. After that you can adopt more pets.
        </p>
        <section className="panel" style={{ marginTop: 16 }}>
          <AdoptPicker
            owned={owned}
            onAdopt={(styleId, name) => {
              adoptPet(uid, rewards, styleId, name)
              window.scrollTo(0, 0)
              toast(`Say hi to ${name}!`, { kind: 'success' })
            }}
          />
        </section>
      </div>
    )

  const style = styleById(pet.styleId)
  const slots = petSlots(level, MAX_PETS)
  const canAdopt = rewards.pets.length < slots
  const nextPetLevel = rewards.pets.length < MAX_PETS ? petUnlockLevel(rewards.pets.length + 1) : null
  const next = accessoryForLevel(level + 1)
  const streakDays = displayStreak(profile.streak)
  const daily = dailyMultiplier(Math.max(1, streakDays))

  const toggle = (itemId: string, slot: string) => {
    const on = pet.equipped[slot] === itemId
    equip(uid, rewards, pet.id, slot, on ? null : itemId)
  }

  const rename = async () => {
    const name = await promptDialog({ title: 'Rename your pet', defaultValue: pet.name, confirmLabel: 'Save', maxLength: 30 })
    if (name?.trim()) renamePet(uid, rewards, pet.id, name)
  }

  return (
    <div className="container page stack" style={{ gap: 24 }}>
      <section className={styles.hero} aria-label="Your pet">
        <div className={styles.stage}>
          <PetView styleId={pet.styleId} equipped={pet.equipped} size="88%" label={`${pet.name}, ${style?.name ?? 'pet'}`} />
        </div>
        <div className={styles.heroInfo}>
          <div className={styles.nameRow}>
            <h1>{pet.name}</h1>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Rename" onClick={() => void rename()}>
              <Pencil size={18} />
            </button>
          </div>
          <div className="stack" style={{ gap: 6 }}>
            <div className={styles.levelRow}>
              <span className={styles.levelBig}>Level {level}</span>
              <span className="muted small">
                {fmt(into)} / {fmt(cost)} XP
              </span>
            </div>
            <ProgressBar value={into} max={cost} label={`Level ${level} progress`} />
            <span className="muted small">
              {next
                ? `Next: ${next.name} at level ${next.level}`
                : nextPetLevel && level < nextPetLevel
                  ? `Next pet at level ${nextPetLevel}`
                  : canAdopt
                    ? 'You can adopt another pet!'
                    : 'You’ve collected every pet. Legend.'}
            </span>
          </div>
          <div className={styles.boosts} aria-label="XP boosts">
            <span className={`${styles.boost} ${daily > 1 ? styles.boostOn : ''}`}>
              <Flame size={16} /> {streakDays}-day streak: ×{daily.toFixed(1)}
            </span>
            <span className={styles.boost}>
              <Zap size={16} /> {SESSION_STREAK_MIN} right in a row: ×1.1
            </span>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            {XP_PER_CORRECT} XP per correct answer in any activity (up to ×{MAX_MULTIPLIER} with boosts). Finishing a set in Learn or
            sorting a full round of Flashcards is worth a whole level, and a great test score earns a big bonus.
          </p>
        </div>
      </section>

      <section className="stack" style={{ gap: 10 }} aria-labelledby="pets-title">
        <h2 id="pets-title" className="section-title">
          Your pets{' '}
          <span className="muted small">
            ({rewards.pets.length} of {MAX_PETS})
          </span>
        </h2>
        <div className={styles.pets}>
          {rewards.pets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={styles.petChoice}
              aria-pressed={p.id === pet.id}
              onClick={() => setActivePet(uid, p.id)}
            >
              <PetView styleId={p.styleId} equipped={p.equipped} size={72} />
              <span className={styles.petChoiceName}>{p.name}</span>
            </button>
          ))}
          {canAdopt ? (
            <button type="button" className={styles.petChoice} onClick={() => setAdoptOpen(true)}>
              <span className={styles.lockIcon}>
                <Plus size={32} />
              </span>
              Adopt a pet
            </button>
          ) : (
            nextPetLevel && (
              <button type="button" className={styles.petChoice} disabled>
                <span className={styles.lockIcon}>
                  <Lock size={28} />
                </span>
                Level {nextPetLevel}
              </button>
            )
          )}
        </div>
      </section>

      <section className="stack" style={{ gap: 16 }} aria-labelledby="wardrobe-title">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 id="wardrobe-title" className="section-title" style={{ margin: 0 }}>
            Wardrobe
          </h2>
          {Object.keys(pet.equipped).length > 0 && (
            <button type="button" className="btn btn-sm" onClick={() => clearOutfit(uid, rewards, pet.id)}>
              Take everything off
            </button>
          )}
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          One item per spot: a new hat replaces the old one. Everything you unlock works on all your pets.
        </p>
        {TIERS.map((t) => (
          <div key={t.id} className={styles.tier}>
            <div className={styles.tierHead}>
              <span className={`${styles.rarity} ${styles[t.id]}`}>{RARITY_LABEL[t.id]}</span>
              <h3>{t.range}</h3>
            </div>
            <div className={styles.items}>
              {ACCESSORIES.filter((a) => a.rarity === t.id).map((a) => {
                const locked = a.level > level
                const on = !locked && pet.equipped[a.slot] === a.id
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={styles.item}
                    aria-pressed={on}
                    disabled={locked}
                    title={locked ? `Unlocks at level ${a.level}` : `${a.blurb} (${SLOT_LABEL[a.slot]})`}
                    aria-label={`${a.name}${locked ? `, unlocks at level ${a.level}` : `, ${SLOT_LABEL[a.slot]}`}`}
                    onClick={() => toggle(a.id, a.slot)}
                  >
                    {locked && <Lock size={14} className={styles.itemLock} />}
                    {on && <Check size={16} className={styles.itemLock} />}
                    <span className={styles.itemLevel}>Lv {a.level}</span>
                    <img src={itemArt(a.id)} alt="" />
                    {a.name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      <Dialog open={adoptOpen} onClose={() => setAdoptOpen(false)} title="Adopt another pet" wide>
        <AdoptPicker
          owned={owned}
          onAdopt={(styleId, name) => {
            adoptPet(uid, rewards, styleId, name)
            setAdoptOpen(false)
            toast(`Say hi to ${name}!`, { kind: 'success' })
          }}
        />
      </Dialog>
    </div>
  )
}
