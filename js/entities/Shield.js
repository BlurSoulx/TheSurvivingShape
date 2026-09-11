import { STRUCTURES } from '../data/structures.js';

export class Shield {
    constructor(x, y, level = 0) {
        this.type = 'shield';
        this.x = x;
        this.y = y;
        this.level = level;
        this.config = STRUCTURES.shield.levels[level];
        this.radius = STRUCTURES.shield.size;
        this.absorption = this.config.absorption;
        this.maxAbsorption = this.config.absorption;
        this.alive = true;
        this.pulseTimer = 0;
    }

    update(deltaTime) {
        this.pulseTimer += deltaTime * 2;
    }

    absorbDamage(amount) {
        if (this.absorption <= 0) return 0;
        const absorbed = Math.min(amount, this.absorption);
        this.absorption -= absorbed;
        if (this.absorption <= 0) {
            this.alive = false;
        }
        return amount - absorbed;
    }

    repair() {
        this.absorption = this.maxAbsorption;
        this.alive = true;
    }

    render(ctx) {
        if (!this.alive) return;

        const pulse = Math.sin(this.pulseTimer) * 0.15 + 0.85;

        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.globalAlpha = 0.3 * pulse;
        ctx.fillStyle = STRUCTURES.shield.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.7 * pulse;
        ctx.strokeStyle = STRUCTURES.shield.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.restore();

        const barWidth = this.radius * 2;
        const barHeight = 3;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.radius - 8;

        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        const hpPercent = this.absorption / this.maxAbsorption;
        ctx.fillStyle = STRUCTURES.shield.color;
        ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
    }
}
