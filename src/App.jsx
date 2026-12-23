import { useEffect, useMemo, useRef, useState } from 'react';
import { PILLARS, TYPES, evaluate, parseUpdate, questionsFor, uid } from './engine.js';

const LS_PROJECTS = 'mpt_projects_v1';
const LS_SETTINGS = 'mpt_settings_v1';
const TYPE_ICON = { film: '🎬', software: '💻', business: '🏢', freelance: '✂️', writing: '✍️', learning: '📚', general: '📌' };
const STATUS_CHIPS = [
  { id: 'done', label: '✓ Done', cls: 'done' },
  { id: 'progress', label: '◐ In progress', cls: 'progress' },
  { id: 'notstarted', label: '○ Not started', cls: 'todo' },
  { id: 'blocked', label: '⛔ Blocked', cls: 'blocked' },
];

const daysAgo = (d) => new Date(Date.now() - d * 864e5).toISOString();

function makeProject({ name, kind = 'project', pillar, type, desc, deadline }) {
  const p = {
    id: uid(),
    name, kind, pillar, type,
    desc: desc || '',
    deadline: deadline || '',
    answers: {},
    interviewIndex: 0,
    logs: [],
    tasks: [],
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  p.evaluation = evaluate(p);
  return p;
}

function starterProjects() {
  const seeds = [
    // ── PROJECTS: things you build toward a finish line ──
    { kind: 'project', name: '3D Series — THE ETERNAL DEBT', pillar: 'creative', type: 'film', desc: 'Original 3D animated sci-fi action-adventure series. Big creative ambition — answer the interview and the tracker scores story, design, production, assembly, sound and release separately.' },
    { kind: 'project', name: '2D Series — LAST LIGHT', pillar: 'creative', type: 'film', desc: '12-episode 2D ink-noir motion-comic series. Pipeline work exists — answer the interview to get a scored picture of what is built vs left.' },
    { kind: 'project', name: 'Find-It AI', pillar: 'tech', type: 'software', desc: 'AI lost & found system (image/text embeddings + explainable matching). Answer the interview to verify current completion and gaps.' },
    { kind: 'project', name: 'BharatFlow', pillar: 'tech', type: 'software', desc: 'Long-term technology company idea. Judge it by: real 10-year problem? own competitive advantage? can it run without constant involvement?' },
    // ── WORKS: ongoing areas of work, not one-off builds ──
    { kind: 'work', name: 'Editing — Freelancing', pillar: 'creative', type: 'freelance', desc: 'Ongoing client video-editing work (Premiere Pro, After Effects, DaVinci Resolve, Blender) — current income, experience and client relationships. Track pipeline, active jobs, delivery and payment here.' },
    { kind: 'work', name: 'Story Writing', pillar: 'creative', type: 'writing', desc: 'Ongoing work: developing storytelling ability and original IP that feeds the series and films. Track drafting and revision progress here.' },
  ];
  return seeds.map((s, i) => {
    const p = makeProject(s);
    p.createdAt = daysAgo(14 - i * 2);
    p.updatedAt = daysAgo(6 - i);
    return p;
  });
}

function loadProjects() {
  try {
    const raw = localStorage.getItem(LS_PROJECTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch { /* fall through to seed */ }
  return starterProjects();
}

const timeAgo = (iso) => {
  if (!iso) return 'never';
  const d = (Date.now() - new Date(iso).getTime()) / 864e5;
  if (d < 1) return 'today';
  if (d < 2) return 'yesterday';
  if (d < 30) return `${Math.floor(d)}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
};

export default function App() {
  const [projects, setProjects] = useState(loadProjects);
  const [view, setView] = useState({ name: 'dashboard' }); // dashboard | detail | interview | new
  const [search, setSearch] = useState('');
  const [pillarFilter, setPillarFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState('all'); // all | project | work
  const [toast, setToast] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showQuick, setShowQuick] = useState(false);
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}'); } catch { return {}; }
  });

  useEffect(() => { localStorage.setItem(LS_PROJECTS, JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const visible = projects.filter((p) => !p.archived);
  const filtered = visible.filter((p) =>
    (pillarFilter === 'all' || p.pillar === pillarFilter) &&
    (kindFilter === 'all' || (p.kind || 'project') === kindFilter) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const stats = useMemo(() => {
    const evaluated = visible.filter((p) => p.evaluation && p.evaluation.answeredCount > 0);
    const avg = evaluated.length ? Math.round(evaluated.reduce((s, p) => s + p.evaluation.overall, 0) / evaluated.length) : 0;
    const blocked = visible.filter((p) => p.evaluation?.blockers?.length);
    const pending = visible.filter((p) => !p.evaluation?.interviewDone);
    return { avg, evaluated: evaluated.length, blocked: blocked.length, pending: pending.length };
  }, [projects]);

  const todaysFocus = useMemo(() => {
    const withBlockers = visible.find((p) => p.evaluation?.blockers?.length && p.evaluation?.answeredCount > 0);
    if (withBlockers) return { p: withBlockers, why: 'Has a blocker flagged — clear it first.' };
    const partial = [...visible].filter((p) => p.evaluation?.answeredCount > 0).sort((a, b) => a.evaluation.overall - b.evaluation.overall)[0];
    if (partial) return { p: partial, why: `Lowest scored (${partial.evaluation.overall}%) — next action is waiting.` };
    return visible[0] ? { p: visible[0], why: 'Nothing evaluated yet — start its interview.' } : null;
  }, [projects]);

  const updateProject = (id, fn) => setProjects((prev) => prev.map((p) => {
    if (p.id !== id) return p;
    const next = fn({ ...p });
    next.updatedAt = new Date().toISOString();
    next.evaluation = evaluate(next);
    return next;
  }));

  const openInterview = (p) => {
    const qs = questionsFor(p);
    const answers = p.answers || {};
    let idx = p.interviewIndex || 0;
    if (idx >= qs.length || answers[idx]) {
      idx = qs.findIndex((_, i) => !(answers[i]?.text || '').trim());
      if (idx === -1) idx = qs.length - 1;
    }
    setView({ name: 'interview', id: p.id, index: idx });
  };

  const current = view.id ? projects.find((p) => p.id === view.id) : null;

  const exportData = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'manoj-project-tracker-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setToast('Backup downloaded.');
  };

  const importData = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then((t) => {
      try {
        const parsed = JSON.parse(t);
        if (!Array.isArray(parsed)) throw new Error('bad file');
        setProjects(parsed);
        setView({ name: 'dashboard' });
        setToast(`Imported ${parsed.length} projects.`);
      } catch { setToast('Import failed — that file is not a tracker backup.'); }
    });
    e.target.value = '';
  };

  const llmEnhance = async (p) => {
    const key = (settings.apiKey || '').trim();
    if (!key) { setToast('Add a Gemini/OpenAI key in Settings first (optional).'); setShowSettings(true); return; }
    setToast('Asking the AI model to re-evaluate…');
    const qs = questionsFor(p);
    const qa = qs.map((q, i) => `Q${i + 1} (${q.phase}): ${q.q}\nA: ${p.answers?.[i]?.text || '(no answer)'}`).join('\n\n');
    const prompt = `You are a strict project evaluator. Project "${p.name}" (${TYPES[p.type]}). Based ONLY on these answers, return ONLY JSON (no markdown): {"overall":0-100,"summary":"2 sentences","nextActions":[{"phase":"...","action":"..."}],"blockers":["..."]}\n\n${qa}`;
    try {
      let text = '';
      if (key.startsWith('sk-')) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' } }),
        });
        const j = await r.json();
        text = j.choices?.[0]?.message?.content || '';
      } else {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        });
        const j = await r.json();
        text = j.candidates?.[0]?.content?.parts?.map((x) => x.text).join('') || '';
      }
      const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
      updateProject(p.id, (proj) => {
        proj.evaluation = {
          ...proj.evaluation,
          overall: Math.min(100, Math.max(0, Math.round(json.overall || proj.evaluation.overall))),
          summary: json.summary || proj.evaluation.summary,
          nextActions: Array.isArray(json.nextActions) && json.nextActions.length ? json.nextActions : proj.evaluation.nextActions,
          blockers: Array.isArray(json.blockers) ? json.blockers : proj.evaluation.blockers,
          engine: key.startsWith('sk-') ? 'ai · OpenAI gpt-4o-mini' : 'ai · Gemini flash',
          evaluatedAt: new Date().toISOString(),
        };
        return proj;
      });
      setToast('AI re-evaluation applied.');
    } catch {
      setToast('AI call failed (check key/quota) — local evaluation kept.');
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setView({ name: 'dashboard' })}>
          <span className="brand-mark">◈</span>
          <span>Manoj Project Tracker <em>AI</em></span>
        </button>
        <nav className="topnav">
          <button onClick={() => setView({ name: 'dashboard' })}>Dashboard</button>
          <button onClick={() => setShowQuick(true)}>＋ Quick update</button>
          <button className="primary" onClick={() => setView({ name: 'new' })}>＋ New project / work</button>
          <button onClick={() => setShowSettings(true)}>⚙ Settings</button>
        </nav>
      </header>

      {view.name === 'dashboard' && (
        <Dashboard
          projects={filtered} all={visible} stats={stats} focus={todaysFocus}
          search={search} setSearch={setSearch}
          pillarFilter={pillarFilter} setPillarFilter={setPillarFilter}
          kindFilter={kindFilter} setKindFilter={setKindFilter}
          onOpen={(id) => setView({ name: 'detail', id })}
          onInterview={openInterview}
        />
      )}

      {view.name === 'new' && (
        <NewProject
          onCancel={() => setView({ name: 'dashboard' })}
          onCreate={(data) => {
            const p = makeProject(data);
            setProjects((prev) => [p, ...prev]);
            setView({ name: 'interview', id: p.id, index: 0 });
            setToast(`Created "${p.name}". Answer the questions — you can stop anytime and resume later.`);
          }}
        />
      )}

      {view.name === 'detail' && current && (
        <Detail
          p={current}
          updateProject={updateProject}
          onBack={() => setView({ name: 'dashboard' })}
          onInterview={() => openInterview(current)}
          onLlm={() => llmEnhance(current)}
          hasKey={!!(settings.apiKey || '').trim()}
          setProjects={setProjects}
          setToast={setToast}
          setView={setView}
        />
      )}

      {view.name === 'interview' && current && (
        <Interview
          p={current}
          startIndex={view.index || 0}
          updateProject={updateProject}
          onExit={() => setView({ name: 'detail', id: current.id })}
          onFinish={() => { setView({ name: 'detail', id: current.id }); setToast('Evaluation saved. Progress scores updated.'); }}
          setToast={setToast}
        />
      )}

      {showQuick && (
        <QuickUpdate
          projects={visible}
          onClose={() => setShowQuick(false)}
          onSave={(pid, text) => {
            const target = projects.find((p) => p.id === pid);
            if (!target) return;
            const parsed = parseUpdate(text, target);
            updateProject(pid, (proj) => {
              proj.logs = [
                { id: uid(), at: new Date().toISOString(), text, parsed },
                ...proj.logs,
              ];
              return proj;
            });
            setShowQuick(false);
            setToast(`Update logged on "${target.name}".`);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings} setSettings={setSettings}
          onClose={() => setShowSettings(false)}
          onExport={exportData} onImport={importData}
          onReset={() => {
            if (window.confirm('Reset to the 6 starter projects? Your current data will be replaced (export a backup first).')) {
              setProjects(starterProjects());
              setView({ name: 'dashboard' });
              setShowSettings(false);
              setToast('Reset to starter projects.');
            }
          }}
        />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
      <footer className="foot">
        Data lives only in this browser (localStorage). Export a backup from Settings regularly.
        {settings.apiKey ? ' · AI enhance: on' : ' · Local AI engine: on · Optional LLM key in Settings'}
      </footer>
    </div>
  );
}

/* ─────────────────────────────── Dashboard ─────────────────────────────── */
function Dashboard({ projects, all, stats, focus, search, setSearch, pillarFilter, setPillarFilter, kindFilter, setKindFilter, onOpen, onInterview }) {
  const nProjects = all.filter((p) => (p.kind || 'project') === 'project').length;
  const nWorks = all.filter((p) => p.kind === 'work').length;
  const resumable = all.filter((p) => p.evaluation && p.evaluation.answeredCount > 0 && !p.evaluation.interviewDone);
  return (
    <main className="wrap">
      <section className="hero">
        <div>
          <h1>Your future, scored honestly.</h1>
          <p>Six directions, three pillars. Answer a few questions per project and the tracker tells you <b>how much is done</b> and <b>what exactly is left</b> — then resumes mid-interview next time.</p>
        </div>
        <div className="stat-row">
          <div className="stat"><b>{nProjects}</b><span>Projects</span></div>
          <div className="stat"><b>{nWorks}</b><span>Works (ongoing)</span></div>
          <div className="stat"><b>{stats.avg}%</b><span>Avg. progress (evaluated)</span></div>
          <div className="stat"><b>{stats.evaluated}</b><span>Evaluated</span></div>
          <div className="stat warn"><b>{stats.blocked}</b><span>Blocked</span></div>
          <div className="stat"><b>{stats.pending}</b><span>Interviews pending</span></div>
        </div>
      </section>

      {Object.entries(PILLARS).map(([key, pillar]) => {
        const list = all.filter((p) => p.pillar === key);
        if (!list.length) return null;
        const scores = list.filter((p) => p.evaluation?.answeredCount > 0).map((p) => p.evaluation.overall);
        const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
        const donePhases = list.reduce((s, p) => s + (p.evaluation?.phases?.filter((x) => x.state === 'done').length || 0), 0);
        const totalPhases = list.reduce((s, p) => s + (p.evaluation?.phases?.length || 0), 0);
        return (
          <section key={key} className="pillar-strip" style={{ borderLeftColor: pillar.color }}>
            <span className="pillar-icon">{pillar.icon}</span>
            <div className="pillar-strip-main">
              <b>{pillar.label}</b>
              <small>{pillar.blurb} · {list.length} project{list.length > 1 ? 's' : ''}</small>
            </div>
            <div className="pillar-strip-nums">
              <span>{avg === null ? 'Not scored yet' : `Avg ${avg}%`}</span>
              <span>{donePhases}/{totalPhases} phases done</span>
            </div>
          </section>
        );
      })}

      {focus && (
        <section className="focus-card">
          <div>
            <span className="focus-kicker">🎯 Today&apos;s focus</span>
            <h2>{focus.p.name}</h2>
            <p>{focus.why}</p>
            {focus.p.evaluation?.nextActions?.[0] && <p className="focus-next">Next: {focus.p.evaluation.nextActions[0].action}</p>}
          </div>
          <div className="focus-actions">
            <button className="primary" onClick={() => onInterview(focus.p)}>
              {focus.p.evaluation?.answeredCount > 0 && !focus.p.evaluation.interviewDone ? 'Continue evaluation' : 'Start evaluation'}
            </button>
            <button onClick={() => onOpen(focus.p.id)}>Open details</button>
          </div>
        </section>
      )}

      {resumable.length > 0 && (
        <section className="resume-banner">
          <b>⏵ Evaluations in progress — pick up where you left off:</b>
          <div className="resume-list">
            {resumable.map((p) => (
              <button key={p.id} className="resume-chip" onClick={() => onInterview(p)}>
                {p.name} · Q{p.evaluation.answeredCount}/{p.evaluation.totalQuestions} answered
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="kind-tabs" aria-label="Projects and works">
        <button className={kindFilter === 'all' ? 'kind-tab active' : 'kind-tab'} onClick={() => setKindFilter('all')}>All <span>{all.length}</span></button>
        <button className={kindFilter === 'project' ? 'kind-tab active' : 'kind-tab'} onClick={() => setKindFilter('project')}>🏗️ Projects <span>{nProjects}</span><small>build toward a finish line</small></button>
        <button className={kindFilter === 'work' ? 'kind-tab active' : 'kind-tab'} onClick={() => setKindFilter('work')}>💼 Works <span>{nWorks}</span><small>ongoing — no finish line, they grow</small></button>
      </section>

      <section className="toolbar">
        <input className="search" placeholder="Search projects & works…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="chip-row">
          <button className={pillarFilter === 'all' ? 'chip active' : 'chip'} onClick={() => setPillarFilter('all')}>All pillars</button>
          {Object.entries(PILLARS).map(([k, v]) => (
            <button key={k} className={pillarFilter === k ? 'chip active' : 'chip'} style={{ '--c': v.color }} onClick={() => setPillarFilter(k)}>
              {v.icon} {v.label}
            </button>
          ))}
        </div>
      </section>

      {projects.length === 0 && <p className="empty">Nothing here{kindFilter === 'work' ? ' under Works' : kindFilter === 'project' ? ' under Projects' : ''} matches. Use “＋ New project” and pick Project or Work.</p>}

      <section className="grid">
        {projects.map((p) => {
          const ev = p.evaluation || evaluate(p);
          const pillar = PILLARS[p.pillar] || PILLARS.general;
          const started = ev.answeredCount > 0;
          return (
            <article key={p.id} className="card" style={{ borderTopColor: pillar.color }}>
              <header>
                <span className="card-icon">{TYPE_ICON[p.type] || '📌'}</span>
                <div>
                  <h3>{p.name}</h3>
                  <small>{TYPES[p.type]} · {pillar.label}</small>
                  <span className={`kind-badge ${(p.kind || 'project')}`}>{p.kind === 'work' ? '💼 WORK · ongoing' : '🏗️ PROJECT'}</span>
                </div>
              </header>
              {p.desc && <p className="card-desc">{p.desc}</p>}
              <div className="bar"><span style={{ width: `${ev.overall}%`, background: pillar.color }} /></div>
              <div className="card-meta">
                <b>{started ? `${ev.overall}% complete` : 'Not evaluated yet'}</b>
                <span>Updated {timeAgo(p.updatedAt)}</span>
              </div>
              {started ? (
                <>
                  <p className="stage">📍 Now: <b>{ev.currentStage}</b></p>
                  {ev.nextActions[0] && <p className="next">Next step: {ev.nextActions[0].action}</p>}
                  {ev.blockers.length > 0 && <p className="blocked-note">⛔ {ev.blockers[0]}</p>}
                </>
              ) : (
                <p className="stage">Answer {ev.totalQuestions} quick questions to get a real score + what's-left list.</p>
              )}
              <footer>
                <button className="primary" onClick={() => onInterview(p)}>
                  {started && !ev.interviewDone ? `Continue · ${ev.answeredCount}/${ev.totalQuestions}` : started ? 'Re-answer / update' : 'Start evaluation'}
                </button>
                <button onClick={() => onOpen(p.id)}>Details</button>
              </footer>
            </article>
          );
        })}
      </section>

      <section className="roadmap card">
        <h3>🚀 What else should be added? (v2 roadmap)</h3>
        <ul>
          <li><b>Weekly report:</b> one-page summary — progress delta, blockers, next actions — exportable as PDF/text to share.</li>
          <li><b>Deadline alerts:</b> a “due in 3 days” strip comparing project deadlines vs real % complete.</li>
          <li><b>Time logging:</b> “worked 2h today” per project → hours-vs-progress chart.</li>
          <li><b>GitHub sync:</b> auto-progress for software projects from commits/branches.</li>
          <li><b>Cloud backup:</b> optional sync so data survives browser/device changes (today: export/import JSON).</li>
          <li><b>Focus/streak:</b> daily check-in streak + “3 things today” planner across all pillars.</li>
        </ul>
        <small>Say the word and any of these becomes the next build. v1 already includes: resumable AI interview, phase-wise % + what's-left, blocker detection, daily updates, manual tasks, export/import, optional real-LLM re-evaluation.</small>
      </section>
    </main>
  );
}

/* ─────────────────────────────── New project ─────────────────────────────── */
function NewProject({ onCreate, onCancel }) {
  const [kind, setKind] = useState('project');
  const [name, setName] = useState('');
  const [pillar, setPillar] = useState('tech');
  const [type, setType] = useState('software');
  const [desc, setDesc] = useState('');
  const [deadline, setDeadline] = useState('');
  return (
    <main className="wrap narrow">
      <h1 className="page-title">Create a project</h1>
      <p className="muted">Name it, describe it in a textbox — then the AI asks you targeted questions one by one. You can stop mid-way; next time it resumes exactly there.</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onCreate({ name: name.trim(), kind, pillar, type, desc, deadline }); }}>
        <label>Project or Work? *
          <div className="pillar-pick">
            <button type="button" className={kind === 'project' ? 'pick active kind-pick' : 'pick kind-pick'} onClick={() => setKind('project')}>
              🏗️ <b>Project</b><small>A build with a finish line — 3D Series, Find-It, BharatFlow…</small>
            </button>
            <button type="button" className={kind === 'work' ? 'pick active kind-pick' : 'pick kind-pick'} onClick={() => setKind('work')}>
              💼 <b>Work</b><small>Ongoing area that keeps growing — Freelancing, Story Writing…</small>
            </button>
          </div>
        </label>
        <label>{kind === 'work' ? 'Work name' : 'Project name'} *
          <input required placeholder="e.g. BharatFlow, 3D Series, Freelancing…" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Which pillar of your future is this?
          <div className="pillar-pick">
            {Object.entries(PILLARS).map(([k, v]) => (
              <button type="button" key={k} className={pillar === k ? 'pick active' : 'pick'} style={{ '--c': v.color }} onClick={() => setPillar(k)}>
                {v.icon} <b>{v.label}</b><small>{v.blurb}</small>
              </button>
            ))}
          </div>
        </label>
        <label>Project type (decides the questions + phases)
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Describe it — goal, why it matters, what “done” looks like
          <textarea rows={4} placeholder="Write freely. This textbox is your project brief…" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </label>
        <label>Deadline (optional)
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
        <div className="form-actions">
          <button type="submit" className="primary">Create &amp; start AI interview →</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </main>
  );
}

/* ─────────────────────────────── Interview ─────────────────────────────── */
function Interview({ p, startIndex, updateProject, onExit, onFinish, setToast }) {
  const questions = useMemo(() => questionsFor(p), [p.id, p.type]); // eslint-disable-line
  const [index, setIndex] = useState(startIndex);
  const [draft, setDraft] = useState(() => p.answers?.[startIndex]?.text || '');
  const [status, setStatus] = useState(() => p.answers?.[startIndex]?.status || '');
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    setDraft(p.answers?.[index]?.text || '');
    setStatus(p.answers?.[index]?.status || '');
  }, [index, p.id]); // eslint-disable-line

  const q = questions[index];
  const answered = Object.values(p.answers || {}).filter((a) => (a.text || '').trim()).length;
  const isLast = index === questions.length - 1;

  const save = (advance) => {
    updateProject(p.id, (proj) => {
      proj.answers = { ...proj.answers, [index]: { text: draft.trim(), status: status || undefined, at: new Date().toISOString() } };
      proj.interviewIndex = advance ? Math.min(index + 1, questions.length - 1) : index;
      return proj;
    });
    if (advance && !isLast) { setIndex(index + 1); window.scrollTo({ top: 0 }); }
    else if (advance && isLast) onFinish();
    else setToast('Saved. Come back anytime — it resumes here.');
  };

  const skip = () => { save(false); if (!isLast) { setIndex(index + 1); } else onFinish(); };

  const improve = async () => {
    const key = (() => { try { return (JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}').apiKey || '').trim(); } catch { return ''; } })();
    if (!draft.trim()) { setToast('Write a rough answer first, then AI-improve can polish it.'); return; }
    if (!key) { setToast('Add a Gemini/OpenAI key in Settings to enable AI-improve (optional).'); return; }
    setAiBusy(true);
    try {
      let text = '';
      const prompt = `Rewrite this project-status answer to be specific and complete, keeping only facts stated. Do not invent details. Return only the rewritten answer:\n\n"${draft}"`;
      if (key.startsWith('sk-')) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }] }) });
        text = (await r.json()).choices?.[0]?.message?.content || '';
      } else {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
        const j = await r.json();
        text = j.candidates?.[0]?.content?.parts?.map((x) => x.text).join('') || '';
      }
      if (text.trim()) setDraft(text.trim());
      else setToast('AI returned nothing — answer kept as-is.');
    } catch { setToast('AI-improve failed — answer kept as-is.'); }
    setAiBusy(false);
  };

  if (!q) return <main className="wrap narrow"><p>Loading questions…</p></main>;

  return (
    <main className="wrap narrow">
      <button className="link" onClick={onExit}>← Exit (progress is auto-saved on Save)</button>
      <div className="interview-head">
        <h1>{p.name}</h1>
        <span>Question {index + 1} of {questions.length} · {answered} answered</span>
      </div>
      <div className="bar big"><span style={{ width: `${((index) / questions.length) * 100}%`, background: PILLARS[p.pillar]?.color || '#fbbf24' }} /></div>
      <p className="muted small">⏵ Resume works: close this tab, come back tomorrow — you land here again. Status chips sharpen the score.</p>

      <section className="question-card">
        <span className="phase-tag">{(questions[index].phase || '').toUpperCase()}</span>
        <h2>{q.q}</h2>
        {q.hint && <p className="hint">{q.hint}</p>}
        <textarea
          autoFocus rows={6} className="answer-box"
          placeholder="Type your answer here… be specific: what's concretely done, numbers, links, blockers."
          value={draft} onChange={(e) => setDraft(e.target.value)}
        />
        <div className="chip-row status-chips">
          {STATUS_CHIPS.map((s) => (
            <button key={s.id} type="button" className={`chip ${s.cls} ${status === s.id ? 'active' : ''}`} onClick={() => setStatus(status === s.id ? '' : s.id)}>{s.label}</button>
          ))}
          <button type="button" className="chip" onClick={improve} disabled={aiBusy}>{aiBusy ? 'AI improving…' : '✨ AI-improve answer'}</button>
        </div>
        <div className="form-actions">
          <button className="primary" onClick={() => save(true)}>{isLast ? 'Finish & evaluate →' : 'Save & next →'}</button>
          <button onClick={() => save(false)}>Save & exit later</button>
          <button onClick={skip}>Skip question</button>
          {index > 0 && <button onClick={() => setIndex(index - 1)}>← Back</button>}
        </div>
        <p className="muted small">Tip: “done / shipped / locked / delivered” and concrete numbers raise the score; “blocked / waiting / pending” flags a blocker. The engine reads your actual words.</p>
      </section>
    </main>
  );
}

/* ─────────────────────────────── Detail ─────────────────────────────── */
function Detail({ p, updateProject, onBack, onInterview, onLlm, hasKey, setProjects, setToast, setView }) {
  const ev = p.evaluation || evaluate(p);
  const pillar = PILLARS[p.pillar] || PILLARS.general;
  const questions = questionsFor(p);
  const [updateText, setUpdateText] = useState('');
  const [taskText, setTaskText] = useState('');
  const [parsed, setParsed] = useState(null);
  const [editingQ, setEditingQ] = useState(null);
  const [editText, setEditText] = useState('');
  const [editStatus, setEditStatus] = useState('');

  const addLog = () => {
    if (!updateText.trim()) return;
    const items = parseUpdate(updateText.trim(), p);
    setParsed(items);
    updateProject(p.id, (proj) => {
      proj.logs = [{ id: uid(), at: new Date().toISOString(), text: updateText.trim(), parsed: items }, ...proj.logs];
      return proj;
    });
    setUpdateText('');
    setToast('Update logged & AI-sorted (done / in-progress / blocked).');
  };

  const reopenInterviewAt = (i) => setView({ name: 'interview', id: p.id, index: i });

  return (
    <main className="wrap">
      <button className="link" onClick={onBack}>← Dashboard</button>
      <section className="detail-head">
        <div>
          <span className="card-icon big">{TYPE_ICON[p.type]}</span>
          <h1>{p.name}</h1>
          <p className="muted">{p.kind === 'work' ? '💼 Work (ongoing)' : '🏗️ Project'} · {TYPES[p.type]} · {pillar.icon} {pillar.label}{p.deadline ? ` · ⏰ Deadline ${p.deadline}` : ''} · Updated {timeAgo(p.updatedAt)}</p>
          {p.desc && <p>{p.desc}</p>}
        </div>
        <div className="ring" style={{ '--c': pillar.color, '--p': ev.overall }}>
          <b>{ev.answeredCount ? `${ev.overall}%` : '—'}</b><span>{ev.answeredCount ? 'complete' : 'no score yet'}</span>
        </div>
      </section>

      <section className="card eval-card">
        <div className="eval-head">
          <h3>🤖 Evaluation <span className="engine-tag">{ev.engine === 'local-ai' ? 'Local AI engine' : ev.engine}</span></h3>
          <div className="eval-btns">
            <button className="primary" onClick={onInterview}>
              {ev.answeredCount === 0 ? 'Start AI interview' : ev.interviewDone ? 'Update answers' : `Continue interview (${ev.answeredCount}/${ev.totalQuestions})`}
            </button>
            <button onClick={onLlm} title={hasKey ? 'Re-evaluate with your configured LLM' : 'Add a key in Settings (optional)'}>✨ AI re-evaluate</button>
          </div>
        </div>
        <p>{ev.summary}</p>
        <p className="muted small">Stage: <b>{ev.currentStage}</b> · Confidence: {ev.confidence}% · {ev.answeredCount}/{ev.totalQuestions} questions answered · Evaluated {ev.evaluatedAt ? timeAgo(ev.evaluatedAt) : '—'}</p>
        {ev.blockers.length > 0 && (
          <div className="blocker-box"><b>⛔ Blockers detected</b>{ev.blockers.map((b, i) => <p key={i}>{b}</p>)}</div>
        )}
        <div className="two-col">
          <div>
            <h4>✅ What's left — next actions</h4>
            {ev.nextActions.length ? (
              <ol className="actions">{ev.nextActions.map((a, i) => <li key={i}><b>{a.phase}:</b> {a.action} <span className="muted">({a.progress}% there)</span></li>)}</ol>
            ) : <p className="muted">Nothing pending — answer the interview to generate actions.</p>}
          </div>
          <div>
            <h4>📋 Your tasks</h4>
            <div className="task-add">
              <input placeholder="Add a concrete task… e.g. Lock Bharath character sheet" value={taskText} onChange={(e) => setTaskText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && taskText.trim()) { updateProject(p.id, (proj) => { proj.tasks = [{ id: uid(), text: taskText.trim(), done: false }, ...proj.tasks]; return proj; }); setTaskText(''); } }} />
              <button onClick={() => { if (!taskText.trim()) return; updateProject(p.id, (proj) => { proj.tasks = [{ id: uid(), text: taskText.trim(), done: false }, ...proj.tasks]; return proj; }); setTaskText(''); }}>Add</button>
            </div>
            {(p.tasks || []).map((t) => (
              <label key={t.id} className={`task ${t.done ? 'done' : ''}`}>
                <input type="checkbox" checked={t.done} onChange={() => updateProject(p.id, (proj) => { proj.tasks = proj.tasks.map((x) => x.id === t.id ? { ...x, done: !x.done } : x); return proj; })} />
                <span>{t.text}</span>
                <button className="mini" onClick={(e) => { e.preventDefault(); updateProject(p.id, (proj) => { proj.tasks = proj.tasks.filter((x) => x.id !== t.id); return proj; }); }}>✕</button>
              </label>
            ))}
            {(!p.tasks || p.tasks.length === 0) && <p className="muted small">No manual tasks yet. The “next actions” above are auto-generated; add your own here.</p>}
          </div>
        </div>
      </section>

      <section className="card">
        <h3>🧭 Phase-wise progress — how much done, what remains</h3>
        <ol className="phases">
          {ev.phases.map((ph) => (
            <li key={ph.id} className={`phase ${ph.state}`}>
              <span className="phase-dot">{ph.state === 'done' ? '✓' : ph.state === 'blocked' ? '⛔' : ph.state === 'active' ? '◐' : ph.state === 'started' ? '·' : '○'}</span>
              <div className="phase-main">
                <div className="phase-top"><b>{ph.title}</b><span>{ph.progress}% · {ph.state}</span></div>
                <div className="bar small-bar"><span style={{ width: `${ph.progress}%`, background: pillar.color }} /></div>
                {ph.state !== 'done' && <small className="muted">Left: {ph.next}</small>}
                {ph.evidence && <small className="evidence">“{ph.evidence}”</small>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h3>✍️ “What did you do today?” — daily update</h3>
        <p className="muted small">Drop raw lines in the textbox; the AI sorts each sentence into Done / In-progress / Blocked and matches it to a phase.</p>
        <textarea rows={3} className="answer-box" placeholder={"e.g. Finished Scene 04 hologram shots. Render of batch 6 done. Blocked waiting on character sheet approval."} value={updateText} onChange={(e) => setUpdateText(e.target.value)} />
        <button className="primary" onClick={addLog} style={{ marginTop: 8 }}>Log update (AI parses it)</button>
        {parsed && (
          <div className="parsed-row">
            {parsed.map((x, i) => <span key={i} className={`parse-chip ${x.kind}`}>{x.kind === 'done' ? '✓ Done' : x.kind === 'blocked' ? '⛔ Blocked' : x.kind === 'progress' ? '◐ In progress' : '• Log'}{x.phase ? ` · ${x.phase}` : ''}: {x.text}</span>)}
          </div>
        )}
        <div className="logs">
          {(p.logs || []).map((l) => (
            <div key={l.id} className="log-item">
              <small>{timeAgo(l.at)}</small>
              <p>{l.text}</p>
            </div>
          ))}
          {(!p.logs || p.logs.length === 0) && <p className="muted small">No updates logged yet.</p>}
        </div>
      </section>

      <section className="card">
        <h3>💬 Interview answers (edit any time — scores recompute)</h3>
        {questions.map((q, i) => {
          const a = p.answers?.[i];
          const has = a && (a.text || '').trim();
          return (
            <div key={i} className="qa">
              <div className="qa-head">
                <b>Q{i + 1}.</b> <span>{q.q}</span>
                {a?.status && <span className={`status-pill ${a.status}`}>{STATUS_CHIPS.find((s) => s.id === a.status)?.label || a.status}</span>}
              </div>
              {editingQ === i ? (
                <div>
                  <textarea rows={4} className="answer-box" value={editText} onChange={(e) => setEditText(e.target.value)} />
                  <div className="chip-row" style={{ margin: '8px 0' }}>
                    {STATUS_CHIPS.map((s) => <button key={s.id} className={`chip ${s.cls} ${editStatus === s.id ? 'active' : ''}`} onClick={() => setEditStatus(editStatus === s.id ? '' : s.id)}>{s.label}</button>)}
                  </div>
                  <button className="primary" onClick={() => {
                    updateProject(p.id, (proj) => { proj.answers = { ...proj.answers, [i]: { text: editText.trim(), status: editStatus || undefined, at: new Date().toISOString() } }; return proj; });
                    setEditingQ(null); setToast('Answer saved — scores updated.');
                  }}>Save answer</button>
                  <button onClick={() => setEditingQ(null)}>Cancel</button>
                </div>
              ) : has ? (
                <>
                  <p className="qa-a">{a.text}</p>
                  <button className="mini-btn" onClick={() => { setEditingQ(i); setEditText(a.text || ''); setEditStatus(a.status || ''); }}>Edit answer</button>
                </>
              ) : (
                <p className="muted">Not answered yet. <button className="mini-btn" onClick={() => reopenInterviewAt(i)}>Answer now →</button></p>
              )}
            </div>
          );
        })}
      </section>

      <section className="danger card">
        <h3>Manage</h3>
        <div className="form-actions">
          <button onClick={() => updateProject(p.id, (proj) => { proj.archived = true; return proj; })}>Archive project</button>
          <button className="danger-btn" onClick={() => {
            if (window.confirm(`Delete "${p.name}" permanently? Export a backup first from Settings.`)) {
              setProjects((prev) => prev.filter((x) => x.id !== p.id));
              setView({ name: 'dashboard' });
            }
          }}>Delete project</button>
        </div>
      </section>
    </main>
  );
}

/* ─────────────────────────────── Quick update & Settings ─────────────────────────────── */
function QuickUpdate({ projects, onClose, onSave }) {
  const [pid, setPid] = useState(projects[0]?.id || '');
  const [text, setText] = useState('');
  const target = projects.find((p) => p.id === pid);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>⚡ Quick update</h2>
        <label>Project
          <select value={pid} onChange={(e) => setPid(e.target.value)}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.kind === 'work' ? '💼 Work — ' : '🏗️ Project — '}{p.name}</option>)}
          </select>
        </label>
        <label>What did you do? (textbox — AI sorts it into done / progress / blocked)
          <textarea rows={4} className="answer-box" placeholder="e.g. Rendered batch 5. Fixed capsule glass streak. Blocked on VO recording." value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {target && text.trim() && (
          <div className="parsed-row">
            {parseUpdate(text, target).map((x, i) => <span key={i} className={`parse-chip ${x.kind}`}>{x.kind === 'done' ? '✓ Done' : x.kind === 'blocked' ? '⛔ Blocked' : x.kind === 'progress' ? '◐ In progress' : '• Log'}: {x.text}</span>)}
          </div>
        )}
        <div className="form-actions">
          <button className="primary" disabled={!pid || !text.trim()} onClick={() => onSave(pid, text.trim())}>Save update</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ settings, setSettings, onClose, onExport, onImport, onReset }) {
  const [key, setKey] = useState(settings.apiKey || '');
  const fileRef = useRef(null);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>⚙ Settings</h2>
        <label>Optional AI key — Gemini (free tier) or OpenAI <span className="muted">(starts with sk-)</span>
          <input type="password" placeholder="Paste key — stored only in this browser" value={key} onChange={(e) => setKey(e.target.value)} />
        </label>
        <p className="muted small">Without a key, the built-in local AI engine scores your answers (works offline, on GitHub Pages). With a key, “✨ AI re-evaluate” and “AI-improve answer” call Gemini/OpenAI directly from your browser. The key is never sent anywhere else.</p>
        <div className="form-actions">
          <button className="primary" onClick={() => { setSettings({ apiKey: key.trim() }); onClose(); }}>Save key</button>
          <button onClick={() => { setKey(''); setSettings({ apiKey: '' }); }}>Clear key</button>
        </div>
        <hr />
        <h3>Data</h3>
        <p className="muted small">Everything is in localStorage on this device. Export regularly.</p>
        <div className="form-actions">
          <button onClick={onExport}>⬇ Export backup (JSON)</button>
          <button onClick={() => fileRef.current?.click()}>⬆ Import backup</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onImport} />
          <button className="danger-btn" onClick={onReset}>Reset to 6 starter projects</button>
        </div>
        <div className="form-actions"><button onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}
