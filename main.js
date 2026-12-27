"use strict";
/* Core engine: game state, input, HUD, menus, particles, audio. */
const W = 800, H = 600;
const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const Levels = [];

let ac;
function beep(f, d = 0.12, t = "sine", v = 0.07) {
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = t; o.frequency.value = f; g.gain.value = v;
    o.connect(g); g.connect(ac.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.stop(ac.currentTime + d);
  } catch (e) { /* audio unavailable */ }
}
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function load(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }

const G = {
  score: 0, scoreStart: 0, cur: 0, time: 0, running: false, L: null, parts: [], msg: "", msgT: 0, last: 0,
  unlocked: load("sk_unlocked", 0), best: load("sk_best", 0), stars: load("sk_stars", [0, 0, 0, 0, 0]),
  ptr: { x: W / 2, y: H / 2, down: false },
  add(p) { this.score += p; },
  say(t, s = 1.5) { this.msg = t; this.msgT = s; },
  burst(x, y, n = 12, c) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), s = rnd(40, 240);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.5, 1.2), c: c || `hsl(${rnd(0, 60)},100%,60%)` });
    }
  },
  start(i) {
    this.cur = i; this.L = Levels[i]; this.scoreStart = this.score;
    this.L.init(); this.time = this.L.time; this.running = true; this.parts = [];
    this.say(this.L.name, 1.8);
  },
  win() {
    if (!this.running) return;
    this.running = false;
    const ratio = this.time / this.L.time, st = ratio > 0.5 ? 3 : ratio > 0.25 ? 2 : 1;
    const bonus = Math.round(this.time) * 3; this.score += bonus;
    this.stars[this.cur] = Math.max(this.stars[this.cur] || 0, st);
    this.unlocked = Math.max(this.unlocked, Math.min(this.cur + 1, Levels.length - 1));
    this.best = Math.max(this.best, this.score);
    store("sk_unlocked", this.unlocked); store("sk_stars", this.stars); store("sk_best", this.best);
    for (let i = 0; i < 8; i++) setTimeout(() => { this.burst(rnd(100, 700), rnd(80, 300), 40); beep(rnd(300, 800), 0.25, "triangle"); }, i * 220);
    const last = this.cur === Levels.length - 1;
    setTimeout(() => showResult(true, st, bonus, last), 2000);
  },
  lose(msg) {
    if (!this.running) return;
    this.running = false; beep(120, 0.5, "sawtooth");
    setTimeout(() => showResult(false, 0, 0, false, msg), 600);
  }
};

/* ---------- Input ---------- */
function toLogical(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
cv.addEventListener("pointerdown", e => { const [x, y] = toLogical(e); G.ptr = { x, y, down: true }; if (G.running && G.L.down) G.L.down(x, y); });
cv.addEventListener("pointermove", e => { const [x, y] = toLogical(e); G.ptr.x = x; G.ptr.y = y; if (G.running && G.L.move) G.L.move(x, y); });
addEventListener("pointerup", () => { G.ptr.down = false; if (G.running && G.L.up) G.L.up(); });

/* ---------- Shared drawing ---------- */
function drawVillage(horizon = 400) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, "#5ab8f0"); g.addColorStop(1, "#ffd9a0");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(660, 110, 44, 0, 7); ctx.fill();
  ctx.fillStyle = "#6fae52"; ctx.fillRect(0, horizon, W, H - horizon);
  ctx.fillStyle = "#4e8c3a"; ctx.beginPath(); ctx.moveTo(0, horizon); ctx.quadraticCurveTo(200, horizon - 60, 400, horizon); ctx.quadraticCurveTo(600, horizon - 50, W, horizon); ctx.lineTo(W, horizon + 10); ctx.lineTo(0, horizon + 10); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 170, y = horizon - 4;
    ctx.fillStyle = "#e8c48a"; ctx.fillRect(x, y - 36, 70, 40);
    ctx.fillStyle = "#a8481f"; ctx.beginPath(); ctx.moveTo(x - 8, y - 36); ctx.lineTo(x + 35, y - 66); ctx.lineTo(x + 78, y - 36); ctx.fill();
    ctx.fillStyle = "#6b3a1e"; ctx.fillRect(x + 28, y - 18, 14, 22);
  }
}
function emoji(t, x, y, size = 32, alpha = 1) {
  ctx.globalAlpha = alpha; ctx.font = size + "px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(t, x, y); ctx.globalAlpha = 1;
}
function text(t, x, y, size = 18, color = "#fff", align = "center") {
  ctx.font = "bold " + size + "px Georgia"; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.shadowColor = "#000"; ctx.shadowBlur = 4; ctx.fillText(t, x, y); ctx.shadowBlur = 0;
}

