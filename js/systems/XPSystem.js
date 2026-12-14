import { getRandomUpgrades, RARITY_COLORS, getUpgradeValue } from '../data/upgradePool.js';

export class XPSystem {
    constructor() {
        this.xp = 0;
        this.level = 0;
        this.totalXp = 0;
        this.upgrades = {};
        this.pendingUpgrades = [];
        this.isLevelingUp = false;
        this.onLevelUp = null;
        this.onUpgradeSelected = null;
    }

    getThreshold() {
        return 20 + this.level * 10;
    }

    addXp(amount) {
        this.xp += amount;
        this.totalXp += amount;

        const threshold = this.getThreshold();
        if (this.xp >= threshold) {
            this.xp -= threshold;
            this.level++;
            this._pendingLevelUp = true;
            setTimeout(() => this._tryTriggerLevelUp(), 250);
            return true;
        }
        return false;
    }

    getProgress() {
        const threshold = this.getThreshold();
        return Math.min(this.xp / threshold, 1);
    }

    _tryTriggerLevelUp() {
        if (this._shouldQueue && this._shouldQueue()) {
            this._queuedLevelUp = true;
            if (this.onLevelUp) this.onLevelUp(this.level);
            return;
        }
        this._triggerLevelUp();
    }

    _triggerLevelUp() {
        this.pendingUpgrades = getRandomUpgrades(this.upgrades, 3);
        if (this.pendingUpgrades.length === 0) {
            this._pendingLevelUp = false;
            this._queuedLevelUp = false;
            return;
        }
        this.isLevelingUp = true;
        this._pendingLevelUp = false;
        this._queuedLevelUp = false;
        if (this.onLevelUp) this.onLevelUp(this.level);
        this._showPanel();
    }

    processQueuedLevelUp() {
        if (this._queuedLevelUp) {
            this._triggerLevelUp();
        }
    }

    selectUpgrade(upgradeId) {
        const upgrade = this.pendingUpgrades.find(u => u.id === upgradeId);
        if (!upgrade) return null;

        const currentLevel = this.upgrades[upgrade.id] || 0;
        this.upgrades[upgrade.id] = currentLevel + 1;

        this.isLevelingUp = false;
        this.pendingUpgrades = [];
        this._hidePanel();

        if (this.onUpgradeSelected) {
            this.onUpgradeSelected(upgrade, currentLevel + 1);
        }
        return upgrade;
    }

    _showPanel() {
        const panel = document.getElementById('levelup-panel');
        if (!panel) return;

        const title = panel.querySelector('.levelup-title');
        if (title) title.textContent = `LEVEL UP! (Lv.${this.level})`;

        const container = panel.querySelector('.levelup-options');
        container.innerHTML = '';

        const statsPanel = document.getElementById('stats-panel');
        if (statsPanel) statsPanel.classList.add('visible');

        for (const upgrade of this.pendingUpgrades) {
            const currentLevel = this.upgrades[upgrade.id] || 0;
            const nextLevel = currentLevel + 1;
            const value = getUpgradeValue(upgrade, currentLevel);
            const color = RARITY_COLORS[upgrade.rarity];

            const card = document.createElement('div');
            card.className = 'levelup-card';
            card.dataset.upgradeId = upgrade.id;
            card.style.borderColor = color;
            card.style.setProperty('--rarity-color', color);

            let desc = upgrade.description.replace('{value}', value);
            if (upgrade.type === 'weapon') {
                desc = upgrade.description;
            }

            const levelText = upgrade.type === 'weapon' && currentLevel > 0
                ? `Lv.${currentLevel} → ${nextLevel}`
                : currentLevel > 0
                    ? `Lv.${currentLevel} → ${nextLevel}`
                    : `Lv.1 (NEW)`;

            card.innerHTML = `
                <div class="levelup-card-icon">${upgrade.icon}</div>
                <div class="levelup-card-name" style="color:${color}">${upgrade.name}</div>
                <div class="levelup-card-level">${levelText}</div>
                <div class="levelup-card-desc">${desc}</div>
                <div class="levelup-card-rarity" style="color:${color}">${upgrade.rarity.toUpperCase()}</div>
            `;

            card.addEventListener('click', () => {
                this.selectUpgrade(upgrade.id);
            });

            card.addEventListener('mouseenter', () => {
                if (this.onPreviewUpgrade) this.onPreviewUpgrade(upgrade, currentLevel);
            });

            card.addEventListener('mouseleave', () => {
                if (this.onPreviewClear) this.onPreviewClear();
            });

            container.appendChild(card);
        }

        panel.classList.remove('hidden');
    }

    _hidePanel() {
        const panel = document.getElementById('levelup-panel');
        if (panel) panel.classList.add('hidden');
        const statsPanel = document.getElementById('stats-panel');
        if (statsPanel) {
            statsPanel.classList.remove('visible');
            statsPanel.classList.remove('preview');
        }
    }

    applyUpgrade(player, upgrade) {
        const currentLevel = this.upgrades[upgrade.id];
        const value = getUpgradeValue(upgrade, currentLevel - 1);

        switch (upgrade.type) {
            case 'weapon':
                player.currentWeapon = upgrade.weaponId;
                player.weaponLevel = currentLevel;
                break;

            case 'bracketA':
                if (upgrade.stat) {
                    this._applyStat(player, upgrade.stat, value, upgrade);
                } else {
                    player.bracketA += value / 100;
                }
                break;

            case 'bracketB':
                if (upgrade.stat) {
                    this._applyStat(player, upgrade.stat, value, upgrade);
                } else {
                    player.bracketB += value / 100;
                }
                break;

            case 'bracketC':
                if (upgrade.stat) {
                    this._applyStat(player, upgrade.stat, value, upgrade);
                } else {
                    player.bracketC += value / 100;
                }
                break;

            case 'defensive':
            case 'utility':
                this._applyStat(player, upgrade.stat, value, upgrade);
                break;

            case 'special':
                this._applyStat(player, upgrade.stat, value, upgrade);
                break;
        }
    }

    _applyStat(player, stat, value, upgrade) {
        switch (stat) {
            case 'maxHp':
                player.maxHp += value;
                player.hp = Math.min(player.hp + value, player.maxHp);
                break;
            case 'speed':
                player.speed *= (1 + value / 100);
                break;
            case 'pickupRadius':
                player.pickupRadius *= (1 + value / 100);
                break;
            case 'hpRegen':
                player.hpRegen += value;
                break;
            case 'armor':
                player.armor += value;
                break;
            case 'critChance':
                player.critChance += value / 100;
                break;
            case 'chainLightning':
                player.chainLightning += value;
                break;
            case 'burnDamage':
                player.burnDamage += value;
                break;
            case 'pierce':
                player.pierce += value;
                break;
            case 'bounce':
                player.bounce += value;
                break;
            case 'multishot':
                player.multishot += value;
                break;
            case 'soulsOnKill':
                player.soulsOnKill += value;
                break;
            case 'frostNova':
                player.frostNova = true;
                player.frostNovaTimer = 0;
                break;
            case 'holyShield':
                player.holyShield = true;
                player.holyShieldTimer = 0;
                break;
            case 'blackHole':
                player.blackHole = true;
                break;
            case 'phoenixWings':
                player.phoenixWings = true;
                break;
        }
    }
}
