# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start Vite dev server (localhost:5173)
npm run build      # production build → dist/
npm run preview    # serve the dist/ build locally
npm run lint       # ESLint across all files
```

No test suite exists yet.

## Architecture

This is a **React 19 + Vite** single-page portfolio with zero routing — view state is held entirely in `App.jsx`.

### View state machine

`App.jsx` owns three state variables: `view` (`'welcome' | 'recruiter' | 'dev'`), `selected` (which orb was clicked on the welcome screen), and `transitioning`. Scene swaps go through `runTransition()`, which plays `ShutterOverlay` (460ms close → scene swap → 480ms open) before revealing the new view.

### Layer order (z-index)

| z-index | Element |
|---------|---------|
| 200 | `ShutterOverlay` — diagonal wipe animation, always mounted |
| 100 | `ThreeStateToggle` — fixed nav pill, always mounted |
| 90  | `TopBar` — fixed top bar, welcome-only |
| 1+  | scene content |

`TopBar` and `ThreeStateToggle` are always above scene content. The `ThreeStateToggle` measures `[data-main-header]` (TopBar's root element) via `useLayoutEffect` to compute its own `top` position dynamically — this is the source of truth for where the pill sits.

### WelcomeScene canvas approach

`WelcomeScene` renders a full-screen `<canvas>` driven by a `requestAnimationFrame` loop. All animation state lives in `stateRef` (a plain object, never triggers re-renders). Orb positions, hover states, and particle physics are updated imperatively inside `tick()`. DOM label positions are also updated imperatively in `updateLabels()` by writing directly to `labelsRef.current[id].style`. The hero heading block (`top` value) is measured dynamically from `#nav-pill`'s bottom via `useLayoutEffect` + `requestAnimationFrame` — the rAF delay is intentional, allowing `ThreeStateToggle`'s own layout effect to settle first.

### Fonts

Three families loaded via Google Fonts in `index.html`:
- `Instrument Serif` (weight 400, italic variant) — display headings, orb titles
- `Geist` (300–700) — body, UI text
- `Geist Mono` (300–600) — labels, badges, monospace details

CSS utility classes in `global.css`: `.serif`, `.mono`, `.ital`, `.no-scrollbar`.

### Mobile UI rule

Every new UI feature must be fully visible and functional on screens
as narrow as 375px. When implementing any component or layout change,
apply these principles:

**No hardcoded breakpoints.**
Never write `if (width < 768)` as a magic number in logic. Use the
existing `useIsMobile` hook from `src/hooks/useIsMobile.js` for
React components. For imperative DOM code (canvas labels, overlay
positions), read dimensions from the live DOM at the time of render —
not from constants.

**Measure, don't assume.**
When positioning elements relative to other elements, read their
actual size from the DOM using `getBoundingClientRect()` or
`offsetWidth` / `offsetHeight`. Never assume a fixed pixel size for
a container. Example:

  const rect = el.getBoundingClientRect()
  const available = rect.width  // use this, not a hardcoded 1280

**Recompute on resize.**
Any layout values calculated from DOM measurements must be
recalculated whenever the window resizes. Attach a `resize` listener
and clean it up on unmount. In canvas components, the existing
`layout()` function inside `useEffect` already handles this — extend
it rather than adding separate resize logic.

**No overflow or clipping.**
Elements must never overflow their container or be clipped on mobile.
Before shipping a UI change, verify at 375px width (Chrome DevTools
→ device toolbar → iPhone SE). Specific things to check:
- Text does not overflow its container
- Interactive elements (buttons, toggles) are fully tappable
- No horizontal scrollbar appears on the page
- Fixed/absolute positioned overlays do not cover interactive content

**Fluid sizing over fixed sizing.**
Prefer `clamp()`, `vw`, `%`, `flex: 1`, and `minmax()` over fixed
`px` widths for any element that spans a significant portion of the
screen. Fixed `px` values are acceptable for small UI details
(icon sizes, border widths, padding on a single button) but not for
layout-defining widths.

**Touch targets.**
Every interactive element must be at least 44×44px in tappable area
on mobile. If the visual element is smaller, add padding to reach
the minimum without affecting the visual design.

### Contact form (RecruiterView)

EmailJS (`@emailjs/browser`) sends form submissions browser-side. Credentials are read from `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` — set these in `.env.local` (already gitignored). Anti-spam: honeypot field, 3-second mount-time gate, 60-second per-session cooldown.

### Unimplemented stubs

- `DevView.jsx` — returns a placeholder div; the full developer view is not yet built
- `BackButton.jsx` — returns `null`; navigation back from views has no UI yet
- `useEnterKey.js` — empty file