/* ---------- UI cards ---------- */
function card(html) { $("card").innerHTML = html; $("overlay").style.display = "flex"; }
function hideCard() { $("overlay").style.display = "none"; if (ac && ac.resume) ac.resume(); }
const starStr = n => "★".repeat(n || 0) + "☆".repeat(3 - (n || 0));

function showMenu() {
  G.running = false; G.L = null;
  let btns = "";
  Levels.forEach((l, i) => {
    btns += `<button class="lv" data-i="${i}" ${i > G.unlocked ? "disabled" : ""}>${l.emoji} Level ${i + 1}: ${l.name} <span style="float:right">${i > G.unlocked ? "🔒" : starStr(G.stars[i])}</span></button>`;
  });
  card(`<h1>🌾 Sankranthi Champion 🌾</h1>
  <p>Welcome to a village in Andhra Pradesh at <b>Makar Sankranthi</b>. Three days of festival are coming: <i>Bhogi, Sankranti and Kanuma</i>. You are a newcomer, and your mission is to join every tradition and make this village's celebration the grandest of all.</p>
  ${btns}<p style="font-size:14px">Best score: ${G.best}</p>`);
  document.querySelectorAll("button.lv").forEach(b => b.onclick = () => showIntro(+b.dataset.i));
}
function showIntro(i) {
  const l = Levels[i];
  if (i === 0) G.score = 0;
  else if (i === G.cur + 1 || G.score === 0) { /* keep running total */ }
  card(`<h1>${l.emoji} Level ${i + 1}: ${l.name}</h1><p>${l.story}</p><div class="how">${l.how}</div>
  <button id="go">Play</button><button class="alt" id="menu">Menu</button>`);
  $("go").onclick = () => { hideCard(); G.start(i); };
  $("menu").onclick = showMenu;
}
function showResult(win, st, bonus, last, msg) {
  if (win && last) {
    card(`<h1>🏆 Sankranthi Champion! 🏆</h1><p>The whole village cheers. Rangoli at every door, kites in the sky, Pongal bubbling over and a beautifully dressed Gangireddu: your village hosts the grandest Sankranthi ever.</p>
    <p style="font-size:34px;color:#e0a100">${starStr(st)}</p><p><b>Final score: ${Math.round(G.score)}</b> (best ${G.best})</p>
    <button id="again">Play Again</button><button class="alt" id="menu">Menu</button>`);
    $("again").onclick = () => { G.score = 0; hideCard(); G.start(0); };
  } else if (win) {
    card(`<h1>Level Complete!</h1><p style="font-size:34px;color:#e0a100">${starStr(st)}</p><p>Time bonus: +${bonus}<br><b>Score: ${Math.round(G.score)}</b></p>
    <button id="next">Next Level</button><button class="alt" id="menu">Menu</button>`);
    $("next").onclick = () => showIntro(G.cur + 1);
  } else {
    card(`<h1>Try Again</h1><p>${msg || "Time is up!"}</p><button id="retry">Retry Level</button><button class="alt" id="menu">Menu</button>`);
    $("retry").onclick = () => { G.score = G.scoreStart; hideCard(); G.start(G.cur); };
  }
  $("menu").onclick = showMenu;
}

/* ---------- Main loop ---------- */
function frame(t) {
  const dt = Math.min((t - G.last) / 1000, 0.1); G.last = t;
  if (G.running) {
    G.time -= dt; G.L.update(dt);
    if (G.running && G.time <= 0) { G.time = 0; G.lose("Time is up!"); }
  }
  for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 140 * dt; p.life -= dt; }
  G.parts = G.parts.filter(p => p.life > 0);
  G.msgT -= dt;
  render();
  requestAnimationFrame(frame);
}
function render() {
  ctx.clearRect(0, 0, W, H);
  if (G.L) G.L.render(); else drawVillage();
  for (const p of G.parts) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 4, 4); }
  ctx.globalAlpha = 1;
  if (G.L) {
    ctx.fillStyle = "#0007"; ctx.fillRect(0, 0, W, 38);
    text(`L${G.cur + 1}: ${G.L.name}`, 12, 19, 16, "#fff", "left");
    text(`Score ${Math.round(G.score)}`, 400, 19, 16, "#ffd34d");
    text(`⏱ ${Math.ceil(G.time)}s`, W - 12, 19, 16, G.time < 10 ? "#ff6a5a" : "#fff", "right");
    text(G.L.status(), 400, 56, 17, "#fff");
    if (G.msgT > 0) { ctx.globalAlpha = Math.min(1, G.msgT); text(G.msg, 400, 100, 26, "#fff"); ctx.globalAlpha = 1; }
  }
}
