/* ---------- Trang chủ ---------- */
const ui = { view: '', ch: [...CHS], t: '', mode: 'auto', d: 0, n: 10, cq: {}, tm: 'list', tch: 0, tq: '', card: 0, back: false, ask: null, confirm: '' };
const bar = (a, b) => `<span class="bar"><i style="width:${pct(a, b)}%"></i></span>`;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h };

function pack(k, label, sub, a, b, href) {
  return `<a href="${href}" id="pack-${k}"><span class="pk">${PACK[k]}</span><span class="pl"><span class="tg"><b>${label}</b>${sub}<br>${a}/${b} câu${bar(a, b)}</span></span></a>`;
}
function nextSteps() {
  const out = [], z = S.s.quiz, e = S.s.exam, wrong = wrongIds();
  if (e?.ids) out.push(['#exam', 'Làm tiếp bài thi thử', 'Bài đang dở vẫn được giữ nguyên.']);
  if (z?.ids && z.at < z.ids.length) out.push(['#quiz', `Làm tiếp ${z.ids.length - z.at} câu đang dở`, esc(z.label)]);
  if (wrong.length) out.push(['@wrong', `Làm lại ${wrong.length > 20 ? '20 trong ' + wrong.length : wrong.length} câu từng sai`, 'Câu nào làm đúng thì ra khỏi danh sách này.']);
  const ch = [8, 14, 15, 10, 12].map(c => [c, chDone(c) / COUNT[c]]).sort((a, b) => a[1] - b[1])[0];
  if (ch[1] < 1) out.push(chDone(ch[0]) ? [`#mcq-${ch[0]}`, `Luyện thêm Ch ${ch[0]}`, `${CH[ch[0]]}, còn ${COUNT[ch[0]] - chDone(ch[0])} câu chưa làm.`] : [`#notes-${ch[0]}`, `Đọc lý thuyết Ch ${ch[0]} rồi luyện 10 câu`, CH[ch[0]] + '.']);
  const c = CASES?.find(c => caseDone(c) < c.qs.length);
  if (c) out.push([`#case-${c.id}`, `Viết case ${esc(c.brand)}`, `${c.qs.length - caseDone(c)} câu hỏi, khoảng ${c.qs.filter(q => !S.c[q.id]?.e).reduce((n, q) => n + q.min, 0)} phút.`]);
  if (!e?.ids && !S.x.length) out.push(['#exam', 'Thi thử một đề đầy đủ', '50 MCQ và 2 case, chấm điểm theo từng chương.']);
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg>';
  return out.slice(0, 4).map(([h, t, s]) => `<li>${h[0] === '#' ? `<a href="${h}">` : '<button data-a="redo">'}<span><b>${t}</b>${s}</span>${arrow}${h[0] === '#' ? '</a>' : '</button>'}</li>`).join('');
}
function planText() {
  if (!S.d[0]) return 'Chọn ngày thi để biết mỗi ngày nên làm bao nhiêu câu.';
  const [y, m, d] = S.d[0].split('-').map(Number), n = Math.round((new Date(y, m - 1, d) - today()) / 864e5);
  if (n < 0) return 'Ngày thi này đã qua.';
  if (n === 0) return 'Hôm nay là ngày thi. Xem lại các bảng "Dễ nhầm" và câu từng sai là đủ.';
  const q = Math.max(0, COUNT.all - CHS.reduce((s, c) => s + chDone(c), 0)), c = Math.max(0, COUNT.case - casesDone());
  return `Còn ${n} ngày. Mỗi ngày khoảng ${Math.ceil(q / n)} câu MCQ mới và ${Math.ceil(c / n)} câu case là kịp làm hết một lượt.`;
}
function viewHome() {
  return `<section class="hero"><div class="wrap"><h1 tabindex="-1">Ôn thi final Principles of Marketing</h1>
<p>Mỗi món trên kệ là một chương trong đề. Bấm vào để đọc lý thuyết và luyện MCQ, món cuối là phần viết case study.</p></div>
<div class="shelf"><div class="gap"><span class="pl"></span></div>${CHS.map(c => pack(c, 'Ch ' + c, SHORT[c], chDone(c), COUNT[c], '#notes-' + c)).join('')}${pack('c', 'Case study', 'Product và Promotion', casesDone(), COUNT.case, '#case')}<div class="gap"><span class="pl"></span></div></div></section>
<div class="wrap duo"><section><h2>Nên làm tiếp</h2><ul class="todo">${nextSteps()}</ul></section>
<section><h2>Đề thi</h2><dl class="kv"><dt>Part 1</dt><dd>50 MCQ, mỗi chương 10 câu</dd><dt>Part 2</dt><dd>2 case study, tổng 5 câu hỏi. Mỗi case là một brand, cần dùng lý thuyết để giải thích.</dd></dl>
<label class="fl" for="exam-date">Ngày thi của bạn</label><div class="row" style="margin-top:8px"><input type="date" id="exam-date" data-c="date" value="${esc(S.d[0])}"></div><p id="plan">${planText()}</p></section></div>`;
}

