# AI assistance: applied roles

- Date: 2026-12-01
- Tool: OpenAI Codex desktop, build agent.
- Task: implement the requested Mark as applied card control and persistent Hide applied roles filter, together with automated regression tests.
- Prompt/interaction scope: add a toggle showing green “✓ Applied” with undo; persist IDs and the hide preference in localStorage; combine hiding with search, filters and saved mode; Clear filters unchecks hiding without deleting applied IDs; handle malformed stored data and blocked writes; maintain pagination and accessible controls; use the existing DOM test harness.
- AI-shaped portions: `public/app.js`, `public/index.html`, `public/style.css`, `test/applied-roles.test.js`, the focus stub in `test/helpers/browser.js`, and this disclosure. On 2026-12-01 the PM2.4 artifacts `docs/requirements/US-004-mark-as-applied.md`, `docs/design/ADR-0004-applied-role-tracking-and-hide-filter.md`, and `docs/design/applied-role-toggle-sequence.md` were also generated with the course build agent from the shipped code, and are disclosed here.
- Verification: automated tests exercise toggle/undo, restoration, filter combinations, clear behavior, pagination/focus, malformed preferences and blocked writes. The DOM harness does not replace a real-browser layout/accessibility check. The artifacts' line references and behavioural claims were checked against the merged code during peer review; human review and final accuracy verification remain the team's responsibility.
- Student contributions: requested the behavior and scope. Human review and final verification remain the team's responsibility; no completed human review is claimed here.
