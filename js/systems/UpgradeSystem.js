import { UPGRADES } from '../data/upgrades.js';

export class UpgradeSystem {
    constructor() {
        this.upgradeLevels = {};
        this.pendingUpgrades = [];
        this.isShowingUpgrades = false;
        this.playerLevel = 1;
        this.xp = 0;
        this.xpToNext = 50;
    }

    addXp(amount) {
        this.xp += amount;
        if (this.xp >= this.xpToNext) {
            this.xp = this.xpToNext;
        }
    }

    showUpgradeOptions() {
        if (this.xp < this.xpToNext) return;

        this.xp = 0;
        this.xpToNext = Math.floor(this.xpToNext * 1.3);
        this.playerLevel++;

        const available = UPGRADES.filter(u => {
            const level = this.upgradeLevels[u.id] || 0;
            return level < u.maxLevel;
        });

        const shuffled = [...available].sort(() => Math.random() - 0.5);
        this.pendingUpgrades = shuffled.slice(0, 3);
        this.isShowingUpgrades = true;
    }

    selectUpgrade(upgradeId) {
        const upgrade = UPGRADES.find(u => u.id === upgradeId);
        if (!upgrade) return null;

        const level = this.upgradeLevels[upgrade.id] || 0;
        if (level >= upgrade.maxLevel) return null;

        this.upgradeLevels[upgrade.id] = level + 1;
        this.isShowingUpgrades = false;
        this.pendingUpgrades = [];

        return upgrade;
    }

    getLevel(upgradeId) {
        return this.upgradeLevels[upgradeId] || 0;
    }
}