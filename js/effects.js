/* Moteur d'effets visuels — chaque effet expose init(), step(dt, opts) et dessine sur le contexte partagé. */
"use strict";

const Effects = (() => {
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  class Base {
    constructor(ctx) { this.ctx = ctx; }
    resize() {}
    step() {}
    spawn(n) { for (let i = 0; i < n; i++) this.add(); }
    trim(max) {
      while (this.items && this.items.length > max) this.items.pop();
    }
    grow(n) {
      if (!this.items) return;
      while (this.items.length < n) this.add();
    }
  }

  class Particules extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(o.count);
    }
    add() {
      this.items.push({
        x: rand(0, this.o.w),
        y: rand(0, this.o.h),
        r: rand(1.2, 3.6),
        vx: rand(-12, 12),
        vy: rand(-18, -4),
        tw: rand(0.5, 2.5),
        ph: rand(0, Math.PI * 2),
        c: pick(this.o.colors),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      ctx.globalCompositeOperation = "lighter";
      const t = performance.now() / 1000;
      for (const p of this.items) {
        p.x += p.vx * dt * o.speed;
        p.y += p.vy * dt * o.speed;
        if (p.y < -10) { p.y = o.h + 10; p.x = rand(0, o.w); }
        if (p.x < -10) p.x = o.w + 10;
        if (p.x > o.w + 10) p.x = -10;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    setCount(n) { this.trim(n); this.grow(n); }
  }

  class Neige extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(o.count);
    }
    add() {
      this.items.push({
        x: rand(0, this.o.w),
        y: rand(-this.o.h, this.o.h),
        r: rand(1, 4),
        v: rand(20, 70),
        drift: rand(-20, 20),
        ph: rand(0, Math.PI * 2),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      ctx.fillStyle = "#ffffff";
      for (const f of this.items) {
        f.y += f.v * dt * o.speed;
        f.x += (f.drift + Math.sin(t * 1.5 + f.ph) * 18) * dt * o.speed;
        if (f.y > o.h + 6) { f.y = -6; f.x = rand(0, o.w); }
        if (f.x < -6) f.x = o.w + 6;
        if (f.x > o.w + 6) f.x = -6;
        ctx.globalAlpha = 0.35 + (f.r / 4) * 0.6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    setCount(n) { this.trim(n); this.grow(n); }
  }

  class Pluie extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(Math.round(o.count * 0.7));
    }
    add() {
      this.items.push({
        x: rand(0, this.o.w),
        y: rand(-this.o.h, 0),
        len: rand(14, 34),
        v: rand(500, 900),
        c: pick(this.o.colors),
        a: rand(0.25, 0.7),
        w: rand(0.8, 1.8),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      ctx.lineCap = "round";
      for (const d of this.items) {
        d.y += d.v * dt * o.speed;
        if (d.y - d.len > o.h) {
          d.y = rand(-80, 0);
          d.x = rand(0, o.w);
        }
        ctx.strokeStyle = d.c;
        ctx.globalAlpha = d.a;
        ctx.lineWidth = d.w;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 3, d.y - d.len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    setCount(n) { this.trim(Math.round(n * 0.7)); this.grow(Math.round(n * 0.7)); }
  }

  class Etoiles extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(o.count);
      this.shootTimer = rand(2, 5);
      this.shoot = null;
    }
    add() {
      this.items.push({
        x: rand(0, this.o.w),
        y: rand(0, this.o.h),
        r: rand(0.6, 1.8),
        tw: rand(0.6, 3),
        ph: rand(0, Math.PI * 2),
        c: pick(this.o.colors),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      ctx.globalCompositeOperation = "lighter";
      for (const s of this.items) {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.tw + s.ph));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.c;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      this.shootTimer -= dt;
      if (this.shootTimer <= 0 && !this.shoot) {
        this.shootTimer = rand(3, 7) / Math.max(o.speed, 0.4);
        this.shoot = {
          x: rand(o.w * 0.1, o.w * 0.9),
          y: rand(0, o.h * 0.35),
          vx: rand(300, 550) * (Math.random() < 0.5 ? -1 : 1),
          vy: rand(120, 220),
          life: rand(0.7, 1.2),
          age: 0,
        };
      }
      if (this.shoot) {
        const s = this.shoot;
        s.age += dt;
        s.x += s.vx * dt * o.speed;
        s.y += s.vy * dt * o.speed;
        const p = 1 - s.age / s.life;
        if (p <= 0) this.shoot = null;
        else {
          ctx.globalAlpha = p;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.12, s.y - s.vy * 0.12);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 0.12, s.y - s.vy * 0.12);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    setCount(n) { this.trim(n); this.grow(n); }
  }

  class Neon extends Base {
    init(o) {
      this.o = o;
      this.t = 0;
      this.blobs = Array.from({ length: 5 }, () => ({
        x: rand(0, 1), y: rand(0, 1),
        dx: rand(-0.08, 0.08), dy: rand(-0.08, 0.08),
        r: rand(0.25, 0.45),
        c: pick(o.colors),
      }));
    }
    step(dt) {
      const { ctx, o } = this;
      const g0 = ctx.createLinearGradient(0, 0, 0, o.h);
      g0.addColorStop(0, "#0a0a18");
      g0.addColorStop(1, "#05050c");
      ctx.fillStyle = g0;
      ctx.fillRect(0, 0, o.w, o.h);
      ctx.globalCompositeOperation = "lighter";
      for (const b of this.blobs) {
        b.x += b.dx * dt * o.speed;
        b.y += b.dy * dt * o.speed;
        if (b.x < -0.2 || b.x > 1.2) b.dx *= -1;
        if (b.y < -0.2 || b.y > 1.2) b.dy *= -1;
        const r = b.r * Math.min(o.w, o.h) * (1 + 0.15 * Math.sin(this.t * 0.8 + b.x * 5));
        const g = ctx.createRadialGradient(b.x * o.w, b.y * o.h, 0, b.x * o.w, b.y * o.h, r);
        g.addColorStop(0, b.c);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x * o.w, b.y * o.h, r, 0, Math.PI * 2);
        ctx.fill();
      }
      this.t += dt * o.speed;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    setCount() {}
  }

  class Bulles extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(o.count);
    }
    add() {
      const r = rand(4, 26);
      this.items.push({
        x: rand(0, this.o.w),
        y: this.o.h + rand(0, this.o.h),
        r,
        v: rand(30, 90) * (26 / r),
        ph: rand(0, Math.PI * 2),
        sw: rand(10, 30),
        c: pick(this.o.colors),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      for (const b of this.items) {
        b.y -= b.v * dt * o.speed;
        const x = b.x + Math.sin(t * 1.2 + b.ph) * b.sw;
        if (b.y < -b.r * 2) {
          b.y = o.h + b.r * 2;
          b.x = rand(0, o.w);
        }
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = b.c;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = b.c;
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    setCount(n) { this.trim(n); this.grow(n); }
  }

  class Matrice extends Base {
    init(o) {
      this.o = o;
      this.fs = Math.max(12, Math.round(Math.min(o.w, o.h) / 34));
      this.cols = Math.ceil(o.w / this.fs);
      this.drops = Array.from({ length: this.cols }, () => ({
        y: rand(-o.h, 0),
        v: rand(80, 240),
        bright: rand(0.5, 1),
      }));
      this.chars = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﬀ0123456789ABCDEF<>*+=-";
    }
    resize(o) { this.init(o); }
    step(dt) {
      const { ctx, o } = this;
      ctx.fillStyle = "rgba(5, 6, 10, 0.35)";
      ctx.fillRect(0, 0, o.w, o.h);
      ctx.font = `${this.fs}px monospace`;
      ctx.textAlign = "center";
      const c0 = o.colors[0];
      for (let i = 0; i < this.cols; i++) {
        const d = this.drops[i];
        d.y += d.v * dt * o.speed;
        if (d.y * this.fs > o.h + rand(0, o.h)) d.y = rand(-30, 0);
        const y = d.y * this.fs;
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = d.bright;
        ctx.fillText(pick(this.chars), i * this.fs, y);
        ctx.fillStyle = c0;
        ctx.globalAlpha = d.bright * 0.8;
        ctx.fillText(pick(this.chars), i * this.fs, y - this.fs);
        ctx.globalAlpha = d.bright * 0.4;
        ctx.fillText(pick(this.chars), i * this.fs, y - this.fs * 2);
      }
      ctx.globalAlpha = 1;
    }
    setCount() {}
  }

  class Confettis extends Base {
    init(o) {
      this.o = o;
      this.items = [];
      this.spawn(Math.round(o.count * 0.6));
    }
    add() {
      this.items.push({
        x: rand(0, this.o.w),
        y: rand(-this.o.h, 0),
        w: rand(5, 11),
        h: rand(8, 18),
        v: rand(90, 220),
        rot: rand(0, Math.PI * 2),
        vr: rand(-4, 4),
        ph: rand(0, Math.PI * 2),
        c: pick(this.o.colors),
      });
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      for (const c of this.items) {
        c.y += c.v * dt * o.speed;
        c.rot += c.vr * dt;
        if (c.y > o.h + 20) {
          c.y = -20;
          c.x = rand(0, o.w);
        }
        const x = c.x + Math.sin(t * 2 + c.ph) * 14;
        ctx.save();
        ctx.translate(x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(c.rot));
        ctx.fillStyle = c.c;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    setCount(n) { this.trim(Math.round(n * 0.6)); this.grow(Math.round(n * 0.6)); }
  }

  class Vagues extends Base {
    init(o) { this.o = o; this.t = 0; }
    step(dt) {
      const { ctx, o } = this;
      const g0 = ctx.createLinearGradient(0, 0, 0, o.h);
      g0.addColorStop(0, "#07070f");
      g0.addColorStop(1, "#0a0a1c");
      ctx.fillStyle = g0;
      ctx.fillRect(0, 0, o.w, o.h);
      this.t += dt * o.speed;
      ctx.globalCompositeOperation = "lighter";
      o.colors.forEach((c, i) => {
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, o.h);
        const off = (i / o.colors.length) * Math.PI * 2;
        for (let x = 0; x <= o.w; x += 12) {
          const y = o.h * 0.62
            + Math.sin(x / (140 + i * 60) + this.t * (0.6 + i * 0.18) + off) * (34 + i * 16)
            + Math.sin(x / 61 - this.t * 0.9 + off) * 12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(o.w, o.h);
        ctx.closePath();
        ctx.fillStyle = c;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    setCount() {}
  }

  class Texte extends Base {
    init(o) {
      this.o = o;
      this.text = (o.text || "").trim() || "✨";
      this.fs = Math.min(o.w * 0.16, 90);
      this.ctx.font = `bold ${this.fs}px sans-serif`;
      const m = this.ctx.measureText(this.text);
      this.tw = m.width;
      this.th = this.fs * 1.2;
      this.x = rand(this.tw / 2 + 24, o.w - this.tw / 2 - 24);
      this.y = rand(this.th, o.h - this.th);
      const v = rand(60, 110);
      const a = rand(0, Math.PI * 2);
      this.vx = Math.cos(a) * v;
      this.vy = Math.sin(a) * v;
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      this.x += this.vx * dt * o.speed;
      this.y += this.vy * dt * o.speed;
      const mx = this.tw / 2 + 20;
      if (this.x < mx) { this.x = mx; this.vx = Math.abs(this.vx); }
      if (this.x > o.w - mx) { this.x = o.w - mx; this.vx = -Math.abs(this.vx); }
      if (this.y < this.th) { this.y = this.th; this.vy = Math.abs(this.vy); }
      if (this.y > o.h - this.th / 2) { this.y = o.h - this.th / 2; this.vy = -Math.abs(this.vy); }
      const c = o.colors[Math.floor(t / 2) % o.colors.length];
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.sin(t * 1.3) * 0.05);
      ctx.font = `bold ${this.fs}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = c;
      ctx.shadowBlur = 34;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = c;
      ctx.fillText(this.text, 0, 0);
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 18;
      ctx.fillText(this.text, 0, 0);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.fillText(this.text, 0, 0);
      ctx.restore();
    }
    setCount() {}
  }

  class Logo extends Base {
    init(o) {
      this.o = o;
      this.size = Math.min(o.w, o.h) * 0.3;
      this.x = rand(this.size, Math.max(this.size + 1, o.w - this.size));
      this.y = rand(this.size, Math.max(this.size + 1, o.h - this.size));
      const v = rand(50, 95);
      const a = rand(0, Math.PI * 2);
      this.vx = Math.cos(a) * v;
      this.vy = Math.sin(a) * v;
    }
    step(dt) {
      const { ctx, o } = this;
      ctx.clearRect(0, 0, o.w, o.h);
      const t = performance.now() / 1000;
      this.x += this.vx * dt * o.speed;
      this.y += this.vy * dt * o.speed;
      if (this.x < this.size / 2) { this.x = this.size / 2; this.vx = Math.abs(this.vx); }
      if (this.x > o.w - this.size / 2) { this.x = o.w - this.size / 2; this.vx = -Math.abs(this.vx); }
      if (this.y < this.size / 2) { this.y = this.size / 2; this.vy = Math.abs(this.vy); }
      if (this.y > o.h - this.size / 2) { this.y = o.h - this.size / 2; this.vy = -Math.abs(this.vy); }
      const c = o.colors[Math.floor(t / 2) % o.colors.length];
      const s = this.size * (1 + 0.04 * Math.sin(t * 2));
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.sin(t * 0.9) * 0.04);
      if (this.img) {
        ctx.shadowColor = c;
        ctx.shadowBlur = 40;
        ctx.drawImage(this.img, -s / 2, -s / 2, s, s);
      } else {
        ctx.font = `bold ${s * 0.7}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = c;
        ctx.shadowBlur = 34;
        ctx.fillStyle = c;
        ctx.fillText("★", 0, 0);
      }
      ctx.restore();
    }
    setCount() {}
  }

  class CompteARebours extends Base {
    init(o) {
      this.o = o;
      this.end = o.countdownEnd || Date.now() + 5 * 60000;
      this.total = Math.max(1, this.end - Date.now());
    }
    step(dt) {
      const { ctx, o } = this;
      const t = performance.now() / 1000;
      const g0 = ctx.createLinearGradient(0, 0, 0, o.h);
      g0.addColorStop(0, "#0a0a18");
      g0.addColorStop(1, "#05050c");
      ctx.fillStyle = g0;
      ctx.fillRect(0, 0, o.w, o.h);
      const rem = Math.max(0, (this.end - Date.now()) / 1000);
      const c = o.colors[0];
      const cx = o.w / 2;
      const cy = o.h / 2;
      const R = Math.min(o.w, o.h) * 0.34;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(8, R * 0.07);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      const frac = Math.min(1, rem * 1000 / this.total);
      ctx.strokeStyle = c;
      ctx.shadowColor = c;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const fs = Math.min(o.w * 0.17, 96);
      const pulse = 1 + 0.025 * Math.sin(t * 2 * Math.max(o.speed, 0.3));
      const h = Math.floor(rem / 3600);
      const m = Math.floor((rem % 3600) / 60);
      const s = Math.floor(rem % 60);
      const label = (h > 0 ? h + ":" : "") + String(m).padStart(h > 0 ? 2 : 1, "0") + ":" + String(s).padStart(2, "0");
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.font = `bold ${fs}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = c;
      ctx.shadowBlur = 26;
      ctx.fillStyle = rem <= 0 ? o.colors[1 % o.colors.length] : "#ffffff";
      ctx.globalAlpha = rem <= 0 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 4)) : 1;
      ctx.fillText(label, 0, 0);
      if (rem <= 0) {
        ctx.font = `bold ${fs * 0.22}px sans-serif`;
        ctx.fillText("Terminé !", 0, fs * 0.75);
      }
      ctx.restore();
    }
    setCount() {}
  }

  const REGISTRY = {
    particules: { cls: Particules, name: "Particules" },
    neige: { cls: Neige, name: "Neige" },
    pluie: { cls: Pluie, name: "Pluie" },
    etoiles: { cls: Etoiles, name: "Étoiles" },
    neon: { cls: Neon, name: "Néon" },
    bulles: { cls: Bulles, name: "Bulles" },
    matrice: { cls: Matrice, name: "Matrix" },
    confettis: { cls: Confettis, name: "Confettis" },
    vagues: { cls: Vagues, name: "Vagues" },
    texte: { cls: Texte, name: "Texte" },
    logo: { cls: Logo, name: "Logo" },
    compte: { cls: CompteARebours, name: "Compte à rebours" },
  };

  function create(key, ctx, opts) {
    const def = REGISTRY[key];
    const inst = new def.cls(ctx);
    inst.init(opts);
    return inst;
  }

  return { REGISTRY, create };
})();
