import { fontProviders } from 'astro/config'
import unicodeRanges from '@fontsource-variable/inter/unicode.json' with { type: 'json' }

type Subset = keyof typeof unicodeRanges

// The order matters: Astro measures the first upright file to build the fallback
// font, so latin must stay first. Browsers only download the other
// subsets when a page uses their characters.
const subsets: [Subset, ...Subset[]] = [
  'latin',
  'latin-ext',
  'vietnamese',
  'greek',
  'greek-ext',
  'cyrillic',
  'cyrillic-ext'
]

const variant = (subset: Subset, style: 'normal' | 'italic') => ({
  src: [
    `@fontsource-variable/inter/files/inter-${subset}-wght-${style}.woff2`
  ] as [string],
  weight: '100 900',
  style,
  unicodeRange: unicodeRanges[subset].split(',') as [string, ...string[]]
})

/** Local font files, resolved from the installed package without network access. */
export const fonts = [
  {
    provider: fontProviders.local(),
    name: 'Inter Variable',
    cssVariable: '--font-inter',
    fallbacks: ['sans-serif'],
    options: {
      variants: [
        variant('latin', 'normal'),
        ...subsets.slice(1).map((subset) => variant(subset, 'normal')),
        ...subsets.map((subset) => variant(subset, 'italic'))
      ] as [ReturnType<typeof variant>, ...ReturnType<typeof variant>[]]
    }
  }
]
