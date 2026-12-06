# ADR-0004: Track applied roles in browser-local storage and hide them with a client-side filter

- **Status:** Accepted
- **Date:** 2026-12-01
- **Deciders:** Frontend/UX owner, QA/test owner, Requirements analyst, System architect

## Context

This is a retrospective record. The web client already ships a per-card "Mark as applied" control and a "Hide applied roles" filter; this document fixes the two decisions behind it — *where the applied state lives and how it is identified*, and *how hiding composes with the existing filter chain*. The buildless static-client architecture was settled in `ADR-0001`, and the existing filter pipeline in `ADR-0002`; neither changes here.

Facts that shape the decision:

- `public/app.js` line 6 defines `read(key,fallback)`, which wraps `JSON.parse(localStorage.getItem(key))` in `try/catch` and coalesces `null` to the fallback. Line 7 restores saved roles with `new Set(read('skynet-saved',[]))`.
- Lines 8–10 add applied state: `storedApplied=read('skynet-applied',[])` is accepted only when `Array.isArray(storedApplied)`, and non-string entries are dropped by `filter(id=>typeof id==='string')`; `hideApplied=read('skynet-hide-applied',false)===true` accepts the stored value only when it is exactly the boolean `true`.
- Lines 11–14 define `persistAppliedPreference(key,value)`, which wraps `localStorage.setItem(key, JSON.stringify(value))` in `try/catch`; on failure it writes "Changes are available for this visit only because browser storage is unavailable." into `#applied-storage-status` and leaves in-memory state usable.
- Line 15 sets the `#hide-applied` checkbox from the restored preference before any render.
- Line 17 defines the identity key used throughout: `idFor(x)=` `"${x.company}|${x.title}|${x.url}"`. This is the same key the saved-roles feature already uses. The server's payload also exposes an `id` (`server.js` `refresh()` sets `id: key(x)`, where `key` is the lowercased, query-stripped URL or `company|title|location`), so the browser deliberately keys on a *different*, display-derived identity.
- `render()` (lines 28–68) is the single rendering path. The filter predicates run in a fixed order: keyword include/exclude (line 32), then `hideApplied&&applied.has(idFor(x))` (line 34), then Saved mode (line 35), then free-text search, location, type, and posted-since. Sorting, pagination clamping (`page=Math.min(page,pages-1)`, line 42), counters, and the `.empty` state follow.
- Each card builds a `<button class="mark-applied">` (lines 53–63) with `type="button"`, text `"Mark as applied"` or `"✓ Applied"`, the `is-applied` class, `aria-pressed` set from state, and a state-dependent `aria-label`. Its click handler toggles `idFor(x)` in the `applied` set, persists the array, and calls `render(id)`; when `hideApplied` is on it then focuses `#hide-applied` because the card has been removed.
- `render(focusAppliedId)` (line 28) re-creates every card node on each pass; line 66 re-focuses the replacement button whose identity equals `focusAppliedId`, which is what keeps keyboard focus stable across the re-render.
- Lines 70–73 handle the hide checkbox: set `hideApplied`, persist the boolean, reset `page=0`, and render. Line 74 handles Clear filters: it empties the six search/select controls, sets `hideApplied=false`, unchecks the box, persists `false`, resets `page=0`, and renders — but it never touches `skynet-applied`, so applications survive a clear.
- `public/index.html` places an `.applied-controls` block between the results heading and `#cards`, containing `<input id="hide-applied" type="checkbox">` with the visible label "Hide applied roles" and `<p id="applied-storage-status" role="status">` for the degraded-storage message.
- `public/style.css` appends `.applied-controls` and `.mark-applied` rules, including an `.is-applied` green state with a `.dark .mark-applied.is-applied` override (the `dark` class is on `<body>`) and `:focus-visible` outlines for both the button and the checkbox.
- No server, API, cache-format, or CLI change is involved; `server.js` still serves only `index.html`, `app.js`, and `style.css`, and the terminal program in `src/` has no applied concept.
- Behaviour is covered by `test/applied-roles.test.js` (five tests: toggle/persist/restore/undo plus focus; hide combined with saved and keyword/location filters and Clear preserving applications; hide persistence, pagination clamp, and focus hand-off; malformed preferences; blocked storage writes), using the DOM harness in `test/helpers/browser.js`.
- `US-004` is the dedicated requirements artifact; `US-001` criteria 6 and 8 establish the identity and Clear-filters conventions this follows.

