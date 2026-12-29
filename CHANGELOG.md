# Changelog

All notable changes to `@samline/astro` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [7.35.0] - 2026-12-29

### Changed

- New projects use Astro 7.5.5 and updated deployment adapters, Better Auth,
  Nodemailer 11, CookieConsent and Vite. Cloudflare retains Wrangler support.
- Netlify now requires Bun 1.4.0 or newer when Bun manages dependencies, just
  like Vercel. Projects using npm or pnpm can still run scripts with Bun 1.3.14.

### Fixed

- New projects apply patched CSS selector dependencies across all deployment
  profiles, patch function bundling dependencies on Vercel and Netlify,
  and use the starter’s pnpm pin when launched with pnpm 12.0–12.9.
- Read separate regular and italic Unicode ranges from Fontsource 6 and avoid
  unused demo header variables when the language picker is omitted.

## [7.34.0] - 2026-12-22

### Changed

- New projects request `interactive-widget=resizes-content` in the shared SEO
  viewport so supporting browsers resize the layout when the keyboard opens.

## [7.33.1] - 2026-12-21

### Fixed

- Keep adjacent markup separate when the installer ignores comments, scripts
  and styles while checking layout slots.

## [7.33.0] - 2026-12-18

### Added

- Generated projects include three more `@samline/skills` skills:
  `samline-visual-qa` (finds misaligned icons, uneven option groups, clipped
  labels and page overflow), `samline-palette` (balanced, readable accent colors)
  and `samline-design-spec` (design and document a site before building it).

### Changed

- Update `@samline/skills` to 0.5.0. `samline-components` now explains how to
  build every page block with `Section` and `Box`.

## [7.32.0] - 2026-12-03

### Added

- Generated projects include the `prototype` and `learn-taste` skills from
  emilkowalski/skills (MIT), available for comparing UI variants and for
  turning a client's design corrections into `DESIGN.md` rules.
- Add the advisory `check:agents` scan (root and generated projects) for dated
  headings, evidence paths and oversized files in `.agents` memory, with reasoned
  `agents-ignore` exceptions and an opt-in `--strict` mode.

### Changed

- The portable agent context says where each correction belongs (DESIGN.md,
  component README, decisions, conventions, lessons or todos), keeps evidence out
  of `.agents`, sets orientative line budgets and asks for reconciliation at each
  milestone. The samline-astro finish step no longer asks to record evidence there.
- The starter loads Inter through Astro's Fonts API (`src/config/fonts.ts`)
  instead of Fontsource CSS imports. The fallback font matches Inter's metrics, so
  text does not shift when the web font arrives. Builds still need no network.
- Generated projects document the lifecycle of local dependency patches, a
  private `.local/upstream/<package>.md` note for upstream findings, one source
  for contact points and external destinations, third-party embed boundaries,
  Tailwind utility names to avoid as state classes and how to change fonts.

## [7.31.0] - 2026-12-02

### Changed

- Generated projects use Astro 7.4.14, Vite 8.4.0, Tailwind CSS 4.3.5 and
  updated tooling and integrations. The Vercel, Netlify, Cloudflare and
  standalone Node deployment profiles use updated adapters.
- Generated projects point agents to the bundled Modern Web Guidance skill
  before working on HTML, CSS or client-side JavaScript.
- The bundled Codebase Memory skill guides agents through installing the CLI
  when missing and using the graph for structural codebase inspection.

## [7.30.0] - 2026-11-27

### Changed

- The starter layout declares `<meta name="color-scheme" content="light dark">`, so native controls and the page background follow the system before styles load.
- The theme toggle returns to the `system` preference when `defaultPreference` is `system` and the next theme equals the system scheme, instead of storing an explicit value that would stop following the system.

## [7.29.0] - 2026-11-16

### Changed

- Generated projects no longer carry the `samline` name in their runtime API:
  `window.siteTheme` and `window.siteGTM` replace `window.samlineAstroTheme` and
  `window.samlineAstroGTM`; the theme preference is stored under `site:theme`;
  the external identity cookie is `__Host-site-identity` (`site-identity` over
  HTTP), auth cookies use the `site` prefix, the auth headers are `x-site-locale`
  and `x-site-client-ip`, and the CAPTCHA callbacks are `siteTurnstileReady` and
  `siteRecaptchaReady`. Existing projects own their copied source and keep their
  current names; `add` only copies the new names into features it installs.
- The installer metadata in `package.json` moved from `samlineAstro` to `starter`.
  `add`, `locale add` and `status` still read `samlineAstro` from existing projects
  and rename it to `starter`, in place, the next time they write `package.json`.

### Security

