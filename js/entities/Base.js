import { Entity } from './Entity.js';

export class Base extends Entity {
    constructor(x, y) {
        super(x, y);
        this.radius = 40;
        this.collisionRadius = 40;
        this.hp = 500;
        this.maxHp = 500;
        this.sides = 6;
        this.hpBarOpacity = 0;
        this.hpBarTargetOpacity = 0;
    }

    render(ctx, camera, playerX, playerY, mouseX, mouseY) {
        ctx.fillStyle = '#1b5e20';
        ctx.strokeStyle = '#4caf50';
        ctx.lineWidth = 3;

        ctx.beginPath();
        for (let i = 0; i < this.sides; i++) {
            const angle = (i / this.sides) * Math.PI * 2 - Math.PI / 2;
            const px = this.x + Math.cos(angle) * this.radius;
            const py = this.y + Math.sin(angle) * this.radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#66bb6a';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();

        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const screenMx = mouseX + camera.x;
        const screenMy = mouseY + camera.y;
        const dmx = screenMx - this.x;
        const dmy = screenMy - this.y;
        const mouseDist = Math.sqrt(dmx * dmx + dmy * dmy);

        this.hpBarTargetOpacity = (dist < 80 || mouseDist < this.radius + 20) ? 1 : 0;

        const fadeSpeed = 4;
        if (this.hpBarOpacity < this.hpBarTargetOpacity) {
            this.hpBarOpacity = Math.min(this.hpBarOpacity + fadeSpeed * (1 / 60), 1);
        } else if (this.hpBarOpacity > this.hpBarTargetOpacity) {
            this.hpBarOpacity = Math.max(this.hpBarOpacity - fadeSpeed * (1 / 60), 0);
        }

        if (this.hpBarOpacity > 0) {
            const barWidth = 50;
            const barHeight = 5;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.radius - 20;
            const cornerRadius = 3;

            ctx.globalAlpha = this.hpBarOpacity;

            ctx.fillStyle = '#1a1a2e';
            this.roundRect(ctx, barX - 1, barY - 1, barWidth + 2, barHeight + 2, cornerRadius + 1);
            ctx.fill();

            const hpPercent = this.hp / this.maxHp;
            let barColor = '#4caf50';
            if (hpPercent < 0.3) barColor = '#f44336';
            else if (hpPercent < 0.6) barColor = '#ff9800';

            ctx.fillStyle = barColor;
            this.roundRect(ctx, barX, barY, barWidth * hpPercent, barHeight, cornerRadius);
            ctx.fill();

            ctx.globalAlpha = 1;
        }
    }

    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
        }
    }
}