/* ---------- Thuật ngữ ---------- */
const termId = t => t.t + '-' + t.w.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function termList() {
  const q = ui.tm === 'list' ? ui.tq.trim().toLowerCase() : '';
  return TERMS.filter(t => (!ui.tch || chOf(t.t) === ui.tch) && (!q || (t.w + ' ' + t.e + ' ' + t.v).toLowerCase().includes(q)));
}
function termCards() {
  const l = termList().filter(t => !S.t[termId(t)]?.[0]);
  if (!l.length) return `<p class="note2">Bạn đã nhớ hết thẻ trong phần này.</p><div class="row"><button class="btn alt" data-a="tforget">Ôn lại từ đầu</button></div>`;
  const t = l[ui.card % l.length], id = termId(t);
  return `<button class="fc2${ui.back ? ' back' : ''}" id="flip" data-a="flip" aria-live="polite"><span>${ui.back ? `<p lang="en"><b style="font-size:21px">${esc(t.w)}</b></p><p lang="en">${esc(t.e)}</p><p>${esc(t.v)}</p>` : `<b lang="en">${esc(t.w)}</b><small>Ch ${chOf(t.t)}. Tự nói nghĩa ra rồi bấm để lật thẻ.</small>`}</span></button>
<div class="row"><button class="btn" id="term-yes" data-a="tknow" data-v="${esc(id)}">Đã nhớ</button><button class="btn alt" id="term-no" data-a="tnext">Để ôn lại</button><span class="mut">Còn ${l.length} thẻ</span></div>`;
}
const termRows = () => {
  const l = termList();
  return l.length ? `<div class="gl">${l.map(t => `<div><b lang="en">${esc(t.w)}</b><p><span lang="en">${esc(t.e)}</span><br><span class="mut">${esc(t.v)}</span></p></div>`).join('')}</div>` : '<p class="note2">Không có thuật ngữ nào khớp. Thử gõ ít chữ hơn.</p>';
};
function viewTerms() {
  if (!TERMS) return waiting();
  return `<div class="wrap"><h1 tabindex="-1">Thuật ngữ</h1><p>${TERMS.length} thuật ngữ, định nghĩa tiếng Anh ngắn kèm cách nhớ bằng tiếng Việt.</p>
<div class="chips" role="group" aria-label="Kiểu xem"><button class="chip" id="tm-list" data-a="tm" data-v="list" aria-pressed="${ui.tm === 'list'}">Danh sách</button><button class="chip" id="tm-card" data-a="tm" data-v="card" aria-pressed="${ui.tm === 'card'}">Lật thẻ</button></div>
<div class="row"><select id="term-ch" data-c="tch" aria-label="Chương"><option value="0">Cả 5 chương</option>${CHS.map(c => `<option value="${c}"${ui.tch === c ? ' selected' : ''}>Ch ${c}: ${CH[c]}</option>`).join('')}</select>${ui.tm === 'list' ? `<input type="search" id="term-q" data-i="tq" placeholder="Tìm thuật ngữ" aria-label="Tìm thuật ngữ" value="${esc(ui.tq)}">` : ''}</div>
<div id="terms">${ui.tm === 'list' ? termRows() : termCards()}</div></div>`;
}

