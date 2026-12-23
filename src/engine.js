// Local AI evaluation engine — no server or API key required.
// Reads your answers, looks for concrete evidence signals, matches them
// against the phase keywords of your project type, and scores each phase.
// Optional real-LLM enhancement lives in App.jsx (Settings key) with this
// engine as the fallback.

export const PILLARS = {
  creative: { label: 'Creative Independence', color: '#d4ff24', icon: '🎬', blurb: 'Freelancing, film, animation, storytelling' },
  tech: { label: 'Technology & Innovation', color: '#4d9fff', icon: '🤖', blurb: 'AI products and engineering capabilities' },
  business: { label: 'Business & Ownership', color: '#9db8ff', icon: '🏢', blurb: 'Family business and future ventures' },
};

export const TYPES = {
  film: 'Film / Animation',
  software: 'Software / AI Product',
  business: 'Business Venture',
  freelance: 'Freelancing / Client Work',
  writing: 'Story / Writing',
  learning: 'Learning Journey',
  general: 'General Project',
};

const T = {
  film: {
    phases: [
      { id: 'idea', title: 'Idea & Story Lock', keywords: ['story', 'screenplay', 'script', 'concept', 'premise', 'bible', 'locked', 'canon'], next: 'Lock the screenplay/story bible version and freeze it.' },
      { id: 'design', title: 'Character & Visual Design', keywords: ['character', 'design', 'sheet', 'look', 'style lock', 'palette', 'reference', 'approved'], next: 'Get character sheets + style lock approved for every hero element.' },
      { id: 'previs', title: 'Previsualisation / Plates', keywords: ['plate', 'previs', 'storyboard', 'blocking', 'animatic', 'layout', 'shots planned'], next: 'Finish plates / previs / boards for the remaining shots.' },
      { id: 'production', title: 'Production (Shots Built)', keywords: ['shot', 'scene', 'render', 'generat', 'animated', 'built', 'batch', 'cycle'], next: 'Produce the next batch of shots at hero quality.' },
      { id: 'assembly', title: 'Assembly & Edit', keywords: ['assembl', 'edit', 'timeline', 'cut', 'combin', 'sequence', 'combined'], next: 'Assemble all shots into one timeline cut.' },
      { id: 'sound', title: 'Sound, Music & VO', keywords: ['sound', 'music', 'narration', 'voice', 'vo', 'audio', 'mix', 'score'], next: 'Add narration, music and the sound-design pass.' },
      { id: 'release', title: 'Polish & Release', keywords: ['grade', 'exported', 'released', 'published', 'delivered', 'final', 'master'], next: 'Final grade, export masters, release it.' },
    ],
    questions: [
      { phase: 'idea', q: (p) => `For ${p.name}: what is the story/script status? Is it locked or still changing?`, hint: 'e.g. "Teaser screenplay revised + locked, 15 scenes, ~2:40."' },
      { phase: 'design', q: (p) => 'Are characters and the visual style locked? Which designs are approved, which are not?', hint: 'e.g. "Bharath sheet still provisional; bright trailer style locked."' },
      { phase: 'previs', q: () => 'How far does previsualisation reach — plates, boards or previs for every shot?', hint: 'e.g. "Plates done for Sc01–05, Sc06–15 still to plan."' },
      { phase: 'production', q: () => 'What has actually been produced so far (shots/scenes/batches)?', hint: 'e.g. "All 6 bright batches rendered, total 160s; a few weak stills flagged."' },
      { phase: 'assembly', q: () => 'Is there one assembled cut yet, or only separate clips?', hint: 'e.g. "Clips exported per batch; manual combine still pending."' },
      { phase: 'sound', q: () => 'Sound status — narration, music, sound design: done, partial or untouched?', hint: 'e.g. "No VO yet; music shortlist made."' },
      { phase: 'release', q: () => 'What is left before this can be released/shown to anyone?', hint: 'e.g. "Combine + grade + logo + export."' },
      { phase: 'idea', q: () => 'What is blocking you most on this project right now?', hint: 'Be specific: hardware, approval, time, skill, money, people…' },
    ],
  },
  software: {
    phases: [
      { id: 'idea', title: 'Problem & Scope', keywords: ['problem', 'scope', 'idea', 'requirement', 'abstract', 'defined', 'plan'], next: 'Write a 1-page scope: problem, user, MVP features, non-goals.' },
      { id: 'design', title: 'Design & Architecture', keywords: ['design', 'architecture', 'schema', 'database', 'ui', 'wireframe', 'stack', 'api design'], next: 'Lock tech stack, data model and UI screens.' },
      { id: 'mvp', title: 'MVP Build', keywords: ['built', 'prototype', 'mvp', 'frontend', 'backend', 'feature', 'working', 'app'], next: 'Ship the MVP end-to-end, even if rough.' },
      { id: 'ai', title: 'Core Intelligence / AI', keywords: ['ai', 'model', 'embedding', 'ml', 'algorithm', 'clip', 'llm', 'matching', 'engine'], next: 'Prove the core AI works on real data with measured scores.' },
      { id: 'testing', title: 'Testing & QA', keywords: ['test', 'verified', 'qa', 'bug', 'evaluation', 'smoke', 'checked'], next: 'Run a proper test pass; fix the top bugs.' },
      { id: 'deploy', title: 'Deployment', keywords: ['deploy', 'live', 'hosted', 'pages', 'render', 'vercel', 'url', 'production'], next: 'Deploy publicly and verify it end-to-end from a clean browser.' },
      { id: 'users', title: 'Users & Feedback', keywords: ['user', 'feedback', 'pilot', 'launched', 'shared', 'github', 'customers', 'real people'], next: 'Get 5 real users through it and log their feedback.' },
    ],
    questions: [
      { phase: 'idea', q: (p) => `For ${p.name}: what problem does it solve, for whom, and what is the MVP scope?`, hint: 'e.g. "Lost & found for campuses/hostels; MVP = report + match + claim."' },
      { phase: 'design', q: () => 'Has the design/architecture been decided? Stack, data model, screens?', hint: 'e.g. "React+Vite, FastAPI, SQLite; 6-signal matching fusion."' },
      { phase: 'mvp', q: () => 'What is actually built and working today? Be concrete.', hint: 'e.g. "Frontend + backend + admin built; claim messaging done."' },
      { phase: 'ai', q: () => 'Does the core intelligence/AI actually work? Any measured results?', hint: 'e.g. "CLIP+MiniLM, top-1 8/8, scores 0.72–0.96 on seed pairs."' },
      { phase: 'testing', q: () => 'How was it tested? What bugs or gaps are still open?', hint: 'e.g. "Smoke 30/30; fallback engine on free tier sleeps."' },
      { phase: 'deploy', q: () => 'Is it deployed anywhere live? Where, and does the live link work?', hint: 'e.g. "GitHub Pages + Render; verified in browser."' },
      { phase: 'users', q: () => 'Has anyone real used or reacted to it yet? What did they say?', hint: 'e.g. "Shown to class; viva/report done; no external users yet."' },
      { phase: 'idea', q: () => 'What is blocking you most on this project right now?', hint: 'Time, deployment, skill gap, feedback, money…' },
    ],
  },
  business: {
    phases: [
      { id: 'idea', title: 'Opportunity & Concept', keywords: ['opportunity', 'concept', 'idea', 'market', 'location', 'site', 'demand'], next: 'Confirm the opportunity with real numbers from the source — no guesses.' },
      { id: 'research', title: 'Research & Numbers', keywords: ['research', 'commission', 'estimate', 'benchmark', 'competitor', 'list', 'verified', 'data'], next: 'Build the honest numbers sheet with sources cited.' },
      { id: 'plan', title: 'Plan / Pitch Ready', keywords: ['plan', 'pitch', 'presentation', 'ppt', 'proposal', 'deck', 'document'], next: 'Finish the pitch deck/plan and rehearse it.' },
      { id: 'approval', title: 'Approval & Partners', keywords: ['approval', 'approved', 'partner', 'dealer', 'officer', 'consent', 'agreement'], next: 'Get the key approvals/terms confirmed in writing.' },
      { id: 'setup', title: 'Setup & Execution', keywords: ['setup', 'set up', 'build', 'ordered', 'installed', 'started', 'construction'], next: 'Execute setup step-by-step against a checklist.' },
      { id: 'ops', title: 'Operations Running', keywords: ['operating', 'running', 'daily', 'sales', 'revenue', 'customers served'], next: 'Run daily operations and track real numbers weekly.' },
      { id: 'growth', title: 'Growth & Marketing', keywords: ['marketing', 'growth', 'promo', 'ads', 'brand', 'customers', 'expansion'], next: 'Launch the first marketing/promotion push.' },
    ],
    questions: [
      { phase: 'idea', q: (p) => `For ${p.name}: what is the opportunity and why now?`, hint: 'e.g. "Loc No.124 NH-516E, CFS scheme, competitor does ~5,000 L/day."' },
      { phase: 'research', q: () => 'What numbers do you actually know (with sources) vs assume?', hint: 'e.g. "PPAC ₹3.14/L petrol verified; our 3,000 L/day is a target, not audited."' },
      { phase: 'plan', q: () => 'Is there a finished plan/pitch? Who has seen it?', hint: 'e.g. "Investor PPT 17 slides done; Dad pitch version made."' },
      { phase: 'approval', q: () => 'Approvals/partners status — what is confirmed, what is still pending?', hint: 'e.g. "Dealer terms + brand-manual approvals still to confirm with officer."' },
      { phase: 'setup', q: () => 'What setup/execution has physically happened so far?', hint: 'e.g. "Site type chosen: 2 machines/4 guns; nothing ordered yet."' },
      { phase: 'ops', q: () => 'Is anything operating today? Daily numbers?', hint: 'e.g. "Not started — pre-launch."' },
      { phase: 'growth', q: () => 'What is the first growth/marketing move planned?', hint: 'e.g. "4 promo videos plan ready; weekend biker angle."' },
      { phase: 'idea', q: () => 'What is blocking this most right now?', hint: 'Money, approvals, family decision, time…' },
    ],
  },
  freelance: {
    phases: [
      { id: 'pipeline', title: 'Pipeline & Clients', keywords: ['client', 'lead', 'inquiry', 'pipeline', 'booking', 'order'], next: 'Line up the next 2–3 clients/leads this week.' },
      { id: 'active', title: 'Active Projects', keywords: ['editing', 'working', 'client project', 'deliverable', 'deadline', 'footage'], next: 'Finish the current client deliverable to deadline.' },
      { id: 'delivery', title: 'Delivery & Revisions', keywords: ['delivered', 'sent', 'revision', 'approved', 'final cut', 'export'], next: 'Deliver + close revisions on the latest project.' },
      { id: 'payment', title: 'Payment', keywords: ['paid', 'payment', 'advance', 'invoice', 'amount', '₹', 'earning'], next: 'Collect pending payment; confirm advance on next booking.' },
      { id: 'portfolio', title: 'Portfolio & Brand', keywords: ['portfolio', 'showreel', 'instagram', 'brand', 'profile', 'samples'], next: 'Update portfolio/showreel with the newest best work.' },
      { id: 'repeat', title: 'Repeat / Referrals', keywords: ['repeat', 'referral', 'returning', 'recommend', 'retainer'], next: 'Ask one happy client for a referral/retainer.' },
    ],
    questions: [
      { phase: 'pipeline', q: (p) => `Freelancing: who are your current/upcoming clients? Pipeline status?`, hint: 'e.g. "2 active clients, 1 enquiry pending."' },
      { phase: 'active', q: () => 'What are you editing right now, and what is the deadline?', hint: 'e.g. "Reel + promo cut, due Friday."' },
      { phase: 'delivery', q: () => 'Latest delivery status — sent? Revisions pending?', hint: 'e.g. "Delivered v2, waiting client feedback."' },
      { phase: 'payment', q: () => 'Payment status — advances paid, anything pending?', hint: 'e.g. "Advance received; balance after final delivery."' },
      { phase: 'portfolio', q: () => 'Portfolio/showreel status — current or outdated?', hint: 'e.g. "Showreel 3 months old; needs new cuts."' },
      { phase: 'repeat', q: () => 'Any repeat clients or referrals happening?', hint: 'e.g. "One repeat client; no referral system yet."' },
      { phase: 'pipeline', q: () => 'What is blocking your freelance growth most right now?', hint: 'Leads, pricing, time vs studies, skill…' },
    ],
  },
  writing: {
    phases: [
      { id: 'seed', title: 'Seed Idea', keywords: ['idea', 'concept', 'premise', 'spark'], next: 'Write the premise in 3 sentences.' },
      { id: 'outline', title: 'Outline / Structure', keywords: ['outline', 'structure', 'acts', 'chapters', 'beats', 'map'], next: 'Finish the full outline before drafting.' },
      { id: 'draft', title: 'Drafting', keywords: ['draft', 'wrote', 'written', 'pages', 'scenes', 'chapters written'], next: 'Draft the next chunk on a fixed schedule.' },
      { id: 'revise', title: 'Revision', keywords: ['revis', 'rewrite', 'edit', 'polish', 'second draft'], next: 'Do a full revision pass against the bible.' },
      { id: 'share', title: 'Feedback & Sharing', keywords: ['feedback', 'shared', 'readers', 'team', 'review'], next: 'Get trusted readers/team feedback.' },
      { id: 'ship', title: 'Finished Piece', keywords: ['finished', 'final', 'complete', 'published', 'locked'], next: 'Lock the final version.' },
    ],
    questions: [
      { phase: 'seed', q: (p) => `For ${p.name}: what is the core premise in 2–3 lines?`, hint: 'e.g. "Five transformed heroes vs a debt to the universe."' },
      { phase: 'outline', q: () => 'How complete is the outline/structure?', hint: 'e.g. "Season map locked to episode level."' },
      { phase: 'draft', q: () => 'How much is actually drafted? (pages / scenes / episodes)', hint: 'Be specific with counts.' },
      { phase: 'revise', q: () => 'Revision status — any full pass done?', hint: 'e.g. "Teaser revised once; series draft untouched."' },
      { phase: 'share', q: () => 'Who has read/given feedback so far?', hint: 'e.g. "Team of six; no outside readers."' },
      { phase: 'ship', q: () => 'What does "finished" mean for this, and how far are you?', hint: 'e.g. "Locked teaser script, ready to produce."' },
      { phase: 'seed', q: () => 'What is blocking your writing most right now?', hint: 'Time, clarity, feedback… ' },
    ],
  },
  learning: {
    phases: [
      { id: 'goal', title: 'Goal & Roadmap', keywords: ['goal', 'roadmap', 'plan', 'syllabus', 'path'], next: 'Write the roadmap: topics in order + project per topic.' },
      { id: 'fundamentals', title: 'Fundamentals', keywords: ['fundamental', 'basics', 'python', 'concept', 'learned'], next: 'Close fundamental gaps with small exercises.' },
      { id: 'practice', title: 'Hands-on Practice', keywords: ['built', 'practice', 'exercise', 'code', 'project', 'experiment'], next: 'Build one small thing per concept — no tutorial-only learning.' },
      { id: 'projects', title: 'Real Projects', keywords: ['project', 'shipped', 'deployed', 'app', 'product'], next: 'Ship a real project using the skill.' },
      { id: 'mastery', title: 'Can Teach / Apply', keywords: ['confident', 'can build', 'teach', 'interview', 'professional'], next: 'Prove it: build under time pressure, explain aloud.' },
    ],
    questions: [
      { phase: 'goal', q: (p) => `For ${p.name}: what is the target skill level and roadmap?`, hint: 'e.g. "AI Engineer: Python → APIs → ML → GenAI → deploy."' },
      { phase: 'fundamentals', q: () => 'Which fundamentals are solid, which are still shaky?', hint: 'Be honest per topic.' },
      { phase: 'practice', q: () => 'What have you actually built with this so far?', hint: 'List concrete builds, not videos watched.' },
      { phase: 'projects', q: () => 'Any real shipped project using this skill?', hint: 'e.g. "FindIt AI deployed end-to-end."' },
      { phase: 'mastery', q: () => 'Could you build/explain this confidently today? Where would you get stuck?', hint: 'Name the exact stuck points.' },
      { phase: 'goal', q: () => 'What is blocking your progress most?', hint: 'Time, direction, depth…' },
    ],
  },
  general: {
    phases: [
      { id: 'start', title: 'Started & Scoped', keywords: ['started', 'scope', 'plan', 'goal', 'defined'], next: 'Define scope + first milestone in writing.' },
      { id: 'building', title: 'Building', keywords: ['built', 'working', 'progress', 'created', 'made', 'done part'], next: 'Build the next concrete chunk.' },
      { id: 'testing', title: 'Testing / Review', keywords: ['tested', 'reviewed', 'checked', 'verified', 'feedback'], next: 'Test/review what exists; log issues.' },
      { id: 'finish', title: 'Finishing', keywords: ['almost', 'final', 'finishing', 'polish'], next: 'Close the remaining gaps to finish line.' },
      { id: 'done', title: 'Complete & Shared', keywords: ['finished', 'complete', 'delivered', 'shared', 'launched', 'published'], next: 'Deliver/share the finished result.' },
    ],
    questions: [
      { phase: 'start', q: (p) => `For ${p.name}: what is the goal and scope?`, hint: 'One paragraph: outcome + what "done" looks like.' },
      { phase: 'building', q: () => 'What has actually been built/done so far?', hint: 'List concrete pieces, not intentions.' },
      { phase: 'testing', q: () => 'Has it been tested/reviewed? Findings?', hint: 'e.g. "Checked in browser, 2 bugs open."' },
      { phase: 'finish', q: () => 'What exactly remains to finish?', hint: 'Bullet the remaining pieces.' },
      { phase: 'done', q: () => 'Has it been delivered/shared with anyone?', hint: 'e.g. "Shared with team; awaiting feedback."' },
      { phase: 'start', q: () => 'What is blocking you most right now?', hint: 'Name it plainly.' },
    ],
  },
};