Assumptions:

- The applied set is small (tens to low hundreds of roles per student) and non-sensitive, so a JSON array in local storage is an appropriate home and an unbounded set is acceptable for this milestone.
- A listing's company, title, and URL are stable enough between refreshes that the derived identity is a reasonable key; a listing whose URL query or title changes may lose its applied status, which is accepted.
- Hiding applied roles is a *view* filter, not a delete: the identities persist until the student unmarks them, and Clear filters only turns the view filter off.
- The audience's browsers support `Element.classList`, `localStorage`, and `aria-pressed`, all long-baseline features.

Quality attributes driving the decision: **privacy and locality** (applied status is personal and stays on the device), **preservation of the no-API architecture** (tracking creates no endpoint, account, or cache field), **immediacy** (marking and hiding update the current page with no reload or network call), **reuse of the existing rendering pipeline** (one filter chain, one pagination clamp, one empty state), **graceful degradation** when storage is blocked, and **testability** through the deterministic DOM harness.

## Decision

We will store applied-role identities in browser local storage as a JSON array under `skynet-applied`, identify each listing by the derived key `company|title|url`, and store the "hide applied" view preference as the JSON boolean `skynet-hide-applied`. The applied control is a per-card native button carrying `aria-pressed`; the hide decision is an `hideApplied && applied.has(idFor(x))` predicate inside the existing `render()` chain, evaluated after keyword matching and before Saved mode. Clear filters unchecks the hide view but preserves applied identities. Storage reads are validated (array of strings; boolean exactly `true`), and storage writes fall back to session-only behaviour with a status message. No server, API, cache, or CLI change is made.

The path from click to persisted and rendered state:

```
  Student
     |
     |  click .mark-applied        (app.js:58)
     v
  applied set toggle              applied.add(idFor(x)) / delete
     |
     +--> persistAppliedPreference('skynet-applied', [...applied])   (call site app.js:60; definition app.js:11)
     |          |
     |          +--  setItem ok  -> key survives reload
     |          +--  setItem throws -> #applied-storage-status "this visit only"
     |
     +--> render(idFor(x))        (app.js:60)
                |
                +--> filter: hideApplied && applied.has(idFor(x)) -> drop if applied and hiding  (app.js:34)
                +--> clamp page -> counters -> rebuild cards
                +--> re-focus replacement .mark-applied (app.js:66)
                     or, if hiding removed the card, focus #hide-applied (app.js:61)
```

Stored shapes, all validated on read:

| Key | Type | Validation | Default when absent/invalid | Written by |
|-----|------|------------|-----------------------------|------------|
| `skynet-applied` | JSON array of strings | must be an array; non-string entries dropped | empty set | card button toggle (app.js:60), never by Clear filters |
| `skynet-hide-applied` | JSON boolean | accepted only when exactly `true` | `false` | hide checkbox change (app.js:72), Clear filters (app.js:74) |

## Consequences

- **Positive:** Applied status needs no account, database, endpoint, or cache field, so the frozen `/api/listings` payload and the PM2.1 test asserting that a cached `updatedAt` is unchanged across consecutive GETs are untouched. Marking and hiding are immediate — one set mutation, one storage write, one re-render — with no network round trip. The feature reuses the existing filter chain, pagination clamp, counters, and empty state, so there is one rendering path rather than a parallel one. Reads are defensive: a non-array, malformed JSON, `null`, or non-string entries degrade to "no applied roles", and a hide value that is not exactly `true` degrades to visible, so corrupt preferences never break loading. A blocked storage write still lets the controls work for the session and explains why. The applied button is a real button with `aria-pressed` and a state-dependent accessible name, and focus is deliberately handed to the replacement node (or the hide checkbox when the card disappears), so keyboard users are not dropped to the top of the page. No dependency or build step is added, and the behaviour is covered by deterministic DOM-harness tests.
- **Negative:** Identity is display-derived (`company|title|url`) and differs from the server's `id`, so a listing whose title, company, or URL text changes — including a URL query or trailing-slash change — loses its applied badge even though the server may still consider it the same listing. The applied set grows without bound and is never reconciled against listings that disappear from the feed. There is no cross-tab sync: two open tabs each hold their own `applied` set in memory, so marking in one tab does not visibly update the other until it reloads, and the last write wins. There is no dedicated "Applied" view or counter — the only way to see applied roles is to leave hiding off and scroll, or to uncheck hiding — and the saved counter does not include applied roles. `persistAppliedPreference` reports both applied and hide failures into the single `#applied-storage-status` element, so the message does not name which preference failed. Storage-blocked mode is per visit and silently forgets state on reload after the one status line.
- **Follow-ups:** Decide whether applied identity should move to the server-provided `id` (and whether the saved-role key should move with it), and update `US-004`, the tests, and this ADR together if so. Add a periodic or refresh-time reconciliation that drops identities no longer present in the feed, or keep them deliberately as a historical record — document the choice. Consider a `storage` event listener so multiple tabs stay in sync. Consider an "Applied" count or view if students need to review applications in one place. Give the two preferences separate status elements, or make the message name the key that failed. Add automated coverage for the default state, keyboard activation, and per-browser scope (criteria 1, 10, and 11), which are currently inspection-only.

