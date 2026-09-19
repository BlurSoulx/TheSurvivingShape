import { WEAPONS } from './weapons.js';

export const RARITY = {
    COMMON: 'common',
    RARE: 'rare',
    EPIC: 'epic',
    LEGENDARY: 'legendary'
};

export const RARITY_WEIGHTS = {
    [RARITY.COMMON]: 50,
    [RARITY.RARE]: 30,
    [RARITY.EPIC]: 15,
    [RARITY.LEGENDARY]: 5
};

export const RARITY_COLORS = {
    [RARITY.COMMON]: '#b0bec5',
    [RARITY.RARE]: '#42a5f5',
    [RARITY.EPIC]: '#ab47bc',
    [RARITY.LEGENDARY]: '#ffc107'
};

export const UPGRADE_POOL = [
    {
        id: 'weapon_smg',
        name: 'SMG',
        description: 'Fast fire rate weapon',
        icon: '⚡',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'weapon',
        weaponId: 'smg'
    },
    {
        id: 'weapon_shotgun',
        name: 'Shotgun',
        description: 'Multiple projectiles',
        icon: '💥',
        rarity: RARITY.RARE,
        maxLevel: 5,
        type: 'weapon',
        weaponId: 'shotgun'
    },
    {
        id: 'weapon_railgun',
        name: 'Railgun',
        description: 'Slow but devastating',
        icon: '🎯',
        rarity: RARITY.EPIC,
        maxLevel: 5,
        type: 'weapon',
        weaponId: 'railgun'
    },
    {
        id: 'bracketA_damage',
        name: 'Power Strike',
        description: '+{value}% base damage',
        icon: '⚔️',
        rarity: RARITY.COMMON,
        maxLevel: 10,
        type: 'bracketA',
        baseValue: 15,
        diminishing: false
    },
    {
        id: 'bracketA_burn',
        name: 'Burn Touch',
        description: '+{value} burn damage/s',
        icon: '🔥',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'bracketA',
        baseValue: 10,
        stat: 'burnDamage',
        flatBonus: 2,
        diminishing: false
    },
    {
        id: 'bracketA_chain',
        name: 'Chain Lightning',
        description: '+{value} chain targets',
        icon: '⚡',
        rarity: RARITY.RARE,
        maxLevel: 3,
        type: 'bracketA',
        baseValue: 10,
        stat: 'chainLightning',
        flatBonus: 1,
        diminishing: false
    },
    {
        id: 'bracketB_crit',
        name: 'Critical Eye',
        description: '+{value}% crit chance',
        icon: '👁️',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'bracketB',
        baseValue: 8,
        stat: 'critChance',
        percentBonus: 0.08,
        diminishing: false
    },
    {
        id: 'bracketB_pierce',
        name: 'Pierce Shot',
        description: '+{value} enemies pierced',
        icon: '🏹',
        rarity: RARITY.RARE,
        maxLevel: 3,
        type: 'bracketB',
        baseValue: 10,
        stat: 'pierce',
        flatBonus: 1,
        diminishing: false
    },
    {
        id: 'bracketB_bounce',
        name: 'Bounce Shot',
        description: '+{value} bounces',
        icon: '🔄',
        rarity: RARITY.RARE,
        maxLevel: 3,
        type: 'bracketB',
        baseValue: 10,
        stat: 'bounce',
        flatBonus: 1,
        diminishing: false
    },
    {
        id: 'bracketC_multishot',
        name: 'Multishot',
        description: '+{value} projectiles',
        icon: '🔱',
        rarity: RARITY.RARE,
        maxLevel: 3,
        type: 'bracketC',
        baseValue: 15,
        stat: 'multishot',
        flatBonus: 1,
        diminishing: false
    },
    {
        id: 'bracketC_souls',
        name: 'Soul Harvest',
        description: 'Kills spawn {value} soul(s)',
        icon: '👻',
        rarity: RARITY.EPIC,
        maxLevel: 3,
        type: 'bracketC',
        baseValue: 10,
        stat: 'soulsOnKill',
        flatBonus: 1,
        diminishing: false
    },
    {
        id: 'vitality',
        name: 'Vitality',
        description: '+{value} max HP',
        icon: '❤️',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'defensive',
        stat: 'maxHp',
        flatBonus: 10,
        diminishing: true
    },
    {
        id: 'regeneration',
        name: 'Regeneration',
        description: '+{value} HP/s',
        icon: '💚',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'defensive',
        stat: 'hpRegen',
        flatBonus: 1,
        diminishing: true
    },
    {
        id: 'tough_skin',
        name: 'Tough Skin',
        description: '+{value} armor',
        icon: '🛡️',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'defensive',
        stat: 'armor',
        flatBonus: 2,
        diminishing: true
    },
    {
        id: 'quick_feet',
        name: 'Quick Feet',
        description: '+{value}% speed',
        icon: '👟',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'utility',
        stat: 'speed',
        percentBonus: 0.08,
        diminishing: true
    },
    {
        id: 'swift_hands',
        name: 'XP Magnet',
        description: '+{value}% pickup radius',
        icon: '🧲',
        rarity: RARITY.COMMON,
        maxLevel: 5,
        type: 'utility',
        stat: 'pickupRadius',
        percentBonus: 0.10,
        diminishing: true
    },
    {
        id: 'frost_nova',
        name: 'Frost Nova',
        description: 'Freeze nearby enemies every 5s',
        icon: '❄️',
        rarity: RARITY.EPIC,
        maxLevel: 1,
        type: 'special',
        stat: 'frostNova',
        diminishing: false
    },
    {
        id: 'holy_shield',
        name: 'Holy Shield',
        description: 'Block 1 hit every 10s',
        icon: '✝️',
        rarity: RARITY.EPIC,
        maxLevel: 1,
        type: 'special',
        stat: 'holyShield',
        diminishing: false
    },
    {
        id: 'black_hole',
        name: 'Black Hole',
        description: 'Pull nearby enemies toward you',
        icon: '🕳️',
        rarity: RARITY.LEGENDARY,
        maxLevel: 1,
        type: 'special',
        stat: 'blackHole',
        diminishing: false
    },
    {
        id: 'phoenix_wings',
        name: 'Phoenix Wings',
        description: 'Revive once at 50% HP on death',
        icon: '🦅',
        rarity: RARITY.LEGENDARY,
        maxLevel: 1,
        type: 'special',
        stat: 'phoenixWings',
        diminishing: false
    }
];

