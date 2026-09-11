import { Entity } from './Entity.js';

export class EnemyProjectile extends Entity {
    constructor(x, y, angle, speed, damage) {
        super(x, y);
        this.radius = 5;
        this.collisionRadius = 5;
        this.speed = speed;
        this.damage = damage;
        this.maxDistance = 600;
        this.distanceTraveled = 0;

        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update(deltaTime) {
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

    render(ctx) {
        ctx.fillStyle = '#ff5252';
        ctx.shadowColor = '#ff5252';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}