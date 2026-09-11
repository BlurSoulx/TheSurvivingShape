import { Enemy } from '../entities/Enemy.js';
import { ENEMY_TYPES } from '../data/enemies.js';
import { LEVELS } from '../data/levels.js';

export class WaveManager {
    constructor() {
        this.currentLevel = 0;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.enemies = [];
        this.levelComplete = false;
        this.betweenLevels = false;
        this.betweenLevelsTimer = 0;
        this.betweenLevelsDuration = 3;
        this.enemyProjectiles = [];
    }

    getLevelConfig() {
        return LEVELS[Math.min(this.currentLevel, LEVELS.length - 1)];
    }

    update(deltaTime, camera, baseX, baseY, playerX, playerY, baseRadius = 30) {
        if (this.betweenLevels) {
            this.betweenLevelsTimer += deltaTime;
            if (this.betweenLevelsTimer >= this.betweenLevelsDuration) {
                this.betweenLevels = false;
                this.betweenLevelsTimer = 0;
                this.startNextLevel();
            }
            this.updateEnemies(deltaTime, baseX, baseY, playerX, playerY, baseRadius);
            this.updateEnemyProjectiles(deltaTime);
            return;
        }

        const config = this.getLevelConfig();

        if (!config.isBoss) {
            this.spawnTimer += deltaTime;
            if (this.spawnTimer >= config.spawnInterval && this.enemiesSpawned < config.enemyCount) {
                this.spawnTimer = 0;
                this.spawnEnemy(camera, config);
                this.enemiesSpawned++;
            }
        } else if (this.enemies.length === 0 && this.enemiesSpawned === 0) {
            this.spawnBoss(camera, config);
            this.enemiesSpawned++;
        }

        this.updateEnemies(deltaTime, baseX, baseY, playerX, playerY, baseRadius);
        this.handleEnemyShooting(playerX, playerY);
        this.updateEnemyProjectiles(deltaTime);

        if (this.enemies.length === 0 && this.enemiesSpawned >= config.enemyCount) {
            this.levelComplete = true;
        }
    }

    updateEnemies(deltaTime, baseX, baseY, playerX, playerY, baseRadius = 30) {
        for (const enemy of this.enemies) {
            if (!enemy.alive) continue;

            if (enemy.config.behavior === 'TARGET_PLAYER') {
                enemy.update(deltaTime, playerX, playerY);
            } else {
                enemy.update(deltaTime, baseX, baseY, baseRadius);
            }
        }
        this.enemies = this.enemies.filter(e => e.alive);
    }

    handleEnemyShooting(playerX, playerY) {
        for (const enemy of this.enemies) {
            if (!enemy.alive || !enemy.canShoot) continue;

            const shot = enemy.tryShoot(playerX, playerY);
            if (shot) {
                this.enemyProjectiles.push({
                    x: shot.x,
                    y: shot.y,
                    vx: Math.cos(shot.angle) * shot.speed,
                    vy: Math.sin(shot.angle) * shot.speed,
                    damage: shot.damage,
                    radius: 5,
                    alive: true,
                    distanceTraveled: 0,
                    maxDistance: 600
                });
            }
        }
    }

    updateEnemyProjectiles(deltaTime) {
        for (const p of this.enemyProjectiles) {
            if (!p.alive) continue;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.distanceTraveled += Math.sqrt(p.vx * p.vx + p.vy * p.vy) * deltaTime;
            if (p.distanceTraveled >= p.maxDistance) {
                p.alive = false;
            }
        }
        this.enemyProjectiles = this.enemyProjectiles.filter(p => p.alive);
    }

    spawnEnemy(camera, config) {
        const typeKey = config.types[Math.floor(Math.random() * config.types.length)];
        const enemyConfig = { ...ENEMY_TYPES[typeKey] };
        enemyConfig.hp = Math.round(enemyConfig.hp * config.hpMult);
        enemyConfig.speed = Math.round(enemyConfig.speed * config.speedMult);

        const { x, y } = this.getSpawnPosition(camera);
        const enemy = new Enemy(x, y, enemyConfig);

        if (Math.random() < 0.06) {
            enemy.isBrilliant = true;
        }

        this.enemies.push(enemy);
    }

    spawnBoss(camera, config) {
        const enemyConfig = { ...ENEMY_TYPES[config.bossType] };
        enemyConfig.hp = Math.round(enemyConfig.hp * config.hpMult);
        enemyConfig.speed = Math.round(enemyConfig.speed * config.speedMult);
        enemyConfig.size = enemyConfig.size * 3;
        enemyConfig.name = enemyConfig.name + ' BOSS';
        enemyConfig.color = '#b71c1c';
        enemyConfig.strokeColor = '#d32f2f';

        const { x, y } = this.getSpawnPosition(camera);
        this.enemies.push(new Enemy(x, y, enemyConfig));
    }

    getSpawnPosition(camera, mapRadius = 1750) {
        const side = Math.floor(Math.random() * 4);
        const margin = 60;
        let x, y;

        switch (side) {
            case 0:
                x = camera.x - margin;
                y = camera.y + Math.random() * camera.height;
                break;
            case 1:
                x = camera.x + camera.width + margin;
                y = camera.y + Math.random() * camera.height;
                break;
            case 2:
                x = camera.x + Math.random() * camera.width;
                y = camera.y - margin;
                break;
            case 3:
                x = camera.x + Math.random() * camera.width;
                y = camera.y + camera.height + margin;
                break;
        }

        const distFromCenter = Math.sqrt(x * x + y * y);
        if (distFromCenter > mapRadius) {
            const angle = Math.atan2(y, x);
            x = Math.cos(angle) * (mapRadius - 50);
            y = Math.sin(angle) * (mapRadius - 50);
        }

        return { x, y };
    }

    nextLevel() {
        this.betweenLevels = true;
        this.betweenLevelsTimer = 0;
        this.levelComplete = false;
    }

    startNextLevel() {
        this.currentLevel++;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.levelComplete = false;
    }

    render(ctx) {
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
    }
}