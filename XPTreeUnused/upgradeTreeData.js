export const UPGRADE_TREE = {
    root: {
        id: 'root',
        name: 'Core',
        description: 'The beginning of all power',
        icon: '­ƒö«',
        parent: null,
        children: ['dmg_01', 'atk_01', 'hp_01', 'eco_01'],
        cost: { type: 'coins', amount: 0 },
        effect: null,
        position: { x: 0, y: 0 }
    },

    // === DAMAGE BRANCH (Left, Green) ===
    dmg_01: {
        id: 'dmg_01',
        name: '+1 Damage',
        description: 'Projectiles deal +1 damage',
        icon: 'ÔÜö´©Å',
        branch: 'damage',
        parent: 'root',
        children: ['dmg_02', 'pierce_01'],
        cost: { type: 'coins', amount: 2 },
        effect: { stat: 'projectileDamage', flat: 1 },
        position: { x: -180, y: 0 }
    },
    dmg_02: {
        id: 'dmg_02',
        name: '+2 Damage',
        description: 'Projectiles deal +2 damage',
        icon: '­ƒÆÑ',
        branch: 'damage',
        parent: 'dmg_01',
        children: ['dmg_wall'],
        cost: { type: 'coins', amount: 5 },
        effect: { stat: 'projectileDamage', flat: 2 },
        position: { x: -340, y: 0 }
    },
    pierce_01: {
        id: 'pierce_01',
        name: 'Pierce',
        description: 'Projectiles pierce through 1 extra enemy',
        icon: '­ƒÄ»',
        branch: 'damage',
        parent: 'dmg_01',
        children: ['multi_01'],
        cost: { type: 'coins', amount: 4 },
        effect: { stat: 'pierce', flat: 1 },
        position: { x: -180, y: 160 }
    },
    multi_01: {
        id: 'multi_01',
        name: 'Multishot',
        description: 'Fire 2 projectiles at once',
        icon: '­ƒöÑ',
        branch: 'damage',
        parent: 'pierce_01',
        children: ['dmg_wall'],
        cost: { type: 'coins', amount: 8 },
        effect: { stat: 'multishot', flat: 1 },
        position: { x: -180, y: 320 }
    },
    dmg_wall: {
        id: 'dmg_wall',
        name: 'Damage Mastery',
        description: 'Unlock advanced damage upgrades',
        icon: '­ƒº▒',
        branch: 'damage',
        parent: 'dmg_02',
        children: ['dmg_03'],
        cost: { type: 'coins', amount: 50 },
        effect: null,
        position: { x: -500, y: 80 }
    },
    dmg_03: {
        id: 'dmg_03',
        name: '+4 Damage',
        description: 'Massive damage boost',
        icon: 'ÔÜí',
        branch: 'damage',
        parent: 'dmg_wall',
        children: [],
        cost: { type: 'coins', amount: 15 },
        effect: { stat: 'projectileDamage', flat: 4 },
        position: { x: -660, y: 80 }
    },

    // === ATTACK BRANCH (Up, Blue) ===
    atk_01: {
        id: 'atk_01',
        name: '+30% Fire Rate',
        description: 'Shoot 30% faster',
        icon: '­ƒö½',
        branch: 'attack',
        parent: 'root',
        children: ['chain_01', 'crit_01'],
        cost: { type: 'coins', amount: 2 },
        effect: { stat: 'shootRate', percent: -0.30 },
        position: { x: 0, y: -180 }
    },
    chain_01: {
        id: 'chain_01',
        name: 'Chain Lightning',
        description: 'Kills zap 1 nearby enemy for 50% damage',
        icon: 'ÔÜí',
        branch: 'attack',
        parent: 'atk_01',
        children: ['burn_01'],
        cost: { type: 'coins', amount: 5 },
        effect: { stat: 'chainLightning', flat: 1 },
        position: { x: -160, y: -340 }
    },
    crit_01: {
        id: 'crit_01',
        name: 'Critical Hit',
        description: '15% chance for 2x damage',
        icon: '­ƒÄ»',
        branch: 'attack',
        parent: 'atk_01',
        children: ['bounce_01'],
        cost: { type: 'coins', amount: 5 },
        effect: { stat: 'critChance', percent: 0.15 },
        position: { x: 160, y: -340 }
    },
    burn_01: {
        id: 'burn_01',
        name: 'Burn',
        description: 'Hits deal +2 damage/sec for 3s',
        icon: '­ƒöÑ',
        branch: 'attack',
        parent: 'chain_01',
        children: ['atk_wall'],
        cost: { type: 'coins', amount: 8 },
        effect: { stat: 'burnDamage', flat: 2 },
        position: { x: -160, y: -500 }
    },
    bounce_01: {
        id: 'bounce_01',
        name: 'Bounce',
        description: 'Projectiles bounce to 1 nearby enemy',
        icon: 'Ô£┤´©Å',
        branch: 'attack',
        parent: 'crit_01',
        children: ['atk_wall'],
        cost: { type: 'coins', amount: 8 },
        effect: { stat: 'bounce', flat: 1 },
        position: { x: 160, y: -500 }
    },
    atk_wall: {
        id: 'atk_wall',
        name: 'Attack Mastery',
        description: 'Unlock advanced attack upgrades',
        icon: '­ƒº▒',
        branch: 'attack',
        parent: 'burn_01',
        children: ['atk_02'],
        cost: { type: 'coins', amount: 50 },
        effect: null,
        position: { x: 0, y: -660 }
    },
    atk_02: {
        id: 'atk_02',
        name: '+50% Fire Rate',
        description: 'Shoot much faster',
        icon: '­ƒÆ¿',
        branch: 'attack',
        parent: 'atk_wall',
        children: [],
        cost: { type: 'coins', amount: 15 },
        effect: { stat: 'shootRate', percent: -0.50 },
        position: { x: 0, y: -820 }
    },

    // === HEALTH BRANCH (Right, Red) ===
    hp_01: {
        id: 'hp_01',
        name: '+20 Max HP',
        description: 'Increase maximum health',
        icon: 'ÔØñ´©Å',
        branch: 'health',
        parent: 'root',
        children: ['regen_01', 'armor_01'],
        cost: { type: 'coins', amount: 2 },
        effect: { stat: 'maxHp', flat: 20 },
        position: { x: 180, y: 0 }
    },
    regen_01: {
        id: 'regen_01',
        name: 'Regen',
        description: 'Regenerate 1 HP per second',
        icon: '­ƒÆÜ',
        branch: 'health',
        parent: 'hp_01',
        children: ['hp_wall'],
        cost: { type: 'coins', amount: 4 },
        effect: { stat: 'hpRegen', flat: 1 },
        position: { x: 180, y: 160 }
    },
    armor_01: {
        id: 'armor_01',
        name: 'Armor +3',
        description: 'Reduce all incoming damage by 3',
        icon: '­ƒøí´©Å',
        branch: 'health',
        parent: 'hp_01',
        children: ['thorns_01'],
        cost: { type: 'coins', amount: 4 },
        effect: { stat: 'armor', flat: 3 },
        position: { x: 340, y: 0 }
    },
    thorns_01: {
        id: 'thorns_01',
        name: 'Thorns',
        description: 'Reflect 30% melee damage',
        icon: '­ƒîÁ',
        branch: 'health',
        parent: 'armor_01',
        children: ['hp_wall'],
        cost: { type: 'coins', amount: 8 },
        effect: { stat: 'thorns', percent: 0.30 },
        position: { x: 340, y: 160 }
    },
    hp_wall: {
        id: 'hp_wall',
        name: 'Health Mastery',
        description: 'Unlock advanced health upgrades',
        icon: '­ƒº▒',
        branch: 'health',
        parent: 'regen_01',
        children: ['hp_02'],
        cost: { type: 'coins', amount: 50 },
        effect: null,
        position: { x: 500, y: 80 }
    },
    hp_02: {
        id: 'hp_02',
        name: '+50 Max HP + Shield',
        description: '+50 HP and absorb 1 hit',
        icon: '­ƒö░',
        branch: 'health',
        parent: 'hp_wall',
        children: [],
        cost: { type: 'coins', amount: 15 },
        effect: { stat: 'shieldHits', flat: 1 },
        position: { x: 660, y: 80 }
    },

    // === ECONOMY BRANCH (Down, Yellow) ===
    eco_01: {
        id: 'eco_01',
        name: '+3s Round Time',
        description: 'Rounds last 3 seconds longer',
        icon: 'ÔÅ░',
        branch: 'economy',
        parent: 'root',
        children: ['coin_01', 'mass_01'],
        cost: { type: 'coins', amount: 3 },
        effect: { stat: 'bonusTime', flat: 3 },
        position: { x: 0, y: 180 }
    },
    coin_01: {
        id: 'coin_01',
        name: '+25% Coins',
        description: 'Earn 25% more coins per kill',
        icon: '­ƒÆ░',
        branch: 'economy',
        parent: 'eco_01',
        children: ['pickup_01'],
        cost: { type: 'coins', amount: 4 },
        effect: { stat: 'coinMult', percent: 0.25 },
        position: { x: -160, y: 340 }
    },
    mass_01: {
        id: 'mass_01',
        name: 'Mass I',
        description: 'Unlock Triangle and Diamond enemies',
        icon: '­ƒö«',
        branch: 'economy',
        parent: 'eco_01',
        children: ['mass_02'],
        cost: { type: 'coins', amount: 6 },
        effect: { stat: 'massLevel', flat: 1 },
        position: { x: 160, y: 340 }
    },
    pickup_01: {
        id: 'pickup_01',
        name: '+50% Pickup Radius',
        description: 'Collect fragments from further away',
        icon: '­ƒº▓',
        branch: 'economy',
        parent: 'coin_01',
        children: ['eco_wall'],
        cost: { type: 'coins', amount: 5 },
        effect: { stat: 'pickupRadius', percent: 0.50 },
        position: { x: -160, y: 500 }
    },
    mass_02: {
        id: 'mass_02',
        name: 'Mass II',
        description: 'Unlock Pentagon and Star enemies',
        icon: '­ƒö«',
        branch: 'economy',
        parent: 'mass_01',
        children: ['eco_wall'],
        cost: { type: 'coins', amount: 12 },
        effect: { stat: 'massLevel', flat: 1 },
        position: { x: 160, y: 500 }
    },
    eco_wall: {
        id: 'eco_wall',
        name: 'Economy Mastery',
        description: 'Unlock advanced economy upgrades',
        icon: '­ƒº▒',
        branch: 'economy',
        parent: 'pickup_01',
        children: ['eco_02'],
        cost: { type: 'coins', amount: 50 },
        effect: null,
        position: { x: 0, y: 660 }
    },
    eco_02: {
        id: 'eco_02',
        name: '+5s Round Time + Mass III',
        description: '+5s time and unlock Hexagon + Star7-10',
        icon: '­ƒîƒ',
        branch: 'economy',
        parent: 'eco_wall',
        children: [],
        cost: { type: 'coins', amount: 15 },
        effect: { stat: 'massLevel', flat: 1 },
        position: { x: 0, y: 820 }
    }
};

export const TREE_NODE_SIZE = 52;

export const BRANCH_COLORS = {
    damage: '#4caf50',
    attack: '#42a5f5',
    health: '#ef5350',
    economy: '#ffc107'
};

export function getNodeBranch(id) {
    if (id === 'root') return null;
    const node = UPGRADE_TREE[id];
    return node ? node.branch : null;
}