export function getUpgradeValue(upgrade, currentLevel) {
    const level = currentLevel + 1;
    const base = upgrade.baseValue || upgrade.flatBonus || (upgrade.percentBonus ? Math.round(upgrade.percentBonus * 100) : 0);
    if (upgrade.diminishing) {
        const factor = 1 - (level - 1) * 0.1;
        return Math.floor(base * level * Math.max(factor, 0.5));
    }
    return base * level;
}

export function getRandomUpgrades(playerUpgrades, count = 3) {
    const results = [];
    const available = UPGRADE_POOL.filter(u => {
        const current = playerUpgrades[u.id] || 0;
        return current < u.maxLevel;
    });

    if (available.length === 0) {
        return [];
    }

    const shuffled = [...available].sort(() => Math.random() - 0.5);

    for (const upgrade of shuffled) {
        if (results.length >= count) break;

        const roll = Math.random() * 100;
        const rarityWeight = RARITY_WEIGHTS[upgrade.rarity];

        if (roll <= rarityWeight * 0.5 || results.length < count - 1) {
            results.push(upgrade);
        }
    }

    while (results.length < count && shuffled.length > 0) {
        const idx = results.findIndex(u => u.rarity !== RARITY.LEGENDARY);
        if (idx !== -1) {
            results.splice(idx, 1);
        }
        results.push(shuffled.pop());
    }

    return results.slice(0, count);
}
