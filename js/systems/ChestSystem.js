import { CHEST_REWARDS, RARITY } from '../data/chestRewards.js';

export class Chest {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 16;
        this.alive = true;
        this.bobTimer = Math.random() * Math.PI * 2;
        this.glowTimer = 0;
    }

    update(deltaTime) {
        this.bobTimer += deltaTime * 2;
        this.glowTimer += deltaTime * 3;
    }

    render(ctx) {
        const bob = Math.sin(this.bobTimer) * 3;

        ctx.save();
        ctx.translate(this.x, this.y + bob);

        ctx.shadowColor = '#ffd54f';
        ctx.shadowBlur = 8 + Math.sin(this.glowTimer) * 4;

        ctx.fillStyle = '#8d6e34';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2, 4);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(-6, -2, 12, 4);
        ctx.fillRect(-2, -6, 4, 12);

        ctx.restore();
    }
}

export class ChestSystem {
    constructor() {
        this.chests = [];
        this.chestCost = 20;
        this.pendingReward = null;
    }

    spawnChest(x, y) {
        this.chests.push(new Chest(x, y));
    }

    getChestCount() {
        return this.chests.length;
    }

    canOpen(coins) {
        return this.chests.length > 0 && coins >= this.chestCost;
    }

    openChest() {
        if (this.chests.length === 0) return null;

        const chest = this.chests[0];
        this.chests.splice(0, 1);

        const roll = Math.random();
        let rarity;
        if (roll < RARITY.EPIC.chance) {
            rarity = 'EPIC';
        } else if (roll < RARITY.EPIC.chance + RARITY.RARE.chance) {
            rarity = 'RARE';
        } else {
            rarity = 'COMMON';
        }

        const pool = CHEST_REWARDS.filter(r => r.rarity === rarity);
        const reward = pool[Math.floor(Math.random() * pool.length)];

        this.pendingReward = { ...reward, chestX: chest.x, chestY: chest.y };
        return this.pendingReward;
    }

    consumeReward() {
        this.pendingReward = null;
    }

    update(deltaTime) {
        for (const chest of this.chests) {
            chest.update(deltaTime);
        }
    }

    render(ctx) {
        for (const chest of this.chests) {
            chest.render(ctx);
        }
    }
}
