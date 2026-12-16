// Spark bursts and floating score labels for finds, hints and the finale.
export class Particles {
  constructor() { this.sparks = []; this.labels = []; }

  burst(x, y, colours, count = 26, power = 1) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = (40 + Math.random() * 150) * power;
      this.sparks.push({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
        life: 0.7 + Math.random() * 0.5, age: 0,
        r: 2 + Math.random() * 3.6,
        colour: colours[i % colours.length],
      });
    }
  }

  label(x, y, text, colour = '#ffd23f', size = 30) {
    this.labels.push({ x, y, text, colour, size, age: 0, life: 1.15 });
  }

  update(dt) {
    for (const p of this.sparks) {
      p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += 260 * dt; p.vx *= (1 - 1.6 * dt);
    }
    this.sparks = this.sparks.filter((p) => p.age < p.life);
    for (const l of this.labels) { l.age += dt; l.y -= 42 * dt; }
    this.labels = this.labels.filter((l) => l.age < l.life);
  }

  draw(ctx) {
    for (const p of this.sparks) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const l of this.labels) {
      ctx.globalAlpha = Math.max(0, 1 - l.age / l.life);
      ctx.font = `900 ${l.size}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,8,40,.85)';
      ctx.strokeText(l.text, l.x, l.y);
      ctx.fillStyle = l.colour; ctx.fillText(l.text, l.x, l.y);
    }
    ctx.globalAlpha = 1;
  }
}