- Update Astro to 7.4.12 (GHSA-mh32-jxcr-mh9f, GHSA-r3h5-4585-7x3w) and Vite to 8.3.8, so the
  project resolves a single Vite version.

## [7.28.0] - 2026-11-13

- Add the "Use view transitions" guide: how to add Astro's ClientRouter to a
  generated project, the lifecycle contract scripts must follow, how to design one
  shared transition vocabulary instead of per-page effects, and a dictionary of
  thirteen effects with CSS-only previews and copyable keyframes (lift, fade, zoom,
  three wipes, center opening, diagonal, iris, step, brand curtain and a mask-based
  paw stamp). It also covers shared-element morphs, card reordering, the mistakes
  found in production use (third-party widgets bound to the replaced body, styles
  lost in development only, duplicate names, viewport-unit and mask-position errors,
  scroll order) and a headless recipe for testing animations reliably.
- Ship a `view-transitions` skill with generated projects so agents can read the
  same lessons and effect dictionary before adding ClientRouter.
- Verify against the current Forms 2.11.0 and Formatter 3.1.0 releases.

## [7.27.2] - 2026-11-07

- Declare the compatible stable compiler WASM peers so fresh installations do
  not pair Astro's tools with an incompatible auto-selected beta runtime.

- First installation of Forms and Formatter uses npm's latest tag, including
  major releases. Existing lockfiles remain reproducible. Later additions accept
  matching latest tags and report explicit existing versions without replacing
  customized dependencies or failing with an invalid version comparison.
- Align the package README structure, document/social titles, samline footer and
  responsive header with the package website convention. Link the published
  Forms website and render the root changelog instead of maintaining a second copy.
- Isolate a failed website setup so later shared instances can still mount, and
  prepare the real CLI template before website recipe tests on a clean checkout.

## [7.27.1] - 2026-11-06

- Tighten the finish criteria in the conventions and skills: result indicators
  must reflect real outcomes, state sequences and the user's actual width are
  checked, demos state what they show and what is simulated, review verdicts name
  their scope, and captures are labelled.
- Add an editorial rule for technical portfolio copy: concrete explanations
  instead of interchangeable slogans.

## [7.27.0] - 2026-11-05

- Generated projects expose their skills to Claude Code: the installer creates a
  `.claude/skills` symlink to `.agents/skills` (a junction on Windows, a copy with
  a notice when the platform refuses links), keeping a single skill library.
- The portable agent context states that skills are created and edited only in
  `.agents/skills/` and that `.claude` stays tracked.

## [7.26.0] - 2026-11-05

- Theme native control accents, the text caret, link underline offset, paragraph
  wrapping and table numerals from the starter's base styles.
- Add a rendered-result checklist (contrast, type measure/scale, states, locale
  stress, browser surfaces, depth/motion, provisional fonts) with a fix triage
  order to the frontend conventions and the samline-astro finish step.
- Add the advisory `check:design` source scan (root and generated projects) for
  gradient text, one-sided accent borders, zero-offset glows, ping/bounce
  indicators, justified text and crushed tracking, with reasoned
  `design-ignore` exceptions and an opt-in `--strict` mode.
- Add a development-only pseudo-locale (`PUBLIC_I18N_PSEUDO=true`) that brackets,
  accents and lengthens dictionary copy in `astro dev` to stress layouts and
  reveal text outside dictionaries; builds are never transformed.
- The kickoff design inventory records product context first: evidence on hand
  (approved proof and explicit absences) and each page's mode (persuade, operate,
  read, experience), plus a provisional-font check; the prompt asks for both.

## [7.25.1] - 2026-11-04

- Override @vercel/nft glob to 14.0.3 (minimatch 11) for root and generated Vercel
  projects, resolving GHSA-3g3m-2fjr-6pw4 and GHSA-g3hv-75wg-m249.

## [7.25.0] - 2026-11-04

- Adapt the bundled Codebase Memory skill with CLI availability checks, explicit
  installation consent and required graph-first codebase inspection when installed.
- Add its standalone licensed ZIP to agent-workflow downloads, generated context
  and archive/browser validation without bundling or auto-installing an executable.

- Fix reproduced Vercel request-time Image failures by installing Sharp explicitly
  and externalizing it for native dependency tracing; leave other profiles unchanged.
- Test static, SSR, island and template images with a relocated generated Function.
- Ship an image-boundary guide and clarify semantic dictionary ownership, staged
  filter state, preview social assets and focused design/interaction QA.
- Refine the portable project/kickoff skills and retain maintainer learning decisions
  separately from generated project context.
- Keep the content-integration dev server in the foreground with --ignore-lock so
  agent-detected auto-backgrounding cannot leave orphaned servers on its port.

