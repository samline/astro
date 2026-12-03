import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { findAgentIssues } from '../scripts/check-agents.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const rules = (source, name) =>
  findAgentIssues(source, name).map((issue) => issue.rule)

test('agents lint flags chronology and evidence kept in memory', () => {
  for (const [source, rule] of [
    ['## Owner review — 2026-10-27: Home polish', 'dated-heading'],
    ['### 2026-11-02 Canonical translation ownership', 'dated-heading'],
    ['Evidence: .local/catalog/outline.png', 'evidence-path'],
    ['See .local/qa/mobile-320.webp for the result.', 'evidence-path'],
    ['- Evidencia: captura del panel', 'evidence-path']
  ])
    assert.deepEqual(rules(source), [rule], source)
})

test('agents lint leaves current rules and documented exceptions alone', () => {
  for (const source of [
    '## Where a correction goes',
    'Private notes go in the ignored .local/ directory.',
    'Keep a note in .local/upstream/<package>.md.',
    'The launch epoch is 2026-10-01 and must not change.',
    '<!-- agents-ignore: dated-heading Release date is the subject -->\n## 7.0 released 2026-01-01'
  ])
    assert.deepEqual(rules(source), [], source)
  assert.deepEqual(
    rules('<!-- agents-ignore: dated-heading -->\n## Review 2026-01-01'),
    ['dated-heading'],
    'an exception needs a reason'
  )
})

test('agents lint applies line budgets per file', () => {
  const lines = (count) =>
    Array.from({ length: count }, () => 'rule').join('\n')
  assert.deepEqual(rules(lines(120), 'lessons.md'), [])
  assert.deepEqual(rules(lines(121), 'lessons.md'), ['oversized-file'])
  assert.deepEqual(rules(lines(81), 'todos.md'), ['oversized-file'])
  assert.deepEqual(rules(lines(500), 'project.md'), [])
  assert.deepEqual(rules(lines(501), 'project.md'), ['oversized-file'])
  assert.deepEqual(
    rules(
      `<!-- agents-ignore: oversized-file Generated reference -->\n${lines(600)}`,
      'project.md'
    ),
    []
  )
})

test('repository and seed memory are clean and the command stays advisory', () => {
  const run = (cwd, ...args) =>
    spawnSync(
      process.execPath,
      [path.join(root, 'scripts/check-agents.mjs'), ...args],
      { cwd, encoding: 'utf8' }
    )
  for (const cwd of [root, path.join(root, 'scripts/agent-context')]) {
    const result = run(cwd, '--strict')
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /sin patrones por revisar/)
  }
})
