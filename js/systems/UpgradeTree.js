import { UPGRADE_TREE } from '../data/upgradeTree.js';

export const NODE_STATE = {
    LOCKED: 'locked',
    AVAILABLE: 'available',
    UNLOCKED: 'unlocked'
};

export class UpgradeTree {
    constructor() {
        this.nodeStates = {};
        this.isOpen = false;

        for (const id in UPGRADE_TREE) {
            this.nodeStates[id] = NODE_STATE.LOCKED;
        }
        this.nodeStates['root'] = NODE_STATE.UNLOCKED;
        const rootNode = UPGRADE_TREE['root'];
        for (const childId of rootNode.children) {
            this.nodeStates[childId] = NODE_STATE.AVAILABLE;
        }
    }

    getState(id) {
        return this.nodeStates[id] || NODE_STATE.LOCKED;
    }

    isUnlocked(id) {
        return this.nodeStates[id] === NODE_STATE.UNLOCKED;
    }

    isAvailable(id) {
        return this.nodeStates[id] === NODE_STATE.AVAILABLE;
    }

    isLocked(id) {
        return this.nodeStates[id] === NODE_STATE.LOCKED;
    }

    canUnlock(id, coins) {
        if (this.nodeStates[id] !== NODE_STATE.AVAILABLE) return false;
        const node = UPGRADE_TREE[id];
        if (!node) return false;
        if (node.cost.type === 'coins' && coins < node.cost.amount) return false;
        return true;
    }

    unlock(id, shop) {
        const node = UPGRADE_TREE[id];
        if (!node) return null;
        if (!this.canUnlock(id, shop.coins)) return null;

        if (node.cost.type === 'coins') {
            shop.spend(node.cost.amount);
        }

        this.nodeStates[id] = NODE_STATE.UNLOCKED;

        const revealed = [];
        for (const childId of node.children) {
            if (this.nodeStates[childId] === NODE_STATE.LOCKED) {
                this.nodeStates[childId] = NODE_STATE.AVAILABLE;
                revealed.push(childId);
            }
        }

        return { node, revealed };
    }

    getUnlockedEffects() {
        const effects = [];
        for (const id in this.nodeStates) {
            if (this.nodeStates[id] === NODE_STATE.UNLOCKED) {
                const node = UPGRADE_TREE[id];
                if (node && node.effect) {
                    effects.push(node.effect);
                }
            }
        }
        return effects;
    }

    getAllNodeIds() {
        return Object.keys(UPGRADE_TREE);
    }

    applyEffects(player) {
        const effects = this.getUnlockedEffects();
        const stats = {};

        for (const e of effects) {
            if (!stats[e.stat]) stats[e.stat] = { flat: 0, percent: 0 };
            if (e.flat) stats[e.stat].flat += e.flat;
            if (e.percent) stats[e.stat].percent += e.percent;
        }

        // Defaults
        player.projectileDamage = 1;
        player.shootRate = 1.0;
        player.maxHp = 50;
        player.pickupRadius = 80;

        for (const stat in stats) {
            const { flat, percent } = stats[stat];
            let base = 0;

            switch (stat) {
                case 'projectileDamage': base = 1; break;
                case 'shootRate': base = 1.0; break;
                case 'maxHp': base = 50; break;
                case 'pickupRadius': base = 80; break;
                case 'pierce': base = 0; break;
                case 'critChance': base = 0; break;
                case 'armor': base = 0; break;
                case 'hpRegen': base = 0; break;
                case 'thorns': base = 0; break;
                case 'shieldHits': base = 0; break;
                case 'chainLightning': base = 0; break;
                case 'burnDamage': base = 0; break;
                case 'bounce': base = 0; break;
                case 'multishot': base = 0; break;
                case 'coinMult': base = 0; break;
                case 'bonusTime': base = 0; break;
                case 'massLevel': base = 0; break;
            }

            const finalVal = (base + flat) * (1 + percent);
            player[stat] = stat === 'shootRate'
                ? Math.max(0.1, finalVal)
                : Math.round(finalVal * 100) / 100;
        }

        if (player.hp > player.maxHp) player.hp = player.maxHp;
    }
}
