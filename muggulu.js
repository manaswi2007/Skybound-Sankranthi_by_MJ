/* Level 2 - Muggulu Master: trace symmetric rangoli patterns on a dot grid. */
Levels[1] = {
  name: "Muggulu Master", emoji: "🎨", time: 80,
  story: "Before dawn, the women of the village draw muggulu at every doorstep. Show that you can draw them too!",
  how: "<b>Drag</b> from dot to a neighbouring dot (also diagonally) to trace the faint pattern.<br>Finish <b>3 patterns</b> before time runs out.<br>A wrong line costs <b>3 seconds</b>.",
  PAT: [
    { n: "Diamond", N: 3, b: [[1, 0, 0, 1]] },
    { n: "Lotus Bud", N: 5, b: [[2, 0, 1, 1], [1, 1, 0, 2], [1, 1, 2, 2]] },
    { n: "Sankranti Star", N: 7, b: [[3, 0, 3, 1], [3, 1, 2, 1], [2, 1, 1, 1], [1, 1, 0, 0], [1, 1, 1, 2], [1, 2, 0, 3], [2, 1, 2, 2], [2, 2, 3, 3], [2, 2, 1, 3], [1, 3, 0, 3], [3, 1, 2, 2]] }
  ],
  key(a, b) { const p = a[0] * 100 + a[1], q = b[0] * 100 + b[1]; return p < q ? p + "-" + q : q + "-" + p; },
  init() { this.stage = 0; this.combo = 0; this.build(); },
  build() {
    const p = this.PAT[this.stage]; this.N = p.N; this.target = new Set();
    for (const [a, b, c, d] of p.b) for (const mx of [0, 1]) for (const my of [0, 1]) {
      const f = (x, y) => [mx ? this.N - 1 - x : x, my ? this.N - 1 - y : y];
      this.target.add(this.key(f(a, b), f(c, d)));
    }
    this.drawn = new Set(); this.cur = null; this.wrong = []; this.S = 380 / (this.N - 1); this.ox = W / 2 - 190; this.oy = 340 - 190;
  },
  P(x, y) { return [this.ox + x * this.S, this.oy + y * this.S]; },
  parse(k) { const [p, q] = k.split("-").map(Number); return [[Math.floor(p / 100), p % 100], [Math.floor(q / 100), q % 100]]; },
  nearest(px, py, r) {
    let best = null, bd = r;
    for (let x = 0; x < this.N; x++) for (let y = 0; y < this.N; y++) { const [a, b] = this.P(x, y), d = dist(a, b, px, py); if (d < bd) { bd = d; best = [x, y]; } }
    return best;
  },
  down(x, y) { this.cur = this.nearest(x, y, this.S * 0.45); },
  move(x, y) {
    if (!this.cur) return;
    const n = this.nearest(x, y, this.S * 0.32);
    if (!n || (n[0] === this.cur[0] && n[1] === this.cur[1])) return;
    if (Math.abs(n[0] - this.cur[0]) > 1 || Math.abs(n[1] - this.cur[1]) > 1) return;
    const k = this.key(this.cur, n);
    if (this.target.has(k)) {
      if (!this.drawn.has(k)) {
        this.drawn.add(k); this.combo++; const pts = 5 * Math.min(this.combo, 6); G.add(pts); beep(380 + this.combo * 40, 0.1);
        const [a, b] = this.P(n[0], n[1]); G.burst(a, b, 4, "#ffe066");
        if (this.drawn.size === this.target.size) this.finishPattern();
      }
    } else if (!this.wrong.some(w => w.k === k && w.t > 0)) {
      this.wrong.push({ k, a: [...this.cur], b: [...n], t: 1 }); this.combo = 0; G.time -= 3; beep(140, 0.25, "sawtooth"); G.say("Wrong line! -3s", 1);
    }
    this.cur = n;
  },
  up() { this.cur = null; },
  finishPattern() {
    G.add(50); beep(700, 0.3); G.burst(W / 2, 340, 40);
    this.stage++;
    if (this.stage >= this.PAT.length) G.win(); else { this.build(); G.say("Beautiful! Next pattern", 1.5); }
  },
  update(dt) { for (const w of this.wrong) w.t -= dt * 1.5; this.wrong = this.wrong.filter(w => w.t > 0); },
  render() {
    drawVillage(150);
    ctx.fillStyle = "#7a4a2a"; ctx.fillRect(0, 150, W, H);
    ctx.fillStyle = "#5b331b"; ctx.beginPath(); ctx.roundRect(W / 2 - 235, 340 - 235, 470, 470, 20); ctx.fill();
    ctx.lineCap = "round";
    ctx.lineWidth = this.S * 0.12; ctx.strokeStyle = "#ffffff30"; ctx.setLineDash([4, 10]);
    for (const k of this.target) { const [a, b] = this.parse(k); const [x1, y1] = this.P(...a), [x2, y2] = this.P(...b); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    ctx.setLineDash([]); ctx.lineWidth = this.S * 0.1; ctx.strokeStyle = "#fff6c8"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 8;
    for (const k of this.drawn) { const [a, b] = this.parse(k); const [x1, y1] = this.P(...a), [x2, y2] = this.P(...b); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    ctx.shadowBlur = 0;
    for (const w of this.wrong) { const [x1, y1] = this.P(...w.a), [x2, y2] = this.P(...w.b); ctx.strokeStyle = `rgba(255,60,60,${w.t})`; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    for (let x = 0; x < this.N; x++) for (let y = 0; y < this.N; y++) {
      const [a, b] = this.P(x, y); ctx.fillStyle = this.cur && this.cur[0] === x && this.cur[1] === y ? "#ffd34d" : "#fff3d6";
      ctx.beginPath(); ctx.arc(a, b, Math.max(4, this.S * 0.07), 0, 7); ctx.fill();
    }
    if (this.cur && G.ptr.down) { const [a, b] = this.P(...this.cur); ctx.strokeStyle = "#ffd34d88"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(G.ptr.x, G.ptr.y); ctx.stroke(); }
  },
  status() { return `${this.PAT[this.stage].n} (${this.stage + 1}/${this.PAT.length})   Lines ${this.drawn.size}/${this.target.size}`; }
};