/* ---------- Luyện MCQ ---------- */
const MODES = { auto: 'Ưu tiên câu chưa làm', wrong: 'Chỉ câu từng sai', mark: 'Chỉ câu đã đánh dấu', all: 'Trộn tất cả' };
function pool() {
  return BANK.filter(q => ui.ch.includes(q.ch) && (!ui.t || q.t === ui.t) && (!ui.d || q.d === ui.d)
    && (ui.mode !== 'wrong' || (S.m[q.id] && !S.m[q.id][2])) && (ui.mode !== 'mark' || marked(q.id)));
}
const rank = id => !S.m[id] ? 0 : S.m[id][2] ? 2 : 1;
function choose(list, n) {
  let l = shuffle(list.map(q => q.id));
  if (ui.mode === 'auto') l.sort((a, b) => rank(a) - rank(b) || (S.m[a]?.[3] || 0) - (S.m[b]?.[3] || 0));
  return shuffle(n ? l.slice(0, n) : l);
}
function startQuiz(ids, label) {
  S.s.quiz = { ids, at: 0, a: {}, seed: now().toString(36), label, ts: now() };
  touch('p'); go('quiz');
}
function startMap(ch) {
  const ids = CLUES.map((c, i) => [chOf(c[2]), 'm-' + i]).filter(([c]) => !ch || c === ch).map(x => x[1]);
  startQuiz(shuffle(ids).slice(0, 10), ch ? `Nhận diện lý thuyết, Ch ${ch}` : 'Nhận diện lý thuyết');
}
function startLine() {
  const k = pool().length, n = ui.n ? Math.min(ui.n, k) : k;
  return k ? `<button class="btn" id="start" data-a="start">Bắt đầu ${n} câu</button><span class="mut">Có ${k} câu phù hợp</span>`
    : `<span class="note2" style="margin:0">${ui.mode === 'wrong' ? 'Chưa có câu sai nào trong phần này.' : ui.mode === 'mark' ? 'Bạn chưa đánh dấu câu nào trong phần này.' : 'Không có câu nào khớp. Thử bỏ bớt điều kiện.'}</span>`;
}
const option = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
function viewMcq() {
  if (!BANK) return waiting();
  const one = ui.ch.length === 1 ? ui.ch[0] : 0, z = S.s.quiz;
  if (!one) ui.t = '';
  return `<div class="wrap duo"><section><h1 tabindex="-1">Luyện MCQ</h1><p>${COUNT.all} câu tiếng Anh, giải thích bằng tiếng Việt. Chọn xong là biết đúng sai ngay.</p>
${z?.ids && z.at < z.ids.length ? `<p class="note2">Bạn đang làm dở ${z.at}/${z.ids.length} câu (${esc(z.label)}). </p><div class="row" style="margin-top:10px"><a class="btn sm" id="quiz-go" href="#quiz">Làm tiếp</a><button class="btn alt sm" id="quiz-drop" data-a="quizdrop">Bỏ bộ câu này</button></div>` : ''}
<span class="fl" id="l-ch">Chương</span><div class="chips" role="group" aria-labelledby="l-ch"><button class="chip" id="ch-all" data-a="ch" data-v="0" aria-pressed="${ui.ch.length === 5}">Cả 5 chương</button>${CHS.map(c => `<button class="chip" id="ch-${c}" data-a="ch" data-v="${c}" aria-pressed="${ui.ch.length < 5 && ui.ch.includes(c)}">Ch ${c}</button>`).join('')}</div>
${one ? `<label class="fl" for="f-topic">Phần trong Ch ${one}</label><select id="f-topic" data-c="topic" style="margin-top:8px">${option('', 'Cả chương', !ui.t)}${Object.keys(TOPIC).filter(t => chOf(t) === one).map(t => option(t, `${TOPIC[t][0]} (${COUNT[t]})`, ui.t === t)).join('')}</select>` : ''}
<div class="row" style="align-items:flex-end;gap:14px 18px"><span><label class="fl" for="f-mode">Lấy câu</label><select id="f-mode" data-c="mode">${Object.entries(MODES).map(([k, v]) => option(k, v, ui.mode === k)).join('')}</select></span>
<span><label class="fl" for="f-level">Dạng câu</label><select id="f-level" data-c="level">${['Mọi dạng', 'Nhớ định nghĩa', 'Hiểu khái niệm', 'Tình huống và tính toán'].map((v, i) => option(i, v, ui.d === i)).join('')}</select></span>
<span><label class="fl" for="f-n">Số câu</label><select id="f-n" data-c="n">${[10, 20, 50, 0].map(n => option(n, n || 'Tất cả', ui.n === n)).join('')}</select></span></div>
<div class="row" id="startline" style="margin-top:24px">${startLine()}</div></section>
<section><h2>Tiến độ từng chương</h2><ul class="st">${CHS.map(c => {
    const r = Object.entries(S.m).filter(([id]) => !id.startsWith('m-') && chOf(id) === c).map(x => x[1]), ok = r.filter(x => x[2]).length, w = r.length - ok;
    return `<li><span><b>Ch ${c}</b> ${CH[c]}</span><span>${r.length}/${COUNT[c]}</span>${bar(r.length, COUNT[c])}${r.length ? `<span class="small mut">Lần gần nhất đúng ${pct(ok, r.length)}%</span>${w ? `<button class="btn alt sm" id="redo-${c}" data-a="redo" data-v="${c}">Làm lại ${w} câu sai</button>` : '<span class="small mut">Không còn câu sai</span>'}` : ''}</li>`;
  }).join('')}</ul></section></div>`;
}

