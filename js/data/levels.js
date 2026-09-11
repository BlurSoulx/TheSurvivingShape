export const LEVELS = [
    { level: 1, types: ['square'], enemyCount: 5, spawnInterval: 2.5, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 2, types: ['square'], enemyCount: 8, spawnInterval: 2.2, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 3, types: ['square'], enemyCount: 12, spawnInterval: 2.0, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 4, types: ['square'], enemyCount: 15, spawnInterval: 1.8, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 5, types: ['square'], enemyCount: 1, spawnInterval: 0, hpMult: 10, speedMult: 0.6, isBoss: true, bossType: 'square' },

    { level: 6, types: ['square', 'triangle'], enemyCount: 12, spawnInterval: 2.0, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 7, types: ['square', 'triangle'], enemyCount: 16, spawnInterval: 1.8, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 8, types: ['square', 'triangle'], enemyCount: 20, spawnInterval: 1.6, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 9, types: ['square', 'triangle'], enemyCount: 24, spawnInterval: 1.4, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 10, types: ['square', 'triangle'], enemyCount: 1, spawnInterval: 0, hpMult: 12, speedMult: 0.6, isBoss: true, bossType: 'triangle' },

    { level: 11, types: ['square', 'triangle', 'diamond'], enemyCount: 15, spawnInterval: 1.8, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 12, types: ['square', 'triangle', 'diamond'], enemyCount: 20, spawnInterval: 1.6, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 13, types: ['square', 'triangle', 'diamond'], enemyCount: 25, spawnInterval: 1.4, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 14, types: ['square', 'triangle', 'diamond'], enemyCount: 30, spawnInterval: 1.2, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 15, types: ['square', 'triangle', 'diamond'], enemyCount: 1, spawnInterval: 0, hpMult: 14, speedMult: 0.6, isBoss: true, bossType: 'diamond' },

    { level: 16, types: ['square', 'triangle', 'diamond', 'pentagon'], enemyCount: 18, spawnInterval: 1.6, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 17, types: ['square', 'triangle', 'diamond', 'pentagon'], enemyCount: 22, spawnInterval: 1.4, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 18, types: ['square', 'triangle', 'diamond', 'pentagon'], enemyCount: 28, spawnInterval: 1.2, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 19, types: ['square', 'triangle', 'diamond', 'pentagon'], enemyCount: 35, spawnInterval: 1.0, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 20, types: ['square', 'triangle', 'diamond', 'pentagon'], enemyCount: 1, spawnInterval: 0, hpMult: 16, speedMult: 0.6, isBoss: true, bossType: 'pentagon' },

    { level: 21, types: ['square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged'], enemyCount: 20, spawnInterval: 1.5, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 22, types: ['square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged'], enemyCount: 25, spawnInterval: 1.3, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 23, types: ['square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged'], enemyCount: 30, spawnInterval: 1.1, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 24, types: ['square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged'], enemyCount: 40, spawnInterval: 0.9, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 25, types: ['square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged'], enemyCount: 1, spawnInterval: 0, hpMult: 18, speedMult: 0.6, isBoss: true, bossType: 'hexagon' },

    { level: 26, types: ['hexagon', 'hexagon_ranged', 'star3'], enemyCount: 22, spawnInterval: 1.4, hpMult: 1, speedMult: 1, isBoss: false },
    { level: 27, types: ['hexagon', 'hexagon_ranged', 'star3', 'star4'], enemyCount: 28, spawnInterval: 1.2, hpMult: 1.1, speedMult: 1.05, isBoss: false },
    { level: 28, types: ['hexagon', 'hexagon_ranged', 'star3', 'star4', 'star5', 'star6_ranged'], enemyCount: 35, spawnInterval: 1.0, hpMult: 1.2, speedMult: 1.1, isBoss: false },
    { level: 29, types: ['star3', 'star4', 'star5', 'star6', 'star6_ranged'], enemyCount: 40, spawnInterval: 0.8, hpMult: 1.3, speedMult: 1.15, isBoss: false },
    { level: 30, types: ['star5', 'star6', 'star6_ranged'], enemyCount: 1, spawnInterval: 0, hpMult: 20, speedMult: 0.5, isBoss: true, bossType: 'star5' }
];