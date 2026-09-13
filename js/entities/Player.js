import { Entity } from './Entity.js';
import { Projectile } from './Projectile.js';

export class Player extends Entity {
    constructor(x, y) {
        super(x, y);
        this.radius = 15;
        this.collisionRadius = 15;
        this.speed = 200;
        this.hp = 50;
        this.maxHp = 50;
        this.angle = 0;

        this.shootCooldown = 0;
        this.shootRate = 1.0;
        this.projectileSpeed = 400;
        this.projectileDamage = 1;

        this.screenX = 0;
        this.screenY = 0;

        this.invulnerable = false;
        this.invulnerableTimer = 0;
        this.invulnerableDuration = 0.8;
        this.blinkTimer = 0;

        this.pierce = 0;
        this.critChance = 0;
        this.armor = 0;
        this.hpRegen = 0;
        this.thorns = 0;
        this.shieldHits = 0;
        this.chainLightning = 0;
        this.burnDamage = 0;
        this.bounce = 0;
        this.multishot = 0;
        this.coinMult = 0;
        this.pickupRadius = 80;
    }

    takeDamage(amount) {
        if (this.invulnerable) return;
        this.hp -= amount;
        this.invulnerable = true;
        this.invulnerableTimer = 0;
    }

    update(deltaTime, input, camera) {
        this.vx = 0;
        this.vy = 0;

        if (input.keys.w) this.vy -= 1;
        if (input.keys.s) this.vy += 1;
        if (input.keys.a) this.vx -= 1;
        if (input.keys.d) this.vx += 1;

        const len = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (len > 0) {
            this.vx = (this.vx / len) * this.speed;
            this.vy = (this.vy / len) * this.speed;
        }

        this.screenX = this.x - camera.x;
        this.screenY = this.y - camera.y;

        this.angle = Math.atan2(
            input.mouse.y - this.screenY,
            input.mouse.x - this.screenX
        );

        this.shootCooldown -= deltaTime;

        if (this.invulnerable) {
            this.invulnerableTimer += deltaTime;
            this.blinkTimer += deltaTime;
            if (this.invulnerableTimer >= this.invulnerableDuration) {
                this.invulnerable = false;
                this.blinkTimer = 0;
            }
        }

        super.update(deltaTime);

        const distSq = this.x * this.x + this.y * this.y;
        if (distSq > 0) {
            const maxDist = (this.mapRadius || 800) - this.radius;
            if (distSq > maxDist * maxDist) {
                const dist = Math.sqrt(distSq);
                this.x = (this.x / dist) * maxDist;
                this.y = (this.y / dist) * maxDist;
            }
        }
    }

    tryShoot(input) {
        if (this.shootCooldown > 0) return null;
        if (!input.mouse.down) return null;

        this.shootCooldown = this.shootRate;

        const count = 1 + (this.multishot || 0);
        const spread = 0.15;
        const baseAngle = this.angle;

        if (count === 1) {
            return [new Projectile(
                this.x + Math.cos(baseAngle) * (this.radius + 5),
                this.y + Math.sin(baseAngle) * (this.radius + 5),
                baseAngle,
                this.projectileSpeed,
                this.projectileDamage
            )];
        }

        const projectiles = [];
        for (let i = 0; i < count; i++) {
            const offset = (i - (count - 1) / 2) * spread;
            projectiles.push(new Projectile(
                this.x + Math.cos(baseAngle + offset) * (this.radius + 5),
                this.y + Math.sin(baseAngle + offset) * (this.radius + 5),
                baseAngle + offset,
                this.projectileSpeed,
                this.projectileDamage
            ));
        }
        return projectiles;
    }

    render(ctx) {
        if (this.invulnerable && Math.sin(this.blinkTimer * 20) > 0) {
            return;
        }

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = '#4fc3f7';
        ctx.strokeStyle = '#81d4fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 8, this.angle - 0.4, this.angle + 0.4);
        ctx.stroke();

        ctx.restore();
    }
}