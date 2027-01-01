/* ---------- Điều hướng ---------- */
const app = $('#app'), notes = $('#notes'), tabs = $('#tabs');
const VIEW = { home: viewHome, terms: viewTerms, mcq: viewMcq, quiz: viewQuiz, case: viewCases, 'case-one': () => viewCase(ui.arg), exam: viewExam, 'exam-result': viewResult };
const NAV = { home: 'home', notes: 'notes', terms: 'notes', mcq: 'mcq', quiz: 'mcq', case: 'case', 'case-one': 'case', exam: 'exam', 'exam-result': 'exam' };

function route(soft) {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let m, view = 'home', anchor = '';
  ui.arg = '';
  if (m = h.match(/^notes(?:-(\d+))?$/)) { view = 'notes'; ui.arg = CH[m[1]] ? m[1] : '8' }
  else if ((m = h.match(/^n(\d+)-[a-z]+$/)) && CH[m[1]] && document.getElementById(h)) { view = 'notes'; ui.arg = m[1]; anchor = h }
  else if (m = h.match(/^mcq-(\d+)([a-g])?$/i)) {
    view = 'mcq';
    if (CH[m[1]] && !soft) { ui.ch = [+m[1]]; ui.t = m[2] && TOPIC[m[1] + m[2].toUpperCase()] ? m[1] + m[2].toUpperCase() : ''; ui.mode = 'auto'; ui.d = 0 }
  }
  else if (m = h.match(/^case-([a-z]+)$/)) { view = 'case-one'; ui.arg = m[1] }
  else if (VIEW[h]) view = h;
  const moved = ui.view !== view + ui.arg;
  ui.view = view;
  if (!soft) { delete ui.cq[ui.arg]; ui.confirm = ''; ui.back = false; if (ui.ask) ui.ask.abort() }
  notes.hidden = view !== 'notes'; app.hidden = view === 'notes';
  tabs.hidden = view !== 'notes' && view !== 'terms';
  if (view === 'notes') {
    for (const a of $$('article', notes)) a.hidden = a.id !== 'notes-' + ui.arg;
    app.textContent = '';
  } else app.innerHTML = T(VIEW[view]());
  const tab = view === 'terms' ? '#terms' : '#notes-' + ui.arg;
  for (const a of $$('a', tabs)) { const on = a.hash === tab; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on && !tabs.hidden) tabs.firstElementChild.scrollLeft = a.offsetLeft - 40 }
  for (const a of $$('[data-n]')) {
    if (view === 'notes' && a.dataset.n === 'notes') a.href = '#notes-' + ui.arg;
    a.dataset.n === NAV[view] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }
  tick();
  if (soft) return;
  if (anchor) { const el = document.getElementById(anchor); requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })) }
  else scrollTo(0, 0);
  if (ui.booted) (anchor ? document.getElementById(anchor) : $('h1', view === 'notes' ? $('#notes-' + ui.arg) : app))?.focus?.({ preventScroll: true });
}
const draw = focus => { const y = scrollY; app.innerHTML = T(VIEW[ui.view]()); scrollTo(0, y); if (focus) $(focus)?.focus({ preventScroll: true }) };

/* Đồng hồ thi thử: chỉ đổi chữ, không vẽ lại trang */
let timer = 0;
function tick() {
  clearInterval(timer);
  if (ui.view !== 'exam' || !S.s.exam?.ids || S.s.exam.pause) return;
  timer = setInterval(() => { const el = $('#clock'); if (el && S.s.exam?.ids) el.textContent = clock(S.s.exam) }, 1000);
}