export function getTemplate(type) {
  return T[type] || T.general;
}

const DONE_WORDS = ['done', 'finished', 'complete', 'completed', 'shipped', 'launched', 'delivered', 'deployed', 'published', 'live', 'locked', 'approved', 'built and', 'working end'];
const PROGRESS_WORDS = ['working', 'in progress', 'building', 'draft', 'partial', 'started', 'ongoing', 'testing', 'pending', 'almost', 'mostly'];
const BLOCKED_WORDS = ['blocked', 'stuck', 'waiting', 'delay', 'issue', 'problem', 'broken', 'fails', 'not working', 'pending approval', 'no time', 'hardware', 'sleep', 'crash'];
const NOTYET_WORDS = ['not started', 'not yet', 'untouched', 'nothing yet', 'no ', 'never', 'planning to', 'will start', 'todo', 'to do'];

// Word-start matching: "locked" must NOT match inside "blocked", while
// stems like "generat" still match "generated/rendered".
const hasStem = (text, needle) => {
  if (needle.includes(' ')) return text.includes(needle);
  return new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text);
};
const countHits = (text, words) => words.reduce((n, w) => n + (hasStem(text, w) ? 1 : 0), 0);
const snippet = (text, max = 110) => (text.length > max ? text.slice(0, max).trim() + '…' : text.trim());

