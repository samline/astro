# Project agent context

This directory contains the project's conventions, persistent memory, and bundled
skills. Start here for the current project contracts.

## Reading order

1. [AGENTS.md](./AGENTS.md): coding and architecture conventions.
2. [memory/project.md](./memory/project.md): project identity, tools, and deployment.
3. [lessons.md](./lessons.md): applicable technical pitfalls.
4. [todos.md](./todos.md): current actionable work.
5. [memory/decisions.md](./memory/decisions.md): inherited and new design decisions.
6. [memory/frontend-conventions.md](./memory/frontend-conventions.md): UI ownership and example conventions.
7. [skills/README.md](./skills/README.md): skill index and provenance.

Keep current project facts, decisions and actionable tasks. Update contracts in
place and remove completed tasks, abandoned plans and superseded rules. Do not
store conversations, personal attribution, session summaries, test-run logs,
commit histories or temporary evidence. Report validation in change descriptions.
Keep secrets and unrelated project context out of memory. Preserve legal notices.

## Where a correction goes

When the client or owner corrects or decides something, rewrite the rule where it
belongs and delete the version it replaces; never append a dated entry beside it.

- Visual taste and design corrections: DESIGN.md through the learn-taste skill.
- Component behavior or API: the component README.
- Architecture, rendering or data ownership: memory/decisions.md.
- Project-wide conventions: AGENTS.md or memory/frontend-conventions.md.
- A technical trap that cost real time and is not obvious from the code:
  lessons.md, as a rule plus its reason, without dates or narrative.
- Open work: todos.md, removed once done or abandoned.
- Evidence (captures, measurements, logs, "verified at 320px"): the change
  description or the ignored .local/ directory, never .agents.

memory/project.md describes the current state, not how it was reached. Keep
lessons.md near 120 lines, todos.md near 80 and each memory file under 500; past
that, merge, move rules to their owner or delete what no longer applies. At each
milestone (a delivered stage, a release, a design revision) reconcile .agents
against the current source and remove superseded rules. Run `check:agents` for an
advisory scan of dated headings, evidence paths and oversized files. Keep a
deliberate case with `agents-ignore: <rule> <reason>` on the same or previous line
(anywhere in the file for oversized-file); `--strict` makes findings fail.

Developer documentation and memory are written in English. Component API docs
belong beside the source at src/components/<Name>/README.md.

Skills are guidance. Current user instructions and project conventions take
precedence over generic examples. Verify version-sensitive APIs against installed
versions and official documentation. Follow the user's authorized scope for
publishing, deployment, or external communications.

Keep .agents, root AGENTS.md, and skills-lock.json versioned with the project.
They are developer resources and are not public site assets. The root lockfile
records upstream skill sources; preserve upstream files when formatting.

Read memory/integrations.md for installed features, collections and pending locale translations.

Use the bundled samline-astro skill for this distribution's project workflow.

For opt-in scroll entrances, read [the reveal recipe](./memory/reveal-recipe.md).

For new projects and design handoffs, use the bundled
[samline-project-kickoff skill](./skills/samline-project-kickoff/SKILL.md) and
[copyable kickoff prompt](./skills/samline-project-kickoff/references/kickoff-prompt.md).
These are optional workflows; generation does not run them automatically.

Before adding Astro ClientRouter or writing page-transition CSS, read the bundled
[view-transitions skill](./skills/view-transitions/SKILL.md) and its
[effect dictionary](./skills/view-transitions/references/effects.md).
