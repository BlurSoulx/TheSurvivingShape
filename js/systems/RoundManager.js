import { Enemy } from '../entities/Enemy.js';
import { ENEMY_TYPES } from '../data/enemies.js';

const MASS_TIERS = {
    0: ['square'],
    1: ['square', 'triangle', 'diamond'],
    2: ['square', 'triangle', 'diamond', 'pentagon', 'star3', 'star4'],
    3: ['square', 'triangle', 'diamond', 'pentagon', 'star3', 'star4',
        'hexagon', 'hexagon_ranged', 'star5', 'star6', 'star7', 'star8', 'star9', 'star10', 'star6_ranged', 'star10_ranged']
};

export class RoundManager {
    constructor() {
        this.currentRound = 0;
        this.timer = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 2.5;
        this.minSpawnInterval = 0.3;
        this.enemies = [];
        this.enemyProjectiles = [];
        this.roundActive = false;
        this.availableEnemies = ['square'];
        this.hpMult = 1.0;
        this.speedMult = 1.0;
        this.coinMult = 1.0;
        this.roundKills = 0;
        this.roundKillsByType = {};
        this.mapRadius = 800;
        this.massLevel = 0;
        this.difficultyTimer = 0;
        this.difficultyInterval = 30;
        this.elapsedTime = 0;
        this.maxEnemies = 5;
        this.bonusTime = 0;
        this.roundCoinsEarned = 0;
    }

    startRound() {
        this.currentRound++;
        this.spawnTimer = 0;
        this.roundActive = true;
        this.roundKills = 0;
        this.roundKillsByType = {};
        this._scaleDifficulty();
        this._updateAvailableEnemies();
    }

    _scaleDifficulty() {
        const r = this.currentRound;
        this.hpMult = 1 + (r - 1) * 0.10;
        this.speedMult = 1 + (r - 1) * 0.03;
    }

    _updateSpawnRate() {
        const t = this.elapsedTime;
        this.spawnInterval = Math.max(
            this.minSpawnInterval,
            2.5 - t * 0.015
        );
        this.maxEnemies = Math.floor(5 + t * 0.08);
    }

    _updateAvailableEnemies() {
        this.availableEnemies = MASS_TIERS[this.massLevel] || MASS_TIERS[0];
    }

    update(deltaTime, camera, baseX, baseY, playerX, playerY, baseRadius = 30) {
        if (!this.roundActive) return;

        this.elapsedTime += deltaTime;

        this.difficultyTimer += deltaTime;
        if (this.difficultyTimer >= this.difficultyInterval) {
            this.difficultyTimer = 0;
            this.currentRound++;
            this._scaleDifficulty();
            this._updateAvailableEnemies();
        }

        this._updateSpawnRate();

        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval && this.enemies.length < this.maxEnemies) {
            this.spawnTimer = 0;
            this._spawnEnemy(camera);
        }

        this._updateEnemies(deltaTime, baseX, baseY, playerX, playerY, baseRadius);
        this._handleEnemyShooting(playerX, playerY);
        this._updateEnemyProjectiles(deltaTime);
    }

    _spawnEnemy(camera) {
        if (this.availableEnemies.length === 0) return;

        const typeKey = this.availableEnemies[Math.floor(Math.random() * this.availableEnemies.length)];
        const enemyConfig = { ...ENEMY_TYPES[typeKey] };
        if (!enemyConfig) return;

        enemyConfig.hp = Math.round(enemyConfig.hp * this.hpMult);
        enemyConfig.speed = Math.round(enemyConfig.speed * this.speedMult);

        const { x, y } = this._getSpawnPosition(camera);
        const enemy = new Enemy(x, y, enemyConfig);

        if (Math.random() < 0.06) {
            enemy.isBrilliant = true;
            enemy.hp = Math.round(enemy.hp * 3);
            enemy.maxHp = enemy.hp;
        }

        this.enemies.push(enemy);
    }

    _getSpawnPosition(camera) {
        const mapRadius = this.mapRadius;
        const side = Math.floor(Math.random() * 4);
        const margin = 60;
        let x, y;
        switch (side) {
            case 0: x = camera.x - margin; y = camera.y + Math.random() * camera.height; break;
            case 1: x = camera.x + camera.width + margin; y = camera.y + Math.random() * camera.height; break;
            case 2: x = camera.x + Math.random() * camera.width; y = camera.y - margin; break;
            case 3: x = camera.x + Math.random() * camera.width; y = camera.y + camera.height + margin; break;
        }
        const distFromCenter = Math.sqrt(x * x + y * y);
        if (distFromCenter > mapRadius) {
            const angle = Math.atan2(y, x);
            x = Math.cos(angle) * (mapRadius - 50);
            y = Math.sin(angle) * (mapRadius - 50);
        }
        return { x, y };
    }

    _updateEnemies(deltaTime, baseX, baseY, playerX, playerY, baseRadius = 30) {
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

    unlockEnemy(enemyType) {
        if (!this.availableEnemies.includes(enemyType)) {
            this.availableEnemies.push(enemyType);
        }
    }

    addBonusTime(seconds) {
        this.bonusTime += seconds;
    }

    addCoinMult(percent) {
        this.coinMult += percent;
    }

    render(ctx) {
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
    }
}
