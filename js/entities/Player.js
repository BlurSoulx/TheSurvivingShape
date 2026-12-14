import { Entity } from './Entity.js';
import { Projectile } from '../entities/Projectile.js';
import { getWeaponStats } from '../data/weapons.js';
import { CHARACTERS } from '../data/characters.js';

export class Player extends Entity {
    constructor(x, y, characterId = 'gunner') {
        super(x, y);
        this.characterId = characterId;
        const ch = CHARACTERS[characterId] || CHARACTERS.gunner;
        this.charColor = ch.color;
        this.charStroke = ch.strokeColor;
        this.charShape = ch.shape;
        this.charDamageMult = ch.stats.damageMult || 1;
        this.radius = ch.shape === 'diamond' ? 16 : 15;
        this.collisionRadius = 15;
        this.speed = ch.stats.speed || 200;
        this.hp = ch.stats.hp || 50;
        this.maxHp = ch.stats.hp || 50;
        this.attackRange = ch.stats.attackRange || 500;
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
        this.armor = ch.stats.armor || 0;
        this.hpRegen = 0;
        this.thorns = 0;
        this.shieldHits = 0;
        this.chainLightning = 0;
        this.burnDamage = 0;
        this.bounce = ch.stats.bounce || 0;
        this.pickupRadius = 80;

        this.lifesteal = ch.stats.lifesteal || 0;
        this.soulsOnKill = 0;
        this.pierce = ch.stats.pierce || 0;
        this.multishot = 0;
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
        this.squashX = 1;
        this.squashY = 1;
        this.squashTimer = 0;
        this.trail = [];
        this.trailTimer = 0;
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
        return baseDmg * bracketA * bracketB * bracketC * (this.charDamageMult || 1);
    }

    applyCharacter(characterId) {
        const ch = CHARACTERS[characterId] || CHARACTERS.gunner;
        this.characterId = characterId;
        this.charColor = ch.color;
        this.charStroke = ch.strokeColor;
        this.charShape = ch.shape;
        this.charDamageMult = ch.stats.damageMult || 1;
        this.speed = ch.stats.speed || 200;
        this.maxHp = ch.stats.hp || 50;
        this.hp = this.maxHp;
        this.attackRange = ch.stats.attackRange || 500;
        this.armor = ch.stats.armor || this.armor;
        this.pierce = ch.stats.pierce || 0;
        this.bounce = ch.stats.bounce || 0;
        this.lifesteal = ch.stats.lifesteal || 0;
        this.radius = ch.shape === 'diamond' ? 16 : 15;
        this.collisionRadius = 15;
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

        if (this.squashTimer > 0) {
            this.squashTimer -= deltaTime;
            const t = this.squashTimer / 0.1;
            this.squashX = 1 - 0.12 * t * Math.sin(t * Math.PI * 2);
            this.squashY = 1 + 0.12 * t * Math.sin(t * Math.PI * 2);
            if (this.squashTimer <= 0) { this.squashX = 1; this.squashY = 1; }
        }

        const isMoving = this.vx !== 0 || this.vy !== 0;
        if (isMoving) {
            this.trailTimer += deltaTime;
            if (this.trailTimer > 0.04) {
                this.trail.push({ x: this.x, y: this.y, alpha: 0.35 });
                this.trailTimer = 0;
            }
        } else {
            this.trailTimer = 0;
        }
        for (let i = this.trail.length - 1; i >= 0; i--) {
            this.trail[i].alpha -= deltaTime * 2.5;
            if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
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
        this.squashTimer = 0.1;
        this.squashX = 0.88;
        this.squashY = 1.12;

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

        for (const t of this.trail) {
            ctx.globalAlpha = t.alpha * 0.3;
            ctx.fillStyle = '#4fc3f7';
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.squashX, this.squashY);

        if (this.holyShieldActive) {
            ctx.globalAlpha = 0.3 + Math.sin(this.pulseTimer * 4) * 0.1;
            ctx.fillStyle = '#ffc107';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        ctx.fillStyle = this.charColor || '#4fc3f7';
        ctx.strokeStyle = this.charStroke || '#81d4fa';
        ctx.lineWidth = 2;
        if (this.charShape === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -this.radius); ctx.lineTo(this.radius, 0); ctx.lineTo(0, this.radius); ctx.lineTo(-this.radius, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        if (this.charShape === 'diamond') {
            const len = 0.5;
            ctx.beginPath();
            const ax = Math.cos(this.angle) * (this.radius + 6);
            const ay = Math.sin(this.angle) * (this.radius + 6);
            ctx.moveTo(ax - Math.cos(this.angle + Math.PI/2) * 6, ay - Math.sin(this.angle + Math.PI/2) * 6);
            ctx.lineTo(ax + Math.cos(this.angle + Math.PI/2) * 6, ay + Math.sin(this.angle + Math.PI/2) * 6);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, this.angle - 0.4, this.angle + 0.4);
            ctx.stroke();
        }

        ctx.restore();
    }
}