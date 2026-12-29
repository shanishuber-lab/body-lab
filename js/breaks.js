// משחקי הפוגה: בלי חומר לימוד בכלל
const GAMES = {
  run: { t: 'ריצה', how: 'לחץ כדי לקפוץ', play: runGame },
  bricks: { t: 'שובר קוביות', how: 'הזז את המשטח', play: bricksGame },
  tower: { t: 'מגדל', how: 'לחץ כדי להפיל קומה', play: towerGame }
};
async function runBreak() {
  const box = $('#break'); box.hidden = false; app.inert = true;
  let left = BREAK_LEN, tick;
  const over = new Promise(res => { tick = setInterval(() => { if (document.hidden || !started) return; left--; const b = $('.bar', box); if (b) b.style.setProperty('--p', left / BREAK_LEN * 100 + '%'); if (left <= 0) res('end'); }, 1000); });
  let started = false;
  while (left > 0) {
    box.innerHTML = `<img class="chill" src="img/relax.webp" alt=""><h2>${started ? 'במה משחקים עכשיו?' : 'הפוגה!'}</h2>
      ${started ? '' : `<p>למדת ${BREAK_AFTER / 60} דקות. מגיעות לך 3 דקות של משחק.</p>`}
      <div class="games">${Object.entries(GAMES).map(([k, g]) => `<button data-g="${k}"><b>${g.t}</b>${g.how}</button>`).join('')}</div><button class="quiet">חזרה ללמידה</button>`;
    const pick = await Promise.race([over, new Promise(res => { $$('[data-g]', box).forEach(b => b.onclick = () => res(b.dataset.g)); $('.quiet', box).onclick = () => res('skip'); })]);
    if (pick === 'end' || pick === 'skip') { if (pick === 'skip') left = -1; break; }
    started = true;
    box.innerHTML = `<div class="break-top"><button class="quiet">משחק אחר</button><div class="bar" style="--p:${left / BREAK_LEN * 100}%"><i></i></div><span class="pts" aria-live="off"></span></div><canvas tabindex="0"></canvas><p>${GAMES[pick].how}</p>`;
    const cv = $('canvas', box); cv.focus();
    GAMES[pick].play(cv, n => { S.best[pick] = Math.max(S.best[pick] || 0, n); $('.pts', box).textContent = `${n} נק׳, שיא ${S.best[pick]}`; });
    await Promise.race([over, click($('.quiet', box))]);
  }
  clearInterval(tick);
  if (left !== -1) {
    box.innerHTML = `<img class="chill" src="img/run1.webp" alt=""><h2>חוזרים ללמוד</h2><p>המשימה מחכה בדיוק איפה שעצרת.</p><button class="main-btn">ממשיכים</button>`;
    $('.main-btn', box).focus(); await click($('.main-btn', box));
  }
  box.hidden = true; box.innerHTML = ''; app.inert = false; lastInput = Date.now();
}
const press = (cv, f) => { cv.onpointerdown = f; cv.onkeydown = e => { if ([' ', 'ArrowUp', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) f(); } }; };
const banner = (c, W, H, a, b) => { c.textAlign = 'center'; c.fillStyle = '#14264a'; c.font = '700 54px Karantina'; c.fillText(a, W / 2, H * .4); c.font = '700 20px Assistant'; c.fillText(b, W / 2, H * .4 + 32); };

