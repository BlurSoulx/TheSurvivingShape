export const RARITY = {
    COMMON: { name: 'common', color: '#aaa', chance: 0.65 },
    RARE: { name: 'rare', color: '#4fc3f7', chance: 0.30 },
    EPIC: { name: 'epic', color: '#ffd54f', chance: 0.05 }
};

export const CHEST_REWARDS = [
    { id: 'dmg_boost', name: '+20% Damage', description: 'Increase projectile damage', icon: '⚔️', rarity: 'COMMON', effect: { stat: 'projectileDamage', percent: 0.20 } },
    { id: 'speed_boost', name: '+15% Speed', description: 'Move faster', icon: '👟', rarity: 'COMMON', effect: { stat: 'speed', percent: 0.15 } },
    { id: 'fire_rate', name: '+25% Fire Rate', description: 'Shoot faster', icon: '🔫', rarity: 'COMMON', effect: { stat: 'shootRate', percent: -0.25 } },
    { id: 'heal_full', name: 'Full Heal', description: 'Restore all HP', icon: '💚', rarity: 'COMMON', effect: { stat: 'heal', flat: 999 } },
    { id: 'proj_speed', name: '+20% Bullet Speed', description: 'Projectiles travel faster', icon: '💨', rarity: 'COMMON', effect: { stat: 'projectileSpeed', percent: 0.20 } },
    { id: 'multishot', name: '+1 Multishot', description: 'Fire an extra projectile', icon: '🔹', rarity: 'RARE', effect: { stat: 'multishot', flat: 1 } },
    { id: 'ricochet', name: 'Ricochet', description: 'Projectiles bounce to 1 enemy', icon: '🔄', rarity: 'RARE', effect: { stat: 'ricochet', flat: 1 } },
    { id: 'shield_temp', name: 'Temp Shield', description: 'Invulnerable for 3 seconds on hit', icon: '🛡️', rarity: 'RARE', effect: { stat: 'tempShield', flat: 3 } },
    { id: 'crit_2x', name: 'Critical Hit x2', description: '25% chance for double damage', icon: '💥', rarity: 'EPIC', effect: { stat: 'critChance', percent: 0.25 } },
    { id: 'chain_lightning', name: 'Chain Lightning', description: 'Projectiles chain to 2 nearby enemies', icon: '⚡', rarity: 'EPIC', effect: { stat: 'chainLightning', flat: 2 } }
];