function scoreAnswer(ans) {
  const t = (ans.text || '').toLowerCase();
  const status = ans.status || '';
  let score = 8;
  if (t.trim().length > 40) score += 10;
  if (t.trim().length > 120) score += 8;
  score += Math.min(24, countHits(t, DONE_WORDS) * 9);
  score += Math.min(16, countHits(t, PROGRESS_WORDS) * 6);
  if (countHits(t, NOTYET_WORDS) >= 1 && status === '') score -= 10;
  if (status === 'done') score = Math.max(score, 88);
  if (status === 'progress') score = Math.max(score, 52);
  if (status === 'blocked') score = Math.max(score, 34);
  if (status === 'notstarted') score = Math.min(score, 14);
  return Math.max(0, Math.min(100, Math.round(score)));
}

// questions: [{phase,q,hint}], answers: { [index]: {text,status,at} }
export function evaluate(project) {
  const tpl = getTemplate(project.type);
  const qs = tpl.questions;
  const answers = project.answers || {};
  const answeredIdx = Object.keys(answers).filter((i) => (answers[i].text || '').trim().length > 0);
  const interviewDone = answeredIdx.length >= qs.length - 1; // last Q is blocker probe

  const phases = tpl.phases.map((ph) => {
    const related = qs
      .map((q, i) => ({ q, a: answers[i] }))
      .filter(({ q, a }) => q.phase === ph.id && a && (a.text || '').trim());
    if (!related.length) {
      return { ...ph, progress: 0, state: project.interviewIndex > 0 ? 'unknown' : 'todo', evidence: '', blocked: false };
    }
    const fullText = related.map(({ a }) => a.text.toLowerCase()).join(' ');
    const kwHits = ph.keywords.filter((k) => hasStem(fullText, k)).length;
    const base = Math.max(...related.map(({ a }) => scoreAnswer(a)));
    const progress = Math.min(100, Math.round(base + kwHits * 3));
    const blocked = countHits(fullText, BLOCKED_WORDS) > 0 || related.some(({ a }) => a.status === 'blocked');
    let state = 'todo';
    if (progress >= 85) state = 'done';
    else if (progress >= 40) state = blocked ? 'blocked' : 'active';
    else if (progress > 0) state = blocked ? 'blocked' : 'started';
    return { ...ph, progress, state, evidence: snippet(related[0].a.text), blocked };
  });

  const overall = Math.round(phases.reduce((s, p) => s + p.progress, 0) / phases.length);
  const doneCount = phases.filter((p) => p.state === 'done').length;
  const current = phases.find((p) => p.state !== 'done') || phases[phases.length - 1];
  const nextActions = phases
    .filter((p) => p.state !== 'done')
    .slice(0, 3)
    .map((p) => ({ phase: p.title, action: p.next, progress: p.progress }));

  const blockers = [];
  const allText = answeredIdx.map((i) => answers[i].text).join(' ');
  if (countHits(allText.toLowerCase(), BLOCKED_WORDS) > 0 || answeredIdx.some((i) => answers[i].status === 'blocked')) {
    const lastQ = qs[qs.length - 1];
    const bAns = answers[qs.length - 1];
    blockers.push(bAns && bAns.text ? snippet(bAns.text, 140) : 'Something is flagged blocked — see answers.');
    void lastQ;
  }

  const confidence = Math.min(95, 25 + answeredIdx.length * 9 + phases.filter((p) => p.progress > 0).length * 6);

  return {
    overall,
    confidence,
    interviewDone,
    answeredCount: answeredIdx.length,
    totalQuestions: qs.length,
    phases,
    currentStage: current.title,
    nextActions,
    blockers,
    summary:
      answeredIdx.length === 0
        ? 'Not evaluated yet — answer the interview questions and the tracker will score every phase.'
        : `${doneCount}/${phases.length} phases done. Overall ~${overall}% based on ${answeredIdx.length} answer(s). Currently in: ${current.title}.`,
    evaluatedAt: new Date().toISOString(),
    engine: 'local-ai',
  };
}

