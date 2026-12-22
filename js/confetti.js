'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  class ConfettiEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.particles = [];
      this.rafId = null;
      this.continuous = false;
      this.enabled = true;
      this.lastTime = 0;
      this._onResize = this._resize.bind(this);
      window.addEventListener('resize', this._onResize);
      this._resize();
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        this.stop();
      }
    }

    _resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      if (this.ctx) {
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _spawnParticle(fromTop) {
      const palette = ['#0B0B0B', '#FFFFFF', '#27272A'];
      const fill = palette[Math.floor(Math.random() * palette.length)];
      const w = 8 + Math.random() * 10;
      const h = 6 + Math.random() * 8;
      return {
        x: fromTop ? Math.random() * this.width : this.width * (0.15 + Math.random() * 0.7),
        y: fromTop ? -20 - Math.random() * 60 : this.height * 0.35 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * (fromTop ? 140 : 480),
        vy: fromTop ? (140 + Math.random() * 200) : (-220 - Math.random() * 340),
        w: w,
        h: h,
        fill: fill,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 10,
        gravity: fromTop ? 140 : 480,
        alpha: 1,
        shape: Math.random() < 0.25 ? 'circle' : 'rect'
      };
    }

    burst(count) {
      if (!this.enabled || !this.ctx) return;
      const total = count || 90;
      for (let i = 0; i < total; i++) {
        this.particles.push(this._spawnParticle(i % 3 === 0));
      }
      this._ensureLoop();
    }

    startContinuous() {
      if (!this.enabled || !this.ctx) return;
      this.continuous = true;
      for (let i = 0; i < 65; i++) {
        const p = this._spawnParticle(true);
        p.y = Math.random() * this.height;
        this.particles.push(p);
      }
      this._ensureLoop();
    }

    stop() {
      this.continuous = false;
      this.particles = [];
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
    }

    _ensureLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this._update(dt);
        this._draw();

        if (this.continuous || this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _update(dt) {
      if (this.continuous && this.particles.length < 110) {
        const needed = Math.min(4, 110 - this.particles.length);
        for (let i = 0; i < needed; i++) {
          this.particles.push(this._spawnParticle(true));
        }
      }

      const next = [];
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.vy += p.gravity * dt;
        p.vx *= 0.992;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;

        if (p.y > this.height + 30) {
          if (this.continuous) {
            next.push(this._spawnParticle(true));
          }
          continue;
        }
        next.push(p);
      }
      this.particles = next;
    }

    _draw() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation);
        this.ctx.fillStyle = p.fill;
        this.ctx.strokeStyle = '#0B0B0B';
        this.ctx.lineWidth = 1.5;

        if (p.shape === 'circle') {
          this.ctx.beginPath();
          this.ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.stroke();
        } else {
          this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          this.ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        this.ctx.restore();
      }
    }
  }

  app.ConfettiEngine = ConfettiEngine;
})(window.BingoApp);