/* Đổi ngôn ngữ cho phần chữ có sẵn trong trang và năm bài lý thuyết */
const VI = {};
function applyLang() {
  EN = S.s.lang?.v === 'en';
  const d = document.documentElement;
  if ((d.lang === 'en') === EN) return;
  d.lang = EN ? 'en' : 'vi';
  document.title = EN ? 'Marketing Exam Review' : 'Ôn thi Marketing';
  for (const el of $$('[data-en]')) { el.dataset.vi ??= el.textContent; el.textContent = EN ? el.dataset.en : el.dataset.vi }
  for (const el of $$('[data-en-label]')) { el.dataset.viLabel ??= el.ariaLabel || el.getAttribute('aria-label'); el.setAttribute('aria-label', EN ? el.dataset.enLabel : el.dataset.viLabel) }
  for (const c of CHS) { const a = $('#notes-' + c); VI[c] ??= a.innerHTML; a.innerHTML = EN ? $('#en-' + c).innerHTML : VI[c] }
}

/* ---------- Nút bấm ---------- */
function answer(o) {
  const z = S.s.quiz, id = z?.ids?.[z.at];
  if (!id || z.a[id] !== undefined) return;
  z.a[id] = o; z.ts = now(); record(id, o === 0); touch('p'); draw('#next');
  const w = $('#why'); w?.scrollIntoView({ block: 'nearest' });
}
function nextQ() {
  const z = S.s.quiz;
  if (!z?.ids || z.a[z.ids[z.at]] === undefined) return;
  z.at++; z.ts = now(); touch('p'); draw(); scrollTo(0, 0); $('h1,.stem', app)?.focus?.({ preventScroll: true });
}
function redo(ids, label) { if (ids.length) startQuiz(shuffle(ids).slice(0, 20), label) }
const exam = fn => { const e = S.s.exam; if (!e?.ids) return; fn(e); e.ts = now(); touch('p') };
const DO = {
  retry: () => { loadData(); app.innerHTML = T(waiting()) },
  ch: v => { v = +v; ui.ch = !v ? [...CHS] : ui.ch.length === 5 ? [v] : ui.ch.includes(v) ? ui.ch.filter(c => c !== v) : [...ui.ch, v]; if (!ui.ch.length) ui.ch = [...CHS]; ui.t = ''; draw('#ch-' + (v || 'all')) },
  start: () => { const l = choose(pool(), ui.n); if (l.length) startQuiz(l, (ui.t ? TOPIC[ui.t][0] : ui.ch.length === 5 ? '⟦Cả 5 chương|All 5 chapters⟧' : 'Ch ' + [...ui.ch].sort((a, b) => a - b).join(', ')) + (ui.mode === 'wrong' ? '⟦, câu từng sai|, wrong answers⟧' : ui.mode === 'mark' ? '⟦, câu đã đánh dấu|, marked questions⟧' : '')) },
  quick: v => { if (!BANK) return go('mcq-' + v); Object.assign(ui, { ch: [+v], t: '', mode: 'auto', d: 0 }); startQuiz(choose(pool(), 10), 'Ch ' + v) },
  redo: v => redo(wrongIds(v ? +v : 0), '⟦Câu từng sai|Wrong answers⟧' + (v ? ', Ch ' + v : '')),
  again: () => { const z = S.s.quiz; startQuiz(shuffle(z.ids.filter(id => z.a[id])), '⟦Làm lại câu sai|Redo wrong answers⟧') },
  map: v => startMap(v ? +v : 0),
  opt: v => ui.view === 'exam' ? (exam(e => { const id = e.ids[e.at]; if (e.a[id] === +v) delete e.a[id]; else e.a[id] = +v }), draw(document.activeElement?.id ? '#' + document.activeElement.id : '')) : answer(+v),
  next: nextQ,
  lang: () => {
    if (ui.ask) ui.ask.abort();
    S.s.lang = { v: EN ? 'vi' : 'en', ts: now() }; touch('p');
    const y = scrollY; applyLang(); route(true); showStatus(); scrollTo(0, y);
  },
  quit: () => go('mcq'),
  mark: v => { S.k[v] = [marked(v) ? 0 : 1, now()]; touch('p'); draw('#mark') },
  tm: v => { ui.tm = v; ui.card = 0; ui.back = false; draw('#tm-' + v) },
  flip: () => { ui.back = !ui.back; $('#terms').innerHTML = termCards(); $('#flip')?.focus() },
  tnext: () => { ui.card++; ui.back = false; $('#terms').innerHTML = termCards(); $('#flip')?.focus() },
  tknow: v => { S.t[v] = [1, now()]; touch('p'); ui.back = false; $('#terms').innerHTML = termCards(); $('#flip')?.focus() },
  tforget: () => { for (const t of termList()) S.t[termId(t)] = [0, now()]; touch('p'); ui.card = 0; $('#terms').innerHTML = termCards() },
  cq: (v, b) => { ui.cq[curCase().id] = +v; if (ui.ask) ui.ask.abort(); redraw('#cq-' + v); if (b.dataset.top) $('#panel').scrollIntoView({ block: 'start' }) },
  mapcheck: () => { const q = curQ(); draft(q.id).mk = 1; keep(q.id); redraw('#map-redo') },
  mapredo: () => { const q = curQ(), r = draft(q.id); r.mk = 0; r.m = q.map.map((m, i) => r.m?.[i] === m[1] ? m[1] : ''); keep(q.id); redraw('#mp-' + Math.max(0, r.m.indexOf(''))) },
  cf: v => { const q = curQ(), r = draft(q.id); v = +v; r.o = r.o?.includes(v) ? r.o.filter(x => x !== v) : [...(r.o || []), v]; keep(q.id); redraw('#cf-' + v) },
  cfcheck: () => { const q = curQ(); draft(q.id).ok = 1; keep(q.id); redraw('#cf-redo') },
  cfredo: () => { const q = curQ(), r = draft(q.id); r.ok = 0; r.o = []; keep(q.id); redraw() },
  model: () => { const q = curQ(); draft(q.id).e = 1; keep(q.id); redraw(); $('#st-model').scrollIntoView({ block: 'start' }) },
  ask: askClaude,
  exstart: () => {
    const kind = $('#ex-kind').value, mins = Math.min(300, Math.max(0, Math.round(+$('#ex-mins').value) || 0));
    S.s.pref = { kind, mins, ts: now() }; S.s.exam = makeExam(kind, mins); touch('p'); route();
  },
  part: v => { exam(e => e.part = +v); draw(); scrollTo(0, 0) },
  exgo: v => { exam(e => e.at = Math.max(0, Math.min(49, +v))); draw(); scrollTo(0, 0); $('.stem', app)?.focus?.({ preventScroll: true }) },
  flag: () => { exam(e => { const id = e.ids[e.at]; e.f[id] ? delete e.f[id] : e.f[id] = 1 }); draw('#flag') },
  submit: () => { ui.confirm = 'submit'; draw('#submit-yes'); scrollTo(0, 0) },
  exit: () => { ui.confirm = 'exit'; draw('#exit-yes'); scrollTo(0, 0) },
  exityes: () => { exam(e => e.pause = now()); ui.confirm = ''; go('home') },
  exresume: () => { exam(e => { e.start += now() - e.pause; delete e.pause }); route() },
  exdrop: () => { S.s.exam = { ts: now() }; touch('p'); route() },
  quizdrop: () => { S.s.quiz = { ts: now() }; touch('p'); draw('#start') },
  submitno: () => { ui.confirm = ''; draw('#submit,#exit') },
  submityes: submitExam,
  exagain: () => { const e = S.s.last; redo(e.ids.filter(id => e.a[id] !== 0), '⟦Câu sai trong bài thi thử|Wrong answers in the mock exam⟧') },
  reset: () => { const b = $('#reset-box'); b.hidden = !b.hidden; if (!b.hidden) $('#reset-yes').focus() },
  resetyes: () => { S = { ...blank(), z: now() }; if (EN) S.s.lang = { v: 'en', ts: now() + 1 }; ui.cq = {}; touch('p', 'c'); $('#reset-box').hidden = true; go('home') }
};
const PICK = {
  date: el => { S.d = [el.value, now()]; touch('p'); $('#plan').textContent = planText() },
  tch: el => { ui.tch = +el.value; ui.card = 0; ui.back = false; $('#terms').innerHTML = ui.tm === 'list' ? termRows() : termCards() },
  topic: el => { ui.t = el.value; $('#startline').innerHTML = startLine() },
  mode: el => { ui.mode = el.value; $('#startline').innerHTML = startLine() },
  level: el => { ui.d = +el.value; $('#startline').innerHTML = startLine() },
  n: el => { ui.n = +el.value; $('#startline').innerHTML = startLine() },
  mp: el => { const q = curQ(), r = draft(q.id); r.m = q.map.map((_, i) => r.m?.[i] || ''); r.m[+el.dataset.v] = el.value; keep(q.id); $('#map-check').disabled = !r.m.every(Boolean) },
  rub: el => { const q = curQ(), r = draft(q.id); r.r = q.rub.map((_, i) => r.r?.[i] || 0); r.r[+el.dataset.v] = el.checked ? 1 : 0; keep(q.id); $('#rubn').textContent = rubText(r.r, q) },
  exrub: el => {
    const e = S.s.last, qs = examQs(e), id = el.dataset.q;
    e.r[id] = [0, 1, 2, 3, 4].map(i => e.r[id]?.[i] || 0); e.r[id][+el.dataset.v] = el.checked ? 1 : 0; e.ts = now();
    const x = S.x.find(x => x.ts === e.x); if (x) { x.ro = qs.reduce((s, q) => s + (e.r[q.id] || []).filter(Boolean).length, 0); x.u = now() }
    touch('p'); $('#exrub').textContent = exRub(e, qs);
  }
};
const TYPE = {
  tq: el => { ui.tq = el.value; $('#terms').innerHTML = termRows() },
  answer: el => { const q = curQ(); draft(q.id).a = el.value; keep(q.id); $('#wc').textContent = words(el.value) + T('⟦ từ| words⟧') },
  exw: el => { exam(e => e.w[el.dataset.q] = el.value); $('#wc-' + el.dataset.q).textContent = words(el.value) + T('⟦ từ| words⟧'); const b = $('#part-2'); if (b) { const e = S.s.exam; b.textContent = `Case ${examQs(e).filter(q => e.w[q.id]?.trim()).length}/5` } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) DO[b.dataset.a]?.(b.dataset.v, b) });
