export class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.zoom = 1;
    }

    follow(target) {
        this.x = target.x - this.width / 2;
        this.y = target.y - this.height / 2;
    }

    setMenuView() {
        this.zoom = 1.35;
        this.x = -this.width * 0.65;
        this.y = -this.height * 0.5;
    }

    setGameView() {
        this.zoom = 1;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    worldToScreen(wx, wy) {
        return {
            x: wx - this.x,
            y: wy - this.y
        };
    }

    isVisible(wx, wy, margin = 0) {
        return (
            wx > this.x - margin &&
            wx < this.x + this.width + margin &&
            wy > this.y - margin &&
            wy < this.y + this.height + margin
        );
    }
}