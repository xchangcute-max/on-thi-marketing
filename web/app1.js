const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"'⟦⟧]/g, c => '&#' + c.charCodeAt(0) + ';');
/* Hai ngôn ngữ: chữ giao diện viết dạng ⟦tiếng Việt|English⟧, hàm T chọn một bên. Nội dung có bản tiếng Anh ở trường n. */
let EN = false;
const T = s => { for (let p = ''; p !== s;) { p = s; s = s.replace(/⟦([^⟦⟧|]*)\|([^⟦⟧]*)⟧/g, (_, v, e) => EN ? e : v) } return s };
const label = s => T(String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'));
const why = q => EN ? q.n : q.e;
const tx = (o, k) => EN ? o.n[k] : o[k];
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const now = () => Date.now();
const words = t => (t.trim().match(/\S+/g) || []).length;

const CHS = [8, 10, 12, 14, 15];
const SHORT = { 8: 'Products, brands', 10: 'Pricing', 12: 'Marketing channels', 14: 'Promotion mix, IMC', 15: 'Advertising, PR' };
const CH = { 8: 'Products, services, brands', 10: 'Pricing', 12: 'Marketing channels', 14: 'Promotion mix, IMC', 15: 'Advertising, PR' };
const TOPIC = {
  '8A': ['⟦Product và three levels|Product and three levels⟧', 'n8-product'], '8B': ['⟦Phân loại sản phẩm|Product classification⟧', 'n8-class'], '8C': ['Individual product decisions', 'n8-individual'],
  '8D': ['⟦Product line và product mix|Product line and product mix⟧', 'n8-line'], '8E': ['Services marketing', 'n8-service'], '8F': ['Brand equity, positioning, name', 'n8-equity'], '8G': ['⟦Brand sponsorship và development|Brand sponsorship and development⟧', 'n8-sponsor'],
  '10A': ['⟦Price, giá sàn và giá trần|Price, floor and ceiling⟧', 'n10-price'], '10B': ['Value-based pricing', 'n10-value'], '10C': ['Cost-based pricing, break-even', 'n10-cost'], '10D': ['Competition-based pricing', 'n10-comp'],
  '10E': ['Target costing, strategy, organization', 'n10-internal'], '10F': ['Market types, demand, elasticity', 'n10-market'], '10G': ['⟦Economy và yếu tố bên ngoài|Economy and external factors⟧', 'n10-external'],
  '12A': ['Supply chain, value delivery network', 'n12-network'], '12B': ['⟦Vai trò và số tầng của channel|Channel roles and levels⟧', 'n12-why'], '12C': ['⟦Channel behavior và conflict|Channel behavior and conflict⟧', 'n12-conflict'], '12D': ['VMS, franchise, multichannel', 'n12-vms'],
  '12E': ['Channel design', 'n12-design'], '12F': ['Channel management, public policy', 'n12-manage'], '12G': ['Logistics, supply chain management', 'n12-logistics'],
  '14A': ['Promotion mix', 'n14-mix'], '14B': ['⟦IMC và content marketing|IMC and content marketing⟧', 'n14-imc'], '14C': ['Communication process', 'n14-process'], '14D': ['Steps in developing communication', 'n14-steps'],
  '14E': ['Budget methods', 'n14-budget'], '14F': ['Push, pull, social responsibility', 'n14-pushpull'],
  '15A': ['Advertising objectives', 'n15-objectives'], '15B': ['Budget factors', 'n15-budget'], '15C': ['⟦Message strategy và execution|Message strategy and execution⟧', 'n15-message'], '15D': ['Media', 'n15-media'],
  '15E': ['Evaluation, agency, international', 'n15-evaluate'], '15F': ['Public relations', 'n15-pr']
};
const chOf = t => parseInt(t, 10);

/* ---------- Tiến độ ----------
   m: câu MCQ [số lần làm, số lần đúng, lần gần nhất đúng?, lúc]   k: đánh dấu [1|0, lúc]   t: thẻ thuật ngữ [nhớ?, lúc]
   c: bài làm case   s: phiên đang làm (quiz, exam, last)   x: lịch sử thi thử   d: ngày thi   z: lúc xóa tiến độ */
const KEY = 'pom-final-v1';
const blank = () => ({ v: 1, m: {}, k: {}, t: {}, c: {}, s: {}, x: [], d: ['', 0], z: 0 });
const STAMP = { m: r => r[3], k: r => r[1], t: r => r[1], c: r => r.ts, s: r => r.ts };
let S = blank(), storeOk = true, saveTimer = 0;
const early = new Set();

function merge(a, b) {
  const out = blank();
  out.z = Math.max(a.z || 0, b.z || 0);
  for (const f in STAMP) for (const src of [a, b]) for (const [id, r] of Object.entries(src[f] || {})) {
    if (STAMP[f](r) > out.z && (!out[f][id] || STAMP[f](r) > STAMP[f](out[f][id]))) out[f][id] = r;
  }
  const seen = new Map();
  for (const e of [...(a.x || []), ...(b.x || [])]) if (e.ts > out.z && (!seen.has(e.ts) || (e.u || 0) > (seen.get(e.ts).u || 0))) seen.set(e.ts, e);
  out.x = [...seen.values()].sort((p, q) => p.ts - q.ts).slice(-30);
  out.d = (b.d?.[1] || 0) > (a.d?.[1] || 0) ? b.d : a.d || ['', 0];
  return out;
}
function writeLocal() {
  clearTimeout(saveTimer);
  try { localStorage.setItem(KEY, JSON.stringify(S)); storeOk = true } catch { storeOk = false }
}
function touch(...parts) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeLocal, 250);
  for (const p of parts) sync.dirty.add(p);
  schedule(2500);
}

