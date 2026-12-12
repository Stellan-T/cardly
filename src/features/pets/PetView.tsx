/** Draws a pet with its outfit: accessories layered behind and in front, in slot order. */
import { accessoryById, SLOT_ORDER, styleById, type Accessory } from '../../lib/pets'
import { itemArt, petArt } from './art'
import styles from './Pets.module.css'

const pct = (n: number) => `${(n / 240) * 100}%`

function Layer({ item }: { item: Accessory }) {
  const { x, y, w } = item.place
  return (
    <img
      src={itemArt(item.id)}
      alt=""
      className={styles.layer}
      style={{ left: pct(x - w / 2), top: pct(y - w / 2), width: pct(w), height: pct(w) }}
    />
  )
}

export function PetView({
  styleId,
  equipped = {},
  size = 240,
  label,
  className,
}: {
  styleId: string
  equipped?: Record<string, string>
  size?: number | string
  /** Accessible name; omit for decorative use. */
  label?: string
  className?: string
}) {
  const items = Object.values(equipped)
    .map(accessoryById)
    .filter((a): a is Accessory => !!a)
    .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot))
  const style = styleById(styleId)
  return (
    <div
      className={[styles.pet, className].filter(Boolean).join(' ')}
      style={{ width: size, height: size }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {items
        .filter((i) => i.layer === 'behind')
        .map((i) => (
          <Layer key={i.id} item={i} />
        ))}
      {style && <img src={petArt(style.id)} alt="" className={styles.base} />}
      {items
        .filter((i) => i.layer !== 'behind')
        .map((i) => (
          <Layer key={i.id} item={i} />
        ))}
    </div>
  )
}
