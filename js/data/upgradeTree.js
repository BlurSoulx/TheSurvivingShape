export const UPGRADE_TREE = {
    root: {
        id: 'root',
        name: 'Core',
        description: 'The beginning of all power',
        icon: '🔮',
        parent: null,
        children: ['damage_01', 'attack_01', 'health_01'],
        cost: { type: 'coins', amount: 0 },
        effect: null,
        position: { x: 0, y: 0 }
    },

    damage_01: {
        id: 'damage_01',
        name: '+20% Damage',
        description: 'Projectiles deal more damage',
        icon: '⚔️',
        parent: 'root',
        children: ['damage_02', 'projectile_01'],
        cost: { type: 'coins', amount: 30 },
        effect: { stat: 'projectileDamage', percent: 0.20 },
        position: { x: -200, y: 0 }
    },
    damage_02: {
        id: 'damage_02',
        name: '+40% Damage',
        description: 'Massive damage boost',
        icon: '💥',
        parent: 'damage_01',
        children: [],
        cost: { type: 'coins', amount: 80 },
        effect: { stat: 'projectileDamage', percent: 0.40 },
        position: { x: -400, y: 0 }
    },
    projectile_01: {
        id: 'projectile_01',
        name: '+30% Bullet Speed',
        description: 'Projectiles travel faster',
        icon: '💨',
        parent: 'damage_01',
        children: ['pierce_01'],
        cost: { type: 'coins', amount: 40 },
        effect: { stat: 'projectileSpeed', percent: 0.30 },
        position: { x: -200, y: 180 }
    },
    pierce_01: {
        id: 'pierce_01',
        name: 'Pierce',
        description: 'Projectiles pierce through enemies',
        icon: '🎯',
        parent: 'projectile_01',
        children: [],
        cost: { type: 'coins', amount: 75 },
        effect: { stat: 'pierce', flat: 1 },
        position: { x: -200, y: 360 }
    },

    attack_01: {
        id: 'attack_01',
        name: '+25% Fire Rate',
        description: 'Shoot faster',
        icon: '🔫',
        parent: 'root',
        children: ['crit_01'],
        cost: { type: 'coins', amount: 35 },
        effect: { stat: 'shootRate', percent: -0.25 },
        position: { x: 0, y: -200 }
    },
    crit_01: {
        id: 'crit_01',
        name: 'Critical Hit',
        description: '10% chance for 2x damage',
        icon: '⚡',
        parent: 'attack_01',
        children: [],
        cost: { type: 'coins', amount: 60 },
        effect: { stat: 'critChance', percent: 0.10 },
        position: { x: 0, y: -380 }
    },

    health_01: {
        id: 'health_01',
        name: '+50 Max HP',
        description: 'Increase maximum health',
        icon: '❤️',
        parent: 'root',
        children: ['regen_01', 'armor_01'],
        cost: { type: 'coins', amount: 25 },
        effect: { stat: 'maxHp', flat: 50 },
        position: { x: 200, y: 0 }
    },
    regen_01: {
        id: 'regen_01',
        name: 'Regen',
        description: 'Regenerate 1 HP per second',
        icon: '💚',
        parent: 'health_01',
        children: ['shield_01'],
        cost: { type: 'coins', amount: 45 },
        effect: { stat: 'hpRegen', flat: 1 },
        position: { x: 200, y: 180 }
    },
    armor_01: {
        id: 'armor_01',
        name: 'Armor +5',
        description: 'Reduce incoming damage',
        icon: '🛡️',
        parent: 'health_01',
        children: ['thorns_01'],
        cost: { type: 'coins', amount: 40 },
        effect: { stat: 'armor', flat: 5 },
        position: { x: 400, y: 0 }
    },
    shield_01: {
        id: 'shield_01',
        name: 'Shield',
        description: 'Absorb 1 hit every 10 seconds',
        icon: '🔰',
        parent: 'regen_01',
        children: [],
        cost: { type: 'coins', amount: 70 },
        effect: { stat: 'shieldHits', flat: 1 },
        position: { x: 200, y: 360 }
    },
    thorns_01: {
        id: 'thorns_01',
        name: 'Thorns',
        description: 'Reflect 20% melee damage',
        icon: '🌵',
        parent: 'armor_01',
        children: [],
        cost: { type: 'coins', amount: 65 },
        effect: { stat: 'thorns', percent: 0.20 },
        position: { x: 400, y: 180 }
    }
};

export const TREE_NODE_SIZE = 52;