## Alternatives Considered

| Alternative | Why rejected |
|-------------|--------------|
| Server- or account-stored applied records (user record, database row, or endpoint) | There are no accounts, no authentication, and no user store (`ADR-0001`); creating identity and persistence infrastructure for a personal tracking flag adds privacy and schema surface far out of proportion to the feature, and would put a network request on every mark. The static three-asset server has no place to apply a per-user preference. |
| Reuse the existing `skynet-saved` set for applied roles | Saved ("I'm interested") and applied ("I've submitted") are distinct states a student wants to tell apart; collapsing them would make the saved view and saved counter lie, and would remove the ability to mark applied without also bookmarking. |
| A separate "Applied" sidebar view instead of a hide checkbox | A second view duplicates the filtered/paginated render path and adds navigation state to reconcile with Explore/Saved, while the common need — "get applied roles out of my way" — is satisfied by a single AND predicate. A view also does not express the "keep them visible but marked" case as directly. Revisit only if students need to review applications in one place. |
| Store full listing snapshots for each applied role | Snapshots go stale the moment a listing is edited or removed, duplicate the feed, and grow storage far faster than an array of identity strings; the card already renders current data from the live feed. |
| Key applied state on the server-provided `id` instead of `idFor` | The server `id` is not exposed to students and can change with the dedupe rule (URL query stripping, location fallback), and the saved-role feature already established `idFor` as the browser's identity. Reusing it keeps one browser identity across both sets; moving to `id` is a reasonable follow-up but should be done for saved roles at the same time, not inconsistently. |
| Encode applied state in a URL query parameter | Would make the state shareable but not persistent, would grow the URL on every mark, and would still need local storage as the real home; it also conflicts with the current client state model, which is not URL-encoded (`ADR-0002`). |

## Links

- `US-004` — mark-as-applied requirement: `docs/requirements/US-004-mark-as-applied.md`
- `US-001` — web search and filtering requirement, acceptance criteria 6 (saved identity and persistence) and 8 (Clear filters): `docs/requirements/US-001-web-funnel-search.md`
- `US-002` / `ADR-0002` — include/exclude keyword filter that the hide predicate composes with: `docs/requirements/US-002-keyword-filtering.md`, `docs/design/ADR-0002-keyword-filter-placement.md`
- `ADR-0001` — web application architecture (buildless static client over a small JSON API): `docs/design/ADR-0001-web-application-architecture.md`
- `public/app.js` — `read()` (line 6), applied/hide restore (lines 8–10), `persistAppliedPreference` (lines 11–14), `idFor` (line 17), `render(focusAppliedId)` and the hide predicate (lines 28, 34), applied button (lines 53–63), hide handler (lines 70–73), Clear filters (line 74)
- `public/index.html` — `#hide-applied` checkbox and `#applied-storage-status` inside `.applied-controls`
- `public/style.css` — `.applied-controls`, `.mark-applied`, `.is-applied`, dark variant, and `:focus-visible` rules
- `server.js` — `refresh()` assigns the payload `id`
- `test/applied-roles.test.js`, `test/helpers/browser.js` — applied-role behaviour tests and DOM harness
- `docs/design/applied-role-toggle-sequence.md` — sequence diagram for marking, undoing, hiding, clearing, and storage failure