// Free-text daily update → classify each sentence.
export function parseUpdate(text, project) {
  const tpl = getTemplate(project.type);
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  return sentences.map((s) => {
    const t = s.toLowerCase();
    const phase = tpl.phases.find((p) => p.keywords.some((k) => hasStem(t, k)));
    let kind = 'log';
    if (countHits(t, BLOCKED_WORDS)) kind = 'blocked';
    else if (countHits(t, DONE_WORDS)) kind = 'done';
    else if (countHits(t, PROGRESS_WORDS)) kind = 'progress';
    return { text: s, kind, phase: phase ? phase.title : null, phaseId: phase ? phase.id : null };
  });
}

export function questionsFor(project) {
  return getTemplate(project.type).questions.map((q) => ({
    phase: q.phase,
    q: typeof q.q === 'function' ? q.q(project) : q.q,
    hint: q.hint,
  }));
}

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

// ── v2 helpers ─────────────────────────────────────────────────────────────
export function progressDelta(p, days = 7) {
  const hist = (p.history || []).filter((h) => h && typeof h.overall === 'number');
  if (!hist.length) return null;
  const now = Date.now();
  const target = now - days * 864e5;
  let before = null;
  for (const h of hist) {
    if (new Date(h.at).getTime() <= target) before = h;
  }
  if (!before) before = hist[0];
  const current = p.evaluation?.overall ?? hist[hist.length - 1].overall;
  return { from: before.overall, to: current, delta: current - before.overall, fromAt: before.at };
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T23:59:59');
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / 864e5);
}

