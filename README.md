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

## v2 — shipped

- **📊 Weekly report** — 7-day progress delta, blockers, next actions, hours, updates; download `.txt` or copy
- **⏰ Deadline alerts** — dashboard strip comparing deadline vs real %; set deadlines in project detail
- **⏱ Time logging** — quick chips (+30m…+3h) or custom minutes per project; 7-day hours chart + total in detail, hours in weekly report
- **🐙 GitHub sync** — link `owner/name` in a project detail; commits 30d/7d, branches, latest commit logged as evidence. Public repos need no token; add a token in Settings for private repos. Top bar ⟳ Sync GitHub syncs all linked repos
- **☁ Cloud backup** — private GitHub Gist sync across devices (Settings: token with `gist` scope → Push/Pull). File export/import also available
- **🎯 3 Things Today + 🔥 streak** — daily top-3 planner linkable to projects; streak from real logged days
- **Progress history** — snapshots on every update power the 7-day delta and history chips

Design: Midnight Black `#030407` · Electric Cobalt `#1558C9` · Acid Lime `#D4FF24` (Fraunces italic display, lime pill CTAs, cobalt glow panels). Projects = cobalt badges, Works = lime badges.

**Data safety:** storage keys (`mpt_projects_v1` etc.) never change across versions — updates migrate in place and never overwrite existing saves (new fields default safely). Export a JSON backup before big changes anyway.

Built for Manoj K — 20, Hyderabad. Creative independence × technology × ownership.
