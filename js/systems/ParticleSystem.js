export class ParticleSystem {
    constructor(maxParticles = 500) {
        this.pool = new Array(maxParticles);
        this.activeCount = 0;
        for (let i = 0; i < maxParticles; i++) {
            this.pool[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, radius: 0, color: '', alpha: 0, life: 0, timer: 0 };
        }
    }

    emit(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            const p = this._getFromPool();
            if (!p) break;
            const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
            const speed = 50 + Math.random() * 100;
            p.x = x;
            p.y = y;
            p.vx = Math.cos(angle) * speed;
            p.vy = Math.sin(angle) * speed;
            p.radius = 2 + Math.random() * 3;
            p.color = color;
            p.alpha = 1;
            p.life = 0.3 + Math.random() * 0.3;
            p.timer = 0;
            p.active = true;
        }
    }

    emitCone(x, y, color, count, angle, spread) {
        for (let i = 0; i < count; i++) {
            const p = this._getFromPool();
            if (!p) break;
            const a = angle + (Math.random() - 0.5) * spread;
            const speed = 80 + Math.random() * 90;
            p.x = x;
            p.y = y;
            p.vx = Math.cos(a) * speed;
            p.vy = Math.sin(a) * speed;
            p.radius = 2 + Math.random() * 2.5;
            p.color = color;
            p.alpha = 1;
            p.life = 0.25 + Math.random() * 0.2;
            p.timer = 0;
            p.active = true;
        }
    }

    _getFromPool() {
        for (let i = 0; i < this.pool.length; i++) {
            if (!this.pool[i].active) return this.pool[i];
        }
        return null;
    }

    update(deltaTime) {
        for (let i = 0; i < this.pool.length; i++) {
            const p = this.pool[i];
            if (!p.active) continue;
            p.timer += deltaTime;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.vx *= 0.95;
            p.vy *= 0.95;
            p.alpha = 1 - (p.timer / p.life);
            p.radius *= 0.98;
            if (p.timer >= p.life) {
                p.active = false;
            }
        }
    }

    render(ctx) {
        for (let i = 0; i < this.pool.length; i++) {
            const p = this.pool[i];
            if (!p.active) continue;
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}