document.addEventListener('change', e => PICK[e.target.dataset?.c]?.(e.target));
document.addEventListener('input', e => TYPE[e.target.dataset?.i]?.(e.target));
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (ui.view !== 'quiz' && !(ui.view === 'exam' && S.s.exam?.ids && !S.s.exam.pause && S.s.exam.part === 1)) return;
  const k = e.key.toUpperCase(), i = 'ABCD'.indexOf(k) >= 0 ? 'ABCD'.indexOf(k) : '1234'.indexOf(k);
  if (k.length === 1 && i >= 0) { const b = $('#opt-' + LET[i]); if (b && !b.disabled) { e.preventDefault(); b.click() } }
  else if (k === 'ENTER' && !e.target.closest('button,a,summary')) { e.preventDefault(); ($('#next') || $('#ex-next'))?.click() }
});
addEventListener('hashchange', () => route());
addEventListener('pagehide', writeLocal);
addEventListener('visibilitychange', () => { if (document.hidden) { writeLocal(); push() } });

function start(kept) {
  let mine = null;
  try { mine = JSON.parse(localStorage.getItem(KEY)) } catch { storeOk = false }
  S = merge(merge(blank(), mine || {}), kept?.v ? kept : {});
  applyLang(); route(); ui.booted = true;
  showStatus(); loadData(); connect();
}
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
