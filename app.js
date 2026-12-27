'use strict';
const $ = id => document.getElementById(id);
const KEY = 'istighfar-v1';
const fmt = n => n.toLocaleString('en-US');

/* ---------- saved data (this device only) ---------- */
function today() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
let storageOK = true;
function load() {
  const base = { target: 1000, lang: 'ar-SA', vibrate: true, agreed: false, days: {} };
  try { return Object.assign(base, JSON.parse(localStorage.getItem(KEY))); }
  catch { storageOK = false; return base; }
}
let data = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); storageOK = true; }
  catch { storageOK = false; setStatus('This browser is not saving progress. Leave private mode.', true); }
}
let dayKey = today();
function day() {
  // A new date starts a new record; earlier days stay as history.
  dayKey = today();
  return data.days[dayKey] || (data.days[dayKey] = { count: 0, target: data.target, milestone: 0 });
}

/* ---------- counting ---------- */
const MESSAGES = [
  n => `MashaAllah! ${n} Istighfar completed.`,
  () => 'May Allah forgive our sins. Ameen.',
  () => 'Keep seeking His forgiveness.',
  () => 'Alhamdulillah! Another milestone completed.',
  () => 'May Allah accept our repentance. Ameen.'
];
function add(n) {
  if (today() !== dayKey) render();
  const d = day();
  d.count += n;
  const step = Math.min(10, Math.floor(d.count * 10 / d.target));
  if (step > d.milestone) {
    d.milestone = step;
    if (step === 10) celebrate(d);
    else toast(MESSAGES[(step - 1) % MESSAGES.length](fmt(d.count)));
  }
  if (data.vibrate && navigator.vibrate) navigator.vibrate(25);
  slosh = Math.min(slosh + 4, 9);
  save(); render();
}
function undo() {
  const d = day();
  if (!d.count) return;
  d.count--; save(); render();
}
function setTarget(t) {
  t = Math.floor(Number(t));
  if (!(t >= 1 && t <= 100000)) return false;
  data.target = t;
  const d = day();
  d.target = t; d.milestone = Math.min(10, Math.floor(d.count * 10 / t));
  save(); render();
  return true;
}

/* ---------- screen ---------- */
let toastTimer;
function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3500);
}
function celebrate(d) {
  $('doneText').textContent = `MashaAllah! You completed today’s ${fmt(d.target)} Istighfar.`;
  document.querySelectorAll('dialog[open]').forEach(x => x.close());
  $('done').showModal();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('span');
    s.className = 'spark'; s.textContent = i % 2 ? '✦' : '•';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 1.2 + 's';
    $('done').append(s);
    setTimeout(() => s.remove(), 4500);
  }
}
function render() {
  const d = day();
  $('count').textContent = fmt(d.count);
  $('target').textContent = fmt(d.target);
  const left = Math.max(0, d.target - d.count);
  $('left').textContent = left ? `${fmt(left)} to go today` : 'Today’s target is complete. Alhamdulillah.';
  $('undoBtn').disabled = !d.count;
  $('jar').setAttribute('aria-label', `Glass jar, ${Math.round(100 * left / d.target)} percent red liquid remaining`);
  $('glow').style.opacity = left ? 0 : 1;
  goal = left / d.target;
  animate();
}

/* ---------- liquid ---------- */
const TOP = 82, BOTTOM = 286;
let goal = 1, level = 1, slosh = 2, phase = 0, frame = 0, last = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const bubbles = [...$('bubbles').children];
function wave(y, amp, shift) {
  let p = `M0 300 L0 ${y}`;
  for (let x = 0; x <= 240; x += 12) p += ` L${x} ${(y + Math.sin(x / 30 + shift) * amp).toFixed(2)}`;
  return p + ' L240 300 Z';
}
function draw(t) {
  const dt = Math.min(50, t - last || 16); last = t;
  level = still.matches ? goal : level + (goal - level) * Math.min(1, dt / 220);
  slosh += (1.8 - slosh) * dt / 700;
  phase += dt / 450;
  const y = BOTTOM - (BOTTOM - TOP) * level;
  const amp = still.matches ? 0 : slosh * Math.min(1, level * 8);
  const show = goal === 0 && level < .004 ? 'none' : '';
  $('waveFront').style.display = $('waveBack').style.display = $('bubbles').style.display = show;
  $('waveFront').setAttribute('d', wave(y, amp, phase));
  $('waveBack').setAttribute('d', wave(y - 3, amp * 1.2, -phase * .8 + 2));
  bubbles.forEach((b, i) => {
    const depth = Math.max(0, BOTTOM - y - 8);
    const k = (t / (2600 + i * 500) + i * .23) % 1;
    b.setAttribute('cx', 62 + i * 29 + Math.sin(phase + i) * 3);
    b.setAttribute('cy', BOTTOM - 4 - k * depth);
    b.style.display = depth > 12 && !still.matches ? '' : 'none';
  });
}
function animate() {
  if (still.matches) { draw(performance.now()); return; }
  if (frame || document.hidden) return;
  const loop = t => { draw(t); frame = document.hidden ? 0 : requestAnimationFrame(loop); };
  frame = requestAnimationFrame(loop);
}

