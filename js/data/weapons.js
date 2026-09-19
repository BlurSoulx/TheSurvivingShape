export const WEAPONS = {
    pistol: {
        id: 'pistol',
        name: 'Pistol',
        icon: '🔫',
        description: 'Balanced starting weapon',
        baseDamage: 2,
        baseFireRate: 1.0,
        baseSpeed: 400,
        baseProjectileCount: 1,
        baseSpread: 0.15,
        rarity: 'common',
        maxLevel: 5,
        levelBonus: {
            damage: 1.5,
            fireRate: -0.08,
            speed: 20,
            projectiles: 0
        }
    },
    smg: {
        id: 'smg',
        name: 'SMG',
        icon: '⚡',
        description: 'Fast fire rate, low damage',
        baseDamage: 1,
        baseFireRate: 0.3,
        baseSpeed: 450,
        baseProjectileCount: 1,
        baseSpread: 0.25,
        rarity: 'common',
        maxLevel: 5,
        levelBonus: {
            damage: 0.8,
            fireRate: -0.02,
            speed: 15,
            projectiles: 0
        }
    },
    shotgun: {
        id: 'shotgun',
        name: 'Shotgun',
        icon: '💥',
        description: 'Multiple projectiles, high spread',
        baseDamage: 1.5,
        baseFireRate: 1.5,
        baseSpeed: 350,
        baseProjectileCount: 3,
        baseSpread: 0.4,
        rarity: 'rare',
        maxLevel: 5,
        levelBonus: {
            damage: 1.0,
            fireRate: -0.1,
            speed: 10,
            projectiles: 1
        }
    },
    railgun: {
        id: 'railgun',
        name: 'Railgun',
        icon: '🎯',
        description: 'Slow but devastating shots',
        baseDamage: 8,
        baseFireRate: 2.5,
        baseSpeed: 600,
        baseProjectileCount: 1,
        baseSpread: 0.0,
        rarity: 'epic',
        maxLevel: 5,
        levelBonus: {
            damage: 4,
            fireRate: -0.15,
            speed: 30,
            projectiles: 0
        }
    }
};

export const BRACKETS = {
    baseWeapon: 1,
    flatDamage: 2,
    percentDamage: 3,
    critMultiplier: 4
};

export function getWeaponStats(weaponId, level) {
    const weapon = WEAPONS[weaponId];
    if (!weapon) return null;
    const lvl = Math.max(0, level - 1);
    return {
        damage: weapon.baseDamage + weapon.levelBonus.damage * lvl,
        fireRate: Math.max(0.1, weapon.baseFireRate + weapon.levelBonus.fireRate * lvl),
        speed: weapon.baseSpeed + weapon.levelBonus.speed * lvl,
        projectiles: weapon.baseProjectileCount + weapon.levelBonus.projectiles * lvl,
        spread: weapon.baseSpread
    };
}
