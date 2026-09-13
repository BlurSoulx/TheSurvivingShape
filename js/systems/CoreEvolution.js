const BASE_MAP_RADIUS = 800;

const EVOLUTION_THRESHOLDS = [0, 30, 80, 150, 250, 400, 600, 850, 1150, 1500];

const ENERGY_PER_KILL = {
    square: 1,
    triangle: 2,
    diamond: 2,
    pentagon: 3,
    hexagon: 5,
    star: 8
};

const EVOLVE_COIN_REWARDS = [0, 10, 20, 35, 50, 75, 100, 150, 200, 300];

export class CoreEvolution {
    constructor() {
        this.level = 0;
        this.energy = 0;
        this.totalEnergy = 0;
        this.onEvolve = null;
    }

    addEnergy(enemyType) {
        const key = this._getTypeKey(enemyType);
        const amount = ENERGY_PER_KILL[key] || 1;
        this.energy += amount;
        this.totalEnergy += amount;

        const threshold = this._getThreshold();
        if (this.energy >= threshold && this.level < EVOLUTION_THRESHOLDS.length - 1) {
            this.energy -= threshold;
            this.level++;
            const reward = EVOLVE_COIN_REWARDS[this.level] || 0;
            if (this.onEvolve) this.onEvolve(this.level);
            return { evolved: true, coinReward: reward };
        }
        return { evolved: false, coinReward: 0 };
    }

    getProgress() {
        const threshold = this._getThreshold();
        if (threshold === 0) return 1;
        return Math.min(this.energy / threshold, 1);
    }

    getMapRadius() {
        return BASE_MAP_RADIUS + this.level * 150;
    }

    _getThreshold() {
        if (this.level >= EVOLUTION_THRESHOLDS.length - 1) return Infinity;
        return EVOLUTION_THRESHOLDS[this.level + 1] - EVOLUTION_THRESHOLDS[this.level];
    }

    _getTypeKey(name) {
        const lower = name.toLowerCase();
        if (lower.includes('square')) return 'square';
        if (lower.includes('triangle')) return 'triangle';
        if (lower.includes('diamond')) return 'diamond';
        if (lower.includes('pentagon')) return 'pentagon';
        if (lower.includes('hexagon')) return 'hexagon';
        if (lower.includes('star')) return 'star';
        return 'square';
    }
}