function runGame(cv, pts) {
  const { c, W, H } = setupCanvas(cv), G = H - 54, h = Math.min(112, H * .3), w = h * .8, X = W * .12;
  let y, vy, obs, next, dist, dead, t = 0, off = 0;
  const reset = () => { y = 0; vy = 0; obs = []; next = 1.2; dist = 0; dead = 0; };
  reset(); pts(0);
  press(cv, () => { if (dead) { if (t - dead > .5) reset(); } else if (y < 4) vy = 720; });
  loop(cv, dt => {
    t += dt; const sp = Math.min(W * .45 + dist * 1.6, W * .95);
    if (!dead) {
      dist += dt * 10; off += sp * dt; pts(Math.floor(dist));
      vy -= 1900 * dt; y = Math.max(0, y + vy * dt); if (!y && vy < 0) vy = 0;
      next -= dt; if (next < 0) { obs.push({ x: W + 40, h: 30 + Math.random() * 26, k: Math.random() * 3 | 0 }); next = .95 + Math.random() * 1.1; }
      obs.forEach(o => o.x -= sp * dt); obs = obs.filter(o => o.x > -60);
      if (obs.some(o => o.x < X + w * .7 && o.x + 34 > X + w * .3 && y < o.h - 6)) dead = t;
    }
    c.fillStyle = '#d8f0fb'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = ((i * 290 - off * .15) % (W + 200) + W + 200) % (W + 200) - 100; c.beginPath(); c.roundRect(x, 40 + i * 24 % 60, 92, 26, 13); c.fill(); }
    c.fillStyle = '#ffcf4d'; c.fillRect(0, G, W, H - G); c.fillStyle = '#14264a'; c.fillRect(0, G, W, 4);
    for (let x = -off % 90; x < W; x += 90) c.fillRect(x, G + 24, 34, 4);
    for (const o of obs) { c.fillStyle = ['#ee5a4e', '#5a8fe0', '#9a5bd0'][o.k]; c.strokeStyle = '#14264a'; c.lineWidth = 3; c.beginPath(); if (o.k) c.roundRect(o.x, G - o.h, 34, o.h, 6); else { c.moveTo(o.x, G); c.lineTo(o.x + 17, G - o.h); c.lineTo(o.x + 34, G); c.closePath(); } c.fill(); c.stroke(); }
    fit(c, sprite(y > 4 ? 'jump' : Math.floor(t * 8) % 2 && !dead ? 'run2' : 'run1'), X, G - h - y, w, h);
    if (dead) banner(c, W, H, `רצת ${Math.floor(dist)} מטר`, 'לחץ כדי לרוץ שוב');
  });
}

function bricksGame(cv, pts) {
  const { c, W, H } = setupCanvas(cv), PW = Math.max(90, W * .17), C = W < 560 ? 6 : 9, R = 5, bw = (W - 20) / C, bh = 24, COL = ['#ee5a4e', '#ff9f45', '#ffcf4d', '#4fb98a', '#5a8fe0'];
  let px = W / 2, b, bricks, n = 0, key = 0, live = false, spd = H * .85;
  const wall = () => { bricks = []; for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) bricks.push({ x: 10 + i * bw, y: 40 + r * bh, r }); };
  const serve = () => { live = false; b = { x: px, y: H - 46, vx: 0, vy: 0 }; };
  wall(); serve(); pts(0);
  const go = () => { if (!live) { live = true; const a = (Math.random() - .5) * .9; b.vx = Math.sin(a) * spd; b.vy = -Math.cos(a) * spd; } };
  const mv = e => { const q = cv.getBoundingClientRect(); px = Math.max(PW / 2, Math.min(W - PW / 2, e.clientX - q.left)); };
  cv.onpointermove = mv; cv.onpointerdown = e => { mv(e); go(); };
  cv.onkeydown = e => { if (e.key === 'ArrowLeft') key = -1; if (e.key === 'ArrowRight') key = 1; if (e.key === ' ') { e.preventDefault(); go(); } }; cv.onkeyup = () => key = 0;
  loop(cv, dt => {
    px = Math.max(PW / 2, Math.min(W - PW / 2, px + key * W * .9 * dt));
    if (!live) b.x = px; else for (let s = 0; s < 3; s++) {
      b.x += b.vx * dt / 3; b.y += b.vy * dt / 3;
      if (b.x < 9) { b.x = 9; b.vx = Math.abs(b.vx); } if (b.x > W - 9) { b.x = W - 9; b.vx = -Math.abs(b.vx); } if (b.y < 9) { b.y = 9; b.vy = Math.abs(b.vy); }
      if (b.vy > 0 && b.y > H - 38 && b.y < H - 18 && Math.abs(b.x - px) < PW / 2 + 8) { const a = (b.x - px) / (PW / 2) * 1.05; b.vx = Math.sin(a) * spd; b.vy = -Math.cos(a) * spd; }
      const i = bricks.findIndex(k => b.x > k.x - 7 && b.x < k.x + bw + 7 && b.y > k.y - 7 && b.y < k.y + bh + 7);
      if (i >= 0) { const k = bricks[i]; if (b.x < k.x || b.x > k.x + bw) b.vx = Math.sign(b.x - k.x - bw / 2) * Math.abs(b.vx); else b.vy = Math.sign(b.y - k.y - bh / 2) * Math.abs(b.vy); bricks.splice(i, 1); pts(++n); if (!bricks.length) { wall(); serve(); break; } }
      if (b.y > H + 20) { serve(); break; }
    }
    c.fillStyle = '#d8f0fb'; c.fillRect(0, 0, W, H); c.strokeStyle = '#14264a'; c.lineWidth = 3;
    for (const k of bricks) { c.fillStyle = COL[k.r]; c.beginPath(); c.roundRect(k.x + 2, k.y + 2, bw - 4, bh - 4, 6); c.fill(); c.stroke(); }
    c.fillStyle = '#14264a'; c.beginPath(); c.roundRect(px - PW / 2, H - 32, PW, 14, 7); c.fill();
    c.fillStyle = '#ee5a4e'; c.beginPath(); c.arc(b.x, b.y, 9, 0, 7); c.fill(); c.stroke();
    if (!live) banner(c, W, H + 90, '', 'לחץ כדי לשגר את הכדור');
  });
}

