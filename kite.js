/* Level 1 - Kite Festival: steer a kite, collect stars, dodge crows. */
Levels[0] = {
  name: "Kite Festival", emoji: "🪁", time: 45,
  story: "It is Sankranti morning and the sky above the village is full of colour. Fly your kite higher than anyone else's!",
  how: "<b>Move</b> your mouse or finger to steer the kite.<br>Collect <b>15 stars</b> in 45 seconds.<br>Avoid the <b>crows</b>. You have 3 lives.",
  init() {
    this.k = { x: W / 2, y: H - 160 }; this.stars = []; this.crows = []; this.clouds = [];
    this.got = 0; this.goal = 15; this.lives = 3; this.inv = 0; this.sT = 0.3; this.cT = 2; this.t = 0;
    for (let i = 0; i < 5; i++) this.clouds.push({ x: rnd(0, W), y: rnd(60, 300), s: rnd(0.6, 1.4), v: rnd(5, 18) });
  },
  update(dt) {
    this.t += dt; this.inv -= dt;
    const tx = G.ptr.x, ty = Math.min(Math.max(G.ptr.y, 110), H - 130);
    this.k.x += (tx - this.k.x) * Math.min(1, dt * 5) + Math.sin(this.t * 2) * 15 * dt;
    this.k.y += (ty - this.k.y) * Math.min(1, dt * 5);
    for (const c of this.clouds) { c.x += c.v * dt; if (c.x > W + 80) c.x = -80; }
    this.sT -= dt;
    if (this.sT <= 0) { this.sT = rnd(0.5, 0.9); this.stars.push({ x: rnd(40, W - 40), y: 50, v: rnd(80, 140) }); }
    this.cT -= dt;
    if (this.cT <= 0) {
      this.cT = rnd(1.4, 2.4); const left = Math.random() < 0.5;
      this.crows.push({ x: left ? -30 : W + 30, y: rnd(110, H - 220), vx: (left ? 1 : -1) * rnd(120, 210) });
    }
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const s = this.stars[i]; s.y += s.v * dt;
      if (dist(s.x, s.y, this.k.x, this.k.y) < 38) { this.stars.splice(i, 1); this.got++; G.add(10); G.burst(s.x, s.y, 10, "#ffe066"); beep(600 + this.got * 20, 0.1); }
      else if (s.y > H + 20) this.stars.splice(i, 1);
    }
    for (let i = this.crows.length - 1; i >= 0; i--) {
      const c = this.crows[i]; c.x += c.vx * dt;
      if (this.inv <= 0 && dist(c.x, c.y, this.k.x, this.k.y) < 36) {
        this.lives--; this.inv = 1.5; G.burst(this.k.x, this.k.y, 14, "#555"); beep(110, 0.3, "sawtooth"); G.say("Crow attack!", 1);
        if (this.lives <= 0) { G.lose("A crow cut your kite string!"); return; }
      }
      if (c.x < -60 || c.x > W + 60) this.crows.splice(i, 1);
    }
    if (this.got >= this.goal) G.win();
  },
  render() {
    drawVillage(430);
    ctx.fillStyle = "#fff";
    for (const c of this.clouds) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(c.x, c.y, 50 * c.s, 20 * c.s, 0, 0, 7); ctx.ellipse(c.x + 30 * c.s, c.y + 6, 36 * c.s, 16 * c.s, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const s of this.stars) emoji("⭐", s.x, s.y, 32);
    for (const c of this.crows) emoji("🐦", c.x, c.y, 34);
    const k = this.k;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, H); ctx.quadraticCurveTo(W / 2 + (k.x - W / 2) * 0.2, (H + k.y) / 2 + 60, k.x, k.y + 30); ctx.stroke();
    ctx.globalAlpha = this.inv > 0 && Math.floor(this.t * 10) % 2 ? 0.4 : 1;
    ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(Math.max(-0.4, Math.min(0.4, (G.ptr.x - k.x) / 300)));
    ctx.fillStyle = "#e02a5c"; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(26, 0); ctx.lineTo(0, 34); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd34d"; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(26, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2a9d8f"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-26, 0); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 34); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.strokeStyle = "#e02a5c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 34);
    for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(this.t * 6 + i) * 8, 34 + i * 9);
    ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
  },
  status() { return `⭐ ${this.got}/${this.goal}     ❤ ${"❤".repeat(Math.max(0, this.lives))}`; }
};