/* ---------- Lưu vào tài khoản người xem (riêng từng người) ---------- */
const sync = { ref: null, dirty: new Set(), busy: false, state: 'local', pulled: false, fails: 0, timer: 0 };
const PART = { p: ['m', 'k', 't', 's', 'x', 'd', 'z'], c: ['c', 'z'] };
function schedule(ms) { if (sync.ref) { clearTimeout(sync.timer); sync.timer = setTimeout(push, ms) } }
async function pullPart(part) {
  const snap = await sync.ref[part].get();
  if (snap.exists) {
    const far = JSON.parse(snap.data().j);
    if (part === 'c') {           // bài gõ trước khi tải xong bài cũ: giữ cả hai
      for (const id of early) { const r = S.c[id], o = far.c?.[id]; if (r && o) S.c[id] = { ...o, ...r, a: o.a && r.a && o.a !== r.a ? o.a + '\n\n' + r.a : r.a || o.a } }
      early.clear();
      sync.pulled = true;
    }
    S = merge(S, far);
  }
  if (part === 'c' && !snap.metadata?.fromCache) sync.pulled = true;
  return !snap.metadata?.fromCache;
}
async function push() {
  if (sync.busy || !sync.ref || !sync.dirty.size) return;
  sync.busy = true;
  try {
    for (const part of [...sync.dirty]) {
      if (!await pullPart(part)) throw { code: 'unavailable' };
      sync.dirty.delete(part);
      try { await sync.ref[part].set({ v: 1, at: now(), j: JSON.stringify(Object.fromEntries(PART[part].map(f => [f, S[f]]))) }) }
      catch (e) { sync.dirty.add(part); throw e }
    }
    sync.state = 'account'; sync.fails = 0;
  } catch { sync.state = 'failed'; if (++sync.fails === 1) schedule(6000) }
  sync.busy = false;
  if (sync.state === 'account' && sync.dirty.size) schedule(1500);
  showStatus();
}
async function connect() {
  if (!window.claude?.use) return;
  claude.use('sample').then(f => { ask = f; if (f) $$('[data-ask]').forEach(b => b.hidden = false) }, () => { });
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user ? await user.id() : null;
    if (!id) return;
    sync.ref = { p: db.doc('data/users/' + id + '/progress'), c: db.doc('data/users/' + id + '/cases') };
    sync.state = 'account';
    const before = JSON.stringify(S);
    await pullPart('p'); await pullPart('c');
    if (EN !== (S.s.lang?.v === 'en')) { writeLocal(); applyLang(); route(true) }
    else if (JSON.stringify(S) !== before) { writeLocal(); if (['home', 'mcq', 'case'].includes(ui.view)) route(true); else if (ui.view === 'case-one' && CASES) redraw(document.activeElement?.id === 'answer' ? '#answer' : '') }
    if (sync.dirty.size) schedule(1000);
  } catch { sync.state = sync.ref ? 'failed' : 'local' }
  showStatus();
}
function showStatus() {
  $('#status').textContent = T(sync.state === 'account' ? '⟦Tiến độ được lưu vào tài khoản Claude của bạn.|Your progress is saved to your Claude account.⟧'
    : sync.state === 'failed' ? '⟦Chưa lưu được vào tài khoản. Bài làm vẫn còn trên trình duyệt này và sẽ được lưu lại ở lần làm tiếp theo.|Could not save to your account. Your work is still in this browser and will be saved the next time you practise.⟧'
    : storeOk ? '⟦Tiến độ được lưu trên trình duyệt này.|Your progress is saved in this browser.⟧' : '⟦Trình duyệt này không cho lưu tiến độ. Hãy giữ trang mở trong lúc ôn.|This browser does not allow saving. Keep the page open while you study.⟧');
}

