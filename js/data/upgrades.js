export const UPGRADES = [
    {
        id: 'damage',
        name: '+15% Damage',
        description: 'Increase projectile damage',
        icon: '⚔️',
        cost: 20,
        maxLevel: 5,
        effect: { stat: 'projectileDamage', percent: 0.15 }
    },
    {
        id: 'speed',
        name: '+10% Move Speed',
        description: 'Move faster',
        icon: '👟',
        cost: 15,
        maxLevel: 5,
        effect: { stat: 'speed', percent: 0.10 }
    },
    {
        id: 'shootSpeed',
        name: '+20% Fire Rate',
        description: 'Shoot faster',
        icon: '🔫',
        cost: 25,
        maxLevel: 5,
        effect: { stat: 'shootRate', percent: -0.20 }
    },
    {
        id: 'maxHp',
        name: '+25 Max HP',
        description: 'Increase maximum health',
        icon: '❤️',
        cost: 30,
        maxLevel: 5,
        effect: { stat: 'maxHp', flat: 25 }
    },
    {
        id: 'projSpeed',
        name: '+15% Bullet Speed',
        description: 'Projectiles travel faster',
        icon: '💨',
        cost: 20,
        maxLevel: 5,
        effect: { stat: 'projectileSpeed', percent: 0.15 }
    },
    {
        id: 'heal',
        name: 'Heal 30 HP',
        description: 'Restore health',
        icon: '💚',
        cost: 10,
        maxLevel: 99,
        effect: { stat: 'heal', flat: 30 }
    }
];