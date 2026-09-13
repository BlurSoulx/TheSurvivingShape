export const ROUND_UPGRADES = [
    {
        id: 'unlock_triangle',
        name: 'Unlock Triangle',
        description: 'Triangles now appear in the arena. Faster than squares.',
        icon: '🔺',
        category: 'enemy',
        cost: 30,
        effect: { type: 'unlockEnemy', enemy: 'triangle' }
    },
    {
        id: 'unlock_diamond',
        name: 'Unlock Diamond',
        description: 'Diamonds appear. Quick and small but fragile.',
        icon: '💎',
        category: 'enemy',
        cost: 60,
        effect: { type: 'unlockEnemy', enemy: 'diamond' }
    },
    {
        id: 'unlock_pentagon',
        name: 'Unlock Pentagon',
        description: 'Pentagons arrive. Slow but tough brutes.',
        icon: '⬠',
        category: 'enemy',
        cost: 100,
        effect: { type: 'unlockEnemy', enemy: 'pentagon' }
    },
    {
        id: 'unlock_hexagon',
        name: 'Unlock Hexagon',
        description: 'Hexagons appear. Armored and dangerous.',
        icon: '⬡',
        category: 'enemy',
        cost: 150,
        effect: { type: 'unlockEnemy', enemy: 'hexagon' }
    },
    {
        id: 'unlock_hexagon_ranged',
        name: 'Unlock Hexagon Ranged',
        description: 'Ranged hexagons that fire projectiles from a distance.',
        icon: '🎯',
        category: 'enemy',
        cost: 200,
        effect: { type: 'unlockEnemy', enemy: 'hexagon_ranged' }
    },
    {
        id: 'unlock_star3',
        name: 'Unlock Star 3',
        description: 'Three-pointed stars. Fast and aggressive.',
        icon: '⭐',
        category: 'enemy',
        cost: 250,
        effect: { type: 'unlockEnemy', enemy: 'star3' }
    },
    {
        id: 'unlock_star5',
        name: 'Unlock Star 5',
        description: 'Five-pointed stars. Balanced threats.',
        icon: '🌟',
        category: 'enemy',
        cost: 350,
        effect: { type: 'unlockEnemy', enemy: 'star5' }
    },
    {
        id: 'unlock_star6_ranged',
        name: 'Unlock Star 6 Ranged',
        description: 'Ranged star that fires rapid projectiles.',
        icon: '💫',
        category: 'enemy',
        cost: 500,
        effect: { type: 'unlockEnemy', enemy: 'star6_ranged' }
    },
    {
        id: 'unlock_star8',
        name: 'Unlock Star 8',
        description: 'Eight-pointed stars. Massive and relentless.',
        icon: '✴️',
        category: 'enemy',
        cost: 600,
        effect: { type: 'unlockEnemy', enemy: 'star8' }
    },
    {
        id: 'unlock_star10',
        name: 'Unlock Star 10',
        description: 'Ten-pointed stars. The ultimate enemy.',
        icon: '❄️',
        category: 'enemy',
        cost: 1000,
        effect: { type: 'unlockEnemy', enemy: 'star10' }
    },
    {
        id: 'unlock_star10_ranged',
        name: 'Unlock Star 10 Ranged',
        description: 'Ranged ten-pointed star. Devastating projectile damage.',
        icon: '☄️',
        category: 'enemy',
        cost: 1200,
        effect: { type: 'unlockEnemy', enemy: 'star10_ranged' }
    },

    {
        id: 'damage_1',
        name: '+20% Damage',
        description: 'Projectiles deal more damage.',
        icon: '⚔️',
        category: 'stat',
        cost: 40,
        maxLevel: 5,
        effect: { type: 'stat', stat: 'projectileDamage', percent: 0.20 }
    },
    {
        id: 'fire_rate_1',
        name: '+25% Fire Rate',
        description: 'Shoot significantly faster.',
        icon: '🔫',
        category: 'stat',
        cost: 50,
        maxLevel: 5,
        effect: { type: 'stat', stat: 'shootRate', percent: -0.20 }
    },
    {
        id: 'bullet_speed_1',
        name: '+30% Bullet Speed',
        description: 'Projectiles travel faster.',
        icon: '💨',
        category: 'stat',
        cost: 30,
        maxLevel: 5,
        effect: { type: 'stat', stat: 'projectileSpeed', percent: 0.30 }
    },
    {
        id: 'max_hp_1',
        name: '+50 Max HP',
        description: 'Increase your maximum health.',
        icon: '❤️',
        category: 'stat',
        cost: 35,
        maxLevel: 5,
        effect: { type: 'stat', stat: 'maxHp', flat: 50 }
    },
    {
        id: 'move_speed_1',
        name: '+15% Move Speed',
        description: 'Move faster around the arena.',
        icon: '👟',
        category: 'stat',
        cost: 45,
        maxLevel: 5,
        effect: { type: 'stat', stat: 'speed', percent: 0.15 }
    },
    {
        id: 'extra_time_1',
        name: '+5s Round Time',
        description: 'Each round lasts 5 seconds longer.',
        icon: '⏱️',
        category: 'stat',
        cost: 60,
        maxLevel: 10,
        effect: { type: 'roundTime', flat: 5 }
    },
    {
        id: 'extra_time_2',
        name: '+10s Round Time',
        description: 'Each round lasts 10 seconds longer.',
        icon: '⏰',
        category: 'stat',
        cost: 150,
        maxLevel: 5,
        effect: { type: 'roundTime', flat: 10 }
    },
    {
        id: 'coin_mult_1',
        name: '+25% Coin Gain',
        description: 'Earn more coins from every kill.',
        icon: '💰',
        category: 'stat',
        cost: 80,
        maxLevel: 5,
        effect: { type: 'coinMult', percent: 0.25 }
    },
    {
        id: 'pierce_1',
        name: '+1 Pierce',
        description: 'Projectiles pierce through one extra enemy.',
        icon: '🎯',
        category: 'stat',
        cost: 120,
        maxLevel: 3,
        effect: { type: 'stat', stat: 'pierce', flat: 1 }
    },
    {
        id: 'heal',
        name: 'Heal 50 HP',
        description: 'Instantly restore 50 health.',
        icon: '💚',
        category: 'stat',
        cost: 20,
        maxLevel: 99,
        effect: { type: 'heal', flat: 50 }
    }
];
