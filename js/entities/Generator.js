import { STRUCTURES } from '../data/structures.js';

export class Generator {
    constructor(x, y, level = 0) {
        this.type = 'generator';
        this.x = x;
        this.y = y;
        this.level = level;
        this.config = STRUCTURES.generator.levels[level];
        this.radius = STRUCTURES.generator.size;
        this.duration = this.config.duration;
        this.maxDuration = this.config.duration;
        this.coinRate = this.config.coinRate;
        this.coinInterval = this.config.coinInterval;
        this.refuelCost = this.config.refuelCost;
        this.active = true;
        this.timer = 0;
        this.coinTimer = 0;
        this.pulseTimer = 0;
    }

    update(deltaTime) {
        this.pulseTimer += deltaTime * 3;

        if (!this.active) return null;

        this.timer += deltaTime;
        this.coinTimer += deltaTime;

        if (this.coinTimer >= this.coinInterval) {
            this.coinTimer = 0;
            return this.coinRate;
        }

        if (this.timer >= this.duration) {
            this.active = false;
        }

        return null;
    }

    refuel() {
        this.active = true;
        this.timer = 0;
        this.coinTimer = 0;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const pulse = this.active ? Math.sin(this.pulseTimer) * 0.2 + 0.8 : 0.4;

        ctx.globalAlpha = pulse;
        ctx.fillStyle = this.active ? STRUCTURES.generator.color : '#555';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = STRUCTURES.generator.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.restore();

        if (this.active) {
            const barWidth = this.radius * 2;
            const barHeight = 3;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.radius - 8;

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            const timePercent = 1 - (this.timer / this.maxDuration);
            ctx.fillStyle = STRUCTURES.generator.color;
            ctx.fillRect(barX, barY, barWidth * timePercent, barHeight);
        }
    }
}
