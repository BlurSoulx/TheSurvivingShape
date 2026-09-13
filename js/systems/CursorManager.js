export const CURSOR_TYPES = {
    gameplay: { className: 'cursor-gameplay', label: 'Default' },
    ui: { className: 'cursor-ui', label: 'UI' },
    uiHover: { className: 'cursor-ui-hover', label: 'UI Hover' },
    uiLocked: { className: 'cursor-ui-locked', label: 'UI Locked' }
};

export class CursorManager {
    constructor() {
        this.el = document.getElementById('crosshair');
        this.currentState = 'gameplay';
        this._apply();
    }

    setCursor(state) {
        if (!CURSOR_TYPES[state]) return;
        if (this.currentState === state) return;
        this.currentState = state;
        this._apply();
    }

    reset() {
        this.setCursor('gameplay');
    }

    _apply() {
        this.el.className = '';
        this.el.classList.add(CURSOR_TYPES[this.currentState].className);
    }

    updatePosition(x, y) {
        this.el.style.left = x + 'px';
        this.el.style.top = y + 'px';
    }
}
