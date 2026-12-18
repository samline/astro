import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { features } from './features/registry.mjs'

// Generic skills from @samline/skills (profile "site"), copied by prepare-package.
export const samlineSkillNames = [
  'samline-workflow',
  'samline-catalog',
  'samline-kickoff',
  'samline-frontend',
  'samline-components',
  'samline-motion',
  'samline-i18n',
  'samline-qa',
  'samline-visual-qa',
  'samline-palette',
  'samline-design-spec',
  'samline-debugging'
]

export const agentSkillNames = [
  ...samlineSkillNames,
  'accessibility',
  'astro',
  'samline-astro',
  'samline-project-kickoff',
  'view-transitions',
  'codebase-memory',
  'deploy-to-vercel',
  'frontend-design',
  'learn-taste',
  'modern-web-guidance',
  'prototype',
  'seo',
  'tailwind-css-patterns',
  'typescript-advanced-types',
  'vite'
]

export const agentContextFiles = [
  'AGENTS.md',
  '.agents/README.md',
  '.agents/AGENTS.md',
  '.agents/memory/project.md',
  '.agents/memory/decisions.md',
  '.agents/memory/frontend-conventions.md',
  '.agents/memory/reveal-recipe.md',
  '.agents/lessons.md',
  '.agents/todos.md',
  '.agents/memory/integrations.md'
]

export const agentSkillIndex = (names, registry) => {
  const rows = names.map((name) => {
    const source =
      registry[name]?.source ??
      ([
        'samline-astro',
        'samline-project-kickoff',
        'view-transitions'
      ].includes(name)
        ? 'Original @samline/astro project workflow (MIT)'
        : 'DeusData/codebase-memory-mcp (MIT; local workflow additions)')
    return `- [${name}](./${name}/SKILL.md): ${source}.`
  })
  return `# Project skills

Read a skill's SKILL.md before applying it. Project conventions and current user
instructions take precedence over generic examples. Source metadata for registry
skills is retained in the root skills-lock.json. Preserve upstream files.

${rows.join('\n')}

Use Codebase Memory through MCP or its CLI for structural codebase inspection.
If neither is available, follow the bundled skill to install the official CLI.
Read source for coverage gaps. Modern Web Guidance applies to HTML, CSS and
client-side JavaScript work.

The samline-* skills come from @samline/skills and hold the generic way of
working (workflow, kickoff, frontend, components, motion, i18n, QA, debugging).
samline-astro, samline-project-kickoff and view-transitions add what is
specific to this starter and win over the generic skills. Refresh the generic
skills with \`npx @samline/skills check\` and \`add --force\`.

For a new project or design handoff, use samline-project-kickoff and its
[copyable prompt](./samline-project-kickoff/references/kickoff-prompt.md).
It is available guidance; generation does not run a design review automatically.

prototype (several variants of a UI behind a picker, then keep the winner) and
learn-taste (turns the client's design corrections into DESIGN.md rules and
checks) are available when a project needs them; nothing runs them
automatically. Their examples assume React, Motion and Tailwind: follow this
project's stack and conventions instead.
`
}

export const configureAgents = async (
  destination,
  { name, tools, kitVersion, deployment }
) => {
  const manifest = JSON.parse(
    await readFile(path.join(destination, 'package.json'), 'utf8')
  )
  const replacements = {
    '{{NAME}}': name,
    '{{INTEGRATIONS}}': integrationSummary(manifest.starter),
    '{{VERSION}}': kitVersion,
    '{{ASTRO}}': manifest.dependencies.astro,
    '{{INSTALL}}': tools.manager,
    '{{RUN}}': tools.runner,
    '{{RUNTIME}}': tools.runtime === 'bun' ? 'Bun' : 'Node.js',
    '{{DEPLOYMENT}}': deployment,
    '{{ISLANDS}}':
      deployment === 'static'
        ? 'Server Islands require adding a supported adapter.'
        : 'Server Islands are available through the selected adapter.'
  }
  for (const file of agentContextFiles) {
    const target = path.join(destination, file)
    let text = await readFile(target, 'utf8')
    for (const [key, value] of Object.entries(replacements))
      text = text.replaceAll(key, value)
    text = selectedGuidance(text, file, manifest.starter.features).replaceAll(
      '{{INTEGRATIONS}}',
      integrationSummary(manifest.starter)
    )
    await writeFile(target, text.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n')
  }
  const names = agentSkillNames.filter(
    (skill) => skill !== 'deploy-to-vercel' || deployment === 'vercel'
  )
  const lockPath = path.join(destination, 'skills-lock.json')
  const lock = JSON.parse(await readFile(lockPath, 'utf8'))
  lock.skills = Object.fromEntries(
    Object.entries(lock.skills).filter(([skill]) => names.includes(skill))
  )
  if (deployment !== 'vercel')
    await rm(path.join(destination, '.agents/skills/deploy-to-vercel'), {
      recursive: true
    })
  await writeFile(lockPath, `${JSON.stringify(lock, null, 2)}\n`)
  await writeFile(
    path.join(destination, '.agents/skills/README.md'),
    agentSkillIndex(names, lock.skills)
  )
}

export const integrationSummary = (
  metadata
) => `Installed: ${metadata.features.length ? metadata.features.map((name) => features[name].label).join(', ') : 'core only'}.
Locales: ${metadata.locales.map((item) => `${item.code}${item.ready ? '' : ' (translation pending)'}`).join(', ')}.
Collections: ${metadata.collections.map((item) => `${item.name} (${item.source}, ${item.mode}${item.configuredAtInstall ? '' : ', configure and activate'})`).join(', ') || 'none'}.

Use package.json starter metadata and actual source/configuration together.
Installed is not proof of configured credentials, active routes or validation.
`

const removeSection = (text, heading) => {
  const start = text.indexOf('## ' + heading + '\n')
  if (start < 0) return text
  const next = text.indexOf('\n## ', start + 3)
  return text.slice(0, start) + (next < 0 ? '' : text.slice(next + 1))
}
const selectedGuidance = (text, file, selected) => {
  if (file === '.agents/AGENTS.md') {
    for (const [feature, heading] of [
      ['mail', 'Server mail'],
      ['content', 'Content and API examples'],
      ['auth', 'Optional authentication']
    ])
      if (!selected.includes(feature)) text = removeSection(text, heading)
    const start = text.indexOf('Keep ldrs in PageLoader')
    const end = text.indexOf('\n## ', start)
    if (start >= 0) text = text.slice(0, start) + text.slice(end)
  }
  if (file === '.agents/memory/decisions.md') {
    if (!selected.includes('auth'))
      text = removeSection(text, 'Authentication boundary')
    text = text.replace(
      'Tailwind owns design tokens. Theme initialization runs before paint. GTM is\noptional and starts with denied consent signals; analytics and advertising are\nindependent. PageLoader retains ldrs to make animation changes straightforward.',
      'Tailwind owns design tokens. Read memory/integrations.md for installed optional\ncapabilities and each installed feature README before changing its API.'
    )
  }
  return text
}
