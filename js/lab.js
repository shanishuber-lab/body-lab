// סבבים של המעבדה: תיוג, שליפה, הנחה, השלמה, השערה ותשובה פתוחה
const RW = (id, ok) => { if (ok) { S.known[id] = 1; delete S.miss[id]; } else S.miss[id] = (S.miss[id] || 0) + 1; save(); };
const say = (box, t, cls = '') => { const n = $('.note', box); n.className = 'note ' + cls; n.innerHTML = `<div>${t}</div>`; };
const zig = '<svg class="zig" viewBox="0 0 100 150" aria-hidden="true"><path d="M43.5 5.2l1.4-1 1 1.3 1.3-1.4 1 1.4 1.3-1.4 1 1.4 1.3-1.4 1 1.4 1.3-1.3 1.2 1M50 5V1.8" fill="none" stroke="#14264a" stroke-width=".45"/></svg>';

// ציור מקווקו שמחבר כל תווית לנקודה שלה
function drawLeads(fig) {
  // כל תווית יושבת קרוב לגובה של הנקודה שלה, בלי לעלות על שכנה
  const H = $('.pic', fig).offsetHeight;
  $$('.tags', fig).forEach(c => { let y = 0; const T = [...c.children]; T.forEach((t, i) => {
    const h = t.offsetHeight + 8, want = parseFloat($(`.dot[data-k="${t.dataset.k}"]`, fig).style.top) / 100 * H - h / 2, top = Math.max(y, Math.min(want, H - (T.length - i) * h));
    t.style.top = top + 'px'; y = top + h; }); });
  const svg = $('.leads', fig), R = fig.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
  svg.innerHTML = $$('.tag', fig).map(t => {
    const d = $(`.dot[data-k="${t.dataset.k}"]`, fig).getBoundingClientRect(), b = t.getBoundingClientRect(), left = t.dataset.s === 'l';
    return `<line x1="${(left ? b.right : b.left) - R.left}" y1="${b.top + b.height / 2 - R.top}" x2="${d.left + d.width / 2 - R.left}" y2="${d.top + d.height / 2 - R.top}"/>`;
  }).join('');
}

