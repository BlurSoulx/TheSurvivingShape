import { STRUCTURES, PLACEMENT_RANGE } from '../data/structures.js';

export class PlacementSystem {
    constructor() {
        this.active = false;
        this.structureType = null;
        this.level = 0;
        this.x = 0;
        this.y = 0;
        this.rotation = 0;
        this.isValid = false;
        this.baseX = 0;
        this.baseY = 0;
    }

    start(type, level = 0) {
        this.active = true;
        this.structureType = type;
        this.level = level;
        this.rotation = 0;
    }

    cancel() {
        this.active = false;
        this.structureType = null;
    }

    toggleRotation() {
        this.rotation = this.rotation === 0 ? 1 : 0;
    }

    update(mouseX, mouseY, camera, baseX, baseY, baseDefense) {
        if (!this.active) return;

        this.x = mouseX + camera.x;
        this.y = mouseY + camera.y;
        this.baseX = baseX;
        this.baseY = baseY;

        this.isValid = baseDefense.canPlace(this.structureType, this.x, this.y, baseX, baseY);
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();

        ctx.globalAlpha = 0.2;
        ctx.strokeStyle = '#4fc3f7';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(this.baseX, this.baseY, PLACEMENT_RANGE, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const config = STRUCTURES[this.structureType];
        const color = this.isValid ? 'rgba(76, 175, 80, 0.5)' : 'rgba(244, 67, 54, 0.5)';
        const strokeColor = this.isValid ? '#4caf50' : '#f44336';

        ctx.globalAlpha = 0.6;
        ctx.fillStyle = color;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;

        if (this.structureType === 'turret') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.globalAlpha = 0.15;
            ctx.beginPath();
            ctx.arc(this.x, this.y, config.levels[this.level].range, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.structureType === 'wall') {
            const w = config.levels[this.level].width;
            const h = config.levels[this.level].height;
            if (this.rotation === 1) {
                ctx.fillRect(this.x - h / 2, this.y - w / 2, h, w);
                ctx.strokeRect(this.x - h / 2, this.y - w / 2, h, w);
            } else {
                ctx.fillRect(this.x - w / 2, this.y - h / 2, w, h);
                ctx.strokeRect(this.x - w / 2, this.y - h / 2, w, h);
            }
        } else if (this.structureType === 'shield') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (this.structureType === 'generator') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, config.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }
}
