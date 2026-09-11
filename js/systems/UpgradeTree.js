import { UPGRADE_TREE } from '../data/upgradeTree.js';

export const NODE_STATE = {
    HIDDEN: 'hidden',
    AVAILABLE: 'available',
    UNLOCKED: 'unlocked'
};

export class UpgradeTree {
    constructor() {
        this.nodeStates = {};
        this.isOpen = false;

        for (const id in UPGRADE_TREE) {
            this.nodeStates[id] = NODE_STATE.HIDDEN;
        }
        this.nodeStates['root'] = NODE_STATE.AVAILABLE;
    }

    getState(id) {
        return this.nodeStates[id] || NODE_STATE.HIDDEN;
    }

    isUnlocked(id) {
        return this.nodeStates[id] === NODE_STATE.UNLOCKED;
    }

    isAvailable(id) {
        return this.nodeStates[id] === NODE_STATE.AVAILABLE;
    }

    isHidden(id) {
        return this.nodeStates[id] === NODE_STATE.HIDDEN;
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
            if (this.nodeStates[childId] === NODE_STATE.HIDDEN) {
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

    getRevealedNodes() {
        const nodes = [];
        for (const id in this.nodeStates) {
            if (this.nodeStates[id] !== NODE_STATE.HIDDEN) {
                nodes.push(id);
            }
        }
        return nodes;
    }
}