Object.assign(ROUNDS, {
  async brief(box, r) {
    box.innerHTML = `<div class="brief"><div class="plate">${pic(r.img)}</div><div><h2>${r.h}</h2><p>${r.p}</p><button class="main-btn">הבנתי</button></div></div>`;
    const b = $('.main-btn', box); b.focus({ preventScroll: true }); await click(b); await safePoint();
  },

  async label(box, r, score) {
    const M = MAPS[r.map], D = DOTS[r.map], side = s => r.parts.filter(k => D[k][2] === s).sort((a, b) => D[a][1] - D[b][1]);
    const col = s => `<div class="tags">${side(s).map(k => `<button class="tag" data-k="${k}" data-s="${s}" aria-label="תווית ריקה"></button>`).join('')}</div>`;
    box.innerHTML = `<h2>${r.q}</h2><div class="names">${shuffle(r.parts).map(k => `<button class="name" data-k="${k}">${M.parts[k].t}</button>`).join('')}</div>
      ${NOTE}<div class="fig ${M.wide ? 'wide' : ''}">${col('l')}<div class="pic">${pic(M.img)}${r.map === 'joints' ? zig : ''}${r.parts.map(k => `<i class="dot" data-k="${k}" style="left:${D[k][0]}%;top:${D[k][1]}%"></i>`).join('')}</div>${col('r')}<svg class="leads"></svg></div>`;
    const fig = $('.fig', box), ro = new ResizeObserver(() => fig.isConnected ? drawLeads(fig) : ro.disconnect()); ro.observe(fig); ro.observe($('.pic', fig));
    say(box, 'בחר שם, ואז לחץ על התווית שלו. אפשר גם לגרור.');
    let sel = null, left = r.parts.length; const missed = new Set();
    const pick = n => { sel?.classList.remove('sel'); sel = n; sel?.classList.add('sel'); };
    await new Promise(done => {
      const drop = (n, t) => {
        if (!t || t.classList.contains('full')) return;
        const k = n.dataset.k;
        if (t.dataset.k === k) {
          t.textContent = M.parts[k].t; t.classList.add('full'); t.removeAttribute('aria-label'); n.remove(); pick(null); score(!missed.has(k));
          $(`.dot[data-k="${k}"]`, fig).classList.add('ok'); drawLeads(fig); say(box, `<strong>${M.parts[k].t}</strong>${M.parts[k].hint}`, 'ok');
          if (!--left) setTimeout(done, 900);
        } else { missed.add(k); t.classList.add('no'); setTimeout(() => t.classList.remove('no'), 500); say(box, `<strong>לא שם</strong>רמז: ${M.parts[k].hint}`, 'no'); }
      };
      $$('.name', box).forEach(n => dragOrTap(n, () => pick(n), p => drop(n, p?.closest('.tag'))));
      $$('.tag', box).forEach(t => t.onclick = () => sel && drop(sel, t));
    });
    await safePoint();
  },

  // כתיבה מהזיכרון: בלי רשימה
  async recall(box, r, score) {
    for (const k of shuffle(r.parts)) { await askName(box, r.map, k, score); await safePoint(); }
  },

  async place(box, r, score) {
    const M = MAPS.body, D = DOTS.body, ks = Object.keys(M.parts);
    box.innerHTML = `<h2>${r.q}</h2><div class="placer"><div class="names organs">${shuffle(ks).map(k => `<button class="name" data-k="${k}">${pic(M.parts[k].sprite)}${M.parts[k].t}</button>`).join('')}</div>
      <div class="pic bodypic">${pic('body')}${ks.map(k => `<button class="spot" data-k="${k}" aria-label="מקום לאיבר" style="left:${D[k][0]}%;top:${D[k][1]}%;width:${D[k][2]}%"></button>`).join('')}</div></div>${NOTE}`;
    say(box, 'גרור איבר לעיגול המתאים, או לחץ על האיבר ואז על העיגול.');
    let sel = null, left = ks.length; const missed = new Set();
    const pick = n => { sel?.classList.remove('sel'); sel = n; sel?.classList.add('sel'); };
    await new Promise(done => {
      const drop = (n, s) => {
        if (!s || s.classList.contains('full')) return; const k = n.dataset.k;
        if (s.dataset.k === k) { s.innerHTML = pic(M.parts[k].sprite); s.classList.add('full'); n.remove(); pick(null); score(!missed.has(k)); say(box, `<strong>${M.parts[k].t}</strong>${M.parts[k].hint}`, 'ok'); if (!--left) setTimeout(done, 1300); }
        else { missed.add(k); s.classList.add('no'); setTimeout(() => s.classList.remove('no'), 500); say(box, `<strong>לא שם</strong>רמז: ${M.parts[k].hint}`, 'no'); }
      };
      $$('.name', box).forEach(n => dragOrTap(n, () => pick(n), p => drop(n, p?.closest('.spot'))));
      $$('.spot', box).forEach(s => s.onclick = () => sel && drop(sel, s));
    });
    await safePoint();
  },

  async fill(box, r, score) {
    const ans = [...r.text.matchAll(/\{(.+?)\}/g)].map(m => m[1]); let i = 0;
    box.innerHTML = `<h2>${r.q}</h2><p class="cloze">${r.text.replace(/\{.+?\}/g, () => `<button class="gap" data-i="${i++}" aria-label="מקום ריק"></button>`)}</p>
      <div class="names">${shuffle([...ans, ...r.extra]).map(w => `<button class="name">${w}</button>`).join('')}</div><button class="main-btn check" disabled>בדיקה</button>${NOTE}`;
    const gaps = $$('.gap', box), btn = $('.check', box); let first = true;
    const upd = () => btn.disabled = gaps.some(g => !g.w);
    const clear = g => { if (!g.w) return; g.w.hidden = false; g.w = null; g.textContent = ''; g.classList.remove('no'); upd(); };
    gaps.forEach(g => g.onclick = () => !g.classList.contains('ok') && clear(g));
    $$('.name', box).forEach(n => n.onclick = () => { const g = gaps.find(g => !g.w); if (!g) return; g.w = n; g.textContent = n.textContent; n.hidden = true; upd(); });
    while (true) {
      await click(btn); let bad = 0;
      gaps.forEach((g, j) => { const ok = g.textContent === ans[j]; if (first) score(ok); g.classList.toggle('ok', ok); g.classList.toggle('no', !ok); if (!ok) bad++; });
      first = false; if (!bad) break;
      say(box, `<strong>${bad === 1 ? 'מילה אחת' : bad + ' מילים'} לא במקום</strong>קרא את המשפט כולו ונסה שוב.`, 'no');
      await wait(900); gaps.filter(g => g.classList.contains('no')).forEach(clear);
    }
    btn.hidden = true; await note(box, true, 'ההסבר מלא. שים לב למילה "לכן": היא מחברת בין המבנה לתפקיד.'.replace(/ שים לב.*$/, r.text.includes('לכן') ? '$&' : '')); await safePoint();
  },

  async choose(box, r, score) {
    box.innerHTML = `<h2>${r.q}</h2><div class="two">${shuffle([r.a, r.x]).map((k, i) => `<button class="opt" data-k="${k}" aria-label="ציור ${i + 1}">${pic(k)}</button>`).join('')}</div>${NOTE}`;
    const b = await new Promise(res => $$('.opt', box).forEach(o => o.onclick = () => res(o))), ok = b.dataset.k === r.a; score(ok);
    $$('.opt', box).forEach(o => { o.disabled = true; o.dataset.k === r.a && o.classList.add('ok'); }); if (!ok) b.classList.add('no');
    await note(box, ok, r.why); await safePoint();
  },

  async guess(box, r) {
    box.innerHTML = `<h2>${r.q}</h2><div class="opts">${r.options.map(o => `<button class="opt">${o}</button>`).join('')}</div><p>השערה לא מקבלת ציון. תכף נבדוק אותה.</p>`;
    S.guess[r.id] = await new Promise(res => $$('.opt', box).forEach(o => o.onclick = () => res(o.textContent))); save(); await safePoint();
  },

  async exp(box, r, score) {
    const g = S.guess[r.w];
    box.innerHTML = `<h2>${r.q}</h2>${g ? `<p class="hyp">ההשערה שלך: <b>${g}</b></p>` : ''}<div class="exp"></div>${NOTE}`;
    const msg = await EXPS[r.w]($('.exp', box), box, score);
    if (msg) await note(box, true, msg, 'הלאה', 'מה גילינו'); await safePoint();
  },

  async open(box, r) {
    box.innerHTML = `<h2>${r.q}</h2><textarea rows="4" aria-label="התשובה שלך" placeholder="כתוב במשפטים מלאים"></textarea><button class="main-btn check" disabled>השוואה לתשובה לדוגמה</button>`;
    const ta = $('textarea', box), b = $('.check', box); ta.focus({ preventScroll: true });
    ta.oninput = () => b.disabled = ta.value.trim().length < 15;
    await click(b); ta.readOnly = true; b.remove();
    box.append(el(`<div class="model"><h3>תשובה לדוגמה</h3><p>${r.model}</p><h3>מה יש בתשובה שלך?</h3>${r.keys.map(k => `<label><input type="checkbox"> ${k}</label>`).join('')}<div class="after"></div><button class="main-btn">סיימתי לבדוק</button></div>`));
    const m = $('.model', box), done = $('.main-btn', m); m.scrollIntoView({ block: 'nearest' });
    await click(done);
    const miss = $$('input', m).filter(i => !i.checked).length;
    if (miss) { ta.readOnly = false; $('.after', m).textContent = 'הוסף לתשובה למעלה את מה שחסר, במילים שלך. ככה גם זוכרים טוב יותר.'; done.textContent = 'הוספתי, הלאה'; ta.focus(); await click(done); }
    await safePoint(); return miss;
  }
});

