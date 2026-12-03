import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// Advisory memory lint: .agents should describe the current project, not how it
// got there. It flags dated entries, evidence kept in memory and files that grew
// past the point where an agent reads them reliably. It cannot judge whether a
// rule is still true; reconcile memory against the source at each milestone.
// Silence a deliberate case on the same or previous line (or anywhere in the
// file for oversized-file) with:
//   agents-ignore: <rule-id> <reason>
export const agentRules = [
  {
    id: 'dated-heading',
    message:
      'Encabezado con fecha: reescribe la regla vigente en su documento dueño y borra la anterior.',
    pattern: /^#{1,6}\s.*\b\d{4}-\d{2}-\d{2}\b/
  },
  {
    id: 'evidence-path',
    message:
      'Evidencia en memoria: las capturas y registros van en la descripción del cambio o en .local/.',
    pattern:
      /\.local\/[^\s)`'"]+\.(?:png|jpe?g|webp|gif|mp4|webm|log|har|txt)\b|^\s*(?:[-*]\s*)?(?:Evidence|Evidencia)\s*:/i
  }
]

// Line budgets per file name; any other memory file uses the default.
export const lineBudgets = { 'lessons.md': 120, 'todos.md': 80 }
const defaultBudget = 500

const ignored = /agents-ignore:\s*([a-z-]+)\s+[\p{L}\d]/u

/** Return advisory findings for one memory file. */
export const findAgentIssues = (source, name = 'memory.md') => {
  const lines = source.split('\n')
  const issues = []
  lines.forEach((text, index) => {
    for (const rule of agentRules) {
      if (!rule.pattern.test(text)) continue
      const exempt = [text, lines[index - 1] ?? '']
        .map((line) => line.match(ignored)?.[1])
        .includes(rule.id)
      if (!exempt)
        issues.push({ line: index + 1, rule: rule.id, message: rule.message })
    }
  })
  const budget = lineBudgets[name] ?? defaultBudget
  const length = source.trimEnd().split('\n').length
  const exempt = lines.some(
    (line) => line.match(ignored)?.[1] === 'oversized-file'
  )
  if (length > budget && !exempt)
    issues.push({
      line: 1,
      rule: 'oversized-file',
      message: `${length} líneas (límite orientativo ${budget}): fusiona, mueve reglas a su dueño o borra lo obsoleto.`
    })
  return issues
}

const memoryFiles = async (directory) => {
  const files = []
  for (const name of ['README.md', 'AGENTS.md', 'lessons.md', 'todos.md'])
    files.push(path.join(directory, name))
  const walk = async (folder) => {
    let entries = []
    try {
      entries = await readdir(folder, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const file = path.join(folder, entry.name)
      if (entry.isDirectory()) await walk(file)
      else if (entry.name.endsWith('.md')) files.push(file)
    }
  }
  await walk(path.join(directory, 'memory'))
  return files
}

const checkDirectory = async (directory) => {
  const issues = []
  for (const file of await memoryFiles(directory)) {
    let source
    try {
      source = await readFile(file, 'utf8')
    } catch {
      continue
    }
    for (const issue of findAgentIssues(source, path.basename(file)))
      issues.push({ file, ...issue })
  }
  return issues
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const strict = process.argv.includes('--strict')
  const directory = path.resolve('.agents')
  try {
    await readdir(directory)
  } catch {
    console.error('agents: no se encontró .agents en el directorio actual.')
    process.exit(1)
  }
  const issues = await checkDirectory(directory)
  for (const issue of issues)
    console.warn(
      `${path.relative(process.cwd(), issue.file)}:${issue.line}: [${issue.rule}] ${issue.message}`
    )
  if (!issues.length) console.log('agents: memoria sin patrones por revisar.')
  else {
    console.warn(
      `\nagents: ${issues.length} hallazgo(s) por revisar. Corrige o documenta la excepción con "agents-ignore: <regla> <motivo>".`
    )
    if (strict) process.exitCode = 1
  }
}
