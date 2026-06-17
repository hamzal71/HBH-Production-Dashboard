# HBH Production Dashboard

## Stack
- React 18 + Vite 5 + Tailwind CSS 3.4
- No TypeScript, no router, no test framework
- Inter font loaded from Google Fonts in `index.html`

## Commands
- `npm run dev` — dev server on localhost:5173
- `npm run build` — production build to `dist/`
- No lint/typecheck commands configured

## Architecture
- **Entry**: `src/main.jsx` → `src/App.jsx` → `AppProvider` (context) → `Dashboard` (root component)
- **State**: `src/context/AppContext.jsx` — single context holding all global state and mutations
- **Persistence**: `src/hooks/useLocalStorage.js` — writes JSON to localStorage on every state change
  - Keys: `hbh-settings`, `hbh-logs`, `hbh-current-hour`
- **No backend** — fully client-side, all data in localStorage

## Key conventions
- `settings` is null → show `OnboardingModal` (first-run setup). `updateSettings` resets `currentHour` to 1 and clears logs.
- Hour logging is sequential (1 → shiftLength). `advanceHour` clamps to `shiftLength + 1`. When `currentHour > shiftLength` the shift is complete.
- `editingHour` state in context — set to non-null for edit mode (pre-fills popup, no hour advance on submit). `null` for new log.
- Efficiency formula: `(Workers * WorkTime) / (Factor * HourlyDelta)` where HourlyDelta = currentOutput - previousOutput (minus carryOver for hour 1).
- Delete allowed only on the **last logged hour** (highest hourNumber). Edit allowed on any logged hour.
- Calculator uses `new Function()` with regex sanitization (`/^[\d+\-*/().]+$/`).
- Reset (`resetAll`) nullifies settings, clears logs, resets currentHour to 1 — returns user to onboarding.
- All UI text in English; shift labels include Arabic: `Morning Shift (نهاري)`, `Evening Shift (مسائي)`, `Night Shift (ليلي)`.
- Carry-over products (`settings.carryOverProducts`) are deducted from hour 1's Hourly Δ.

## Tailwind quirks
- Custom animations: `animate-fadeIn`, `animate-slideUp`, `animate-scaleIn` (defined in `tailwind.config.js`)
- Custom CSS in `src/index.css` adds `.card`, `.btn-primary`, `.btn-secondary`, `.input-field`, `.label-text`, `.card-hover`
- Dark slate/indigo enterprise aesthetic throughout
