import { Entity } from './Entity.js';
import { ShapeRenderer } from '../rendering/ShapeRenderer.js';

export class Enemy extends Entity {
    constructor(x, y, config) {
        super(x, y);
        this.config = config;
        this.radius = config.size;
        this.collisionRadius = config.size;
        this.hp = config.hp;
        this.maxHp = config.hp;
        this.speed = config.speed;
        this.damage = config.damage;
        this.color = config.color;
        this.strokeColor = config.strokeColor;
        this.reward = config.reward;
        this.attackType = config.attackType;
        this.canShoot = config.canShoot || false;
        this.shootCooldown = config.shootCooldown || 0;
        this.shootTimer = 0;
        this.projectileSpeed = config.projectileSpeed || 0;
        this.preferredDistance = config.preferredDistance || 0;
        this.damageCooldown = 0;
        this.isBrilliant = false;
        this.brilliantTimer = 0;
        this.burnDamage = 0;
        this.burnDuration = 0;
        this.burnTimer = 0;
        this.burnTickTimer = 0;
        this.chainHit = false;
        this.xpValue = config.xpValue || config.reward?.fragments || 1;
        this.spawnTimer = 0;
        this.spawnDuration = 0.4;
        this.spawnScale = 0;
        this.spawnAlpha = 0;
        this.hitFlash = 0;
        this.knockX = 0;
        this.knockY = 0;
        this.squashX = 1;
        this.squashY = 1;
        this.squashTimer = 0;
    }

    update(deltaTime, targetX, targetY, targetRadius = 0) {
        if (this.spawnTimer < this.spawnDuration) {
            this.spawnTimer += deltaTime;
            const t = Math.min(this.spawnTimer / this.spawnDuration, 1);
            this.spawnScale = this._easeOutBack(t);
            this.spawnAlpha = t;
        } else {
            this.spawnScale = 1;
            this.spawnAlpha = 1;
        }

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = this.collisionRadius + targetRadius;

        if (dist > minDist) {
            if (this.attackType === 'ranged' && dist < this.preferredDistance) {
                if (dist > 0) {
                    this.vx = -(dx / dist) * this.speed;
                    this.vy = -(dy / dist) * this.speed;
                }
            } else if (dist > 0) {
                this.vx = (dx / dist) * this.speed;
                this.vy = (dy / dist) * this.speed;
            }
        } else {
            this.vx = 0;
            this.vy = 0;
        }

        if (this.hitFlash > 0) this.hitFlash -= deltaTime;
        if (this.squashTimer > 0) {
            this.squashTimer -= deltaTime;
            const t = this.squashTimer / 0.12;
            this.squashX = 1 + (0.25 * t * Math.sin(t * Math.PI * 3));
            this.squashY = 1 - (0.25 * t * Math.sin(t * Math.PI * 3));
            if (this.squashTimer <= 0) { this.squashX = 1; this.squashY = 1; }
        }
        if (Math.abs(this.knockX) > 0.1 || Math.abs(this.knockY) > 0.1) {
            this.x += this.knockX * deltaTime;
            this.y += this.knockY * deltaTime;
            this.knockX *= 0.85;
            this.knockY *= 0.85;
        } else {
            this.knockX = 0;
            this.knockY = 0;
        }

        if (this.damageCooldown > 0) {
            this.damageCooldown -= deltaTime;
        }

        if (this.burnDuration > 0) {
            this.burnTimer += deltaTime;
            this.burnTickTimer += deltaTime;
            if (this.burnTickTimer >= 1.0) {
                this.takeDamage(this.burnDamage);
                this.burnTickTimer -= 1.0;
            }
            if (this.burnTimer >= this.burnDuration) {
                this.burnDuration = 0;
                this.burnDamage = 0;
            }
        }

        if (this.canShoot) {
            this.shootTimer += deltaTime;
        }

        super.update(deltaTime);
    }

    tryShoot(targetX, targetY) {
        if (!this.canShoot) return null;
        if (this.shootTimer < this.shootCooldown) return null;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 400) return null;

        this.shootTimer = 0;
        const angle = Math.atan2(dy, dx);

        return {
            x: this.x + Math.cos(angle) * (this.radius + 5),
            y: this.y + Math.sin(angle) * (this.radius + 5),
            angle: angle,
            speed: this.projectileSpeed,
            damage: Math.round(this.damage * 0.5)
        };
    }

    render(ctx) {
        const s = this.radius * this.spawnScale;

        ctx.save();
        ctx.globalAlpha = this.spawnAlpha;
        ctx.translate(this.x, this.y);
        ctx.scale(this.squashX, this.squashY);

        if (this.spawnTimer < this.spawnDuration) {
            const ringT = this.spawnTimer / this.spawnDuration;
            const ringR = this.radius * (1.6 - ringT * 1.1);
            ctx.globalAlpha = (1 - ringT) * 0.4;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = this.spawnAlpha;
        }

        if (this.isBrilliant) {
            this.brilliantTimer += 0.05;
            ctx.shadowColor = '#ffc107';
            ctx.shadowBlur = 16 + Math.sin(this.brilliantTimer) * 8;
        }

        if (this.config.shape === 'star') {
            ShapeRenderer.drawStar(ctx, 0, 0, s, s * 0.5, this.config.points);
        } else if (this.config.shape === 'diamond') {
            ShapeRenderer.drawDiamond(ctx, 0, 0, s);
        } else if (this.config.sides === 3) {
            ShapeRenderer.drawPolygon(ctx, 0, 0, s, 3, -Math.PI / 2);
        } else if (this.config.sides === 4) {
            ShapeRenderer.drawPolygon(ctx, 0, 0, s, 4, Math.PI / 4);
        } else {
            ShapeRenderer.drawPolygon(ctx, 0, 0, s, this.config.sides);
        }

        if (this.isBrilliant) {
            ShapeRenderer.fillAndStroke(ctx, '#ffc107', '#fff176');
        } else {
            ShapeRenderer.fillAndStroke(ctx, this.color, this.strokeColor);
        }

        if (this.hitFlash > 0) {
            ctx.globalAlpha = this.hitFlash / 0.08 * 0.7;
            ShapeRenderer.fillAndStroke(ctx, '#fff', '#fff');
        }

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        ctx.restore();

        if (this.hp < this.maxHp) {
            const barWidth = s * 2;
            const barHeight = 3;
            const barX = this.x - barWidth / 2;
            const barY = this.y - s - 8;

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            const hpPercent = this.hp / this.maxHp;
            ctx.fillStyle = this.isBrilliant ? '#ffc107' : '#f44336';
            ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
        }
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.squashTimer = 0.12;
        this.squashX = 1.25;
        this.squashY = 0.75;
        if (this.hp <= 0) {
            this.alive = false;
        }
    }

    canDamage() {
        return this.damageCooldown <= 0;
    }

    applyDamageCooldown(cooldown = 0.5) {
        this.damageCooldown = cooldown;
    }

    _easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
}