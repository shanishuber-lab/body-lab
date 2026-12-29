// כל סוג סבב מקבל (box, round, score) ומחזיר Promise שנפתר כשהסבב נגמר.
// score(true/false) נקרא פעם אחת לכל פריט, לפי הניסיון הראשון.
function note(box, ok, why, btn = 'הלאה', title = ok ? 'נכון' : 'לא מדויק') {
  const n = $('.note', box);
  n.className = 'note ' + (ok ? 'ok' : 'no');
  n.innerHTML = `<div><strong>${title}</strong>${why}</div>${btn ? `<button class="main-btn">${btn}</button>` : ''}`;
  const b = $('button', n);
  if (b) { b.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); return click(b); }
}
const clearNote = box => { const n = $('.note', box); n.className = 'note'; n.innerHTML = ''; };
const NOTE = '<div class="note" aria-live="polite"></div>';

const ROUNDS = {
  async sort(box, r, score) {
    box.innerHTML = `<h2>${r.q}</h2><div class="slot"></div><div class="bins">${r.bins.map(b => `<button class="bin" data-id="${b.id}">${b.img ? pic(b.img) : ''}${b.t}</button>`).join('')}</div>${NOTE}`;
    const queue = shuffle(r.items).map(i => ({ ...i, first: true }));
    while (queue.length) {
      const it = queue.shift();
      const card = el(`<div class="card">${it.img ? pic(it.img) : ''}<span>${it.t}</span></div>`);
      $('.slot', box).replaceChildren(card);
      const chosen = await new Promise(res => {
        const bins = $$('.bin', box);
        bins.forEach(b => b.onclick = () => res(b));
        let sx, sy;
        const at = e => { card.style.visibility = 'hidden'; const h = document.elementFromPoint(e.clientX, e.clientY); card.style.visibility = ''; return h && h.closest('.bin'); };
        card.onpointerdown = e => { sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); };
        card.onpointermove = e => { if (sx == null) return; card.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px)`; const o = at(e); bins.forEach(b => b.classList.toggle('over', b === o)); };
        card.onpointerup = card.onpointercancel = e => { if (sx == null) return; sx = null; const o = at(e); bins.forEach(b => b.classList.remove('over')); if (o && e.type === 'pointerup') res(o); else card.style.transform = ''; };
      });
      $$('.bin', box).forEach(b => b.onclick = null);
      card.onpointerdown = card.onpointermove = null;
      const ok = chosen.dataset.id === it.a;
      if (it.first) score(ok);
      if (ok) {
        chosen.classList.add('ok'); card.classList.add('go'); await wait(450);
      } else {
        card.style.transform = '';
        chosen.classList.add('no'); $(`.bin[data-id="${it.a}"]`, box).classList.add('ok');
        await note(box, false, it.why, 'הבנתי');
        clearNote(box); queue.push({ ...it, first: false });
      }
      $$('.bin', box).forEach(b => b.classList.remove('ok', 'no'));
      await safePoint();
    }
  },

  async quiz(box, r, score) {
    for (const id of r.qs) { await askQuestion(box, Q[id], score); await safePoint(); }
  },

  async pick(box, r, score) {
    box.innerHTML = `<h2>${r.q}</h2><div class="opts three">${shuffle(r.options).map(o => `<button class="opt" aria-pressed="false">${o}</button>`).join('')}</div><button class="main-btn check" disabled>בדיקה</button>${NOTE}`;
    const btn = $('.check', box), opts = $$('.opt', box);
    opts.forEach(o => o.onclick = () => {
      if (!o.classList.contains('sel') && $$('.sel', box).length === r.a.length) return;
      o.setAttribute('aria-pressed', o.classList.toggle('sel'));
      btn.disabled = $$('.sel', box).length !== r.a.length;
    });
    await click(btn); btn.hidden = true;
    let all = true;
    opts.forEach(o => { o.disabled = true; const good = r.a.includes(o.textContent), sel = o.classList.contains('sel'); o.classList.remove('sel'); if (good) o.classList.add('ok'); else if (sel) { o.classList.add('no'); all = false; } });
    score(all);
    await note(box, all, r.why); await safePoint();
  },

  async match(box, r, score) {
    const L = shuffle(r.pairs.map((p, i) => [p[0], i])), R = shuffle(r.pairs.map((p, i) => [p[1], i]));
    const col = (a, s) => `<div>${a.map(([t, i]) => `<button class="opt" data-s="${s}" data-i="${i}">${t}</button>`).join('')}</div>`;
    box.innerHTML = `<h2>${r.q}</h2><div class="pairs">${col(L, 'l')}${col(R, 'r')}</div>`;
    const missed = new Set(); let sel = null, left = r.pairs.length;
    await new Promise(done => $$('.opt', box).forEach(o => o.onclick = async () => {
      if (!sel || sel.dataset.s === o.dataset.s) { sel?.classList.remove('sel'); sel = sel === o ? null : o; sel?.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.i === o.dataset.i) {
        [a, o].forEach(x => { x.classList.add('ok'); x.disabled = true; });
        score(!missed.has(o.dataset.i));
        if (!--left) { await wait(900); done(); }
      } else {
        missed.add(a.dataset.i).add(o.dataset.i);
        [a, o].forEach(x => x.classList.add('no')); await wait(600); [a, o].forEach(x => x.classList.remove('no'));
      }
    }));
    await safePoint();
  },

  async chain(box, r, score) {
    box.innerHTML = `<h2>${r.q}</h2><ol class="chain">${r.steps.map(() => '<li></li>').join('')}</ol><div class="opts">${shuffle(r.steps).map(s => `<button class="opt">${s}</button>`).join('')}</div>${NOTE}`;
    let at = 0, clean = true;
    await new Promise(done => $$('.opt', box).forEach(o => o.onclick = async () => {
      if (o.textContent === r.steps[at]) {
        const li = $$('.chain li', box)[at++]; li.textContent = o.textContent; li.classList.add('full');
        o.disabled = true; o.style.visibility = 'hidden'; if (at === r.steps.length) done();
      } else { clean = false; o.classList.add('no'); await wait(500); o.classList.remove('no'); }
    }));
    $('.opts', box).remove(); score(clean);
    await note(box, true, r.why); await safePoint();
  }
};

async function askQuestion(box, q, score, head = '') {
  const opts = shuffle([q.a, ...q.x]);
  box.innerHTML = `${head}<h2>${q.q}</h2><div class="opts ${opts.some(o => o.length > 22) ? 'long' : ''}">${opts.map(o => `<button class="opt">${o}</button>`).join('')}</div>${NOTE}`;
  const b = await new Promise(res => $$('.opt', box).forEach(o => o.onclick = () => res(o)));
  const ok = b.textContent === q.a; score(ok);
  $$('.opt', box).forEach(o => { o.disabled = true; if (o.textContent === q.a) o.classList.add('ok'); });
  if (!ok) b.classList.add('no');
  await note(box, ok, q.why);
  return ok;
}

// ---------- קנבס משותף ----------
const sprites = {};
const sprite = n => sprites[n] || (sprites[n] = Object.assign(new Image(), { src: `img/${n}.webp` }));
function setupCanvas(cv, maxW = 800) {
  const W = Math.min(maxW, cv.parentElement.clientWidth - (cv.parentElement.id ? 32 : 64), innerWidth - 32);
  const H = Math.round(Math.max(300, Math.min(W < 560 ? W * 1.25 : W * .58, innerHeight * .62)));
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'); c.scale(d, d); c.lineJoin = 'round';
  return { c, W, H };
}
// לולאה שנעצרת לבד כשהקנבס יוצא מהמסך
function loop(cv, step) {
  let last = performance.now();
  requestAnimationFrame(function f(t) { if (!cv.isConnected) return; const dt = Math.min((t - last) / 1000, .05); last = t; if (step(dt) !== false) requestAnimationFrame(f); });
}
function fit(c, img, x, y, w, h) { if (!img.naturalWidth) return; const s = Math.min(w / img.naturalWidth, h / img.naturalHeight), a = img.naturalWidth * s, b = img.naturalHeight * s; c.drawImage(img, x + (w - a) / 2, y + h - b, a, b); }

