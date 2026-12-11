import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { lookalikeMap, setLookalike } from '../../lib/lookalikes'
import type { EditorCard } from './EditorRow'
import { LookalikePicker } from './LookalikePicker'

// jsdom has no modal dialogs.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open')
}

const card = (id: string, term: string, definition: string, lookalikes?: string[]): EditorCard => ({
  id,
  term,
  definition,
  starred: false,
  lookalikes,
})

/** Renders the picker for the first card, with links kept two-way like the editor does. */
function Harness({ initial }: { initial: EditorCard[] }) {
  const [cards, setCards] = useState(initial)
  const map = lookalikeMap(cards)
  const linked = (map.get(cards[0].id) ?? []).map((id) => cards.find((c) => c.id === id)!)
  return (
    <>
      <LookalikePicker
        card={cards[0]}
        index={0}
        cards={cards}
        linked={linked}
        onSet={(other, on) => setCards((cs) => setLookalike(cs, cards[0].id, other, on))}
      />
      <output data-testid="state">{JSON.stringify(cards.map((c) => [c.id, c.lookalikes ?? []]))}</output>
    </>
  )
}

const CARDS = [
  card('a', 'affect', 'to influence'),
  card('b', 'effect', 'a result'),
  card('c', 'affection', 'fondness'),
  card('d', '', ''), // blank rows are not offered
]

describe('LookalikePicker', () => {
  it('links cards both ways from a searchable list and shows them as chips', () => {
    render(<Harness initial={CARDS} />)
    fireEvent.click(screen.getByRole('button', { name: 'Lookalikes for card 1' }))
    const list = screen.getByRole('list', { name: 'Cards' })
    expect(within(list).getAllByRole('checkbox')).toHaveLength(2)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search cards' }), { target: { value: 'result' } })
    const boxes = within(screen.getByRole('list', { name: 'Cards' })).getAllByRole('checkbox')
    expect(boxes).toHaveLength(1)
    fireEvent.click(boxes[0])

    expect(JSON.parse(screen.getByTestId('state').textContent!)).toEqual([
      ['a', ['b']],
      ['b', ['a']],
      ['c', []],
      ['d', []],
    ])
    expect(screen.getByRole('button', { name: 'Lookalikes for card 1 (1)' })).toBeTruthy()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search cards' }), { target: { value: 'zzz' } })
    expect(screen.getByText('No cards match.')).toBeTruthy()
  })

  it('unlinks from a chip, including links made from the other card', () => {
    render(<Harness initial={[card('a', 'affect', 'to influence'), card('b', 'effect', 'a result', ['a'])]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Unlink “effect”' }))
    expect(JSON.parse(screen.getByTestId('state').textContent!)).toEqual([
      ['a', []],
      ['b', []],
    ])
    expect(screen.queryByRole('button', { name: /Unlink/ })).toBeNull()
  })
})
