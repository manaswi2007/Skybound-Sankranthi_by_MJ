/* Level 4 - Pongal Master: cook Pongal by following the correct sequence, then stir until it boils over. */
Levels[3] = {
  name: "Pongal Master", emoji: "🍚", time: 70,
  story: "On Sankranti day, Pongal is cooked outdoors in a new clay pot. When it boils over, everyone shouts \"Pongalo Pongal!\".",
  how: "<b>Phase 1:</b> tap the 6 cards in the <b>correct cooking order</b>. A wrong tap costs 3 seconds.<br><b>Phase 2:</b> tap quickly to stir and bring the pot to a boil.",
  STEPS: [
    { e: "🔥", t: "Light the hearth", c: null },
    { e: "🏺", t: "Place the clay pot", c: null },
    { e: "🥛", t: "Pour milk and water", c: "#f4f1e6" },
    { e: "🍚", t: "Add new rice", c: "#fffbe8" },
    { e: "🍯", t: "Add jaggery", c: "#d9962b" },
    { e: "🥜", t: "Add ghee, cashews, cardamom", c: "#f0c040" }
  ],
  init() {
    this.order = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
    this.step = 0; this.phase = 1; this.heat = 0; this.shake = null; this.t = 0; this.over = 0; this.fin = false;
  },
  cardRect(i) { return { x: 70 + (i % 3) * 235, y: 340 + Math.floor(i / 3) * 110, w: 220, h: 95 }; },
  down(x, y) {
    if (this.phase === 1) {
      this.order.forEach((s, i) => {
        const r = this.cardRect(i);
        if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h && s >= this.step) {
          if (s === this.step) { this.step++; G.add(15); beep(400 + this.step * 60, 0.12); G.burst(r.x + r.w / 2, r.y, 8, "#ffe066"); if (this.step === 6) { this.phase = 2; G.say("Now stir and boil!", 2); } }
          else { this.shake = { i, t: 0.4 }; G.time -= 3; beep(130, 0.25, "sawtooth"); G.say("Wrong order! -3s", 1); }
        }
      });
    } else if (!this.fin) { this.heat = Math.min(100, this.heat + 5); beep(250 + this.heat * 3, 0.05, "triangle"); G.add(1); if (this.heat >= 100) { this.fin = true; this.over = 0.001; beep(800, 0.4, "triangle"); G.burst(W / 2, 200, 60); G.say("Pongalo Pongal!", 3); setTimeout(() => G.win(), 1500); } }
  },
  update(dt) {
    this.t += dt; if (this.shake) { this.shake.t -= dt; if (this.shake.t <= 0) this.shake = null; }
    if (this.phase === 2 && !this.fin) this.heat = Math.max(0, this.heat - dt * 6);
    if (this.fin) this.over += dt;
  },
  render() {
    drawVillage(260);
    ctx.fillStyle = "#c9a26b"; ctx.fillRect(0, 260, W, 340);
    const px = W / 2, py = 175, sc = this.phase === 2 ? 1.25 : 1;
    if (this.step >= 1) for (let i = -1; i <= 1; i++) emoji("🔥", px + i * 36, py + 80 * sc, 40 + Math.sin(this.t * 9 + i) * 4);
    if (this.step >= 2) {
      ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
      ctx.fillStyle = "#b5532a"; ctx.beginPath(); ctx.ellipse(0, 20, 78, 58, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#c9633a"; ctx.fillRect(-48, -48, 96, 36);
      ctx.fillStyle = "#8a3d1b"; ctx.beginPath(); ctx.ellipse(0, -48, 52, 12, 0, 0, 7); ctx.fill();
      let col = "#3b1f10"; for (let i = 0; i < this.step; i++) if (this.STEPS[i].c) col = this.STEPS[i].c;
      if (this.step >= 3) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -48, 44, 9, 0, 0, 7); ctx.fill(); }
      if (this.phase === 2) { const h = this.heat / 100; for (let i = 0; i < 8; i++) { const bx = Math.sin(i * 2.1 + this.t * 3) * 34, by = -50 - ((this.t * 40 + i * 20) % (30 + h * 50)); ctx.globalAlpha = 0.7; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, by, 4 + h * 5, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1; if (this.fin) { ctx.fillStyle = "#fffbe8"; ctx.fillRect(-52, -50, 104, 20 + this.over * 60); } }
      ctx.restore();
    }
    if (this.phase === 1) {
      text("Tap the steps in the right order", W / 2, 310, 18, "#4a1d12");
      this.order.forEach((s, i) => {
        const r = this.cardRect(i), done = s < this.step, st = this.STEPS[s];
        const sx = this.shake && this.shake.i === i ? Math.sin(this.t * 60) * 6 : 0;
        ctx.fillStyle = done ? "#8fd18a" : "#fff3d6"; ctx.strokeStyle = "#7a4a2a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(r.x + sx, r.y, r.w, r.h, 14); ctx.fill(); ctx.stroke();
        emoji(st.e, r.x + 40 + sx, r.y + r.h / 2, 36); text(st.t, r.x + 130 + sx, r.y + r.h / 2, 14, "#4a1d12");
        if (done) text("" + (s + 1), r.x + r.w - 18 + sx, r.y + 16, 18, "#1b5e20");
      });
    } else {
      text("TAP FAST to stir and boil!", W / 2, 360, 28, "#4a1d12");
      ctx.fillStyle = "#0006"; ctx.fillRect(150, 420, 500, 34); ctx.fillStyle = "#ff8a1f"; ctx.fillRect(150, 420, 500 * this.heat / 100, 34);
      text(this.fin ? "Pongalo Pongal! 🎉" : "Heat " + Math.round(this.heat) + "%", W / 2, 437, 18, "#fff");
    }
  },
  status() { return this.phase === 1 ? `Step ${this.step}/6` : "Stir and boil!"; }
};
