# Job Fit Analyzer — Intern Sandbox

This is a sandbox project for building the **Job Fit Analyzer** feature that will later be merged into the main Neenja website.

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see a fully working UI with pre-filled mock data.

---

## Purpose

Build a UI that lets a user:

1. Paste a job description into a textarea.
2. Paste their CV/resume text into a second textarea.
3. Click **Analyze Fit** to get an instant score breakdown.

The mock data in `mock/job-data.ts` simulates what the real API will return. When you integrate this into Neenja, the mock will be replaced by a real `fetch()` call to the backend.

---

## Design Rules

| Rule | Value |
|------|-------|
| Primary color | `#90B200` (tailwind: `text-primary`, `bg-primary`) |
| Dark text | `#1f2740` |
| Muted text | `#6b7280` |
| Surface background | `#fafbf7` |
| Card border | `#edf0e8` |
| Card border-radius | `rounded-[16px]` |
| Card padding | `p-6` |
| Component gap | `gap-4` between cards, `gap-3` inside cards |

- Use `#90B200` for all primary buttons, active states, and icons.
- Use `#f5f8ed` as the light tint background for highlighted/success states.
- Keep spacing consistent: use `p-4` or `p-6` on cards, `gap-3` between elements inside a card.
- All colors are defined in `tailwind.config.ts` — use the config tokens, not hardcoded hex values, wherever possible.

---

## Project Structure

```
app/
  layout.tsx        — Root layout, imports globals.css
  page.tsx          — Main Job Fit Analyzer page (your primary work area)
  globals.css       — CSS variables + Tailwind directives

components/
  ui/
    button.tsx      — Button component (default / outline / ghost variants)

lib/
  utils.ts          — cn() helper (clsx + tailwind-merge)

mock/
  job-data.ts       — Mock job description, CV, and fit result
```

---

## What You Should Build / Extend

- [ ] The page is mostly complete. Review `app/page.tsx` and understand each section.
- [ ] Try changing the mock score in `mock/job-data.ts` and see the bar colors update automatically.
- [ ] Add a "Copy Results" button that copies the recommendation text to clipboard.
- [ ] Add a character counter below each textarea.
- [ ] Add a "Clear" button next to each textarea label to reset its value.
- [ ] (Stretch) Animate the score circle like a progress ring using SVG.

---

## Rules — Do NOT

- **Do NOT** add authentication or backend code.
- **Do NOT** install extra UI libraries (Chakra, MUI, shadcn, etc.). Use only the packages already in `package.json`.
- **Do NOT** make real API calls. All data comes from `mock/job-data.ts`.
- **Do NOT** commit directly to `main`. Create a feature branch (`feat/job-fit-ui`) and open a PR.

---

## Component Rules

- All component files use **PascalCase** filename (e.g., `ScoreCard.tsx`).
- All components use **named exports** (not `export default` unless it is a page).
- All component props must have a **TypeScript interface**.
- Use the `cn()` helper from `lib/utils.ts` for conditional class names — never template literals.

---

## Handoff

When the UI is ready, the main developer will:

1. Copy `components/` and `app/page.tsx` into the Neenja repo.
2. Replace `import { MOCK_FIT_RESULT } from "@/mock/job-data"` with a real `fetch()` hook.
3. Wire up the existing Neenja auth context if needed.

Keep your components **stateless and prop-driven** where possible so this handoff is clean.
