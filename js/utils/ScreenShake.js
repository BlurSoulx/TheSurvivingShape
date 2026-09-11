export class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.timer = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    trigger(intensity, duration) {
        this.intensity = intensity;
        this.duration = duration;
        this.timer = 0;
    }

    update(deltaTime) {
        if (this.timer < this.duration) {
            this.timer += deltaTime;
            const progress = this.timer / this.duration;
            const decay = 1 - progress;
            this.offsetX = (Math.random() - 0.5) * this.intensity * decay * 2;
            this.offsetY = (Math.random() - 0.5) * this.intensity * decay * 2;
        } else {
            this.offsetX = 0;
            this.offsetY = 0;
        }
    }

    apply(ctx) {
        ctx.translate(this.offsetX, this.offsetY);
    }
}