/* ---------- Dữ liệu ---------- */
let BANK = null, CASES = null, TERMS = null, loadErr = false, ask = null;
const byId = new Map();
async function loadData() {
  loadErr = false;
  try {
    const [a, b, c] = await Promise.all(['mcq', 'cases', 'terms'].map(n => fetch(n + '.json').then(r => { if (!r.ok) throw 0; return r.json() })));
    for (const q of a) { q.ch = chOf(q.t); byId.set(q.id, q) }
    BANK = a; CASES = b; TERMS = c;
    for (const k of ['quiz', 'exam', 'last']) {      // bỏ phiên cũ nếu có câu không còn trong ngân hàng
      const z = S.s[k];
      if (z?.ids && !(z.ids.every(id => id.startsWith('m-') ? CLUES[+id.slice(2)] : byId.has(id)) && (z.cs || []).every(([id]) => b.some(c => c.id === id)))) S.s[k] = { ts: z.ts };
    }
  } catch { loadErr = true }
  route(true);
}
const waiting = () => loadErr
  ? `<div class="wrap"><h1>⟦Chưa tải được câu hỏi|The questions did not load⟧</h1><p>⟦Kiểm tra mạng rồi thử lại. Phần lý thuyết vẫn đọc được bình thường.|Check your connection and try again. You can still read the theory notes.⟧</p><div class="row"><button class="btn" id="retry" data-a="retry">⟦Tải lại|Try again⟧</button></div></div>`
  : '<div class="wrap"><p role="status">⟦Đang tải câu hỏi…|Loading questions…⟧</p></div>';

function rng(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 };
}
function shuffle(list, r = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a;
}
/* Câu hỏi theo id. Id dạng "m-3" là câu nhận diện lý thuyết, đáp án nhiễu lấy từ các dòng không trùng nghĩa. */
function getQ(id, seed) {
  if (!id.startsWith('m-')) return byId.get(id);
  const i = +id.slice(2), [f, a, t, no, fe, ae] = CLUES[i], ch = chOf(t);
  const pool = shuffle(CLUES.map((_, j) => j).filter(j => j !== i && !no.includes(j)), rng('x' + id + seed));
  const near = pool.filter(j => chOf(CLUES[j][2]) === ch).slice(0, 2), far = pool.filter(j => chOf(CLUES[j][2]) !== ch);
  return { id, t, ch, d: 3, clue: 1, q: EN ? fe : f, o: [EN ? ae : a, ...[...near, ...far].slice(0, 3).map(j => CLUES[j][EN ? 5 : 1])], e: '', n: '' };
}
const order = (id, seed) => shuffle([0, 1, 2, 3], rng(id + seed));
const marked = id => !!S.k[id]?.[0];
function record(id, right) {
  const r = S.m[id] || [0, 0, 0, 0];
  S.m[id] = [r[0] + 1, r[1] + (right ? 1 : 0), right ? 1 : 0, now()];
}
const wrongIds = ch => Object.entries(S.m).filter(([id, r]) => !r[2] && !id.startsWith('m-') && (!ch || chOf(id) === ch)).map(([id]) => id);
const chDone = ch => Object.keys(S.m).filter(id => !id.startsWith('m-') && chOf(id) === ch).length;
const caseDone = c => c.qs.filter(q => S.c[q.id]?.e).length;
const casesDone = () => Object.values(S.c).filter(r => r.e).length;
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) };
const dayText = ts => new Date(ts).toLocaleDateString(EN ? 'en-GB' : 'vi-VN');
