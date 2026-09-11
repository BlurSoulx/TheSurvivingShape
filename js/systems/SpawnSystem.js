import { Enemy } from '../entities/Enemy.js';
import { ENEMY_TYPES } from '../data/enemies.js';

export class SpawnSystem {
    constructor() {
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnInterval = 2;
        this.maxEnemies = 10;
    }

    update(deltaTime, camera, baseX, baseY, allowedTypes) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval && this.enemies.length < this.maxEnemies) {
            this.spawnTimer = 0;
            this.spawnEnemy(camera, baseX, baseY, allowedTypes);
        }

        for (const enemy of this.enemies) {
            enemy.update(deltaTime, baseX, baseY);
        }

        this.enemies = this.enemies.filter(e => e.alive);
    }

    spawnEnemy(camera, baseX, baseY, allowedTypes) {
        const typeKey = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
        const config = ENEMY_TYPES[typeKey];

        const side = Math.floor(Math.random() * 4);
        let x, y;
        const margin = 60;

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

        const enemy = new Enemy(x, y, config);
        this.enemies.push(enemy);
    }

    render(ctx) {
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
    }
}