/* ---------- voice ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const isAndroid = /Android/i.test(navigator.userAgent);
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iosHint = isIOS && standalone ? ' On iPhone, try opening this link in Safari instead.' : '';
let rec = null, listening = false, counted = 0, wake = null;
let startTimer, recycleTimer, idleTimer, restartTimer, quickEnds = 0, startedAt = 0;

function setStatus(msg, error) {
  $('voiceStatus').textContent = msg;
  $('voiceStatus').classList.toggle('error', !!error);
}
function setListening(on) {
  listening = on;
  $('voiceBtn').setAttribute('aria-pressed', on);
  $('voiceLabel').textContent = on ? 'Stop listening' : 'Start voice counting';
}
function stopVoice(message, error) {
  setListening(false);
  [startTimer, recycleTimer, idleTimer, restartTimer].forEach(clearTimeout);
  const r = rec; rec = null;
  if (r) try { r.abort(); } catch {}
  if (wake) { wake.release().catch(() => {}); wake = null; }
  $('heard').textContent = '';
  setStatus(message || 'Voice is off. Say “Astaghfirullah” after you start.', error);
}
function armIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => stopVoice('Stopped after 2 quiet minutes. Tap to listen again.'), 120000);
}

/* Android Chrome can repeat earlier words in later results. Collapse those. */
function segments(results) {
  const out = [];
  for (const res of results) {
    // Use whichever of the browser's guesses contains the phrase most often.
    let text = res[0].transcript, best = countIstighfar(text);
    for (let j = 1; res.isFinal && j < res.length; j++) {
      const n = countIstighfar(res[j].transcript);
      if (!best && n) { text = res[j].transcript; best = n; }
    }
    const prev = out[out.length - 1];
    const t = text.trim();
    if (isAndroid && prev && t.startsWith(prev.text) && (t.length > prev.text.length || res[0].confidence === 0))
      out[out.length - 1] = { text: t, n: best, final: res.isFinal };
    else out.push({ text: t, n: best, final: res.isFinal });
  }
  return out;
}

function onResult(e) {
  const segs = segments(e.results);
  const total = segs.reduce((s, x) => s + x.n, 0);
  if (total > counted) { add(total - counted); counted = total; armIdle(); }
  // Once everything is final, trust the final text.
  if (segs.every(x => x.final)) counted = total;
  $('heard').textContent = segs.length ? 'Heard: ' + segs.slice(-3).map(x => x.text).join(' ') : '';
  // Some browsers (notably iOS) rarely finalise. Refresh the session after a pause.
  clearTimeout(recycleTimer);
  if (isIOS) recycleTimer = setTimeout(() => { try { rec && rec.stop(); } catch {} }, 2500);
}

const ERRORS = {
  'not-allowed': 'Microphone permission is blocked. Allow it in your browser settings, or tap to count.',
  'service-not-allowed': 'Speech recognition is not available here. On iPhone, turn on Siri or Dictation, or tap to count.',
  'audio-capture': 'No microphone is available. Tap to count.',
  'network': 'Voice needs internet on this device. Tap counting still works offline.',
  'language-not-supported': 'This language is not supported. Choose another in Settings, or tap to count.'
};

