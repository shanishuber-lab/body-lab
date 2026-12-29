// שמירה, שעון למידה ועזרים
const params = new URLSearchParams(location.search);
const BREAK_AFTER = (Number(params.get('break')) || 10) * 60;  // שניות למידה עד הפוגה
const BREAK_LEN = 3 * 60;                                       // אורך ההפוגה בשניות
const KEY = 'body-lab-v1';
let S = { stars: {}, learned: 0, best: {}, exam: null, known: {}, miss: {}, guess: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const pic = n => `<img src="img/${n}.webp" alt="" draggable="false">`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const click = b => new Promise(r => b.addEventListener('click', r, { once: true }));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const starsHtml = n => `<span class="stars" role="img" aria-label="${n} מתוך 3 כוכבים">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

// זמן נספר רק בזמן משימה, כשהחלון גלוי והילד פעיל
let learning = false, lastInput = Date.now();
['pointerdown', 'pointermove', 'keydown'].forEach(e => addEventListener(e, () => lastInput = Date.now(), { passive: true }));
const timerText = () => { const m = Math.ceil((BREAK_AFTER - S.learned) / 60); return m <= 0 ? 'הפוגה ממש עכשיו' : m === 1 ? 'הפוגה בעוד דקה' : `הפוגה בעוד ${m} דק׳`; };
setInterval(() => {
  if (!learning || document.hidden || !$('#break').hidden || Date.now() - lastInput > 90000) return;
  S.learned++; if (S.learned % 5 === 0) save();
  const t = $('.timer', app); if (t) t.textContent = timerText();
}, 1000);
// נקראת רק בין פעולות, כדי לא לקטוע באמצע תשובה
async function safePoint() { if (S.learned >= BREAK_AFTER) { save(); await runBreak(); S.learned = 0; save(); const t = $('.timer', app); if (t) t.textContent = timerText(); } }
