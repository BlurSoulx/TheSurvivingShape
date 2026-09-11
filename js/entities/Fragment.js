import { Entity } from './Entity.js';
import { ShapeRenderer } from '../rendering/ShapeRenderer.js';

export class Fragment extends Entity {
    constructor(x, y, config) {
        super(x, y);
        this.config = config;
        this.radius = 6;
        this.collisionRadius = 6;
        this.color = config.color;
        this.shape = config.shape;
        this.sides = config.sides;
        this.points = config.points;
        this.lifetime = 0;
        this.maxLifetime = 30;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.baseY = y;
    }

    update(deltaTime, playerX, playerY) {
        this.lifetime += deltaTime;
        if (this.lifetime >= this.maxLifetime) {
            this.alive = false;
            return;
        }

        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 80) {
            const speed = Math.min(800 * (this.lifetime / 0.5), 400);
            this.x += (dx / dist) * speed * deltaTime;
            this.y += (dy / dist) * speed * deltaTime;
        }

        this.baseY = this.y + Math.sin(this.lifetime * 3 + this.bobOffset) * 2;

        super.update(deltaTime);
    }

    render(ctx) {
        const s = this.radius;

        ctx.save();
        ctx.translate(this.x, this.baseY);

        if (this.shape === 'star') {
            ShapeRenderer.drawStar(ctx, 0, 0, s, s * 0.5, this.points);
        } else if (this.shape === 'diamond') {
            ShapeRenderer.drawDiamond(ctx, 0, 0, s);
        } else {
            ShapeRenderer.drawPolygon(ctx, 0, 0, s, this.sides);
        }

        ShapeRenderer.fillAndStroke(ctx, this.color, this.color, 1);

        ctx.restore();
    }

    canCollect(playerX, playerY) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        return Math.sqrt(dx * dx + dy * dy) < 25;
    }
}