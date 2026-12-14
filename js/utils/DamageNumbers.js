export class DamageNumbers {
    constructor(maxNumbers = 100) {
        this.pool = new Array(maxNumbers);
        this.activeCount = 0;
        for (let i = 0; i < maxNumbers; i++) {
            this.pool[i] = { active: false, x: 0, y: 0, amount: 0, color: '', alpha: 0, vy: 0, timer: 0, duration: 0 };
        }
    }

    add(x, y, amount, color = '#fff', prefix = '') {
        const n = this._getFromPool();
        if (!n) return;
        const isCrit = prefix === 'CRIT!';
        n.x = x;
        n.y = y;
        n.amount = Math.round(amount);
        n.color = color;
        n.prefix = prefix;
        n.alpha = 1;
        n.vy = isCrit ? -80 : -60;
        n.timer = 0;
        n.duration = isCrit ? 1.0 : 0.8;
        n.scale = isCrit ? 1.5 : 1.0;
        n.isCrit = isCrit;
        n.active = true;
    }

    _getFromPool() {
        for (let i = 0; i < this.pool.length; i++) {
            if (!this.pool[i].active) return this.pool[i];
        }
        return null;
    }

    update(deltaTime) {
        for (let i = 0; i < this.pool.length; i++) {
            const n = this.pool[i];
            if (!n.active) continue;
            n.timer += deltaTime;
            n.y += n.vy * deltaTime;
            n.vy *= 0.95;
            n.alpha = 1 - (n.timer / n.duration);
            if (n.isCrit) {
                const t = Math.min(n.timer / 0.25, 1);
                n.scale = 1.5 - t * 0.5;
            }
            if (n.timer >= n.duration) {
                n.active = false;
            }
        }
    }

    render(ctx) {
        ctx.textAlign = 'center';
        for (let i = 0; i < this.pool.length; i++) {
            const n = this.pool[i];
            if (!n.active) continue;
            ctx.save();
            ctx.globalAlpha = n.alpha;
            ctx.translate(n.x, n.y);
            ctx.scale(n.scale || 1, n.scale || 1);
            if (n.isCrit) {
                ctx.font = '900 20px sans-serif';
                ctx.strokeStyle = 'rgba(0,0,0,0.6)';
                ctx.lineWidth = 4;
                ctx.strokeText(n.prefix + ' ' + n.amount, 0, 0);
            } else {
                ctx.font = 'bold 14px sans-serif';
            }
            ctx.fillStyle = n.color;
            ctx.fillText(n.prefix + (n.isCrit ? ' ' : '') + n.amount, 0, 0);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }
}
