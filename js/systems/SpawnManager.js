import { Enemy } from '../entities/Enemy.js';
import { ENEMY_TYPES } from '../data/enemies.js';

const SPAWN_TIERS = [
    { expansion: 0, pool: ['square'],                                                        maxEnemies: 8,   spawnRate: 3.5, batchSize: 1 },
    { expansion: 1, pool: ['square', 'square_big'],                                          maxEnemies: 12,  spawnRate: 3.0, batchSize: 2 },
    { expansion: 2, pool: ['square', 'square_big', 'triangle'],                              maxEnemies: 16,  spawnRate: 2.5, batchSize: 2 },
    { expansion: 3, pool: ['square', 'square_big', 'triangle', 'diamond'],                   maxEnemies: 22,  spawnRate: 2.2, batchSize: 3 },
    { expansion: 4, pool: ['square', 'square_big', 'triangle', 'diamond', 'pentagon'],       maxEnemies: 30,  spawnRate: 1.8, batchSize: 3 },
    { expansion: 5, pool: ['square', 'square_big', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star3', 'star4'], maxEnemies: 40, spawnRate: 1.3, batchSize: 4 },
    { expansion: 6, pool: ['square', 'square_big', 'triangle', 'diamond', 'pentagon', 'hexagon', 'hexagon_ranged', 'star3', 'star4', 'star5', 'star6'], maxEnemies: 55, spawnRate: 0.8, batchSize: 5 },
];

const MINI_BOSS_INTERVAL = 120;

export class SpawnManager {
    constructor() {
        this.enemies = [];
        this.enemyProjectiles = [];
        this.elapsedTime = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 3.5;
        this.maxEnemies = 4;
        this.availablePool = ['square'];
        this.hpMult = 1.0;
        this.speedMult = 1.0;
        this.miniBossTimer = 0;
        this.currentTier = 0;
        this.mapRadius = 300;
        this.batchSize = 1;
    }

    update(deltaTime, camera, playerX, playerY, expansionLevel) {
        this.elapsedTime += deltaTime;
        this._updateTier(expansionLevel);
        this._updateScaling();
        this._updateSpawns(deltaTime, camera);
        this._updateEnemies(deltaTime, playerX, playerY);
        this._handleEnemyShooting(playerX, playerY);
        this._updateEnemyProjectiles(deltaTime);
        this._updateMiniBoss(deltaTime, camera);
    }

    _updateTier(expansionLevel) {
        let newTier = 0;
        for (let i = SPAWN_TIERS.length - 1; i >= 0; i--) {
            if (expansionLevel >= SPAWN_TIERS[i].expansion) {
                newTier = i;
                break;
            }
        }
        if (newTier !== this.currentTier) {
            this.currentTier = newTier;
            const tier = SPAWN_TIERS[newTier];
            this.availablePool = tier.pool;
            this.maxEnemies = tier.maxEnemies;
            this.spawnInterval = tier.spawnRate;
            this.batchSize = tier.batchSize;
        }
    }

    _updateScaling() {
        const minutes = this.elapsedTime / 60;
        this.hpMult = 1 + minutes * 0.15;
        this.speedMult = 1 + minutes * 0.04;
    }

    _updateSpawns(deltaTime, camera) {
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval && this.enemies.length < this.maxEnemies) {
            this.spawnTimer = 0;
            const count = Math.min(this.batchSize, this.maxEnemies - this.enemies.length);
            for (let i = 0; i < count; i++) {
                this._spawnEnemy(camera, false);
            }
        }
    }

    _spawnEnemy(camera, isMiniBoss) {
        if (this.availablePool.length === 0 && !isMiniBoss) return;

        let typeKey;
        let hpMultExtra = 1;
        let sizeMult = 1;

        if (isMiniBoss) {
            const poolForBoss = this.availablePool.filter(t => ENEMY_TYPES[t]);
            typeKey = poolForBoss[Math.floor(Math.random() * poolForBoss.length)] || 'square';
            hpMultExtra = 15;
            sizeMult = 2.0;
        } else {
            typeKey = this.availablePool[Math.floor(Math.random() * this.availablePool.length)];
        }

        const enemyConfig = { ...ENEMY_TYPES[typeKey] };
        if (!enemyConfig) return;

        enemyConfig.hp = Math.round(enemyConfig.hp * this.hpMult * hpMultExtra);
        enemyConfig.speed = Math.round(enemyConfig.speed * this.speedMult);
        enemyConfig.size = Math.round(enemyConfig.size * sizeMult);

        const { x, y } = this._getSpawnPosition(camera);
        const enemy = new Enemy(x, y, enemyConfig);

        if (isMiniBoss) {
            enemy.isMiniBoss = true;
            enemy.radius = enemy.radius * 1.8;
            enemy.collisionRadius = enemy.collisionRadius * 1.8;
        } else if (Math.random() < 0.02) {
            enemy.isBrilliant = true;
            enemy.hp = Math.round(enemy.hp * 3);
            enemy.maxHp = enemy.hp;
        }

        this.enemies.push(enemy);
    }

    _getSpawnPosition(camera) {
        const mapRadius = this.mapRadius;
        const angle = Math.random() * Math.PI * 2;
        const spread = (Math.random() - 0.5) * 60;
        const dist = mapRadius - 30 + Math.random() * 80;
        let x = Math.cos(angle) * (dist + spread);
        let y = Math.sin(angle) * (dist + spread);

        const screenX = x - camera.x;
        const screenY = y - camera.y;
        if (screenX > -100 && screenX < camera.width + 100 &&
            screenY > -100 && screenY < camera.height + 100) {
            const pushAngle = Math.atan2(y, x);
            x = Math.cos(pushAngle) * (mapRadius - 80);
            y = Math.sin(pushAngle) * (mapRadius - 80);
        }

        return { x, y };
    }

    _updateEnemies(deltaTime, playerX, playerY) {
        for (const enemy of this.enemies) {
            if (!enemy.alive) continue;
            enemy.update(deltaTime, playerX, playerY);
        }
    }

    _handleEnemyShooting(playerX, playerY) {
        for (const enemy of this.enemies) {
            if (!enemy.alive || !enemy.canShoot) continue;
            const shot = enemy.tryShoot(playerX, playerY);
            if (shot) {
                this.enemyProjectiles.push({
                    x: shot.x, y: shot.y,
                    vx: Math.cos(shot.angle) * shot.speed,
                    vy: Math.sin(shot.angle) * shot.speed,
                    damage: shot.damage, radius: 5,
                    alive: true, distanceTraveled: 0, maxDistance: 600
                });
            }
        }
    }

    _updateEnemyProjectiles(deltaTime) {
        for (const p of this.enemyProjectiles) {
            if (!p.alive) continue;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.distanceTraveled += Math.sqrt(p.vx * p.vx + p.vy * p.vy) * deltaTime;
            if (p.distanceTraveled >= p.maxDistance) { p.alive = false; }
        }
        this.enemyProjectiles = this.enemyProjectiles.filter(p => p.alive);
    }

    _updateMiniBoss(deltaTime, camera) {
        this.miniBossTimer += deltaTime;
        if (this.miniBossTimer >= MINI_BOSS_INTERVAL) {
            this.miniBossTimer = 0;
            this._spawnEnemy(camera, true);
        }
    }

    render(ctx) {
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
    }
}
