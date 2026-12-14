export const CHARACTERS = {
    gunner: {
        id: 'gunner',
        name: 'KADE',
        title: 'The Gunner',
        desc: 'Balanced shooter. Auto-fires at range.',
        color: '#4fc3f7',
        strokeColor: '#81d4fa',
        shape: 'circle',
        icon: '◎',
        stats: { hp: 50, speed: 205, attackRange: 520, fireRate: 0.34, damageMult: 1.0, armor: 0 },
        preview: 'Fast fire, long range. Best for kiting.'
    },
    brawler: {
        id: 'brawler',
        name: 'ROOK',
        title: 'The Brawler',
        desc: 'Melee tank. Devastating up close.',
        color: '#ef5350',
        strokeColor: '#ffcdd2',
        shape: 'circle',
        icon: '⬡',
        ringColor: '#ef5350',
        stats: { hp: 75, speed: 225, attackRange: 130, fireRate: 0.42, damageMult: 1.45, armor: 3, lifesteal: 0.06 },
        preview: 'High HP, high damage, short range. Face-tank everything.'
    },
    prism: {
        id: 'prism',
        name: 'NOUL',
        title: 'The Prism',
        desc: 'Trickster that bends projectiles.',
        color: '#ab47bc',
        strokeColor: '#e1bee7',
        shape: 'circle',
        icon: '●',
        stats: { hp: 42, speed: 195, attackRange: 500, fireRate: 0.38, damageMult: 0.9, pierce: 1, bounce: 1 },
        preview: 'Pierce + bounce. Shots chain and ricochet.'
    }
};

export const CHARACTER_IDS = ['gunner', 'brawler', 'prism'];
