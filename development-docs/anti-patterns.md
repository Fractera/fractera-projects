# Anti-patterns

Dead ends this element has already paid for. One entry per measured failure, newest on top: the symptom, the cause, the cure — and in
the cure, the sign that warns before the same failure comes again. An entry is written after a failure was measured, never as a
precaution: the template hands every new element this table empty.

| Symptom | Cause | Cure |
|---|---|---|
| A tool's document remounted on every tick: all ticks popped again, the map flashed (step 5, 2026-12-18) | `_tools/artifact-markdown` builds its `components` map anew at each render: every re-render gives React new element types and remounts the whole tree | Draw such a tool's element once (`useMemo` on its data) and animate it from outside React (attributes such as `data-tick` + CSS). Sign: a render prop or components map created inside the tool's render |
| On a phone the scroll picked the event and »» scrolled the page instead of stepping (step 5, 2026-12-18; round 2's code) | A `matchMedia` flag was set only in its `change` listener: it never read the width at mount | Read a media query once at mount, then listen (`on(); mq.addEventListener("change", on)`). Sign: a state «read in an effect» with no first call |
| For one frame the phone showed the old feed under the new event; a 100 ms sampler missed the cut (step 5, 2026-12-18) | State derived from a prop change was reset in a passive `useEffect` (runs after paint) | Reset what must not flash in `useLayoutEffect`; prove it with a MutationObserver snapshot at the exact change, not by sampling |
