# Sequence Diagram: Mark a role as applied and hide applied roles

One diagram per scenario; this diagram covers page load with restoration plus marking, undoing, hiding, clearing filters, and a blocked storage write.

## Diagram

```
[ Student ]   [:AppliedControl]   [:App render()]   [:LocalStorage]   [:HideControl]
     :                :                   :                 :                 :
== Fragment A: page load - restore applied set and hide preference, then render ==
     : 1. open/reload:                  :                 :                 :
     |----------------------------------->|                 :                 :
     :                :                   | 2. read skynet-applied           :
     :                :                   |---------------->|                 :
     :                :                   | 3. array | null/invalid          :
     :                :                   |<----------------|                 :
     :                :                   | 4. applied = Set(strings only)   :
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :
     :                :                   | 5. read skynet-hide-applied      :
     :                :                   |---------------->|                 :
     :                :                   | 6. true | other                  :
     :                :                   |<----------------|                 :
     :                :                   | 7. checked <- hideApplied        :
     :                :                   |---------------------------------->|
     :                :                   | 8. render(): cards show applied  :
     :                :<------------------|    state from applied set        :
     :                :                   :                 :                 :

== Fragment B: mark applied while hiding is off ==
     : 9. click       :                   :                 :                 :
     |--------------->|                   :                 :                 :
     :                | 10. toggleApplied(idFor(x))          :                 :
     :                |------------------>|                 :                 :
     :                :                   | 11. setItem skynet-applied       :
     :                :                   |---------------->|                 :
     :                :                   | 12. ok                           :
     :                :                   |<----------------|                 :
     :                :                   | 13. render(idFor(x))             :
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :
     :                | 14. rebuild: "✓ Applied", aria-pressed=true, focus    :
     :                |<------------------|                 :                 :
     :                :                   :                 :                 :

== Fragment C: mark applied while hiding is on - card is removed, focus moves to checkbox ==
     : 15. click      :                   :                 :                 :
     |--------------->|                   :                 :                 :
     :                | 16. toggleApplied(id)              :                 :
     :                |------------------>|                 :                 :
     :                :                   | 17. setItem skynet-applied       :
     :                :                   |---------------->|                 :
     :                :                   | 18. render(id): hide predicate drops card
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :
     :                :                   | 19. focus #hide-applied          :
     :                :                   |---------------------------------->|

== Fragment D: undo applied ==
     : 20. click      :                   :                 :                 :
     |--------------->|                   :                 :                 :
     :                | 21. toggleApplied(id) removes      :                 :
     :                |------------------>|                 :                 :
     :                :                   | 22. setItem skynet-applied       :
     :                :                   |---------------->|                 :
     :                :                   | 23. render(id) -> "Mark as applied", focus
     :                |<------------------|                 :                 :
     :                :                   :                 :                 :

== Fragment E: toggle hide ==
     : 24. change     :                   :                 :                 :
     |------------------------------------------------------------>|         :
     :                :                   | 25. hideApplied <- checked         :
     :                :                   |<-----------------------------------|
     :                :                   | 26. setItem skynet-hide-applied    :
     :                :                   |---------------->|                 :
     :                :                   | 27. page=0; render()               :
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :

== Fragment F: clear filters - hide off, applications preserved ==
     : 28. click #reset                   :                 :                 :
     |----------------------------------->|                 :                 :
     :                :                   | 29. empty 6 controls; hideApplied=false; page=0
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :
     :                :                   | 30. checked <- false              :
     :                :                   |---------------------------------->|
     :                :                   | 31. setItem skynet-hide-applied=false
     :                :                   |---------------->|                 :
     :                :                   | 32. render(): applied set untouched
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :

== Fragment G: storage write blocked (alternate for 11/17/22/26/31) ==
     :                :                   | setItem(...) throws               :
     :                :                   |---------------->|                 :
     :                :                   |<----------------|                 :
     :                :                   | catch: status <- "this visit only" :
     :                :                   |----+            :                 :
     :                :                   |<---+            :                 :
     :                :                   | continue in-memory render         :
     :                |<------------------|                 :                 :
```

## Notation
- header row — participants (actor and system components); components carry a `:Type` suffix, and the card control is `.mark-applied`
- vertical line — lifeline (time flows downward)
- `|` block between two lifeline points — activation bar (the participant is executing); idle lifelines are drawn as `:` so that active segments read as bars
- `--->` solid arrow — synchronous message / call
- `<---` arrow back — return message
- `----+` / `<---+` — corner of a self-message loop (a participant acting on itself)
- number every message in time order (`1.`, `2.`, ...)
- `== ... ==` — scenario fragment label; it delimits the sub-flows and carries no messages
- Fragment G is an alternate that replaces the success return of any `setItem` in Fragments B–F when the write throws