function dragOrTap(n, tap, drop) {
  let sx, sy, moved;
  n.onpointerdown = e => { sx = e.clientX; sy = e.clientY; moved = false; n.setPointerCapture(e.pointerId); };
  n.onpointermove = e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; n.classList.add('drag'); n.style.transform = `translate(${dx}px,${dy}px)`; };
  n.onpointerup = n.onpointercancel = e => {
    if (sx == null) return; sx = null; n.classList.remove('drag'); n.style.transform = '';
    if (moved && e.type === 'pointerup') { n.style.pointerEvents = 'none'; const p = document.elementFromPoint(e.clientX, e.clientY); n.style.pointerEvents = ''; drop(p); }
  };
  n.onclick = () => { if (!moved) tap(); moved = false; };
}

// בדיקת כתיב: סולחת על טעות הקלדה, לא על שם של חלק אחר
const norm = s => s.replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת ]/g, ' ').replace(/\s+/g, ' ').trim();
function dist(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; }
function checkName(map, k, raw) {
  const v = norm(raw), all = MAPS[map].parts, forms = p => [p.t, ...p.ok].map(norm);
  if (forms(all[k]).includes(v)) return 'exact';
  if (Object.entries(all).some(([o, p]) => o !== k && forms(p).includes(v))) return 'other';
  const near = p => Math.min(...forms(p).filter(f => f.length >= 4).map(f => dist(v, f) - (f.length >= 9 ? 1 : 0)));
  return near(all[k]) <= 1 && !Object.entries(all).some(([o, p]) => o !== k && near(p) <= near(all[k])) ? 'near' : 'no';
}

