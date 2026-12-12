/** Choose a species, one of its three looks, and a name. Used for the first pet and every extra one. */
import { useState } from 'react'
import { SPECIES, type Species } from '../../lib/pets'
import { PetView } from './PetView'
import styles from './Pets.module.css'

export function AdoptPicker({
  owned,
  onAdopt,
  submitLabel = 'Adopt',
}: {
  /** Style ids the user already has (each look can be adopted once). */
  owned: Set<string>
  onAdopt: (styleId: string, name: string) => void
  submitLabel?: string
}) {
  const firstOpen = SPECIES.find((s) => s.styles.some((st) => !owned.has(st.id)))?.id ?? 'dog'
  const [species, setSpecies] = useState<Species>(firstOpen)
  const info = SPECIES.find((s) => s.id === species)!
  const [styleId, setStyleId] = useState(() => info.styles.find((st) => !owned.has(st.id))?.id ?? '')
  const [name, setName] = useState('')

  const pickSpecies = (id: Species) => {
    setSpecies(id)
    const s = SPECIES.find((x) => x.id === id)!
    setStyleId(s.styles.find((st) => !owned.has(st.id))?.id ?? '')
  }

  const canAdopt = !!styleId && !owned.has(styleId) && name.trim().length > 0

  return (
    <form
      className="stack"
      style={{ gap: 20 }}
      onSubmit={(e) => {
        e.preventDefault()
        if (canAdopt) onAdopt(styleId, name.trim())
      }}
    >
      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
        <legend className="label" style={{ marginBottom: 10 }}>
          1. Pick a pet
        </legend>
        <div className={styles.speciesGrid} role="radiogroup" aria-label="Pet">
          {SPECIES.map((s) => {
            const full = s.styles.every((st) => owned.has(st.id))
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={species === s.id}
                className={styles.choice}
                disabled={full}
                onClick={() => pickSpecies(s.id)}
              >
                <PetView styleId={s.styles[0].id} size={104} />
                <span className={styles.choiceName}>{s.name}</span>
                <span className={styles.choiceNote}>{full ? 'You have every look' : s.tagline}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 10 }}>
        <legend className="label" style={{ marginBottom: 10 }}>
          2. Pick a look
        </legend>
        <div className={styles.speciesGrid} role="radiogroup" aria-label="Look">
          {info.styles.map((st) => (
            <button
              key={st.id}
              type="button"
              role="radio"
              aria-checked={styleId === st.id}
              className={styles.choice}
              disabled={owned.has(st.id)}
              onClick={() => setStyleId(st.id)}
            >
              <PetView styleId={st.id} size={120} />
              <span className={styles.choiceName}>{st.name}</span>
              {owned.has(st.id) && <span className={styles.choiceNote}>Already yours</span>}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor="pet-name">3. Give your {info.name.toLowerCase()} a name</label>
        <div className="row-nowrap">
          <input
            id="pet-name"
            className="input"
            value={name}
            maxLength={30}
            placeholder="e.g. Biscuit"
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!canAdopt}>
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