## Scenario
- **Use case:** `US-004` — mark a listing as applied and optionally hide applied roles
- **Preconditions:** The static client is served (`index.html`, `app.js`, `style.css`); listings have loaded from `GET /api/listings`; `#hide-applied` and each card's `.mark-applied` button exist; `public/app.js` has executed, restoring `skynet-applied` and `skynet-hide-applied` through `read(key,fallback)`; `localStorage` is either available or failing safely under `persistAppliedPreference`'s `try/catch`.
- **Outcome:** `skynet-applied` holds the identities (`company|title|url`) of the roles the student marked; `skynet-hide-applied` holds the JSON boolean `true` or `false`; applied cards render "✓ Applied" with `aria-pressed="true"`; when hiding is on those cards are absent from the results and the page is clamped to a valid page; Clear filters turns hiding off but preserves the applied identities; a blocked write leaves the controls working for the visit and explains why.

## Messages

| # | From → To | Message | Kind |
|---|-----------|---------|------|
| 1 | [Student] → [:App render()] | open or reload the page; `load()` requests listings and calls `render()` | call |
| 2 | [:App render()] → [:LocalStorage] | `getItem('skynet-applied')` via `read()` | call |
| 3 | [:LocalStorage] → [:App render()] | returns the stored JSON, or `null`/invalid text | return |
| 4 | [:App render()] → [:App render()] | accept only an array and keep only string entries; build the `applied` set | self-call |
| 5 | [:App render()] → [:LocalStorage] | `getItem('skynet-hide-applied')` via `read()` | call |
| 6 | [:LocalStorage] → [:App render()] | returns the stored JSON, or `null`/invalid text | return |
| 7 | [:App render()] → [:HideControl] | set `#hide-applied.checked` to `hideApplied` (true only when stored value is exactly `true`) | call |
| 8 | [:App render()] → [:AppliedControl] | render each card; apply the `is-applied` class, "✓ Applied", and `aria-pressed="true"` when its identity is in the set | call |
| 9 | [Student] → [:AppliedControl] | click, or press Enter/Space on, "Mark as applied" while hiding is off | call |
| 10 | [:AppliedControl] → [:App render()] | `toggleApplied(idFor(x))` adds the identity | call |
| 11 | [:App render()] → [:LocalStorage] | `setItem('skynet-applied', JSON.stringify([...applied]))` | call |
| 12 | [:LocalStorage] → [:App render()] | write succeeds | return |
| 13 | [:App render()] → [:App render()] | `render(idFor(x))` re-filters, clamps the page, and rebuilds cards | self-call |
| 14 | [:App render()] → [:AppliedControl] | replacement button shows "✓ Applied" with `aria-pressed="true"` and receives focus | call |
| 15 | [Student] → [:AppliedControl] | click "Mark as applied" while hiding is on | call |
| 16 | [:AppliedControl] → [:App render()] | `toggleApplied(idFor(x))` adds the identity | call |
| 17 | [:App render()] → [:LocalStorage] | `setItem('skynet-applied', ...)` | call |
| 18 | [:App render()] → [:App render()] | `render(id)`; the `hideApplied && applied.has(idFor(x))` predicate removes the card and the page clamps | self-call |
| 19 | [:App render()] → [:HideControl] | `#hide-applied.focus()` because the activated card was removed | call |
| 20 | [Student] → [:AppliedControl] | click "✓ Applied" to undo | call |
| 21 | [:AppliedControl] → [:App render()] | `toggleApplied(idFor(x))` removes the identity | call |
| 22 | [:App render()] → [:LocalStorage] | `setItem('skynet-applied', ...)` | call |
| 23 | [:App render()] → [:AppliedControl] | replacement shows "Mark as applied" with `aria-pressed="false"` and receives focus | call |
| 24 | [Student] → [:HideControl] | change the "Hide applied roles" checkbox | call |
| 25 | [:HideControl] → [:App render()] | `hideApplied = #hide-applied.checked` | call |
| 26 | [:App render()] → [:LocalStorage] | `setItem('skynet-hide-applied', JSON.stringify(hideApplied))` | call |
| 27 | [:App render()] → [:App render()] | `page = 0`; `render()` | self-call |
| 28 | [Student] → [:App render()] | click Clear filters (`#reset`) | call |
| 29 | [:App render()] → [:App render()] | empty the six search/select controls; `hideApplied = false`; `page = 0`; do not modify the applied set | self-call |
| 30 | [:App render()] → [:HideControl] | set `#hide-applied.checked = false` | call |
| 31 | [:App render()] → [:LocalStorage] | `setItem('skynet-hide-applied', JSON.stringify(false))` | call |
| 32 | [:App render()] → [:App render()] | `render()` with the applied set and badges preserved | self-call |
| 33 | [:App render()] → [:LocalStorage] | any `setItem` in messages 11, 17, 22, 26, or 31 throws | call |
| 34 | [:LocalStorage] → [:App render()] | the thrown error propagates to `persistAppliedPreference` | return |
| 35 | [:App render()] → [:App render()] | catch: write "Changes are available for this visit only…" into `#applied-storage-status` | self-call |
| 36 | [:App render()] → [:AppliedControl] | continue; in-memory state and rendering proceed for this visit | call |

Messages 15–19 describe the hiding variant of a mark, 20–23 the undo path, 24–27 the hide toggle, 28–32 Clear filters, and 33–36 the alternate failure path; they are mutually exclusive sub-flows, and numbering continues in reading order so every step has one identifier.