function towerGame(cv, pts) {
  const { c, W, H } = setupCanvas(cv), BH = 34, COL = ['#ee5a4e', '#ffcf4d', '#5a8fe0', '#4fb98a', '#ff9f45', '#9a5bd0'];
  let st, cur, bits, cam, dead, t = 0;
  const spawn = () => { const l = st[st.length - 1]; cur = { x: st.length % 2 ? 0 : W - l.w, w: l.w, d: st.length % 2 ? 1 : -1 }; };
  const reset = () => { st = [{ x: W * .3, w: W * .4 }]; bits = []; cam = 0; dead = 0; spawn(); pts(0); };
  reset();
  press(cv, () => {
    if (dead) { if (t - dead > .5) reset(); return; }
    const l = st[st.length - 1]; let x = Math.max(l.x, cur.x), e = Math.min(l.x + l.w, cur.x + cur.w);
    const y = st.length;
    if (e - x < 3) { bits.push({ x: cur.x, w: cur.w, y, dy: 0, v: 0 }); dead = t; return; }
    if (Math.abs(cur.x - l.x) < 7) { x = l.x; e = l.x + l.w; }
    else bits.push(cur.x < l.x ? { x: cur.x, w: l.x - cur.x, y, dy: 0, v: 0 } : { x: e, w: cur.x + cur.w - e, y, dy: 0, v: 0 });
    st.push({ x, w: e - x }); pts(st.length - 1); spawn();
  });
  loop(cv, dt => {
    t += dt; if (!dead) { cur.x += cur.d * dt * (W * .42 + st.length * 7); if (cur.x < 0) { cur.x = 0; cur.d = 1; } if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.d = -1; } }
    cam += (Math.max(0, st.length * BH - H * .55) - cam) * Math.min(1, dt * 6);
    c.fillStyle = '#d8f0fb'; c.fillRect(0, 0, W, H); c.strokeStyle = '#14264a'; c.lineWidth = 3;
    const block = (x, w, i, dy = 0) => { c.fillStyle = COL[i % 6]; c.beginPath(); c.roundRect(x, H - 20 - (i + 1) * BH + cam + dy, w, BH, 5); c.fill(); c.stroke(); };
    c.fillStyle = '#14264a'; c.fillRect(0, H - 20 + cam, W, 20);
    st.forEach((b, i) => block(b.x, b.w, i)); if (!dead) block(cur.x, cur.w, st.length);
    bits.forEach(b => { b.v += 1500 * dt; b.dy += b.v * dt; block(b.x, b.w, b.y, b.dy); }); bits = bits.filter(b => b.dy < H * 2);
    if (dead) banner(c, W, H * .7, `${st.length - 1} קומות`, 'לחץ כדי לבנות שוב');
  });
}
