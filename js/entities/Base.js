import { Entity } from './Entity.js';

export class Base extends Entity {
    constructor(x, y) {
        super(x, y);
        this.radius = 40;
        this.collisionRadius = 40;
        this.hp = 500;
        this.maxHp = 500;
        this.sides = 6;
        this.fragmentProgress = 0;
        this.fragmentCount = 0;
        this.fragmentNeeded = 50;
        this.pulseTimer = 0;
        this.flashTimer = 0;
    }

    flash() {
        this.flashTimer = 0.3;
    }

    render(ctx, camera, playerX, playerY, mouseX, mouseY) {
        this.pulseTimer += 1 / 60;
        if (this.flashTimer > 0) this.flashTimer -= 1 / 60;

        const pulse = Math.sin(this.pulseTimer * 2) * 0.15;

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

        const ringRadius = this.radius + 12;
        ctx.strokeStyle = 'rgba(79, 195, 247, 0.15)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();

        if (this.fragmentProgress > 0) {
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + (Math.PI * 2) * Math.min(this.fragmentProgress, 1);

            ctx.strokeStyle = this.flashTimer > 0 ? '#fff' : '#4fc3f7';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#4fc3f7';
            ctx.shadowBlur = 8 + pulse * 10;
            ctx.beginPath();
            ctx.arc(this.x, this.y, ringRadius, startAngle, endAngle);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        const screenMx = mouseX + camera.x;
        const screenMy = mouseY + camera.y;
        const dmx = screenMx - this.x;
        const dmy = screenMy - this.y;
        const mouseDist = Math.sqrt(dmx * dmx + dmy * dmy);

        if (this._hideTooltip) return;
        if (mouseDist < this.radius + 25) {
            const text = this.fragmentCount + ' / ' + this.fragmentNeeded;
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#4fc3f7';
            ctx.fillText(text, this.x, this.y - this.radius - 30);
        }
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
        }
    }
}