## [7.24.0] - 2026-10-31

- Move editable named-page URLs into each locale's dictionaries/<locale>/routes.ts table,
  with shared names/types, explicit null availability and one import registry.
- Scaffold route keys without invented URLs when adding languages; preserve
  existing tables and register optional demo routes transactionally.
- Reuse the tables for demo navigation and expose routeEntries for public-page
  inventories; document navigation, real URLs, sitemap boundaries and dynamic content.

## [7.23.0] - 2026-10-31

- Add optional exact/descendant route matching to Link with a shared pure resolver,
  localized home handling and explicit overrides, without a client controller.
- Include a typed routeNames catalog and shared path/routeName/localizedPaths
  resolution for Main, SEO and LanguagePicker; Link/Button accept named destinations.
- Forward page route identity to the default header; omit missing translations and
  fail clearly for missing current destinations. Preserve existing href/path APIs.
- Document three-language translated paths, Astro route generation, real CMS
  translation maps and per-route rendering choices in English.
- Expand reusable guidance for card focus and incremental list ownership.

## [7.22.1] - 2026-10-30

- Update the maintained starter and website to Astro 7.4.4 and refresh their
  installed official Astro integrations through the official upgrade tool.
- Align the generated Vercel deployment profile with adapter 11.0.17.
- Synchronize lockfiles, release metadata and local archive examples.

## [7.22.0] - 2026-10-30

- Include the optional samline-project-kickoff skill, English project brief and
  design inventory contract in every new project's portable .agents directory.
- Document setup, design review, staged implementation and agent continuity,
  with explicit authorization for publishing upstream issues and external work.
- Generate a copyable prompt and standalone skill ZIP from the same maintained
  source used by the installer; retain the skill license and supporting files.
- Verify packed-project skill integrity and browser copying/download behavior.

## [7.21.5] - 2026-10-29

- Clean up maintainer and portable architecture guidance while retaining the
  layout-owned chrome defaults and exceptional slot contract.
- Synchronize release metadata and local archive examples for publication.

## [7.21.4] - 2026-10-29

- Render the selected site's shared header/navigation and footer from Main by
  default, so ordinary routes and errors only supply metadata and content.
- Retain header/footer slots for exceptional overrides and add a separate
  body-end slot for trailing UI.
- Preserve existing layouts and homepages when adding the optional demo later;
  its dedicated Demo layout owns the feature's chrome overrides.
- Align portable memory, project skills and demo documentation with layout-owned
  defaults; verify new routes, errors, overrides and custom-layout preservation.

## [7.21.3] - 2026-10-29

- Make document and site chrome ownership explicit in maintainer memory, portable
  project guidance and the generated-project skill: Main, Head, Header,
  Navigation, NavItems and Footer, with private mobile menus and announcement bars.
- Require composition and behavior checks when extracting chrome, including SEO,
  slots, Astro CSS scope, accessible navigation and package-owned lifecycle.
- Clarify that the compact demo is a starting implementation; this guidance
  update does not refactor starter source or update existing generated sites.

## [7.21.2] - 2026-10-29

- Ship an opt-in, section-owned reveal recipe with focus/hash handling, reduced
  motion, navigation/HMR cleanup and deliberate BFCache preservation.
- Document dependency-update server ownership, restart and HTTP-readiness checks
  using each generated project's selected package manager and runtime.
- Add responsive card guidance for variable-length content and its review matrix.
- Include the recipes and conventions in portable agent context, and check the
  copied reveal source through regression tests and real Astro compilation.

## [7.21.1] - 2026-10-28

- Preserve explicit Button submit/reset types after forwarded attributes.
- Add reusable text/navigation interaction states to Button and Link.
- Add native GET, contextual reset and dynamically inserted form recipes.
- Document validated parent-query context and private/no-store island responses.

## [7.21.0] - 2026-10-26

- Add the optional two-page starter demo with header, active navigation and footer.
- Let consumers choose npm, pnpm or Bun and their Node/Bun script runtime.
- Document components with complete checked usage examples and source-specific guides.
- Add portable frontend conventions and original project/maintainer skills.
- Correct registration conflicts and comment-safe configuration edits.
- Retain original/upstream licenses and scoped Vercel transitive dependency fixes.
- Prepare the landing, Examples and Docs with expanded FAQs, consistent credits
  and refined personal-package illustrations.

## [7.20.0] - 2026-10-25

- Add the modular project wizard and later `add`, `locale add` and `status` commands.
- Select source-specific Content Collection examples and optional integrations.
- Scaffold new languages from current dictionary keys with empty translations.
