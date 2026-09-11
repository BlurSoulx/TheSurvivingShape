import { Entity } from './Entity.js';

export class Projectile extends Entity {
    constructor(x, y, angle, speed, damage) {
        super(x, y);
        this.radius = 4;
        this.collisionRadius = 4;
        this.speed = speed;
        this.damage = damage;
        this.maxDistance = 1500;
        this.distanceTraveled = 0;
        this.trail = new Array(8);
        this.trailStart = 0;
        this.trailCount = 0;

        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update(deltaTime) {
        if (this.trailCount < this.trail.length) {
            this.trail[this.trailCount] = { x: this.x, y: this.y };
            this.trailCount++;
        } else {
            this.trail[this.trailStart] = { x: this.x, y: this.y };
            this.trailStart = (this.trailStart + 1) % this.trail.length;
        }

        const prevX = this.x;
        const prevY = this.y;

        super.update(deltaTime);

        const dx = this.x - prevX;
        const dy = this.y - prevY;
        this.distanceTraveled += Math.sqrt(dx * dx + dy * dy);

        if (this.distanceTraveled >= this.maxDistance) {
            this.alive = false;
        }
    }

    renderTrail(ctx) {
        if (this.trailCount < 2) return;

        for (let i = 0; i < this.trailCount; i++) {
            const idx = (this.trailStart + i) % this.trail.length;
            const alpha = (i / this.trailCount) * 0.5;
            const size = (i / this.trailCount) * this.radius * 0.8;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ffee58';
            ctx.beginPath();
            ctx.arc(this.trail[idx].x, this.trail[idx].y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    render(ctx) {
        ctx.fillStyle = '#ffee58';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}
