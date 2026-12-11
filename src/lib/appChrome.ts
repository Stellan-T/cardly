/**
 * The parts of the app the browser and the OS draw: the theme-color bar (an installed
 * app's title bar or status bar) and the app icon (favicon, the PWA manifest's icons,
 * Apple's touch icon). The bar follows the theme; the icon is a per-device choice.
 */
import { STORAGE_PREFIX, THEME_COLOR, THEME_COLOR_DARK, THEME_COLOR_PINK } from '../config/app'

export type AppIcon = 'auto' | 'light' | 'dark' | 'pink'
type IconVariant = Exclude<AppIcon, 'auto'>

const ICON_KEY = `${STORAGE_PREFIX}.appIcon`
const BAR_COLORS: Record<IconVariant, string> = { light: THEME_COLOR, dark: THEME_COLOR_DARK, pink: THEME_COLOR_PINK }

export function getAppIcon(): AppIcon {
  try {
    const v = localStorage.getItem(ICON_KEY)
    return v === 'light' || v === 'dark' || v === 'pink' ? v : 'auto'
  } catch {
    return 'auto'
  }
}

export function setAppIcon(icon: AppIcon) {
  try {
    if (icon === 'auto') localStorage.removeItem(ICON_KEY)
    else localStorage.setItem(ICON_KEY, icon)
  } catch {
    // ignore
  }
  applyAppChrome()
}

/** The theme currently on the page (set by the theme preference). */
const pageTheme = (): IconVariant => {
  const t = document.documentElement.dataset.theme
  return t === 'dark' || t === 'pink' ? t : 'light'
}

/** The icon variant in use: the choice, or the page's theme for "Match theme". */
export const iconVariant = (): IconVariant => {
  const icon = getAppIcon()
  return icon === 'auto' ? pageTheme() : icon
}

const setHref = (selector: string, file: string) => {
  const el = document.querySelector<HTMLLinkElement>(selector)
  const href = `${import.meta.env.BASE_URL}${file}`
  if (el && el.getAttribute('href') !== href) el.setAttribute('href', href)
}

/** Point the bar color and icons at the current theme and icon choice. Call after the theme changes. */
export function applyAppChrome() {
  const bar = BAR_COLORS[pageTheme()]
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', bar))

  const v = iconVariant()
  const suffix = v === 'light' ? '' : `-${v}`
  // The manifest link is only there in a production build (vite-plugin-pwa adds it).
  setHref('link[rel="manifest"]', `manifest${suffix}.webmanifest`)
  setHref('link[rel="apple-touch-icon"]', `apple-touch-icon${suffix}-180x180.png`)
  setHref('link[rel="icon"][type="image/svg+xml"]', v === 'light' ? 'favicon.svg' : `logo${suffix}.svg`)
}
