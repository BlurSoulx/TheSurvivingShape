import { ABILITIES } from '../data/abilities.js';

export class AbilitySystem {
    constructor() {
        this.unlocked = [];
        this.cooldowns = {};
    }

    unlock(abilityId) {
        if (!this.unlocked.includes(abilityId)) {
            this.unlocked.push(abilityId);
            this.cooldowns[abilityId] = 0;
        }
    }

    use(abilityId, playerX, playerY, enemies) {
        if (!this.unlocked.includes(abilityId)) return null;
        if (this.cooldowns[abilityId] > 0) return null;

        const ability = ABILITIES[abilityId];
        this.cooldowns[abilityId] = ability.cooldown;

        const hitEnemies = [];
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - playerX;
            const dy = enemy.y - playerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < ability.radius) {
                enemy.takeDamage(ability.damage);
                hitEnemies.push(enemy);
            }
        }

        return {
            x: playerX,
            y: playerY,
            radius: ability.radius,
            hitEnemies
        };
    }

    update(deltaTime) {
        for (const id in this.cooldowns) {
            if (this.cooldowns[id] > 0) {
                this.cooldowns[id] -= deltaTime;
            }
        }
    }

    isReady(abilityId) {
        return this.unlocked.includes(abilityId) && this.cooldowns[abilityId] <= 0;
    }

    getCooldown(abilityId) {
        return Math.max(0, this.cooldowns[abilityId] || 0);
    }
}