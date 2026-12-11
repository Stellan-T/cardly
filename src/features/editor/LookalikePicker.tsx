import { useMemo, useState } from 'react'
import { Dialog } from '../../components/Dialog'
import { Copy, Search, X } from '../../components/icons'
import { MAX_LOOKALIKES } from '../../lib/lookalikes'
import type { EditorCard } from './EditorRow'
import styles from './SetEditor.module.css'

/** Most cards listed at once; searching narrows big sets down. */
const LIST_LIMIT = 200

const label = (c: EditorCard) => c.term.trim() || c.definition.trim() || 'Untitled card'
const isEmpty = (c: EditorCard) => !c.term.trim() && !c.definition.trim()

interface Props {
  card: EditorCard
  index: number
  /** Every card in the editor (the picker leaves out this card and blank ones). */
  cards: readonly EditorCard[]
  /** The cards currently linked to this one (either way). */
  linked: readonly EditorCard[]
  onSet: (otherId: string, linked: boolean) => void
}

/**
 * Lookalikes of one card: chips for the linked cards and a searchable picker.
 * Multiple-choice questions prefer lookalikes as wrong options.
 */
export function LookalikePicker({ card, index, cards, linked, onSet }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const linkedIds = useMemo(() => new Set(linked.map((c) => c.id)), [linked])

  const candidates = useMemo(() => {
    if (!open) return []
    const q = query.trim().toLocaleLowerCase()
    return cards.filter(
      (c) =>
        c.id !== card.id &&
        !isEmpty(c) &&
        (!q || c.term.toLocaleLowerCase().includes(q) || c.definition.toLocaleLowerCase().includes(q)),
    )
  }, [open, query, cards, card.id])
  const full = linked.length >= MAX_LOOKALIKES

  return (
    <div className={styles.lookalikes}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => setOpen(true)}
        aria-label={`Lookalikes for card ${index + 1}${linked.length ? ` (${linked.length})` : ''}`}
        title="Cards that are easy to mix up with this one"
      >
        <Copy size={15} /> Lookalikes{linked.length ? ` · ${linked.length}` : ''}
      </button>
      {linked.map((c) => (
        <span key={c.id} className={`badge ${styles.lookalikeChip}`}>
          <span className={styles.lookalikeText}>{label(c)}</span>
          <button type="button" aria-label={`Unlink “${label(c)}”`} title="Unlink" onClick={() => onSet(c.id, false)}>
            <X size={12} />
          </button>
        </span>
      ))}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Lookalikes"
        initialFocus="input[type=search]"
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
            Done
          </button>
        }
      >
        <div className="stack">
          <p className="muted small" style={{ margin: 0 }}>
            Pick cards that are easy to mix up with <strong>{label(card)}</strong>. Multiple-choice questions about either card
            will usually offer the other one as a wrong answer, which makes them harder.
          </p>
          <div className={styles.lookalikeSearch}>
            <Search size={16} aria-hidden />
            <input
              type="search"
              className="input"
              placeholder="Search terms and definitions"
              aria-label="Search cards"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {candidates.length === 0 ? (
            <p className="subtle small">{query.trim() ? 'No cards match.' : 'Add more cards to this set first.'}</p>
          ) : (
            <ul className={styles.lookalikeList} aria-label="Cards">
              {candidates.slice(0, LIST_LIMIT).map((c) => {
                const checked = linkedIds.has(c.id)
                return (
                  <li key={c.id}>
                    <label className={`check ${styles.lookalikeOption}`}>
                      <input type="checkbox" checked={checked} disabled={!checked && full} onChange={(e) => onSet(c.id, e.target.checked)} />
                      <span className={styles.lookalikeOptionText}>
                        <strong>{c.term.trim() || '—'}</strong>
                        <span className="subtle">{c.definition.trim() || '—'}</span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
          {candidates.length > LIST_LIMIT && (
            <p className="subtle small">
              Showing {LIST_LIMIT} of {candidates.length.toLocaleString()} cards. Search to find the others.
            </p>
          )}
          {full && <p className="subtle small">A card can have up to {MAX_LOOKALIKES} lookalikes.</p>}
        </div>
      </Dialog>
    </div>
  )
}
