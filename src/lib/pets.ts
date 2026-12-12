/**
 * The pet catalog: 5 species with 3 looks each, and the 39 accessories that
 * unlock one per level from level 2 to 40. Art lives in features/pets/art.
 *
 * Every pet is drawn on the same 240x240 chibi body (head centred at 120,100,
 * eyes at y=104, body at 120,190, paws at 80/160,192), so an accessory's
 * `place` (centre x, centre y and width of its square box, in those units)
 * fits every pet.
 */

export type Species = 'dog' | 'cat' | 'dragon' | 'bunny' | 'duck'
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type ItemCategory = 'Toys' | 'Headwear' | 'Eyewear' | 'Clothing' | 'Extras'
export type Slot = 'head' | 'halo' | 'eyes' | 'neck' | 'body' | 'legs' | 'feet' | 'hand' | 'ground' | 'back' | 'aura'

export interface PetStyle {
  /** Unique across species, e.g. "dog-golden". */
  id: string
  species: Species
  name: string
  /** Main colour, for swatches. */
  color: string
}

export interface SpeciesInfo {
  id: Species
  name: string
  tagline: string
  styles: PetStyle[]
}

export interface Accessory {
  id: string
  name: string
  level: number
  rarity: Rarity
  category: ItemCategory
  slot: Slot
  /** Drawn behind the pet (wings, capes, auras) or in front. */
  layer: 'front' | 'behind'
  place: { x: number; y: number; w: number }
  blurb: string
}

export const SPECIES: SpeciesInfo[] = [
  {
    id: 'dog',
    name: 'Dog',
    tagline: 'Loyal cheerleader. Wags hardest on a streak.',
    styles: [
      {
        id: 'dog-golden',
        species: 'dog',
        name: 'Golden',
        color: '#e8b56a',
      },
      {
        id: 'dog-dalmatian',
        species: 'dog',
        name: 'Dalmatian',
        color: '#fbfaf6',
      },
      {
        id: 'dog-shihtzu',
        species: 'dog',
        name: 'Shih Tzu',
        color: '#2f2b31',
      },
    ],
  },
  {
    id: 'cat',
    name: 'Cat',
    tagline: 'Cool and clever. Secretly loves flashcards.',
    styles: [
      {
        id: 'cat-ginger',
        species: 'cat',
        name: 'Ginger tabby',
        color: '#f0a04b',
      },
      {
        id: 'cat-tuxedo',
        species: 'cat',
        name: 'Tuxedo',
        color: '#38343c',
      },
      {
        id: 'cat-brown',
        species: 'cat',
        name: 'Brown tabby',
        color: '#9b7652',
      },
    ],
  },
  {
    id: 'dragon',
    name: 'Dragon',
    tagline: 'Hoards knowledge instead of gold.',
    styles: [
      {
        id: 'dragon-emerald',
        species: 'dragon',
        name: 'Emerald',
        color: '#5cb87a',
      },
      {
        id: 'dragon-ruby',
        species: 'dragon',
        name: 'Ruby',
        color: '#e3634c',
      },
      {
        id: 'dragon-frost',
        species: 'dragon',
        name: 'Frost',
        color: '#a7d8f0',
      },
    ],
  },
  {
    id: 'bunny',
    name: 'Bunny',
    tagline: 'Quick learner. Hops through reviews.',
    styles: [
      {
        id: 'bunny-snowball',
        species: 'bunny',
        name: 'Snowball',
        color: '#fbf8f3',
      },
      {
        id: 'bunny-cocoa',
        species: 'bunny',
        name: 'Cocoa lop',
        color: '#a8774f',
      },
      {
        id: 'bunny-lionhead',
        species: 'bunny',
        name: 'Lilac lionhead',
        color: '#b8a7cc',
      },
    ],
  },
  {
    id: 'duck',
    name: 'Duck',
    tagline: 'Calm on top, paddling hard underneath.',
    styles: [
      {
        id: 'duck-duckling',
        species: 'duck',
        name: 'Duckling',
        color: '#f7d24a',
      },
      {
        id: 'duck-pekin',
        species: 'duck',
        name: 'Pekin',
        color: '#fffdf7',
      },
      {
        id: 'duck-mallard',
        species: 'duck',
        name: 'Mallard',
        color: '#2f8f5b',
      },
    ],
  },
]

