export class XPOrb {
    constructor(x, y, amount) {
        this.x = x;
        this.y = y;
        this.amount = amount;
        this.alive = true;
        this.onGround = true;
        this.absorbed = false;
        this.size = 4 + Math.min(amount, 7);
        this.speed = 400;
        this.spawnTimer = 0;
        this.spawnDelay = 0.3;
        this.groundTimer = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.pulseTimer = 0;
        this.glowIntensity = 0;
        this.trail = [];
        this.trailTimer = 0;
        this.scale = 0;
    }

    update(deltaTime, playerX, playerY, pickupRadius) {
        if (!this.alive) return;

        this.pulseTimer += deltaTime;

        if (this.spawnTimer < this.spawnDelay) {
            this.spawnTimer += deltaTime;
            this.scale = Math.min(this.spawnTimer / this.spawnDelay, 1);
            return;
        }

        this.scale = 1;

        if (this.onGround) {
            this.groundTimer += deltaTime;
            this.x += Math.sin(this.groundTimer * 2 + this.bobOffset) * 0.5;
            this.glowIntensity = 0.3 + Math.sin(this.pulseTimer * 3) * 0.1;

            const dx = this.x - playerX;
            const dy = this.y - playerY;
            if (dx * dx + dy * dy < pickupRadius * pickupRadius) {
                this.onGround = false;
            }
            return;
        }

        this.glowIntensity = 0.8;

        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 12) {
            this.absorbed = true;
            this.alive = false;
            return;
        }

        const vx = (dx / dist) * this.speed;
        const vy = (dy / dist) * this.speed;
        this.x += vx * deltaTime;
        this.y += vy * deltaTime;

        this.trailTimer += deltaTime;
        if (this.trailTimer > 0.03) {
            this.trail.push({ x: this.x, y: this.y, alpha: 0.5 });
            this.trailTimer = 0;
        }

        for (let i = this.trail.length - 1; i >= 0; i--) {
            this.trail[i].alpha -= deltaTime * 4;
            if (this.trail[i].alpha <= 0) {
                this.trail.splice(i, 1);
            }
        }
    }

    render(ctx) {
        if (!this.alive) return;

        const s = this.scale;

        for (const t of this.trail) {
            ctx.globalAlpha = t.alpha * 0.3;
            ctx.fillStyle = '#4caf50';
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.5 * s, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 0.3 + this.glowIntensity * 0.4;
        ctx.fillStyle = '#66bb6a';
        ctx.beginPath();
        ctx.arc(this.x, this.y, (this.size + 4) * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#4caf50';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#c8e6c9';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.4 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
    }
}