export function deadlineRisk(p) {
  const left = daysUntil(p.deadline);
  if (left === null) return null;
  const pct = p.evaluation?.overall || 0;
  if (left < 0) return { level: 'overdue', label: `${Math.abs(left)}d overdue`, left, pct };
  if (left <= 3 && pct < 80) return { level: 'danger', label: `Due in ${left}d · only ${pct}%`, left, pct };
  if (left <= 7 && pct < 50) return { level: 'warn', label: `Due in ${left}d · ${pct}% — risk`, left, pct };
  if (left <= 7) return { level: 'soon', label: `Due in ${left}d · ${pct}%`, left, pct };
  return { level: 'ok', label: `${left}d left · ${pct}%`, left, pct };
}

export function totalMinutes(p, since = null) {
  return (p.timeLogs || []).reduce((s, t) => {
    if (since && new Date(t.at).getTime() < since) return s;
    return s + (t.minutes || 0);
  }, 0);
}

export const formatMinutes = (m) => {
  if (!m) return '0m';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60); const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
};

// Distinct active days (logs + time logs) → current streak ending today/yesterday.
export function computeStreak(projects, extraDates = []) {
  const set = new Set(extraDates);
  (projects || []).forEach((p) => {
    (p.logs || []).forEach((l) => set.add(new Date(l.at).toDateString()));
    (p.timeLogs || []).forEach((t) => set.add(new Date(t.at).toDateString()));
  });
  let streak = 0;
  const cursor = new Date();
  if (!set.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1); // allow today pending
  while (set.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