const LET = 'ABCD';
function optButtons(q, seed, sel, show) {
  return `<div class="opts" lang="en">${order(q.id, seed).map((o, i) => {
    const on = sel === o, cls = show ? (o === 0 ? ' ok' : on ? ' no' : '') : on ? ' sel' : '';
    return `<button class="opt${cls}" id="opt-${LET[i]}" data-a="opt" data-v="${o}"${show ? ' disabled' : ` aria-pressed="${on}"`}><i aria-hidden="true">${LET[i]}</i><span>${esc(q.o[o])}${show && o === 0 ? `<em lang="vi">${on ? 'Bạn chọn, và đây là đáp án' : 'Đáp án'}</em>` : show && on ? '<em lang="vi">Bạn chọn</em>' : ''}</span></button>`;
  }).join('')}</div>`;
}
const stem = q => q.clue ? `<p class="mut" style="margin-top:14px">Case có dữ kiện dưới đây. Nên dùng lý thuyết nào để giải thích?</p><p class="stem" tabindex="-1">${esc(q.q)}</p>` : `<p class="stem" tabindex="-1" lang="en">${esc(q.q)}</p>`;
const learn = t => `<a href="#${TOPIC[t][1]}">Đọc lại: ${TOPIC[t][0]}</a>`;
function viewQuiz() {
  const z = S.s.quiz;
  if (!z?.ids) { ui.view = 'mcq'; return viewMcq() }
  if (!BANK) return waiting();
  if (z.at >= z.ids.length) return quizEnd(z);
  const q = getQ(z.ids[z.at], z.seed), a = z.a[q.id], done = a !== undefined;
  return `<div class="wrap narrow"><div class="qbar"><span>Câu ${z.at + 1}/${z.ids.length}</span>${bar(z.at + (done ? 1 : 0), z.ids.length)}<button class="btn alt sm" id="quit" data-a="quit">Thoát</button></div>
<p class="small mut">Ch ${q.ch}, ${TOPIC[q.t][0]}</p>${stem(q)}${optButtons(q, z.seed, a, done)}
<div aria-live="polite">${done ? `<div class="why" id="why"><b class="${a === 0 ? 'r' : 'w'}">${a === 0 ? 'Đúng rồi' : 'Chưa đúng'}</b>${q.e ? `<p>${esc(q.e)}</p>` : ''}<p>${learn(q.t)}</p></div>` : ''}</div>
<div class="key row"><button class="btn" id="next" data-a="next"${done ? '' : ' disabled'}>${z.at + 1 < z.ids.length ? 'Câu tiếp' : 'Xem kết quả'}</button>${q.clue ? '' : `<button class="btn alt" id="mark" data-a="mark" data-v="${q.id}" aria-pressed="${marked(q.id)}">${marked(q.id) ? 'Bỏ đánh dấu' : 'Đánh dấu'}</button>`}</div></div>`;
}
function topicStats(ids, ans) {
  const by = {};
  for (const id of ids) { const t = id.startsWith('m-') ? CLUES[+id.slice(2)][2] : byId.get(id).t; (by[t] ||= [0, 0])[1]++; if (ans[id] === 0) by[t][0]++ }
  return by;
}
function review(id, seed, a) {
  const q = getQ(id, seed);
  return `<div class="rev"><p class="small mut">Ch ${q.ch}, ${TOPIC[q.t][0]}</p><p${q.clue ? '' : ' lang="en"'}><b>${esc(q.q)}</b></p><p>Bạn chọn: <span lang="en">${a === undefined ? 'bỏ trống' : esc(q.o[a])}</span></p><p>Đáp án: <b lang="en">${esc(q.o[0])}</b></p>${q.e ? `<p>${esc(q.e)}</p>` : ''}<p>${learn(q.t)}</p></div>`;
}
function quizEnd(z) {
  const did = z.ids.filter(id => z.a[id] !== undefined), ok = did.filter(id => z.a[id] === 0).length, bad = did.filter(id => z.a[id] !== 0);
  if (!did.length) { ui.view = 'mcq'; return viewMcq() }
  const by = Object.entries(topicStats(did, z.a)).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  return `<div class="wrap duo"><section><h1 tabindex="-1">Kết quả</h1><p class="big">${ok}/${did.length}</p><p>${esc(z.label)}. ${bad.length ? `Có ${bad.length} câu cần xem lại.` : 'Không sai câu nào.'}</p>
<div class="row">${bad.length ? `<button class="btn" id="again" data-a="again">Làm lại ${bad.length} câu sai</button>` : ''}<a class="btn${bad.length ? ' alt' : ''}" href="#mcq">Chọn bộ câu khác</a></div>
${by.length < 2 ? '' : '<h2 style="margin-top:34px">Theo từng phần</h2>'}<ul class="st">${(by.length < 2 ? [] : by).map(([t, [a, b]]) => `<li><a href="#${TOPIC[t][1]}">Ch ${chOf(t)}, ${TOPIC[t][0]}</a><span>${a}/${b}</span>${bar(a, b)}</li>`).join('')}</ul></section>
${bad.length ? `<section><h2>Câu sai</h2>${bad.map(id => review(id, z.seed, z.a[id])).join('')}</section>` : ''}</div>`;
}
