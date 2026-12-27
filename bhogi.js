/* Level 3 - Bhogi Challenge: sort old items (burn) from new ones (keep) to build the Bhogi fire. */
Levels[2] = {
  name: "Bhogi Challenge", emoji: "🔥", time: 50,
  story: "Bhogi is the first day. Families gather old, worn-out things and burn them in a bonfire to welcome something new.",
  how: "<b>Tap OLD items</b> (🧦 👢 📰 🪑 🪣 🧹) to throw them into the bonfire.<br><b>Do not tap NEW or precious items</b> (🎁 📚 🪔 🌾 💰 🍬). That costs fire and 2 seconds.<br>Fill the fire meter to <b>100%</b>.",
  OLD: ["🧦", "👢", "📰", "🪑", "🪣", "🧹"], NEW: ["🎁", "📚", "🪔", "🌾", "💰", "🍬"],
  init() { this.items = []; this.fire = 0; this.sT = 0.3; this.t = 0; this.combo = 0; },
  down(x, y) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (dist(x, y, it.x, it.y) < 38) {
        this.items.splice(i, 1);
        if (it.old) { this.fire = Math.min(100, this.fire + 7); this.combo++; G.add(5 * Math.min(this.combo, 5)); G.burst(it.x, it.y, 8, "#ff9a2e"); beep(300 + this.combo * 30, 0.1, "triangle"); }
        else { this.fire = Math.max(0, this.fire - 12); this.combo = 0; G.time -= 2; G.burst(it.x, it.y, 8, "#59a8ff"); beep(120, 0.25, "sawtooth"); G.say("That was precious! -2s", 1); }
        if (this.fire >= 100) G.win();
        return;
      }
    }
  },
  update(dt) {
    this.t += dt; this.sT -= dt;
    if (this.sT <= 0) {
      this.sT = rnd(0.45, 0.75); const old = Math.random() < 0.65;
      const list = old ? this.OLD : this.NEW;
      this.items.push({ x: rnd(50, W - 50), y: 50, v: rnd(110, 170) + this.t * 1.2, old, e: list[Math.floor(Math.random() * list.length)], rot: rnd(-1, 1) });
    }
    for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; it.y += it.v * dt; if (it.y > H - 40) { this.items.splice(i, 1); if (it.old) this.combo = 0; } }
    this.fire = Math.max(0, this.fire - dt * 0.8);
  },
  render() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1038"); g.addColorStop(1, "#6b3a1e"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2b1a12"; ctx.fillRect(0, H - 50, W, 50);
    const f = this.fire / 100;
    ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(W / 2, H - 70, 0, W / 2, H - 70, 120 + f * 260); gl.addColorStop(0, `rgba(255,150,40,${0.2 + f * 0.5})`); gl.addColorStop(1, "rgba(255,150,40,0)"); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#5a3418"; ctx.fillRect(W / 2 - 70, H - 62, 140, 16);
    for (let i = 0; i < 3 + Math.floor(f * 6); i++) emoji("🔥", W / 2 + Math.sin(this.t * 8 + i) * 20 + (i - 4) * 14, H - 70 - (i % 3) * 20 * (0.5 + f) + Math.sin(this.t * 10 + i) * 4, 34 + f * 40);
    for (const it of this.items) emoji(it.e, it.x, it.y, 44);
    ctx.fillStyle = "#0008"; ctx.fillRect(W - 40, 80, 22, 380); ctx.fillStyle = "#ff8a1f"; ctx.fillRect(W - 40, 460 - 380 * f, 22, 380 * f);
    text("FIRE", W - 29, 470, 12);
  },
  status() { return `Bonfire ${Math.round(this.fire)}%  |  burn OLD, keep NEW`; }
};
