export class Shop {
    constructor() {
        this.coins = 0;
        this.isOpen = false;
        this.sellPrices = {
            square: 2,
            triangle: 3
        };
    }

    sellFragments(fragmentType, amount) {
        const price = this.sellPrices[fragmentType] || 1;
        const earned = price * amount;
        this.coins += earned;
        return earned;
    }

    canAfford(cost) {
        return this.coins >= cost;
    }

    spend(amount) {
        if (this.canAfford(amount)) {
            this.coins -= amount;
            return true;
        }
        return false;
    }
}