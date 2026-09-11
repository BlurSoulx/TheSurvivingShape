export class Entity {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = 0;
        this.collisionRadius = 0;
        this.alive = true;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
    }

    getDistanceSqTo(entity) {
        const dx = entity.x - this.x;
        const dy = entity.y - this.y;
        return dx * dx + dy * dy;
    }

    getAngleTo(entity) {
        const dx = entity.x - this.x;
        const dy = entity.y - this.y;
        return Math.atan2(dy, dx);
    }

    isCollidingWith(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const radiusSum = this.collisionRadius + other.collisionRadius;
        return dx * dx + dy * dy < radiusSum * radiusSum;
    }
}