export const ACCESSORIES: Accessory[] = [
  {
    id: 'tennis-ball',
    name: 'Tennis ball',
    level: 2,
    rarity: 'common',
    category: 'Toys',
    slot: 'hand',
    layer: 'front',
    place: {
      x: 170,
      y: 184,
      w: 50,
    },
    blurb: 'Fuzzy, bouncy and always up for a game of fetch.',
  },
  {
    id: 'bandana',
    name: 'Bandana',
    level: 3,
    rarity: 'common',
    category: 'Clothing',
    slot: 'neck',
    layer: 'front',
    place: {
      x: 120,
      y: 172,
      w: 80,
    },
    blurb: 'A teal neckerchief for adventurous study sessions.',
  },
  {
    id: 'cap',
    name: 'Baseball cap',
    level: 4,
    rarity: 'common',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 38,
      w: 104,
    },
    blurb: 'Brim to the front, brain in gear.',
  },
  {
    id: 'bone',
    name: 'Squeaky bone',
    level: 5,
    rarity: 'common',
    category: 'Toys',
    slot: 'hand',
    layer: 'front',
    place: {
      x: 170,
      y: 184,
      w: 56,
    },
    blurb: 'Squeak twice for every right answer.',
  },
  {
    id: 'bow-tie',
    name: 'Bow tie',
    level: 6,
    rarity: 'common',
    category: 'Clothing',
    slot: 'neck',
    layer: 'front',
    place: {
      x: 120,
      y: 163,
      w: 58,
    },
    blurb: 'Dapper enough for a pop quiz.',
  },
  {
    id: 'study-specs',
    name: 'Study specs',
    level: 7,
    rarity: 'common',
    category: 'Eyewear',
    slot: 'eyes',
    layer: 'front',
    place: {
      x: 120,
      y: 104,
      w: 112,
    },
    blurb: 'Round lenses for seeing every detail.',
  },
  {
    id: 'cardly-tee',
    name: 'Cardly tee',
    level: 8,
    rarity: 'common',
    category: 'Clothing',
    slot: 'body',
    layer: 'front',
    place: {
      x: 120,
      y: 186,
      w: 120,
    },
    blurb: 'Official team merch. Flashcard pride!',
  },
  {
    id: 'beanie',
    name: 'Beanie',
    level: 9,
    rarity: 'common',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 44,
      w: 110,
    },
    blurb: 'Keeps your thoughts warm and fuzzy.',
  },
  {
    id: 'yarn-ball',
    name: 'Ball of yarn',
    level: 10,
    rarity: 'common',
    category: 'Toys',
    slot: 'ground',
    layer: 'front',
    place: {
      x: 198,
      y: 206,
      w: 56,
    },
    blurb: 'Endless fun, one tangle at a time.',
  },
  {
    id: 'party-hat',
    name: 'Party hat',
    level: 11,
    rarity: 'rare',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 121,
      y: 28,
      w: 76,
    },
    blurb: 'Every level up deserves a celebration.',
  },
  {
    id: 'sunglasses',
    name: 'Sunglasses',
    level: 12,
    rarity: 'rare',
    category: 'Eyewear',
    slot: 'eyes',
    layer: 'front',
    place: {
      x: 120,
      y: 104,
      w: 112,
    },
    blurb: 'Too cool for cram school.',
  },
  {
    id: 'backpack',
    name: 'Backpack',
    level: 13,
    rarity: 'rare',
    category: 'Extras',
    slot: 'back',
    layer: 'behind',
    place: {
      x: 168,
      y: 172,
      w: 78,
    },
    blurb: 'Packed with snacks and spare flashcards.',
  },
  {
    id: 'scarf',
    name: 'Cozy scarf',
    level: 14,
    rarity: 'rare',
    category: 'Clothing',
    slot: 'neck',
    layer: 'front',
    place: {
      x: 120,
      y: 170,
      w: 86,
    },
    blurb: 'Snug stripes for long winter study nights.',
  },
  {
    id: 'frisbee',
    name: 'Frisbee',
    level: 15,
    rarity: 'rare',
    category: 'Toys',
    slot: 'hand',
    layer: 'front',
    place: {
      x: 172,
      y: 180,
      w: 62,
    },
    blurb: 'Throw it far, then chase down the answer.',
  },
  {
    id: 'hoodie',
    name: 'Hoodie',
    level: 16,
    rarity: 'rare',
    category: 'Clothing',
    slot: 'body',
    layer: 'front',
    place: {
      x: 120,
      y: 186,
      w: 120,
    },
    blurb: 'Hood up, notifications off, focus on.',
  },
  {
    id: 'flower-crown',
    name: 'Flower crown',
    level: 17,
    rarity: 'rare',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 66,
      w: 126,
    },
    blurb: 'Fresh blooms for a fresh streak.',
  },
  {
    id: 'sneakers',
    name: 'Sneakers',
    level: 18,
    rarity: 'rare',
    category: 'Clothing',
    slot: 'feet',
    layer: 'front',
    place: {
      x: 120,
      y: 219,
      w: 88,
    },
    blurb: 'Run through your reviews in record time.',
  },
  {
    id: 'heart-glasses',
    name: 'Heart glasses',
    level: 19,
    rarity: 'rare',
    category: 'Eyewear',
    slot: 'eyes',
    layer: 'front',
    place: {
      x: 120,
      y: 104,
      w: 112,
    },
    blurb: 'For when you really love learning.',
  },
  {
    id: 'grad-cap',
    name: 'Graduation cap',
    level: 20,
    rarity: 'rare',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 41,
      w: 108,
    },
    blurb: 'Halfway to legend. Toss it in the air!',
  },
  {
    id: 'balloon',
    name: 'Balloon',
    level: 21,
    rarity: 'epic',
    category: 'Toys',
    slot: 'hand',
    layer: 'front',
    place: {
      x: 171,
      y: 138,
      w: 100,
    },
    blurb: 'Your mood, but make it float.',
  },
  {
    id: 'headphones',
    name: 'Headphones',
    level: 22,
    rarity: 'epic',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 74,
      w: 158,
    },
    blurb: 'Lo-fi beats to memorize to.',
  },
  {
    id: 'sweater',
    name: 'Striped sweater',
    level: 23,
    rarity: 'epic',
    category: 'Clothing',
    slot: 'body',
    layer: 'front',
    place: {
      x: 120,
      y: 186,
      w: 120,
    },
    blurb: 'Knitted with love and a little bit of grit.',
  },
  {
    id: 'skateboard',
    name: 'Skateboard',
    level: 24,
    rarity: 'epic',
    category: 'Toys',
    slot: 'ground',
    layer: 'front',
    place: {
      x: 200,
      y: 214,
      w: 64,
    },
    blurb: 'Kickflip into your next study streak.',
  },
  {
    id: 'star-shades',
    name: 'Star shades',
    level: 25,
    rarity: 'epic',
    category: 'Eyewear',
    slot: 'eyes',
    layer: 'front',
    place: {
      x: 120,
      y: 104,
      w: 114,
    },
    blurb: 'You are the star of this study session.',
  },
  {
    id: 'pirate-hat',
    name: 'Pirate hat',
    level: 26,
    rarity: 'epic',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 40,
      w: 118,
    },
    blurb: 'Ahoy! Set sail for the seven seas of knowledge.',
  },
  {
    id: 'tutu',
    name: 'Tutu',
    level: 27,
    rarity: 'epic',
    category: 'Clothing',
    slot: 'legs',
    layer: 'front',
    place: {
      x: 120,
      y: 212,
      w: 140,
    },
    blurb: 'Twirl through your flashcards with flair.',
  },
  {
    id: 'fairy-wings',
    name: 'Fairy wings',
    level: 28,
    rarity: 'epic',
    category: 'Extras',
    slot: 'back',
    layer: 'behind',
    place: {
      x: 120,
      y: 160,
      w: 196,
    },
    blurb: 'Light as air, quick as recall.',
  },
  {
    id: 'wizard-hat',
    name: 'Wizard hat',
    level: 29,
    rarity: 'epic',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 33,
      w: 98,
    },
    blurb: 'Spellbinding memory magic included.',
  },
  {
    id: 'gold-medal',
    name: 'Gold medal',
    level: 30,
    rarity: 'epic',
    category: 'Clothing',
    slot: 'neck',
    layer: 'front',
    place: {
      x: 120,
      y: 186,
      w: 70,
    },
    blurb: 'Thirty levels deep. Wear it with pride.',
  },
  {
    id: 'magic-wand',
    name: 'Magic wand',
    level: 31,
    rarity: 'legendary',
    category: 'Toys',
    slot: 'hand',
    layer: 'front',
    place: {
      x: 178,
      y: 166,
      w: 74,
    },
    blurb: 'Swish, flick, and every card sticks.',
  },
  {
    id: 'monocle',
    name: 'Monocle',
    level: 32,
    rarity: 'legendary',
    category: 'Eyewear',
    slot: 'eyes',
    layer: 'front',
    place: {
      x: 133.5,
      y: 113.5,
      w: 95,
    },
    blurb: 'Most distinguished. Quite brilliant, really.',
  },
  {
    id: 'viking-helmet',
    name: 'Viking helmet',
    level: 33,
    rarity: 'legendary',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 40,
      w: 104,
    },
    blurb: 'Raid the leaderboard like a true legend.',
  },
  {
    id: 'hero-cape',
    name: 'Hero cape',
    level: 34,
    rarity: 'legendary',
    category: 'Clothing',
    slot: 'back',
    layer: 'behind',
    place: {
      x: 120,
      y: 182,
      w: 138,
    },
    blurb: 'Not all heroes wear capes. You do, though.',
  },
  {
    id: 'jetpack',
    name: 'Jetpack',
    level: 35,
    rarity: 'legendary',
    category: 'Extras',
    slot: 'back',
    layer: 'behind',
    place: {
      x: 120,
      y: 188,
      w: 150,
    },
    blurb: 'Blast off past every learning goal.',
  },
  {
    id: 'royal-crown',
    name: 'Royal crown',
    level: 36,
    rarity: 'legendary',
    category: 'Headwear',
    slot: 'head',
    layer: 'front',
    place: {
      x: 120,
      y: 41,
      w: 88,
    },
    blurb: 'Bow down to the ruler of review.',
  },
  {
    id: 'trophy',
    name: 'Golden trophy',
    level: 37,
    rarity: 'legendary',
    category: 'Toys',
    slot: 'ground',
    layer: 'front',
    place: {
      x: 202,
      y: 198,
      w: 66,
    },
    blurb: 'Proof that consistency always wins.',
  },
  {
    id: 'halo',
    name: 'Halo',
    level: 38,
    rarity: 'legendary',
    category: 'Headwear',
    slot: 'halo',
    layer: 'front',
    place: {
      x: 120,
      y: 22,
      w: 90,
    },
    blurb: 'An angelic glow for a near-perfect learner.',
  },
  {
    id: 'rainbow',
    name: 'Rainbow arch',
    level: 39,
    rarity: 'legendary',
    category: 'Extras',
    slot: 'back',
    layer: 'behind',
    place: {
      x: 120,
      y: 128,
      w: 236,
    },
    blurb: 'Every color of the spectrum, all for you.',
  },
  {
    id: 'starlight-aura',
    name: 'Starlight aura',
    level: 40,
    rarity: 'legendary',
    category: 'Extras',
    slot: 'aura',
    layer: 'behind',
    place: {
      x: 120,
      y: 120,
      w: 240,
    },
    blurb: 'Level 40! You shine brighter than the stars.',
  },
]

export const ALL_STYLES: PetStyle[] = SPECIES.flatMap((s) => s.styles)
export const MAX_PETS = ALL_STYLES.length

export const styleById = (id: string): PetStyle | undefined => ALL_STYLES.find((s) => s.id === id)
export const accessoryById = (id: string): Accessory | undefined => ACCESSORIES.find((a) => a.id === id)
/** The accessory unlocked by reaching `level`, if any. */
export const accessoryForLevel = (level: number): Accessory | undefined => ACCESSORIES.find((a) => a.level === level)

/** Draw order, back to front. */
export const SLOT_ORDER: Slot[] = ['aura', 'back', 'body', 'legs', 'feet', 'neck', 'eyes', 'head', 'halo', 'hand', 'ground']

export const SLOT_LABEL: Record<Slot, string> = {
  head: 'Head',
  halo: 'Above head',
  eyes: 'Eyes',
  neck: 'Neck',
  body: 'Body',
  legs: 'Waist',
  feet: 'Feet',
  hand: 'Held',
  ground: 'Beside pet',
  back: 'Back',
  aura: 'Aura',
}

export const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' }