async function askName(box, map, k, score, head = '', exam = false) {
  const M = MAPS[map], P = M.parts[k], D = DOTS[map][k], onBody = map === 'body';
  box.innerHTML = `${head}<div class="ask"><div class="pic ${M.wide ? 'widepic' : ''}">${pic(M.img)}${map === 'joints' ? zig : ''}${onBody ? `<span class="spot full" style="left:${D[0]}%;top:${D[1]}%;width:${D[2]}%">${pic(P.sprite)}</span>` : `<i class="dot now" style="left:${D[0]}%;top:${D[1]}%"></i>`}</div>
    <form><h2>${onBody ? 'איך קוראים לאיבר הזה?' : map === 'joints' ? 'איזה מפרק מסומן?' : 'מה מסומן כאן?'}</h2><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="שם החלק"><button class="main-btn">בדיקה</button>${NOTE}</form></div>`;
  const f = $('form', box), inp = $('input', box); inp.focus({ preventScroll: true });
  const submit = () => new Promise(r => f.onsubmit = e => { e.preventDefault(); if (norm(inp.value)) r(); });
  let tries = 0;
  while (true) {
    await submit(); const res = checkName(map, k, inp.value), ok = res === 'exact' || res === 'near';
    if (!tries) { score(ok); RW(map + '.' + k, ok); }
    if (ok || exam) {
      inp.disabled = true; $('form > .main-btn', box).hidden = true;
      await note(box, ok, ok ? `${res === 'near' ? `כותבים: <b>${P.t}</b>. ` : ''}${P.hint}` : `זה ${P.t}. ${P.hint}`); return ok;
    }
    tries++;
    if (tries === 1) say(box, `<strong>${res === 'other' ? 'זה חלק אחר' : 'עוד לא'}</strong>רמז: ${P.hint} מתחיל באות <b>${P.t[0]}</b>${P.t.includes(' ') ? `, ${P.t.split(' ').length} מילים` : ''}.`, 'no');
    else say(box, `<strong>התשובה: ${P.t}</strong>כתוב אותה פעם אחת, כדי לזכור.`, 'no');
    inp.select();
  }
}
