export class Input {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = {};
        this.mouse = { x: 0, y: 0, down: false, clicked: false };
        this.crosshair = document.getElementById('crosshair');
        this.hitmarker = document.getElementById('hitmarker');
        this.hitTimer = 0;

        this._onKeyDown = this._onKeyDown.bind(this);
        this._onKeyUp = this._onKeyUp.bind(this);
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onMouseDown = this._onMouseDown.bind(this);
        this._onMouseUp = this._onMouseUp.bind(this);

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
        window.addEventListener('mousemove', this._onMouseMove);
        canvas.addEventListener('mousedown', this._onMouseDown);
        canvas.addEventListener('mouseup', this._onMouseUp);
    }

    _onKeyDown(e) {
        this.keys[e.key.toLowerCase()] = true;
    }

    _onKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    _onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.crosshair.style.left = e.clientX + 'px';
        this.crosshair.style.top = e.clientY + 'px';
        this.hitmarker.style.left = e.clientX + 'px';
        this.hitmarker.style.top = e.clientY + 'px';
    }

    _onMouseDown(e) {
        if (e.button === 0) {
            this.mouse.down = true;
            this.mouse.clicked = true;
        }
    }

    _onMouseUp(e) {
        if (e.button === 0) {
            this.mouse.down = false;
        }
    }

    showHit() {
        this.hitmarker.classList.add('show');
        clearTimeout(this.hitTimer);
        this.hitTimer = setTimeout(() => {
            this.hitmarker.classList.remove('show');
        }, 100);
    }

    consumeClick() {
        if (this.mouse.clicked) {
            this.mouse.clicked = false;
            return true;
        }
        return false;
    }
}