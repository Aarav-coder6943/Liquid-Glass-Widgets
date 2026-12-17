// ============================================
// Liquid Glass — Visual Effects Engine
// Micro-particles, cursor lighting, glass refraction
// ============================================

class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: -1000, y: -1000 };
    this.count = 0;
    this.maxParticles = 30;
    this.animationId = null;

    this.resize();
    this.init();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    const count = Math.min(this.maxParticles, Math.floor(window.innerWidth / 40));
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(true));
    }
    this.count = this.particles.length;
  }

  createParticle(randomize = false) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    return {
      x: randomize ? Math.random() * w : w / 2,
      y: randomize ? Math.random() * h : h / 2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      life: Math.random() * 300 + 200,
      maxLife: Math.random() * 300 + 200,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.02 + 0.01,
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    document.addEventListener('mouseleave', () => {
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });
  }

  update() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.pulse += p.pulseSpeed;

      // Mouse interaction - gentle push away
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120 * 0.3;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      // Damping
      p.vx *= 0.99;
      p.vy *= 0.99;

      // Wrap around
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;

      // Respawn if dead
      if (p.life <= 0) {
        this.particles[i] = this.createParticle(true);
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const time = Date.now() * 0.001;

    for (const p of this.particles) {
      const pulseOpacity = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
      const alpha = pulseOpacity * Math.min(1, p.life / 60);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

      // Glow effect
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.6})`);
      gradient.addColorStop(0.3, `rgba(255, 255, 255, ${alpha * 0.2})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
      ctx.fill();
    }
  }

  animate() {
    this.update();
    this.draw();
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }
}

// Cursor lighting overlay
class CursorLighting {
  constructor() {
    this.el = document.getElementById('cursorLighting');
    if (!this.el) return;
    this.ticking = false;
    this.bindEvents();
  }

  bindEvents() {
    document.addEventListener('mousemove', (e) => {
      if (!this.ticking) {
        window.requestAnimationFrame(() => {
          this.update(e.clientX, e.clientY);
          this.ticking = false;
        });
        this.ticking = true;
      }
    });

    document.addEventListener('mouseleave', () => {
      this.el.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      this.el.style.opacity = '1';
    });
  }

  update(x, y) {
    this.el.style.setProperty('--cursor-x', x + 'px');
    this.el.style.setProperty('--cursor-y', y + 'px');
    this.el.style.opacity = '1';
  }
}

// Initialize effects when DOM is ready
let particleSystem = null;
let cursorLighting = null;

function initEffects() {
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    particleSystem = new ParticleSystem(canvas);
  }
  cursorLighting = new CursorLighting();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEffects);
} else {
  initEffects();
}
