const W = { see: 'var(--mint)', why: 'var(--lemon)', test: 'var(--coral)' };
const ORDER = STATIONS.flatMap(s => STEPS.map(p => ({ s, p, id: s.id + '.' + p.id })));
const nextStep = () => ORDER.find(o => !S.stars[o.id]);
const stepName = o => `${o.s.t}, ${o.p.t}`;

function home() {
  learning = false; scrollTo(0, 0); app.style.removeProperty('--w');
  const n = nextStep(), known = Object.keys(MAPS.skel.parts).filter(k => S.known['skel.' + k]);
  app.innerHTML = `<div class="home">
    <aside class="wall"><div class="pic">${pic('skel')}${known.map(k => { const [x, y, s] = DOTS.skel[k]; return `<span class="pin ${s}" style="left:${x}%;top:${y}%">${MAPS.skel.parts[k].t}</span>`; }).join('')}</div>
      <p>${known.length === 12 ? 'כל 12 השמות אצלך בראש' : known.length ? `זכרת ${known.length} מתוך 12 שמות` : 'כל עצם שתזכור את שמה תסומן כאן'}</p></aside>
    <section class="bench"><header><h1>מעבדת הגוף</h1><span class="timer">${timerText()}</span></header>
      <button class="main-btn go">${!n ? 'למבחן המעבדה' : n === ORDER[0] ? 'מתחילים מהשלד' : `ממשיכים: ${stepName(n)}`}</button>
      <ul class="stations">${STATIONS.map(s => `<li><h2>${s.t}</h2>${STEPS.map(p => { const id = s.id + '.' + p.id; return `<button class="${p.id} ${n?.id === id ? 'next' : ''}" data-id="${id}">${p.t}${S.stars[id] ? starsHtml(S.stars[id]) : ''}</button>`; }).join('')}</li>`).join('')}</ul>
      <p class="foot">${n ? '<button class="quiet exam">מבחן מעבדה</button>' : ''}${S.exam != null ? `<span>ציון אחרון: ${S.exam}</span>` : ''}</p></section></div>`;
  $('.go').onclick = () => n ? stage(n) : exam();
  $$('[data-id]').forEach(b => b.onclick = () => stage(ORDER.find(o => o.id === b.dataset.id)));
  if ($('.exam')) $('.exam').onclick = exam;
}

function shell(title, color) {
  learning = true; lastInput = Date.now(); scrollTo(0, 0); app.style.setProperty('--w', color);
  app.innerHTML = `<header class="stage-top"><button class="quiet">חזרה למעבדה</button><div class="bar" role="img" aria-label="התקדמות: ${title}" style="--p:0%"><i></i></div><span class="timer">${timerText()}</span></header><section class="play"></section>`;
  $('.quiet').onclick = () => { save(); home(); };
  const bar = $('.bar'); return { box: $('.play'), prog: p => bar.style.setProperty('--p', p * 100 + '%') };
}

async function stage(o) {
  const rounds = o.s[o.p.id], { box, prog } = shell(stepName(o), W[o.p.id]); let good = 0, all = 0;
  for (const [i, r] of rounds.entries()) { await ROUNDS[r.type](box, r, ok => { all++; if (ok) good++; }); prog((i + 1) / rounds.length); scrollTo(0, 0); }
  if (!box.isConnected) return;
  const q = all ? good / all : 1, st = q >= .9 ? 3 : q >= .65 ? 2 : 1; S.stars[o.id] = Math.max(S.stars[o.id] || 0, st); save(); learning = false;
  const n = nextStep();
  box.innerHTML = `<div class="done"><div class="plate">${pic(st > 1 ? 'lab_cheer' : 'lab_think')}</div><h2>${stepName(o)}: הושלם</h2>${starsHtml(st)}<p>${good} מתוך ${all} נכונים בניסיון הראשון</p><button class="main-btn">${n ? `הלאה: ${stepName(n)}` : 'למבחן המעבדה'}</button></div>`;
  $('.main-btn', box).onclick = () => n ? stage(n) : exam();
}

// 6 שמות מהזיכרון (קודם מה שהתפספס), 8 שאלות חשיבה, 2 פתוחות בבדיקה עצמית
async function exam() {
  const { box, prog } = shell('מבחן מעבדה', 'var(--lilac)');
  const names = shuffle(Object.keys(MAPS).flatMap(m => Object.keys(MAPS[m].parts).map(k => [m, k]))).sort((a, b) => (S.miss[b.join('.')] || 0) - (S.miss[a.join('.')] || 0)).slice(0, 6);
  const from = s => [...new Set([...s.why, ...s.test].flatMap(r => r.qs || []))];
  const base = STATIONS.map(s => [shuffle(from(s))[0], s]), more = shuffle(STATIONS).slice(0, 2).map(s => [shuffle(from(s).filter(q => !base.some(b => b[0] === q)))[0], s]);
  const items = [...shuffle(names).map(n => ({ n })), ...shuffle([...base, ...more]).map(([k, s]) => ({ k, s }))], miss = [], total = items.length + 2;
  const head = i => `<p>שאלה ${i + 1} מתוך ${total}</p>`;
  for (const [i, it] of items.entries()) {
    if (it.n) { const [m, k] = it.n; if (!await askName(box, m, k, () => {}, head(i), true)) miss.push({ q: 'זיהוי בציור', a: MAPS[m].parts[k].t, id: STATIONS.find(s => s.see.some(r => r.map === m)).id + '.see' }); }
    else if (!await askQuestion(box, Q[it.k], () => {}, head(i))) miss.push({ q: Q[it.k].q, a: Q[it.k].a, id: it.s.id + (it.s.test.some(r => r.qs?.includes(it.k)) ? '.test' : '.why') });
    prog((i + 1) / total); await safePoint();
  }
  for (const [i, o] of EXAM_OPEN.entries()) { await ROUNDS.open(box, o); prog((items.length + i + 1) / total); scrollTo(0, 0); }
  if (!box.isConnected) return;
  learning = false; S.exam = Math.round((items.length - miss.length) / items.length * 100); save();
  box.innerHTML = `<div class="done"><h2>הציון שלך</h2><div class="score">${S.exam}</div><p>הציון הוא על 14 השאלות הסגורות. את הפתוחות בדקת בעצמך.</p>
    ${miss.length ? `<ul class="review">${miss.map(m => `<li><div><b>${m.q}</b><span>${m.a}</span></div><button class="quiet" data-id="${m.id}">לחזרה</button></li>`).join('')}</ul>` : '<p>ענית נכון על הכול.</p>'}<button class="main-btn">מבחן נוסף</button></div>`;
  scrollTo(0, 0); $('.main-btn', box).onclick = exam;
  $$('[data-id]', box).forEach(b => b.onclick = () => stage(ORDER.find(o => o.id === b.dataset.id)));
}
home();
