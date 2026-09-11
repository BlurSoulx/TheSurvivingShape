import { Turret } from '../entities/Turret.js';
import { Wall } from '../entities/Wall.js';
import { Shield } from '../entities/Shield.js';
import { Generator } from '../entities/Generator.js';
import { STRUCTURES } from '../data/structures.js';

export class BaseDefense {
    constructor() {
        this.turrets = [];
        this.walls = [];
        this.shield = null;
        this.generator = null;
        this.allStructures = [];
    }

    canPlace(type, x, y, baseX, baseY) {
        const config = STRUCTURES[type];
        if (!config) return false;

        if (type === 'turret' && this.turrets.length >= config.maxCount) return false;
        if (type === 'wall' && this.walls.length >= config.maxCount) return false;
        if (type === 'shield' && this.shield) return false;
        if (type === 'generator' && this.generator) return false;

        const dx = x - baseX;
        const dy = y - baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 250) return false;

        return true;
    }

    place(type, x, y, level = 0, rotation = 0) {
        let structure;
        switch (type) {
            case 'turret':
                structure = new Turret(x, y, level);
                this.turrets.push(structure);
                break;
            case 'wall':
                structure = new Wall(x, y, level, rotation);
                this.walls.push(structure);
                break;
            case 'shield':
                structure = new Shield(x, y, level);
                this.shield = structure;
                break;
            case 'generator':
                structure = new Generator(x, y, level);
                this.generator = structure;
                break;
        }
        if (structure) {
            this.allStructures.push(structure);
        }
        return structure;
    }

    createStructure(type, x, y, level = 0, rotation = 0) {
        return this.place(type, x, y, level, rotation);
    }

    hasDamagedWalls() {
        return this.walls.some(w => w.alive && w.hp < w.maxHp);
    }

    repairAllWalls() {
        for (const wall of this.walls) {
            if (wall.alive) wall.repair();
        }
    }

    hasInactiveGenerators() {
        return this.generator && this.generator.alive && !this.generator.active;
    }

    refuelAllGenerators() {
        if (this.generator && this.generator.alive) {
            this.generator.refuel();
        }
    }

    getStructureCount(type) {
        switch (type) {
            case 'turret': return this.turrets.length;
            case 'wall': return this.walls.length;
            case 'shield': return this.shield ? 1 : 0;
            case 'generator': return this.generator ? 1 : 0;
        }
        return 0;
    }

    update(deltaTime, enemies, projectiles, enemyProjectiles = []) {
        for (const turret of this.turrets) {
            if (!turret.alive) continue;
            const shot = turret.update(deltaTime, enemies);
            if (shot) {
                projectiles.push({
                    x: shot.x,
                    y: shot.y,
                    vx: Math.cos(shot.angle) * shot.speed,
                    vy: Math.sin(shot.angle) * shot.speed,
                    damage: shot.damage,
                    radius: 3,
                    alive: true,
                    distanceTraveled: 0,
                    maxDistance: 800,
                    isTurretShot: true
                });
            }
        }

        if (this.shield) {
            this.shield.update(deltaTime);
        }

        let coinsEarned = 0;
        if (this.generator) {
            const coins = this.generator.update(deltaTime);
            if (coins) {
                coinsEarned = coins;
            }
        }

        for (const wall of this.walls) {
            if (!wall.alive) continue;
            for (const enemy of enemies) {
                if (!enemy.alive) continue;
                if (wall.isCollidingWith(enemy)) {
                    const box = wall.getCollisionBox();
                    const pushX = enemy.x < box.left ? -1 : enemy.x > box.right ? 1 : 0;
                    const pushY = enemy.y < box.top ? -1 : enemy.y > box.bottom ? 1 : 0;
                    enemy.x += pushX * 2;
                    enemy.y += pushY * 2;

                    if (enemy.canDamage && enemy.canDamage()) {
                        wall.takeDamage(enemy.damage * 0.1);
                        enemy.applyDamageCooldown();
                    }
                }
            }
        }

        this.turrets = this.turrets.filter(t => t.alive);
        this.walls = this.walls.filter(w => w.alive);
        if (this.shield && !this.shield.alive) this.shield = null;

        for (const p of enemyProjectiles) {
            if (!p.alive) continue;
            for (const turret of this.turrets) {
                if (!turret.alive) continue;
                const dx = p.x - turret.x;
                const dy = p.y - turret.y;
                const rSum = (p.radius || 3) + turret.collisionRadius;
                if (dx * dx + dy * dy < rSum * rSum) {
                    turret.takeDamage(p.damage);
                    p.alive = false;
                    break;
                }
            }
        }

        this.allStructures = [...this.turrets, ...this.walls];
        if (this.shield && this.shield.alive) this.allStructures.push(this.shield);
        if (this.generator && this.generator.alive) this.allStructures.push(this.generator);

        return coinsEarned;
    }

    absorbDamageForBase(damage) {
        if (this.shield && this.shield.alive) {
            return this.shield.absorbDamage(damage);
        }
        return damage;
    }

    render(ctx) {
        for (const wall of this.walls) {
            wall.render(ctx);
        }
        for (const turret of this.turrets) {
            turret.render(ctx);
        }
        if (this.shield) {
            this.shield.render(ctx);
        }
        if (this.generator) {
            this.generator.render(ctx);
        }
    }

    renderPlacementPreview(ctx, type, x, y, isValid) {
        const config = STRUCTURES[type];
        const color = isValid ? 'rgba(76, 175, 80, 0.5)' : 'rgba(244, 67, 54, 0.5)';
        const strokeColor = isValid ? '#4caf50' : '#f44336';

        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = color;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;

        if (type === 'turret') {
            ctx.beginPath();
            ctx.arc(x, y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.globalAlpha = 0.15;
            ctx.beginPath();
            ctx.arc(x, y, config.levels[0].range, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'wall') {
            ctx.fillRect(x - 30, y - 7, 60, 14);
            ctx.strokeRect(x - 30, y - 7, 60, 14);
        } else if (type === 'shield') {
            ctx.beginPath();
            ctx.arc(x, y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (type === 'generator') {
            ctx.beginPath();
            ctx.arc(x, y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }
}
