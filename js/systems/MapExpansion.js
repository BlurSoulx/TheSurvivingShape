const INITIAL_MAP_RADIUS = 300;
const EXPANSION_COSTS = [50, 150, 350, 700, 1200, 2000, 3200, 5000];
const RADIUS_PER_EXPANSION = 100;

export class MapExpansion {
    constructor() {
        this.fragments = 0;
        this.totalFragments = 0;
        this.expansionLevel = 0;
        this.mapRadius = INITIAL_MAP_RADIUS;
        this.onExpand = null;
    }

    addFragments(amount) {
        this.fragments += amount;
        this.totalFragments += amount;
        this._checkExpansion();
    }

    _checkExpansion() {
        while (this.expansionLevel < EXPANSION_COSTS.length) {
            const cost = EXPANSION_COSTS[this.expansionLevel];
            if (this.fragments >= cost) {
                this.fragments -= cost;
                this.expansionLevel++;
                this.mapRadius = INITIAL_MAP_RADIUS + this.expansionLevel * RADIUS_PER_EXPANSION;
                if (this.onExpand) this.onExpand(this.expansionLevel, this.mapRadius);
            } else {
                break;
            }
        }
    }

    getNextCost() {
        if (this.expansionLevel >= EXPANSION_COSTS.length) return Infinity;
        return EXPANSION_COSTS[this.expansionLevel];
    }

    getProgress() {
        const cost = this.getNextCost();
        if (cost === Infinity) return 1;
        return Math.min(this.fragments / cost, 1);
    }

    getMapRadius() {
        return this.mapRadius;
    }
}
