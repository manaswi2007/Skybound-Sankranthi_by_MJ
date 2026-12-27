/* Level 5 - Village Celebration: Kanuma parade. Guide the Gangireddu ox, collect decorations, avoid rocks. */
Levels[4] = {
  name: "Village Celebration", emoji: "🐂", time: 55,
  story: "On Kanuma, decorated oxen (Gangireddu) parade through the village. Dress your ox in garlands and sugarcane for the grand finale!",
  how: "<b>Move</b> your mouse or finger left and right to guide the ox.<br>Collect <b>20 decorations</b> (🌼 🎋 🌾 🎀).<br>Avoid <b>rocks</b> 🪨. You have 3 lives.",
  GOOD: ["🌼", "🎋", "🌾", "🎀"],
  init() { this.x = W / 2; this.items = []; this.got = 0; this.goal = 20; this.lives = 3; this.inv = 0; this.sT = 0.3; this.t = 0; this.road = 0; this.bells = 0; },
  update(dt) {
    this.t += dt; this.inv -= dt; this.road = (this.road + dt * (200 + this.got * 6)) % 60;
    this.x += (Math.min(W - 50, Math.max(50, G.ptr.x)) - this.x) * Math.min(1, dt * 8);
    this.sT -= dt;
    if (this.sT <= 0) { this.sT = Math.max(0.3, 0.7 - this.got * 0.012); const bad = Math.random() < 0.3; this.items.push({ x: rnd(50, W - 50), y: 60, v: rnd(160, 220) + this.got * 4, bad, e: bad ? "🪨" : this.GOOD[Math.floor(Math.random() * 4)] }); }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]; it.y += it.v * dt;
      if (dist(it.x, it.y, this.x, H - 90) < 48) {
        this.items.splice(i, 1);
        if (it.bad) { if (this.inv <= 0) { this.lives--; this.inv = 1.2; G.burst(this.x, H - 90, 12, "#777"); beep(110, 0.3, "sawtooth"); if (this.lives <= 0) { G.lose("The ox tripped on a rock!"); return; } } }
        else { this.got++; G.add(10); G.burst(it.x, it.y, 8, "#ffcc33"); beep(500 + this.got * 15, 0.08); if (this.got >= this.goal) { G.win(); return; } }
      } else if (it.y > H + 30) this.items.splice(i, 1);
    }
  },
  render() {
    drawVillage(220);
    ctx.fillStyle = "#b98a54"; ctx.fillRect(0, 220, W, H - 220);
    ctx.fillStyle = "#a07844"; for (let y = -60 + this.road; y < H; y += 60) { ctx.fillRect(W / 2 - 4, y, 8, 30); }
    for (const it of this.items) emoji(it.e, it.x, it.y, 40);
    const x = this.x, y = H - 90, p = this.got / this.goal;
    ctx.globalAlpha = this.inv > 0 && Math.floor(this.t * 10) % 2 ? 0.4 : 1;
    emoji("🐂", x, y, 74);
    ctx.fillStyle = "#d62f5a"; ctx.beginPath(); ctx.roundRect(x - 34, y - 20, 68, 20 + 18 * p, 6); ctx.fill();
    ctx.fillStyle = "#ffd34d"; for (let i = 0; i < 2 + Math.floor(p * 8); i++) ctx.fillRect(x - 34 + i * 8, y - 20, 5, 22 + 18 * p);
    if (p > 0.4) emoji("🌼", x - 28, y - 34, 20); if (p > 0.7) emoji("🌼", x + 28, y - 34, 20); if (p > 0.9) emoji("🔔", x, y + 36, 22);
    ctx.globalAlpha = 1;
  },
  status() { return `Decorations ${this.got}/${this.goal}     ❤ ${"❤".repeat(Math.max(0, this.lives))}`; }
};
