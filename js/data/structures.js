export const STRUCTURES = {
    turret: {
        name: 'Turret',
        icon: '🔫',
        maxCount: 2,
        levels: [
            { cost: 25, damage: 5, fireRate: 1.0, range: 150, hp: 80 },
            { cost: 40, damage: 10, fireRate: 1.5, range: 180, hp: 120 },
            { cost: 60, damage: 18, fireRate: 2.0, range: 220, hp: 180 }
        ],
        color: '#ff9800',
        size: 12
    },
    wall: {
        name: 'Wall',
        icon: '🧱',
        maxCount: 4,
        levels: [
            { cost: 15, hp: 100, width: 60, height: 15 },
            { cost: 30, hp: 200, width: 80, height: 15 },
            { cost: 50, hp: 350, width: 100, height: 15 }
        ],
        color: '#795548',
        repairCostPercent: 0.5
    },
    shield: {
        name: 'Base Shield',
        icon: '🛡️',
        maxCount: 1,
        levels: [
            { cost: 35, absorption: 150 },
            { cost: 55, absorption: 300 },
            { cost: 80, absorption: 500 }
        ],
        color: '#4fc3f7',
        size: 35
    },
    generator: {
        name: 'Coin Generator',
        icon: '⚡',
        maxCount: 1,
        levels: [
            { cost: 30, duration: 30, coinRate: 3, coinInterval: 5, refuelCost: 50 },
            { cost: 50, duration: 45, coinRate: 4, coinInterval: 5, refuelCost: 40 },
            { cost: 75, duration: 60, coinRate: 5, coinInterval: 5, refuelCost: 30 }
        ],
        color: '#ffd54f',
        size: 16
    }
};

export const PLACEMENT_RANGE = 250;
