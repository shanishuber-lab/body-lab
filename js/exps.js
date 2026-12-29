// שבעה ניסויים. הנתונים הם הדמיה ולא מדידות אמיתיות.
const LINE = 'stroke="#14264a" stroke-width="4" stroke-linejoin="round"', BONE = '#fbe6bd';
const chips = (a, on) => `<div class="names">${a.map(([k, t]) => `<button class="name" data-c="${k}">${t}</button>`).join('')}</div>`;
const table = (h, rows) => `<div class="tbl"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
const anim = (host, ms, f) => new Promise(r => { const t0 = performance.now(); (function s() { if (!host.isConnected) return; const k = Math.min(1, (performance.now() - t0) / ms); f(k); k < 1 ? requestAnimationFrame(s) : r(); })(); });
const mark = ok => ok ? '<b class="y">כן</b>' : '<b class="n">לא</b>';

const EXPS = {
  async shield(h) {
    const T = { l: 'עצמות ארוכות', s: 'עצמות קטנות', f: 'עצמות שטוחות' };
    const cover = { l: [205, 262, 338, 395].map(x => `<rect x="${x - 11}" y="120" width="22" height="150" rx="11" fill="${BONE}" ${LINE}/>`).join(''),
      s: [[205, 175], [240, 138], [345, 132], [392, 165], [212, 235], [390, 228]].map(([x, y]) => `<rect x="${x - 17}" y="${y - 12}" width="34" height="24" rx="10" fill="${BONE}" ${LINE}/>`).join(''),
      f: `<path d="M178 268 Q172 112 300 108 Q428 112 422 268 L398 268 Q402 136 300 132 Q198 136 202 268Z" fill="${BONE}" ${LINE}/>` };
    h.innerHTML = `<svg viewBox="0 0 600 300" role="img" aria-label="כדור נופל על מוח שמוגן בעצמות"></svg>${chips(Object.entries(T))}${table(['המגן', 'הכדור הגיע למוח?'], Object.entries(T).map(([k, t]) => `<tr><td>${t}</td><td data-r="${k}"></td></tr>`).join(''))}`;
    const draw = (k, y, hit) => $('svg', h).innerHTML = `<rect width="600" height="300" fill="#d9f0ea"/><image href="img/brain.webp" x="215" y="150" width="170" height="125" ${hit ? 'transform="rotate(-6 300 210)"' : ''}/>${k ? cover[k] : ''}<circle cx="300" cy="${y}" r="21" fill="#ff7a5c" ${LINE}/>`;
    draw(null, 30); const seen = new Set();
    await new Promise(done => $$('.name', h).forEach(b => b.onclick = async () => {
      const k = b.dataset.c, end = k === 'f' ? 86 : 150; $$('.name', h).forEach(x => x.disabled = true);
      await anim(h, 550, t => draw(k, 26 + (end - 26) * t * t)); draw(k, end, k !== 'f'); await anim(h, 350, t => draw(k, end - Math.sin(t * Math.PI / 2) * 40, k !== 'f' && t < .5));
      $(`[data-r=${k}]`, h).innerHTML = mark(k !== 'f'); seen.add(k); $$('.name', h).forEach(x => x.disabled = false); if (seen.size === 3) done();
    }));
    return 'רק המגן השטוח כיסה את המוח בלי רווחים. השווה להשערה שלך.';
  },

  async sweat(h) {
    const A = [['יבשה', 34, 34, 0, 0], ['רטובה', 34, 31, 1, 0], ['רטובה בניילון', 34, 33.9, 1, 1]];
    h.innerHTML = `<svg viewBox="0 0 600 250" role="img" aria-label="שלוש זרועות עם מדי חום"></svg><button class="main-btn">הפעל 5 דקות</button>${table(['הזרוע', 'בהתחלה', 'אחרי 5 דקות'], A.map((a, i) => `<tr><td>${a[0]}</td><td>${a[1]}°</td><td data-r="${i}"></td></tr>`).join(''))}<p class="fine">הנתונים הם הדמיה.</p>`;
    const draw = t => $('svg', h).innerHTML = `<rect width="600" height="250" fill="#d9f0ea"/>` + A.map((a, i) => {
      const x = 500 - i * 200, v = a[1] + (a[2] - a[1]) * t, lv = (v - 29) / 6 * 110;
      return `<rect x="${x - 72}" y="70" width="88" height="150" rx="40" fill="#f6c5a0" ${LINE}/>${a[3] ? [[-50, 100], [-20, 120], [-52, 150], [-18, 175], [-45, 195]].map(([dx, y], j) => `<path d="M${x + dx} ${y} q8 12 0 17 q-8 -5 0 -17" fill="#2f9fe0" opacity="${a[4] ? 1 : Math.max(0, 1 - t * 1.1 + j * .05)}"/>${!a[4] && t > 0 && t < 1 ? `<path d="M${x + dx} ${y - 25 - t * 30} q6 -6 0 -12 q-6 -6 0 -12" fill="none" stroke="#2f9fe0" stroke-width="3" opacity=".7"/>` : ''}`).join('') : ''}
        ${a[4] ? `<rect x="${x - 80}" y="62" width="104" height="166" rx="46" fill="#ffffff66" stroke="#5a7a92" stroke-width="3" stroke-dasharray="7 5"/>` : ''}
        <rect x="${x + 42}" y="80" width="18" height="125" rx="9" fill="#fff" ${LINE}/><rect x="${x + 46}" y="${200 - lv}" width="10" height="${lv}" rx="4" fill="#ff5a45"/><circle cx="${x + 51}" cy="210" r="14" fill="#ff5a45" ${LINE}/>
        <g font-family="Assistant" font-weight="800" fill="#14264a" text-anchor="middle"><text x="${x - 10}" y="34" font-size="21">${a[0]}</text><text x="${x + 51}" y="70" font-size="19">${v.toFixed(1)}°</text></g>`;
    }).join('');
    draw(0); const b = $('.main-btn', h); await click(b); b.disabled = true; await anim(h, 3500, draw); b.hidden = true;
    A.forEach((a, i) => $(`[data-r="${i}"]`, h).innerHTML = `<b>${a[2]}°</b>`);
    return 'המים התאדו רק מהזרוע הרטובה הפתוחה, ורק היא התקררה ממש. השווה להשערה שלך.';
  },

  async systems(h, box, score) {
    const G = [['חמצן בדם', 'o'], ['מזון בדם', 'f'], ['חמצן בשרירים', 'm'], ['פקודות לשרירים', 'c'], ['פסולת בשרירים', 'w']], OKV = { o: 90, f: 90, m: 90, c: 90, w: 15 };
    const C = shuffle([['nesh', { o: 20, m: 15, w: 60 }, 'חסר חמצן כבר בדם. כלומר, הוא לא נקלט מהאוויר.'], ['hov', { m: 15, w: 85 }, 'בדם יש חמצן, אבל הוא לא מגיע לשרירים, והפסולת לא מתפנה. חסרה הובלה.'],
      ['atz', { c: 0, w: 10 }, 'לשרירים יש הכול, חוץ מפקודה לזוז.'], ['ikul', { f: 15 }, 'חסר מזון בדם. כלומר, הוא לא נקלט מהאוכל.']]);
    for (const [i, [a, d, why]] of C.entries()) {
      const v = { ...OKV, ...d };
      h.innerHTML = `<p><b>רץ ${i + 1} מתוך 4</b></p>${table(['מדד', 'רץ בריא', 'הרץ שנעצר'], G.map(([t, k]) => `<tr><td>${t}</td>${[OKV[k], v[k]].map((n, j) => `<td><span class="gauge ${j && Math.abs(n - OKV[k]) > 20 ? 'bad' : ''}" role="img" aria-label="${n < 30 ? 'נמוך' : n < 70 ? 'בינוני' : 'גבוה'}"><i style="width:${Math.max(n, 3)}%"></i></span></td>`).join('')}</tr>`).join(''))}<div class="bins small">${SYS.filter(s => s.id !== 'tnua').map(s => `<button class="bin" data-id="${s.id}">${s.t}</button>`).join('')}</div>`;
      const b = await new Promise(r => $$('.bin', h).forEach(x => x.onclick = () => r(x))), ok = b.dataset.id === a; score(ok);
      $$('.bin', h).forEach(x => x.disabled = true); if (!ok) b.classList.add('no'); $(`[data-id=${a}]`, h).classList.add('ok');
      await note(box, ok, why); clearNote(box); await safePoint();
    }
  },

  async pair(h, box) {
    h.innerHTML = `<div class="arm"><svg viewBox="0 0 680 350" role="img" aria-label="זרוע עם שריר קדמי ושריר אחורי"></svg></div><label class="slide"><span>ישרה</span><input type="range" min="0" max="100" value="0" aria-label="כיפוף היד"><span>כפופה</span></label>`;
    const draw = v => {
      const k = v / 100, an = (-6 - 104 * k) * Math.PI / 180, E = [400, 235], c = Math.cos(an), s = Math.sin(an), p = (d, n = 0) => [E[0] + c * d + s * n, E[1] + s * d - c * n];
      const bone = (a, b) => ['#14264a', BONE].map((f, i) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${f}" stroke-width="${32 - i * 8}" stroke-linecap="round"/>`).join('');
      const mus = (o, e, side, th, col) => { const L = Math.hypot(e[0] - o[0], e[1] - o[1]), a = Math.atan2(e[1] - o[1], e[0] - o[0]) * 180 / Math.PI, y = 14 * side, m = L / 2;
        return `<g transform="translate(${o}) rotate(${a})">${['#14264a" stroke-width="14', '#fff" stroke-width="7'].map(q => `<path d="M0 0L52 ${y}M${L - 52} ${y}L${L} 0" stroke="${q}" stroke-linecap="round"/>`).join('')}<path d="M40 ${y}Q${m} ${y + side * th * 1.8} ${L - 40} ${y}Q${m} ${y - side * th * .5} 40 ${y}Z" fill="${col}" ${LINE}/></g>`; };
      const st = (x, on) => `${x}: ${on ? 'מכווץ, קצר ועבה' : 'רפוי, ארוך ודק'}`;
      $('svg', h).innerHTML = `${mus([135, 258], p(-14, -26), 1, 38 - 22 * k, '#8f7be0')}${bone([110, 235], E)}${bone(E, p(200))}<circle cx="${E[0]}" cy="${E[1]}" r="23" fill="${BONE}" ${LINE}/>${mus([135, 212], p(52, 8), -1, 14 + 26 * k, '#f0574a')}
        <g font-family="Assistant" font-weight="800" font-size="20" fill="#14264a"><text x="660" y="34" direction="rtl">${st('השריר הקדמי (אדום)', k > .5)}</text><text x="660" y="336" direction="rtl">${st('השריר האחורי (סגול)', k <= .5)}</text></g>`;
    };
    const inp = $('input', h); draw(0); const until = f => new Promise(r => inp.oninput = () => { draw(+inp.value); if (f(+inp.value)) r(); });
    say(box, 'כופף את היד עד הסוף.'); await until(v => v > 94);
    say(box, 'השריר הקדמי התכווץ ומשך, והאחורי התרפה. עכשיו יישר את היד.'); await until(v => v < 6); inp.oninput = () => draw(+inp.value);
    return 'ביישור הם התחלפו: האחורי מתכווץ והקדמי מתרפה.';
  },

  async circ(h) {
    const D = [['אורי', 20, 21.5], ['ליה', 19, 20], ['נדב', 22, 24], ['תמר', 18.5, 19.5], ['יונתן', 21, 22.5]];
    h.innerHTML = `${table(['שם', 'יד רפויה', 'מחזיק תיק', 'הפרש'], D.map((d, i) => `<tr><td>${d[0]}</td><td>${d[1]} ס"מ</td><td data-r="${i}"><button class="name">מדוד</button></td><td data-d="${i}"></td></tr>`).join(''))}<p class="fine">הנתונים הם הדמיה.</p>`;
    let n = 0; await new Promise(done => $$('.name', h).forEach((b, i) => b.onclick = () => { $(`[data-r="${i}"]`, h).innerHTML = `<b>${D[i][2]} ס"מ</b>`; $(`[data-d="${i}"]`, h).innerHTML = `<b dir="ltr">+${D[i][2] - D[i][1]}</b>`; if (++n === 5) done(); }));
    return 'אצל כל חמשת הילדים ההיקף גדל. השווה להשערה שלך.';
  },

  async joint(h) {
    const T = { k: ['כדורי', -160, 145], z: ['צירי', 0, 100], t: ['תפר', 0, 0] }, B = [-150, -110, -70, -30, 0, 45, 90, 135, 180], O = [300, 165];
    const at = (a, r) => [O[0] + Math.sin(a * Math.PI / 180) * r, O[1] + Math.cos(a * Math.PI / 180) * r];
    h.innerHTML = `<svg viewBox="0 0 600 330" role="img" aria-label="יד מסתובבת סביב הכתף"></svg>${chips(Object.entries(T).map(([k, t]) => [k, t[0]]))}${table(['המפרק', 'כדורים שהיד נגעה בהם'], Object.entries(T).map(([k, t]) => `<tr><td>${t[0]}</td><td data-r="${k}"></td></tr>`).join(''))}`;
    const draw = (a, hit) => { const p = at(a, 118); $('svg', h).innerHTML = `<rect width="600" height="330" fill="#d9f0ea"/><path d="M185 330V205Q185 140 250 140H318V330Z" fill="#ffd84a" ${LINE}/><circle cx="235" cy="85" r="46" fill="#f6c5a0" ${LINE}/>
      ${B.map(b => { const q = at(b, 142); return `<circle cx="${q[0]}" cy="${q[1]}" r="14" fill="${hit.has(b) ? '#2fb27c' : '#fff'}" ${LINE}/>`; }).join('')}
      <line x1="${O[0]}" y1="${O[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#14264a" stroke-width="36" stroke-linecap="round"/><line x1="${O[0]}" y1="${O[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#f6c5a0" stroke-width="28" stroke-linecap="round"/><circle cx="${O[0]}" cy="${O[1]}" r="11" fill="#ff7a5c" ${LINE}/>`; };
    draw(0, new Set()); const seen = new Set();
    await new Promise(done => $$('.name', h).forEach(b => b.onclick = async () => {
      const [, lo, hi] = T[b.dataset.c], hit = new Set(); $$('.name', h).forEach(x => x.disabled = true); $$('.name', h).forEach(x => x.classList.toggle('sel', x === b));
      const go = (f, t) => anim(h, 250 + Math.abs(t - f) * 6, k => { const a = f + (t - f) * k; B.forEach(x => Math.abs(x - a) < 6 && hit.add(x)); draw(a, hit); });
      await go(0, hi); await go(hi, lo); await go(lo, 0);
      $(`[data-r=${b.dataset.c}]`, h).innerHTML = `<b>${hit.size} מתוך ${B.length}</b>`; seen.add(b.dataset.c); $$('.name', h).forEach(x => x.disabled = false); if (seen.size === 3) done();
    }));
    return 'הכדורי הגיע כמעט לכל הכיוונים, הצירי רק לכיוון אחד, והתפר לא זז. השווה להשערה שלך.';
  },

  async traits(h) {
    const H = ['נע', 'נושם', 'ניזון', 'גדל', 'מתרבה'], D = [['דבורה', '11111'], ['ענן', '10000'], ['חתול ישן', '11111'], ['גל בים', '10000'], ['רובוט', '10000']];
    h.innerHTML = table(['', ...H], D.map((d, i) => `<tr><td><button class="name" data-i="${i}">בדוק: ${d[0]}</button></td>${H.map(() => '<td></td>').join('')}</tr>`).join(''));
    let n = 0; await new Promise(done => $$('.name', h).forEach(b => b.onclick = () => { const d = D[b.dataset.i], tr = b.closest('tr'); b.replaceWith(d[0]); $$('td', tr).slice(1).forEach((c, j) => c.innerHTML = mark(d[1][j] === '1')); if (++n === 5) done(); }));
    return 'כולם נעים, אבל רק לדבורה ולחתול יש את כל המאפיינים. גם חתול ישן זז: הוא נושם והלב שלו פועם.';
  }
};
