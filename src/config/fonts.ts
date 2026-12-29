import { fontProviders } from 'astro/config'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

// Fontsource 6 publishes subset ranges in its stylesheet. Keep latin first
// because Astro measures the first upright file for fallback metrics.
const resolve = createRequire(import.meta.url).resolve
const variants = (style: 'normal' | 'italic') => {
  const sheet = style === 'normal' ? 'wght' : 'wght-italic'
  const css = readFileSync(
    resolve(`@fontsource-variable/inter/${sheet}.css`),
    'utf8'
  )
  const faces = Array.from(
    css.matchAll(
      /inter-([a-z-]+)-wght-(?:normal|italic)\.woff2[^}]*?unicode-range:\s*([^;}]+)/g
    ),
    ([, subset, ranges]) => ({
      src: [
        `@fontsource-variable/inter/files/inter-${subset}-wght-${style}.woff2`
      ] as [string],
      weight: '100 900',
      style,
      unicodeRange: ranges.split(/,\s*/) as [string, ...string[]]
    })
  )
  const latin = faces.find((face) => face.src[0].includes('/inter-latin-wght-'))
  if (!latin) throw new Error(`Missing Inter latin unicode range for ${style}`)
  return [latin, ...faces.filter((face) => face !== latin)] as const
}

type Face = ReturnType<typeof variants>[number]
const localVariants: [Face, ...Face[]] = [
  ...variants('normal'),
  ...variants('italic')
]

/** Local font files, resolved from the installed package without network access. */
export const fonts = [
  {
    provider: fontProviders.local(),
    name: 'Inter Variable',
    cssVariable: '--font-inter',
    fallbacks: ['sans-serif'],
    options: {
      variants: localVariants
    }
  }
]
