import { ShapeRenderer } from '../rendering/ShapeRenderer.js';

export class Fragment {
    constructor(x, y, targetX, targetY, color, shape, sides) {
        this.x = x;
        this.y = y;
        this.groundX = x;
        this.groundY = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.color = color || '#4fc3f7';
        this.shape = shape || 'polygon';
        this.sides = sides || 4;
        this.speed = 300;
        this.alive = true;
        this.onGround = true;
        this.pickedUp = false;
        this.size = 5;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 6;
        this.trail = [];
        this.trailTimer = 0;
        this.groundTimer = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.pulseTimer = 0;
    }

    update(deltaTime) {
        if (!this.alive) return;

        this.groundTimer += deltaTime;
        this.rotation += this.rotSpeed * 0.3 * deltaTime;

        if (this.onGround) {
            this.x = this.groundX + Math.sin(this.groundTimer * 2 + this.bobOffset) * 2;
            this.y = this.groundY + Math.cos(this.groundTimer * 3 + this.bobOffset) * 1.5;
            this.pulseTimer += deltaTime;
            return;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 15) {
            this.alive = false;
            return;
        }

        const vx = (dx / dist) * this.speed;
        const vy = (dy / dist) * this.speed;
        this.x += vx * deltaTime;
        this.y += vy * deltaTime;
        this.rotation += this.rotSpeed * deltaTime;

        this.trailTimer += deltaTime;
        if (this.trailTimer > 0.02) {
            this.trail.push({ x: this.x, y: this.y, alpha: 0.6, rotation: this.rotation });
            this.trailTimer = 0;
        }

        for (let i = this.trail.length - 1; i >= 0; i--) {
            this.trail[i].alpha -= deltaTime * 3;
            if (this.trail[i].alpha <= 0) {
                this.trail.splice(i, 1);
            }
        }
    }

    checkPickup(playerX, playerY, pickupRadius) {
        if (!this.onGround || this.pickedUp) return false;
        const dx = this.x - playerX;
        const dy = this.y - playerY;
        return dx * dx + dy * dy < pickupRadius * pickupRadius;
    }

    pickup() {
        this.onGround = false;
        this.pickedUp = true;
    }

    render(ctx) {
        if (this.onGround) {
            ctx.globalAlpha = 0.6 + Math.sin(this.pulseTimer * 3) * 0.2;
        }

        for (const t of this.trail) {
            ctx.globalAlpha = t.alpha * 0.3;
            ctx.fillStyle = this.color;
            this._drawShape(ctx, t.x, t.y, this.size * 0.7, t.rotation);
            ctx.fill();
        }

        ctx.globalAlpha = this.onGround ? (0.7 + Math.sin(this.pulseTimer * 3) * 0.3) : 1;
        ctx.fillStyle = this.color;
        this._drawShape(ctx, this.x, this.y, this.size, this.rotation);
        ctx.fill();

        if (this.onGround) {
            ctx.globalAlpha = 0.4;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 3 + Math.sin(this.pulseTimer * 2) * 2, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    }

    _drawShape(ctx, x, y, r, rot) {
        if (this.shape === 'diamond') {
            ShapeRenderer.drawDiamond(ctx, x, y, r);
        } else if (this.shape === 'star') {
            ShapeRenderer.drawStar(ctx, x, y, r, r * 0.4, 5, rot);
        } else {
            ShapeRenderer.drawPolygon(ctx, x, y, r, this.sides, rot);
        }
    }
}
