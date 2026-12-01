# AI assistance: applied roles

- Date: 2026-12-01
- Tool: OpenAI Codex desktop, build agent.
- Task: implement the requested Mark as applied card control and persistent Hide applied roles filter, together with automated regression tests.
- Prompt/interaction scope: add a toggle showing green “✓ Applied” with undo; persist IDs and the hide preference in localStorage; combine hiding with search, filters and saved mode; Clear filters unchecks hiding without deleting applied IDs; handle malformed stored data and blocked writes; maintain pagination and accessible controls; use the existing DOM test harness. Requirements/design artifacts are owned by a teammate and were not generated for this change.
- AI-shaped portions: `public/app.js`, `public/index.html`, `public/style.css`, `test/applied-roles.test.js`, the focus stub in `test/helpers/browser.js`, and this disclosure.
- Verification: automated tests exercise toggle/undo, restoration, filter combinations, clear behavior, pagination/focus, malformed preferences and blocked writes. The DOM harness does not replace a real-browser layout/accessibility check.
- Student contributions: requested the behavior and scope. Human review and final verification remain the team's responsibility; no completed human review is claimed here.
