import { Entity } from './Entity.js';
import { STRUCTURES } from '../data/structures.js';

export class Turret extends Entity {
    constructor(x, y, level = 0) {
        super(x, y);
        this.type = 'turret';
        this.level = level;
        this.config = STRUCTURES.turret.levels[level];
        this.radius = STRUCTURES.turret.size;
        this.collisionRadius = STRUCTURES.turret.size;
        this.hp = this.config.hp;
        this.maxHp = this.config.hp;
        this.damage = this.config.damage;
        this.fireRate = this.config.fireRate;
        this.range = this.config.range;
        this.shootTimer = 0;
        this.alive = true;
    }

    update(deltaTime, enemies) {
        this.shootTimer += deltaTime;

        if (this.shootTimer >= 1 / this.fireRate) {
            const target = this.findTarget(enemies);
            if (target) {
                this.shootTimer = 0;
                const angle = Math.atan2(target.y - this.y, target.x - this.x);
                return {
                    x: this.x + Math.cos(angle) * (this.radius + 4),
                    y: this.y + Math.sin(angle) * (this.radius + 4),
                    angle: angle,
                    speed: 500,
                    damage: this.damage
                };
            }
        }
        return null;
    }

    findTarget(enemies) {
        let closest = null;
        let closestDist = this.range;
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < closestDist) {
                closestDist = dist;
                closest = enemy;
            }
        }
        return closest;
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.alive = false;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = '#1a1a2e';
        ctx.strokeStyle = STRUCTURES.turret.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = STRUCTURES.turret.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, this.range, 0, Math.PI * 2);
        ctx.globalAlpha = 0.1;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.restore();

        if (this.hp < this.maxHp) {
            const barWidth = this.radius * 2;
            const barHeight = 3;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.radius - 8;

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            const hpPercent = this.hp / this.maxHp;
            ctx.fillStyle = '#4caf50';
            ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
        }
    }
}
