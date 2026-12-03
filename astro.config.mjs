// @ts-check
import { fileURLToPath } from 'node:url'
import { defineConfig, envField } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'
import { loadEnv } from 'vite'
import { defaultLocale, locales } from './src/i18n/config.ts'
import { fonts } from './src/config/fonts.ts'
import { seoConfig, resolveIndexing } from './src/config/seo.ts'
import { defaultTrackingEnabled } from './src/config/gtm.ts'

const root = fileURLToPath(new URL('.', import.meta.url))
const env = loadEnv(process.env.NODE_ENV ?? 'development', root, '')
const site =
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321')

const indexable = resolveIndexing(
  env,
  site,
  process.env.NODE_ENV === 'production'
)

export default defineConfig({
  output: 'static',
  adapter: vercel({ imageService: false }),
  site,
  trailingSlash: 'never',
  vite: {
    plugins: [tailwindcss()],
    ssr: { external: ['sharp'] }
  },
  integrations: [
    ...(indexable
      ? [
          sitemap({
            filter: (page) => {
              const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/'
              return !seoConfig.noindexPaths.some((entry) => {
                const path = entry.replace(/\/+$/, '') || '/'
                return [
                  path,
                  ...locales.map(
                    (locale) => `/${locale}${path === '/' ? '' : path}`
                  )
                ].includes(pathname)
              })
            },
            i18n: {
              defaultLocale,
              locales: Object.fromEntries(
                locales.map((locale) => [locale, locale])
              )
            }
          })
        ]
      : [])
  ],

  i18n: {
    defaultLocale,
    locales,
    routing: { prefixDefaultLocale: false }
  },

  image: {
    layout: 'constrained'
  },

  fonts,

  env: {
    schema: {
      AUTH_MODE: envField.enum({
        context: 'server',
        access: 'secret',
        values: ['disabled', 'external', 'database', 'oauth'],
        optional: true
      }),
      AUTH_SECRET: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true
      }),
      AUTH_SESSION_SECONDS: envField.number({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_OAUTH_DISCOVERY_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true
      }),
      AUTH_OAUTH_CLIENT_ID: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_OAUTH_CLIENT_SECRET: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_DATABASE_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_API_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true
      }),
      AUTH_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_API_LOGIN_PATH: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_API_PROFILE_PATH: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_API_REFRESH_PATH: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      AUTH_API_LOGOUT_PATH: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      CAPTCHA_PROVIDER: envField.enum({
        context: 'server',
        access: 'public',
        values: ['none', 'turnstile', 'recaptcha'],
        default: 'none'
      }),
      CAPTCHA_SITE_KEY: envField.string({
        context: 'server',
        access: 'public',
        optional: true
      }),
      CAPTCHA_HOSTNAMES: envField.string({
        context: 'server',
        access: 'public',
        optional: true
      }),
      CAPTCHA_SECRET_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      CONTENT_API_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true
      }),
      CONTENT_API_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      MAIL_ENABLED: envField.boolean({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      MAIL_FROM: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      MAIL_TO: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      SMTP_HOST: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      SMTP_PORT: envField.number({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      SMTP_SECURE: envField.boolean({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      SMTP_USER: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      SMTP_PASSWORD: envField.string({
        context: 'server',
        access: 'secret',
        optional: true
      }),
      GTM_ID: envField.string({
        context: 'server',
        access: 'public',
        optional: true
      }),
      GTM_ENABLED: envField.boolean({
        context: 'server',
        access: 'public',
        default: defaultTrackingEnabled(
          env,
          site,
          process.env.NODE_ENV === 'production'
        )
      }),
      SITE_INDEXABLE: envField.boolean({
        context: 'server',
        access: 'public',
        default: indexable
      }),
      SITE_URL: envField.string({
        context: 'server',
        access: 'public',
        url: true,
        default: site
      })
    }
  }
})
