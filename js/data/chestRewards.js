export const RARITY = {
    COMMON: { name: 'common', color: '#aaa', chance: 0.65 },
    RARE: { name: 'rare', color: '#4fc3f7', chance: 0.30 },
    EPIC: { name: 'epic', color: '#ffd54f', chance: 0.05 }
};

export const CHEST_REWARDS = [
    { id: 'dmg_boost', name: '+20% Damage', description: 'Increase base damage', icon: '⚔️', rarity: 'COMMON', effect: { bracketA: 0.20 } },
    { id: 'speed_boost', name: '+15% Speed', description: 'Move faster', icon: '👟', rarity: 'COMMON', effect: { stat: 'speed', percent: 0.15 } },
    { id: 'heal_full', name: 'Full Heal', description: 'Restore all HP', icon: '💚', rarity: 'COMMON', effect: { stat: 'heal', flat: 999 } },
    { id: 'crit_10', name: '+10% Crit', description: 'More critical hits', icon: '💥', rarity: 'COMMON', effect: { bracketB: 0.10 } },
    { id: 'multishot', name: '+1 Projectile', description: 'Fire an extra projectile', icon: '🔹', rarity: 'RARE', effect: { bracketC: 0.15 } },
    { id: 'chain_lightning', name: 'Chain Lightning', description: 'Chain to 1 nearby enemy', icon: '⚡', rarity: 'RARE', effect: { stat: 'chainLightning', flat: 1 } },
    { id: 'pierce', name: '+1 Pierce', description: 'Pierce through 1 enemy', icon: '🏹', rarity: 'RARE', effect: { stat: 'pierce', flat: 1 } },
    { id: 'big_dmg', name: '+40% Damage', description: 'Big damage boost', icon: '🔥', rarity: 'EPIC', effect: { bracketA: 0.40 } },
    { id: 'souls', name: 'Soul Harvest', description: 'Kills spawn 1 soul', icon: '👻', rarity: 'EPIC', effect: { stat: 'soulsOnKill', flat: 1 } }
];