function startSession() {
  const r = new SR();
  rec = r; counted = 0; startedAt = Date.now();
  r.lang = data.lang;
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 3;
  const alive = () => { if (r !== rec) return; clearTimeout(startTimer); setStatus('Listening… say “Astaghfirullah”, pausing briefly between each.'); };
  r.onstart = r.onaudiostart = alive;
  r.onresult = e => { if (r === rec) { alive(); quickEnds = 0; onResult(e); } };
  r.onerror = e => {
    if (r !== rec) return;
    if (ERRORS[e.error]) stopVoice(ERRORS[e.error] + iosHint, true);
  };
  r.onend = () => {
    if (r !== rec || !listening) return;
    clearTimeout(recycleTimer);
    // Browsers end sessions on their own; restart while the app is open.
    quickEnds = Date.now() - startedAt < 1500 ? quickEnds + 1 : 0;
    if (quickEnds >= 4) return stopVoice('Voice keeps stopping on this device. Tap to count instead.' + iosHint, true);
    restartTimer = setTimeout(() => { if (listening) startSession(); }, 250);
  };
  clearTimeout(startTimer);
  startTimer = setTimeout(() => stopVoice('Voice did not start. Tap to count instead.' + iosHint, true), 8000);
  try { r.start(); }
  catch { stopVoice('Could not start voice. Tap to count instead.' + iosHint, true); }
}
function startVoice() {
  setListening(true); quickEnds = 0;
  setStatus('Starting microphone… allow it if asked.');
  startSession(); armIdle();
  if (navigator.wakeLock) navigator.wakeLock.request('screen')
    .then(w => { if (listening) wake = w; else w.release(); }).catch(() => {});
}

/* ---------- controls ---------- */
$('tapBtn').onclick = () => add(1);
$('undoBtn').onclick = undo;
$('voiceBtn').onclick = () => {
  if (listening) stopVoice();
  else if (!data.agreed) $('safety').showModal();
  else startVoice();
};
$('agree').onclick = () => { data.agreed = true; save(); $('safety').close(); startVoice(); };
document.querySelectorAll('.close').forEach(b => b.onclick = () => b.closest('dialog').close());

function markPreset() {
  document.querySelectorAll('#presets button').forEach(b => b.setAttribute('aria-current', +b.dataset.t === data.target));
}
$('settingsBtn').onclick = () => {
  stopVoice(); markPreset();
  $('lang').value = data.lang; $('vibrate').checked = data.vibrate; $('custom').value = ''; $('info').textContent = '';
  $('settings').showModal();
};
$('presets').onclick = e => { if (e.target.dataset.t) { setTarget(e.target.dataset.t); markPreset(); } };
$('customForm').onsubmit = e => {
  e.preventDefault();
  const ok = setTarget($('custom').value);
  $('info').textContent = ok ? `Target set to ${fmt(data.target)}.` : 'Enter a number from 1 to 100,000.';
  markPreset();
};
$('lang').onchange = e => { data.lang = e.target.value; save(); };
$('vibrate').onchange = e => { data.vibrate = e.target.checked; save(); };
$('historyBtn').onclick = () => {
  day();
  $('days').replaceChildren(...Object.keys(data.days).sort().reverse().map(k => {
    const d = data.days[k], li = document.createElement('li');
    const name = k === dayKey ? 'Today' : new Date(k + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    for (const text of [name, `${fmt(d.count)} / ${fmt(d.target)}${d.count >= d.target ? ' ✓' : ''}`]) {
      const s = document.createElement('span'); s.textContent = text; li.append(s);
    }
    return li;
  }));
  $('history').showModal();
};
$('shareBtn').onclick = async () => {
  const url = location.href.split(/[?#]/)[0];
  try {
    if (navigator.share) await navigator.share({ title: 'Istighfar Jar', text: 'A simple daily Istighfar companion. No ads, no login.', url });
    else { await navigator.clipboard.writeText(url); $('info').textContent = 'Link copied.'; }
  } catch (e) { if (e.name !== 'AbortError') $('info').textContent = 'Copy this link: ' + url; }
};
let installPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
$('installBtn').onclick = () => {
  if (installPrompt) { installPrompt.prompt(); installPrompt = null; return; }
  $('info').textContent = standalone ? 'Already installed.' : isIOS
    ? 'In Safari: tap Share, then “Add to Home Screen”. The installed app keeps its own count, separate from Safari.'
    : 'Open your browser menu, then choose “Install app” or “Add to Home screen”.';
};

/* ---------- lifecycle ---------- */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (listening) stopVoice('Listening stopped when you left the app.'); }
  else { data = load(); render(); }
});
addEventListener('storage', () => { data = load(); render(); });
setInterval(() => { if (today() !== dayKey) { render(); save(); } }, 1000);

if (!SR) {
  $('voiceBtn').disabled = true;
  $('voiceLabel').textContent = 'Voice not supported here';
  setStatus('This browser has no speech recognition. Use the tap button.', true);
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
