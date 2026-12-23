# Manoj Project Tracker — AI

Track your projects **and** works, answer a short AI interview per item, and get an honest
**% complete + exactly what's left**. Stop mid-interview any time — next visit resumes at the
same question.

Live: https://manoj5415.github.io/manoj-project-tracker/

## Projects vs Works (different things)

| Kind | Meaning | Yours |
|---|---|---|
| 🏗️ **Project** | A build with a finish line | 3D Series (THE ETERNAL DEBT), 2D Series (LAST LIGHT), Find-It AI, BharatFlow |
| 💼 **Work** | Ongoing area that keeps growing — no finish line | Editing–Freelancing, Story Writing |

Dashboard has separate **Projects / Works** tabs (counts shown), every card carries a
PROJECT / WORK badge, and the create form asks which one it is first.

## How the AI evaluation works

1. Create a project/work with a name + a textbox description.
2. The tracker asks **one question at a time** (tailored by type: film / software /
   business / freelance / writing / learning), each with an optional status chip
   (Done / In progress / Not started / Blocked).
3. Answers are scored by a built-in local AI engine: it looks for concrete evidence
   ("locked", "shipped", "delivered", numbers…) and blocker signals ("blocked",
   "waiting", "pending approval"…), matches them against phase keywords, and produces:
   - overall % complete + confidence
   - phase-wise checklist (done / active / blocked / left to do)
   - current stage, next 3 actions, detected blockers
4. **Resume:** answers save per-question in `localStorage`. Reopen → same question.
5. **Daily update textbox:** "What did you do today?" → sentences auto-sorted into
   Done / In-progress / Blocked, matched to phases, logged with date.

Optional: add a free Gemini key (or OpenAI `sk-…`) in Settings to unlock
"✨ AI re-evaluate" and "AI-improve answer". Without a key everything still works
offline — the key only lives in your browser.

## Features

- Dashboard: avg progress, blocked count, pending interviews, pillar strips
  (Creative Independence / Technology & Innovation / Business & Ownership),
  Today's Focus, resumable-evaluation banner, search + filters
- Detail: progress ring, phase timeline with your own words as evidence,
  editable Q&A (scores recompute), manual task list, daily-update log, archive/delete
- Pillars from Manoj's 3-pillar future map: creative independence, technology &
  innovation, business & ownership
- Export/import JSON backup · Reset to starters
- Data is stored **only in your browser** (localStorage) — export backups regularly

## Run locally

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build in dist/
```

## v2 roadmap (suggested next builds)

- Weekly report (progress delta + blockers, exportable)
- Deadline alerts vs real % complete
- Time logging per project/work
- GitHub sync for software projects
- Cloud backup/sync across devices
- Daily check-in streaks + "3 things today" planner

Built for Manoj K — 20, Hyderabad. Creative independence × technology × ownership.
