# Project agent entry point

Read .agents/README.md, .agents/AGENTS.md, and .agents/memory/project.md before
working. Then consult lessons, todos, architecture decisions, and relevant skills.
Keep .agents focused on current project facts and technical contracts. Remove
stale tasks; do not store conversations, personal attribution or test-run logs.
Preserve required legal notices.

Use .agents/skills/codebase-memory/SKILL.md for structural codebase inspection.
Use the connected MCP server or install the official CLI if it is missing.
Check graph coverage and read source for gaps. If setup or access is blocked,
report the blocker and continue with targeted source inspection.

Skills and project memory live in .agents/. Create and edit skills only in
.agents/skills/; .claude/skills is a symlink to it so Claude Code reads the same
copy. Keep .claude tracked in git. On Windows, clone with
`git config core.symlinks true`.

Read and follow the bundled .agents/skills/modern-web-guidance/SKILL.md before
working on HTML, CSS, or client-side JavaScript.
