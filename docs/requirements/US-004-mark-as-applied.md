# User Stories: Skynet Internship Finder — Mark as Applied and Hide Applied Roles

## US-004 — Mark a listing as applied and optionally hide applied roles

**Story:** As a student tracking internship applications, I want to mark a listing as applied and choose whether applied roles stay visible, so that I can avoid re-applying to or re-scanning roles I have already handled.

**Acceptance Criteria**

1. Given a browser that has never loaded the page and therefore holds no `skynet-applied` or `skynet-hide-applied` entry in local storage, when the student opens the page and the listings finish loading, then every rendered card carries a native button labelled "Mark as applied" with `aria-pressed="false"` and without the `is-applied` class, the "Hide applied roles" checkbox is unchecked, the storage status line is empty, and loading the page writes nothing to local storage.

2. Given a card is showing "Mark as applied", when the student activates that button, then the listing's identity `company|title|url` is added to the `skynet-applied` array (serialised as a JSON array of strings), the button's text becomes "✓ Applied", it gains the `is-applied` class, its `aria-pressed` becomes `"true"`, its accessible name becomes "Undo applied status for {title} at {company}", the change appears in the current page load with no reload and no network request, and keyboard focus remains on the replacement button because re-rendering replaces the original element.

3. Given a card is showing "✓ Applied", when the student activates that button again, then the listing's identity is removed from `skynet-applied`, the button returns to "Mark as applied" with `aria-pressed="false"`, the `is-applied` class is removed, the accessible name returns to "Mark as applied: {title} at {company}", and focus remains on the replacement button.

4. Given `skynet-applied` already holds one or more identities before the page is opened, when the student opens or reloads the page and loading finishes, then every card whose identity is in that array renders in the applied state described in criterion 2, every other card renders in the state described in criterion 1, and the visible applied state requires no interaction after load.

5. Given at least one role is marked applied, when the student checks "Hide applied roles", then every applied listing is removed from the results, the `skynet-hide-applied` entry holds the JSON boolean `true`, the results return to page 1, and the hide condition combines with every other active control — Saved roles view, search text, Include keywords, Exclude keywords, Location, Opportunity type, and Posted since — so that only listings satisfying both the hide condition and every other populated control are shown; unchecking the box restores the applied listings without deleting their stored identities.

6. Given the student has marked roles applied, populated one or more search filters, and checked "Hide applied roles", when the student activates Clear filters, then the search text, Include keywords, Exclude keywords, Location, Opportunity type, and Posted since controls are emptied, the hide checkbox is unchecked and `skynet-hide-applied` is set to the JSON boolean `false`, the results return to page 1, the selected Explore or Saved view is preserved, and the `skynet-applied` identities together with the applied badges are preserved rather than cleared.

7. Given "Hide applied roles" is checked and the student is viewing the last results page, when the student marks a listing on that page as applied (or otherwise causes the visible set to shrink), then the pagination indicator clamps to a valid page, Previous and Next disable at the new bounds, the matching-results counter reflects the reduced set, and focus moves to the "Hide applied roles" checkbox because the card that held the activated button has been removed.

8. Given the stored preference is absent, holds JSON `null`, holds a value that is not parseable JSON, holds a non-array for `skynet-applied`, or holds an array containing non-string entries — and separately, `skynet-hide-applied` holds anything other than the JSON boolean `true` — when the student opens the page, then the page treats the applied set as empty and the hide preference as false, renders every listing normally, shows no error text, raises no uncaught script error, and the controls remain usable.

9. Given the browser refuses or throws on local-storage writes, when the student marks or unmarks a role and separately toggles or clears the hide preference, then the in-memory state changes and the controls keep working for the current visit, the status line reports that changes are available "for this visit only", and Clear filters still completes without throwing.

10. Given the applied control is a native `<button type="button">` and the hide control is a native checkbox with a visible label, when the student reaches the applied button by keyboard and presses Enter, and separately presses Space, then the applied state toggles exactly once per key press; `aria-pressed` and the accessible name reflect the new state; both controls show a visible focus outline; and the hide checkbox is announced with its "Hide applied roles" label.

11. Given the student marks roles applied in one browser, when the student opens the page in a different browser or a profile whose local storage has been cleared, then that browser shows no applied badges and an unchecked hide box, because the state is stored only in that browser; no account field, cookie, request payload, or server endpoint carries it, and the `GET /api/listings` request and response are identical regardless of applied state.

**Priority:** Should-have (MoSCoW) — marking applications is a useful tracking aid but is not named in `README.md`'s headline feature list; it extends the existing saved-roles workflow and the Clear-filters contract rather than defining the product.

**Related requirements:** Refines US-001 — `docs/requirements/US-001-web-funnel-search.md` — specifically acceptance criterion 6 (a listing keeps a stable identity across refreshes) and criterion 8 (Clear filters preserves the Explore/Saved view and saved roles), whose conventions this enhancement follows for applied identities. Design record: ADR-0004 — `docs/design/ADR-0004-applied-role-tracking-and-hide-filter.md`; interaction view: `docs/design/applied-role-toggle-sequence.md`. The include/exclude keyword controls that criterion 5 holds constant are defined in US-002 — `docs/requirements/US-002-keyword-filtering.md`.

**Assumptions / dependencies:**
- Applied identity is derived in the browser as `company|title|url`, the same key the saved-roles feature uses; it does not use the server's `id` field. If a listing's company, title, or URL changes across a refresh, its applied status is not carried over.
- The state lives in two local-storage entries: `skynet-applied`, a JSON array of identity strings, and `skynet-hide-applied`, a JSON boolean accepted only when it is exactly `true`; both are per-browser and non-sensitive.
- Listing data is held in memory in the browser and filtering, sorting, and pagination remain client-side; applying or hiding records that state locally and never changes the `/api/listings` payload, so no server, cache, or API change is required.
- The "Hide applied roles" checkbox and its status line are placed between the results heading and the card grid; the applied control is added to each card without changing the existing save control, application link, tags, or posting date.
- Coverage: the five tests in `test/applied-roles.test.js` exercise criteria 2, 3, 4, 5, 6, 7, 8, and 9. Criteria 1, 10, and 11 have no dedicated automated test and must be verified by inspection or demonstration.
- This enhancement is implemented on the `feat/applied-roles` branch and merged into `main` on 2026-12-01 (feature commit `dfc0dbe`, merge commit `979a412`); this story records its requirement for PM2.4.
