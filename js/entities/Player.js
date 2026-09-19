import { Entity } from './Entity.js';
import { Projectile } from '../entities/Projectile.js';
import { getWeaponStats } from '../data/weapons.js';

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
        this.currentWeapon = 'pistol';
        this.weaponLevel = 1;

        this.screenX = 0;
        this.screenY = 0;

        this.invulnerable = false;
        this.invulnerableTimer = 0;
        this.invulnerableDuration = 0.8;
        this.blinkTimer = 0;

        this.bracketA = 0;
        this.bracketB = 0;
        this.bracketC = 0;

        this.critChance = 0;
        this.critDamage = 2;
        this.armor = 0;
        this.hpRegen = 0;
        this.thorns = 0;
        this.shieldHits = 0;
        this.chainLightning = 0;
        this.burnDamage = 0;
        this.bounce = 0;
        this.pickupRadius = 80;

        this.attackRange = 500;
        this.lifesteal = 0;
        this.soulsOnKill = 0;
        this.frostNova = false;
        this.frostNovaTimer = 0;
        this.deathSpiral = false;
        this.holyShield = false;
        this.holyShieldTimer = 0;
        this.holyShieldActive = false;
        this.blackHole = false;
        this.phoenixWings = false;
        this.phoenixWingsUsed = false;
        this.megaCoins = false;
        this.pulseTimer = 0;
    }

    getWeaponStats() {
        return getWeaponStats(this.currentWeapon, this.weaponLevel);
    }

    getEffectiveDamage() {
        const ws = this.getWeaponStats();
        const baseDmg = ws.damage;
        const bracketA = 1 + this.bracketA;
        const bracketB = 1 + this.bracketB;
        const bracketC = 1 + this.bracketC;
        return baseDmg * bracketA * bracketB * bracketC;
    }

    getFireRate() {
        const ws = this.getWeaponStats();
        return ws.fireRate;
    }

    getProjectileSpeed() {
        const ws = this.getWeaponStats();
        return ws.speed;
    }

    getProjectileCount() {
        const ws = this.getWeaponStats();
        return ws.projectiles + Math.floor(this.weaponLevel / 2);
    }

    getSpread() {
        const ws = this.getWeaponStats();
        return ws.spread;
    }

    takeDamage(amount) {
        if (this.invulnerable) return;

        if (this.holyShieldActive) {
            this.holyShieldActive = false;
            return;
        }

        let dmg = amount;
        if (this.armor > 0) {
            dmg = Math.max(1, dmg - this.armor);
        }

        this.hp -= dmg;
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

        this.mouseWorldX = input.mouse.x + camera.x;
        this.mouseWorldY = input.mouse.y + camera.y;

        const mdx = this.mouseWorldX - this.x;
        const mdy = this.mouseWorldY - this.y;
        this.angle = Math.atan2(mdy, mdx);

        this.shootCooldown -= deltaTime;

        if (this.invulnerable) {
            this.invulnerableTimer += deltaTime;
            this.blinkTimer += deltaTime;
            if (this.invulnerableTimer >= this.invulnerableDuration) {
                this.invulnerable = false;
                this.blinkTimer = 0;
            }
        }

        if (this.holyShield && !this.holyShieldActive) {
            this.holyShieldTimer += deltaTime;
            if (this.holyShieldTimer >= 10) {
                this.holyShieldActive = true;
                this.holyShieldTimer = 0;
            }
        }

        if (this.frostNova) {
            this.frostNovaTimer += deltaTime;
        }

        this.pulseTimer += deltaTime;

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

    autoShoot(enemies) {
        if (this.shootCooldown > 0) return null;

        let hasTarget = false;
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            if (dx * dx + dy * dy < this.attackRange * this.attackRange) {
                hasTarget = true;
                break;
            }
        }
        if (!hasTarget) return null;

        this.shootCooldown = this.getFireRate();

        const baseAngle = this.angle;
        const count = this.getProjectileCount();
        const spread = this.getSpread();
        const dmg = this.getEffectiveDamage();
        const speed = this.getProjectileSpeed();

        if (count === 1) {
            return [new Projectile(
                this.x + Math.cos(baseAngle) * (this.radius + 5),
                this.y + Math.sin(baseAngle) * (this.radius + 5),
                baseAngle,
                speed,
                dmg
            )];
        }

        const projectiles = [];
        for (let i = 0; i < count; i++) {
            const offset = (i - (count - 1) / 2) * spread;
            projectiles.push(new Projectile(
                this.x + Math.cos(baseAngle + offset) * (this.radius + 5),
                this.y + Math.sin(baseAngle + offset) * (this.radius + 5),
                baseAngle + offset,
                speed,
                dmg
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

        if (this.holyShieldActive) {
            ctx.globalAlpha = 0.3 + Math.sin(this.pulseTimer * 4) * 0.1;
            ctx.fillStyle = '#ffc107';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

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