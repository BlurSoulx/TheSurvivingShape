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
        n.x = x;
        n.y = y;
        n.amount = Math.round(amount);
        n.color = color;
        n.prefix = prefix;
        n.alpha = 1;
        n.vy = -60;
        n.timer = 0;
        n.duration = 0.8;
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
            if (n.timer >= n.duration) {
                n.active = false;
            }
        }
    }

    render(ctx) {
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        for (let i = 0; i < this.pool.length; i++) {
            const n = this.pool[i];
            if (!n.active) continue;
            ctx.globalAlpha = n.alpha;
            ctx.fillStyle = n.color;
            ctx.fillText(n.prefix + n.amount, n.x, n.y);
        }
        ctx.globalAlpha = 1;
    }
}
