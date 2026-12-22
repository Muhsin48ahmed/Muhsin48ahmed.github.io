import spaceGroteskBold from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff?url'
import jetbrainsMono from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url'

/** Fonts for 3D text (troika needs .woff, not .woff2). */
export const DISPLAY_FONT = spaceGroteskBold
export const MONO_FONT = jetbrainsMono

export const INK = '#fffefa'
export const CYAN = '#6652f8'
export const VIOLET = '#9dbbff'
export const PINK = '#ff9674'
export const LIME = '#ebedff'
export const ACCENTS = ['#ff9075', '#af9eff', '#ffc759', '#72ded1'] as const

/** Emissive colours above 1.0 so they cross the bloom threshold. */
export const GLOW = 2.4
