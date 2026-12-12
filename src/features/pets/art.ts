/** URLs of the pet and accessory drawings (SVGs bundled by Vite). */
const petFiles = import.meta.glob<string>('./art/pets/*.svg', { eager: true, query: '?url', import: 'default' })
const itemFiles = import.meta.glob<string>('./art/items/*.svg', { eager: true, query: '?url', import: 'default' })

const byName = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.replace(/^.*\/(.+)\.svg$/, '$1'), url]))

const PETS = byName(petFiles)
const ITEMS = byName(itemFiles)

export const petArt = (styleId: string): string | undefined => PETS[styleId]
export const itemArt = (itemId: string): string | undefined => ITEMS[itemId]
