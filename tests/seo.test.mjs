import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cp,
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { resolveIndexing } from '../src/config/seo.ts'

const root = fileURLToPath(new URL('../', import.meta.url))

test('indexing defaults to production on a non-local origin, with preview protection and an explicit override', () => {
  const origin = 'https://example.com'
  assert.equal(resolveIndexing({}, origin, true), true)
  assert.equal(resolveIndexing({}, origin, false), false)
  for (const site of [
    'http://localhost:4321',
    'http://127.0.0.1',
    'http://[::1]',
    'https://demo.localhost'
  ]) {
    assert.equal(resolveIndexing({}, site, true), false)
  }
  for (const env of [
    { VERCEL_ENV: 'preview' },
    { CONTEXT: 'deploy-preview' },
    { CONTEXT: 'branch-deploy' },
    { SITE_INDEXABLE: 'false' }
  ]) {
    assert.equal(resolveIndexing(env, origin, true), false)
  }
  assert.equal(
    resolveIndexing(
      { SITE_INDEXABLE: 'true', VERCEL_ENV: 'preview' },
      origin,
      true
    ),
    true
  )
  assert.throws(
    () => resolveIndexing({ SITE_INDEXABLE: 'yes' }, origin, true),
    /true o false/
  )
})

test(
  'built SEO, robots and sitemap stay consistent across languages and indexing modes; public files are copied verbatim',
  { timeout: 45000 },
  async (t) => {
    const fixture = await mkdtemp(path.join(tmpdir(), 'astro-kit-seo-'))
    t.after(() => rm(fixture, { recursive: true, force: true }))
    for (const entry of [
      'src',
      'public',
      'astro.config.mjs',
      'package.json',
      'tsconfig.json',
      'bunfig.toml',
      'vercel.json'
    ]) {
      await cp(path.join(root, entry), path.join(fixture, entry), {
        recursive: true
      })
    }
    await symlink(
      path.join(root, 'node_modules'),
      path.join(fixture, 'node_modules'),
      'junction'
    )
    const edit = async (file, before, after) => {
      const target = path.join(fixture, file)
      const source = await readFile(target, 'utf8')
      assert.ok(source.includes(before), before)
      await writeFile(
        target,
        source.replace(before, () => after)
      )
    }
    await edit(
      'src/i18n/config.ts',
      "// locales.push('es-mx')",
      "locales.push('es-mx')"
    )
    await edit(
      'src/config/seo.ts',
      "noindexPaths: ['/404']",
      "noindexPaths: ['/404', '/private/']"
    )
    const hostileAlt =
      '</script><script data-injected="true">bad</script> & $& \u2028\u2029'
    await edit(
      'src/i18n/dictionaries/en-us/seo/index.ts',
      "'Astro website preview'",
      JSON.stringify(hostileAlt)
    )
    await writeFile(
      path.join(fixture, 'src/sections/About.astro'),
      `---
import Section from '@/components/Section/index.astro'
import Box from '@/components/Box/index.astro'
import LanguagePicker from '@/components/LanguagePicker/index.astro'
---
<Section id='about' padded={false} class='about-section' data-section='about'>
  <Box size='narrow' class='about-box' data-box='about' style='--box-gutter: 2rem;'>
    <LanguagePicker path='/about' />
  </Box>
</Section>`
    )
    const about = `---
import Main from '@/layouts/Main.astro'
import AboutSection from '@/sections/About.astro'
import { getDictionary } from '@/i18n'
import { locales, defaultLocale } from '@/i18n/config'
export const getStaticPaths = () => locales.map(locale=>({params:{locale:locale===defaultLocale?undefined:locale}}))
const dictionary=getDictionary(Astro.currentLocale)
---
<Main path='/about?campaign=test#section' title={dictionary.navigation.home} image={{src:'/img/share.png',alt:dictionary.seo.imageAlt,width:1,height:1,type:'image/png'}} structuredData={{'@type':'Thing',name:dictionary.seo.imageAlt}}>
<AboutSection />
</Main>`
    await writeFile(
      path.join(fixture, 'src/pages/[...locale]/about.astro'),
      about
    )
    await writeFile(
      path.join(fixture, 'src/pages/[...locale]/private.astro'),
      about.replace("path='/about?campaign=test#section'", "path='/private'")
    )
    // One named page with three different paths, plus an item lacking a default translation.
    await edit(
      'src/i18n/config.ts',
      "locales.push('es-mx')",
      "locales.push('es-mx', 'es-es')"
    )
    await edit(
      'src/config/routes.ts',
      "home: 'home.index'",
      "home: 'home.index', about: 'company.about', regional: 'regional.index'"
    )
    for (const [language, route] of Object.entries({
      'en-us': '/company',
      'es-mx': '/nosotros',
      'es-es': '/acerca'
    }))
      await edit(
        `src/i18n/dictionaries/${language}/routes.ts`,
        "'home.index': '/'",
        ` 'regional.index': ${language === 'en-us' ? 'null' : "'/translated'"}, 'company.about': '${route}', 'home.index': '/'`
      )
    await edit(
      'src/i18n/dictionaries/es-es/routes.ts',
      "'demo.index': '/demo'",
      "'demo.index': null"
    )
    await mkdir(path.join(fixture, 'src/sections/Named'), { recursive: true })
    await writeFile(
      path.join(fixture, 'src/sections/Named/index.astro'),
      `---
import Link from '@/components/Link/index.astro'
import Button from '@/components/Button/index.astro'
import { routeNames } from '@/config/routes'
---
<Link id='named-parent' routeName={routeNames.about} currentMatch='descendants'>About</Link>
<Button id='named-button' routeName={routeNames.about}>About</Button>`
    )
    await writeFile(
      path.join(fixture, 'src/pages/[...named].astro'),
      `---
import Main from '@/layouts/Main.astro'
import Named from '@/sections/Named/index.astro'
import { routeNames } from '@/config/routes'
import { resolveRoutePaths } from '@/i18n/routes'
import { defaultLocale } from '@/i18n/config'
export const getStaticPaths = () => Object.entries(resolveRoutePaths({routeName:routeNames.about})).flatMap(([locale,path]) => [false,true].map(child => ({params:{named:[locale === defaultLocale ? '' : locale, path.slice(1), child ? 'team' : ''].filter(Boolean).join('/')},props:{child}})))
const pageRoute = Astro.props.child ? { localizedPaths: { 'en-us': '/company/team', 'es-mx': '/nosotros/team', 'es-es': '/acerca/team' } } : { routeName: routeNames.about }
---
<Main {...pageRoute}><Named /></Main>`
    )
    await writeFile(
      path.join(fixture, 'src/pages/[...locale]/translated.astro'),
      `---
import Main from '@/layouts/Main.astro'
import { routeNames } from '@/config/routes'
export const getStaticPaths = () => ['es-mx', 'es-es'].map(locale => ({params:{locale}}))
---
<Main routeName={routeNames.regional}>Item</Main>`
    )
    await writeFile(
      path.join(fixture, 'src/pages/[...locale]/preview-media.astro'),
      about
        .replace("path='/about?campaign=test#section'", "path='/preview-media'")
        .replace(
          "src:'/img/share.png'",
          "src:'https://preview-images.example/share.png'"
        )
    )
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
      'base64'
    )
    const resources = {
      'img/share.png': png,
      'docs/example.pdf': Buffer.from('%PDF-1.7\npublic fixture\n'),
      'video/example.mp4': Buffer.from([0, 0, 0, 8, 102, 116, 121, 112])
    }
    for (const [file, bytes] of Object.entries(resources))
      await writeFile(path.join(fixture, 'public', file), bytes)
    const build = (indexable) => {
      const env = {
        ...process.env,
        NODE_ENV: 'production',
        SITE_URL: 'https://seo.example'
      }
      for (const name of ['SITE_INDEXABLE', 'VERCEL_ENV', 'CONTEXT'])
        delete env[name]
      if (indexable !== undefined) env.SITE_INDEXABLE = String(indexable)
      const result = spawnSync(
        process.execPath,
        [path.join(root, 'node_modules/astro/bin/astro.mjs'), 'build'],
        { cwd: fixture, env, encoding: 'utf8', timeout: 20000 }
      )
      assert.equal(result.status, 0, result.stdout + result.stderr)
    }
    const output = (file) =>
      readFile(path.join(fixture, '.vercel/output/static', file), 'utf8')
    const schema = (html) =>
      JSON.parse(
        html.match(
          /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/
        )[1]
      )
    build()
    const home = await output('index.html')
    assert.equal((home.match(/name="theme-color"/g) || []).length, 1)
    assert.match(home, /<meta name="theme-color" content="#3245ff"/)

    assert.equal((home.match(/<title>/g) || []).length, 1)
    const viewports = home.match(/<meta[^>]*name="viewport"[^>]*>/g) ?? []
    assert.equal(viewports.length, 1)
    assert.match(
      viewports[0],
      /content="width=device-width, initial-scale=1, interactive-widget=resizes-content"/
    )
    assert.match(home, /<title>Astro<\/title>/)
    assert.ok(home.includes('content="index, follow, max-image-preview:large"'))
    assert.ok(home.includes('property="og:locale" content="en_US"'))
    assert.ok(home.includes('name="twitter:card" content="summary"'))
    assert.ok(home.includes('rel="sitemap"'))
    assert.ok(!home.includes('property="og:image"'))
    assert.ok(!home.includes('name="twitter:site"'))
    assert.ok(!home.includes('name="keywords"'))
    assert.equal(
      schema(home)['@graph'].filter((node) => node['@type'] === 'WebSite')
        .length,
      1
    )
    const english = await output('about/index.html')
    assert.match(english, /<title>Home \| Astro<\/title>/)
    assert.ok(
      english.includes('rel="canonical" href="https://seo.example/about"')
    )
    assert.ok(!english.includes('campaign=test'))
    assert.ok(
      english.includes(
        'property="og:image" content="https://seo.example/img/share.png"'
      )
    )
    assert.ok(english.includes('property="og:image:width" content="1"'))
    assert.ok(
      english.includes('name="twitter:card" content="summary_large_image"')
    )
    assert.ok(!english.includes('<script data-injected="true">'))
    assert.equal(schema(english)['@graph'].at(-1).name, hostileAlt)
    const regional = await output('es-mx/about/index.html')
    assert.ok(regional.includes('property="og:locale" content="es_MX"'))
    assert.ok(
      regional.includes('property="og:locale:alternate" content="en_US"')
    )
    assert.ok(
      regional.includes(
        'rel="canonical" href="https://seo.example/es-mx/about"'
      )
    )
    assert.ok(
      regional.includes('hreflang="x-default" href="https://seo.example/about"')
    )
    const namedPaths = {
      'en-us': '/company',
      'es-mx': '/es-mx/nosotros',
      'es-es': '/es-es/acerca'
    }
    for (const [language, route] of Object.entries(namedPaths)) {
      for (const child of ['', '/team']) {
        const html = await output(`${route.slice(1)}${child}/index.html`)
        assert.ok(
          html.includes(
            `rel="canonical" href="https://seo.example${route}${child}"`
          )
        )
        for (const [alternate, target] of Object.entries(namedPaths)) {
          assert.ok(
            html.includes(
              `hreflang="${alternate}" href="https://seo.example${target}${child}"`
            )
          )
          assert.match(
            html,
            new RegExp(
              `<a[^>]*href="${target}${child}"[^>]*lang="${alternate}"[^>]*hreflang="${alternate}"`
            )
          )
        }
        const parent = html.match(/<a[^>]*id="named-parent"[^>]*>/)?.[0] ?? ''
        assert.ok(parent.includes(`href="${route}"`))
        assert.ok(
          parent.includes(`aria-current="${child ? 'location' : 'page'}"`)
        )
        assert.match(
          html,
          new RegExp(`<a[^>]*href="${route}"[^>]*id="named-button"`)
        )
        assert.doesNotMatch(parent, /routeName=|currentMatch=/)
        assert.ok(html.includes(`lang="${language}"`))
        if (language === 'es-es')
          assert.doesNotMatch(html, /href="\/es-es\/demo"/)
      }
    }
    for (const language of ['es-mx', 'es-es']) {
      const html = await output(`${language}/translated/index.html`)
      assert.ok(!html.includes('hreflang="en-us"'))
      assert.ok(!html.includes('hreflang="x-default"'))
      assert.ok(
        html.includes(
          `rel="canonical" href="https://seo.example/${language}/translated"`
        )
      )
    }
    const previewMedia = await output('preview-media/index.html')
    assert.ok(
      previewMedia.includes(
        'rel="canonical" href="https://seo.example/preview-media"'
      )
    )
    assert.ok(
      previewMedia.includes(
        'property="og:image" content="https://preview-images.example/share.png"'
      )
    )
    assert.ok(
      previewMedia.includes(
        'name="twitter:image" content="https://preview-images.example/share.png"'
      )
    )
    const robots = await output('robots.txt')
    assert.equal(
      robots,
      'User-agent: *\nAllow: /\n\nSitemap: https://seo.example/sitemap-index.xml\n'
    )
    const sitemap = await output('sitemap-0.xml')
    assert.match(sitemap, /<loc>https:\/\/seo\.example\/es-mx\/about\/?<\/loc>/)
    for (const name of ['/private', '/404', '/robots.txt'])
      assert.ok(!sitemap.includes(name), name)
    for (const file of [
      '404.html',
      'private/index.html',
      'es-mx/private/index.html'
    ]) {
      const html = await output(file)
      assert.ok(html.includes('content="noindex, follow"'), file)
      const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)[1]
      for (const marker of [
        'rel="canonical"',
        'hreflang=',
        'application/ld+json'
      ])
        assert.ok(!head.includes(marker), `${file}: ${marker}`)
    }
    for (const [file, bytes] of Object.entries(resources))
      assert.deepEqual(
        await readFile(path.join(fixture, '.vercel/output/static', file)),
        bytes
      )
    for (const directory of ['img', 'docs', 'video']) {
      assert.equal(
        await readFile(
          path.join(root, 'public', directory, '.gitkeep'),
          'utf8'
        ),
        ''
      )
    }
    build(false)
    const blocked = await output('index.html')
    assert.ok(blocked.includes('content="noindex, follow"'))
    assert.ok(!blocked.includes('rel="sitemap"'))
    assert.ok(!blocked.includes('application/ld+json'))
    assert.equal(await output('robots.txt'), 'User-agent: *\nDisallow: /\n')
    assert.ok(
      !(await readdir(path.join(fixture, '.vercel/output/static'))).some(
        (file) => file.startsWith('sitemap')
      )
    )
  }
)
