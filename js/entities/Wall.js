import { STRUCTURES } from '../data/structures.js';

export class Wall {
    constructor(x, y, level = 0, rotation = 0) {
        this.type = 'wall';
        this.x = x;
        this.y = y;
        this.level = level;
        this.rotation = rotation;
        this.config = STRUCTURES.wall.levels[level];
        this.width = this.config.width;
        this.height = this.config.height;
        this.hp = this.config.hp;
        this.maxHp = this.config.hp;
        this.alive = true;

        if (rotation === 1) {
            const temp = this.width;
            this.width = this.height;
            this.height = temp;
        }
    }

    getCollisionBox() {
        const hw = this.width / 2;
        const hh = this.height / 2;
        return {
            left: this.x - hw,
            right: this.x + hw,
            top: this.y - hh,
            bottom: this.y + hh
        };
    }

    isCollidingWith(entity) {
        const box = this.getCollisionBox();
        const ex = entity.x;
        const ey = entity.y;
        const er = entity.collisionRadius;

        return ex + er > box.left && ex - er < box.right &&
               ey + er > box.top && ey - er < box.bottom;
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.alive = false;
        }
    }

    repair() {
        this.hp = this.maxHp;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 2);

        ctx.fillStyle = '#5d4037';
        ctx.strokeStyle = STRUCTURES.wall.color;
        ctx.lineWidth = 2;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 1;
        for (let i = -this.width / 2 + 8; i < this.width / 2; i += 10) {
            ctx.beginPath();
            ctx.moveTo(i, -this.height / 2);
            ctx.lineTo(i, this.height / 2);
            ctx.stroke();
        }

        ctx.restore();

        if (this.hp < this.maxHp) {
            const barWidth = this.width;
            const barHeight = 3;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.height / 2 - 8;

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            const hpPercent = this.hp / this.maxHp;
            ctx.fillStyle = hpPercent > 0.5 ? '#4caf50' : '#ff9800';
            ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
        }
    }
}
