import { UPGRADE_TREE, TREE_NODE_SIZE, BRANCH_COLORS, getNodeBranch } from '../data/upgradeTree.js';
import { NODE_STATE } from './UpgradeTree.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export class TreeRenderer {
    constructor(viewportEl, upgradeTree, shop, input) {
        this.viewport = viewportEl;
        this.upgradeTree = upgradeTree;
        this.shop = shop;
        this.input = input;

        this.content = document.createElement('div');
        this.content.className = 'tree-content';

        this.svgLayer = document.createElementNS(SVG_NS, 'svg');
        this.svgLayer.classList.add('tree-connections');

        this.nodeLayer = document.createElement('div');
        this.nodeLayer.className = 'tree-nodes';

        this.content.appendChild(this.svgLayer);
        this.content.appendChild(this.nodeLayer);
        this.viewport.appendChild(this.content);

        this.domNodes = {};
        this.domConnections = {};

        this.cardEl = document.getElementById('node-card');
        this.cardName = document.getElementById('node-card-name');
        this.cardDesc = document.getElementById('node-card-desc');
        this.cardCost = document.getElementById('node-card-cost');
        this.cardBuy = document.getElementById('node-card-buy');
        this.pendingNodeId = null;

        this.offsetX = 0;
        this.offsetY = 0;
        this.scale = 1;

        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;

        this._onMouseDown = this._onMouseDown.bind(this);
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onMouseUp = this._onMouseUp.bind(this);
        this._onWheel = this._onWheel.bind(this);

        this.viewport.addEventListener('mousedown', this._onMouseDown);
        window.addEventListener('mousemove', this._onMouseMove);
        window.addEventListener('mouseup', this._onMouseUp);
        this.viewport.addEventListener('wheel', this._onWheel, { passive: false });

        this.cardBuy.addEventListener('click', () => {
            if (this.pendingNodeId) {
                this.onUnlock(this.pendingNodeId);
            }
        });

        this.onUnlock = () => {};

        this._centerOnRoot();
    }

    _centerOnRoot() {
        const vp = this.viewport.getBoundingClientRect();
        const rootNode = UPGRADE_TREE['root'];
        this.offsetX = vp.width / 2 - rootNode.position.x;
        this.offsetY = vp.height / 2 - rootNode.position.y;
        this._applyTransform();
    }

    _applyTransform() {
        this.content.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`;
        this.content.style.transformOrigin = '0 0';
    }

    _onMouseDown(e) {
        if (e.target.closest('.tree-node') || e.target.closest('#node-card')) return;
        this.isDragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragOffsetX = this.offsetX;
        this.dragOffsetY = this.offsetY;
        this.viewport.style.cursor = 'none';
    }

    _onMouseMove(e) {
        if (!this.isDragging) return;
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        this.offsetX = this.dragOffsetX + dx;
        this.offsetY = this.dragOffsetY + dy;
        this._applyTransform();
    }

    _onMouseUp() {
        this.isDragging = false;
        this.viewport.style.cursor = 'none';
    }

    _onWheel(e) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        this.scale = Math.max(0.3, Math.min(2, this.scale + delta));
        this._applyTransform();
    }

    renderAll() {
        this.nodeLayer.innerHTML = '';
        this.svgLayer.innerHTML = '';
        this.domNodes = {};
        this.domConnections = {};

        const allIds = this.upgradeTree.getAllNodeIds();

        for (const id of allIds) {
            this._createNodeElement(id);
        }

        for (const id of allIds) {
            const node = UPGRADE_TREE[id];
            if (node.parent) {
                this._createConnection(node.parent, id);
            }
        }
    }

    revealChildren(parentId, childIds) {
        for (const childId of childIds) {
            this._createNodeElement(childId, true);
            this._createConnection(parentId, childId, true);
        }
    }

    _createNodeElement(id, animate = false) {
        if (this.domNodes[id]) return;

        const node = UPGRADE_TREE[id];
        const state = this.upgradeTree.getState(id);
        const branch = getNodeBranch(id);

        const el = document.createElement('div');
        el.className = 'tree-node';
        el.dataset.nodeId = id;
        el.dataset.branch = branch || '';

        if (id === 'root') {
            el.classList.add('root-node');
        } else {
            el.classList.add('state-' + state);
            if (branch) el.classList.add('branch-' + branch);
        }

        el.style.left = (node.position.x - TREE_NODE_SIZE / 2) + 'px';
        el.style.top = (node.position.y - TREE_NODE_SIZE / 2) + 'px';

        if (id === 'root') {
            const icon = document.createElement('span');
            icon.className = 'tree-node-icon';
            icon.textContent = node.icon;
            el.appendChild(icon);
        } else if (state === NODE_STATE.LOCKED) {
            const lock = document.createElement('span');
            lock.className = 'tree-node-lock';
            lock.textContent = '🔒';
            el.appendChild(lock);
        } else {
            const icon = document.createElement('span');
            icon.className = 'tree-node-icon';
            icon.textContent = node.icon;
            el.appendChild(icon);

            if (state === NODE_STATE.UNLOCKED) {
                const check = document.createElement('span');
                check.className = 'tree-node-check';
                check.textContent = '✓';
                el.appendChild(check);
            }
        }

        if (id !== 'root') {
            el.addEventListener('mouseover', (e) => {
                e.stopPropagation();
                const state = this.upgradeTree.getState(id);
                if (state === NODE_STATE.LOCKED) {
                    this.input.cursor.setCursor('uiLocked');
                } else if (state === NODE_STATE.AVAILABLE) {
                    this.input.cursor.setCursor('uiHover');
                } else {
                    this.input.cursor.setCursor('ui');
                }
                if (!this._tooltipNodeId) {
                    this._showTooltip(id, el);
                }
            });

            el.addEventListener('mouseout', (e) => {
                if (!el.contains(e.relatedTarget)) {
                    this.hideTooltip();
                    this.input.cursor.setCursor('ui');
                }
            });

            el.addEventListener('click', (e) => {
                e.stopPropagation();
                const state = this.upgradeTree.getState(id);
                if (state === NODE_STATE.AVAILABLE) {
                    this.onUnlock(id);
                }
            });
        }

        this.nodeLayer.appendChild(el);
        this.domNodes[id] = el;

        if (animate) {
            el.classList.add('revealing');
            el.addEventListener('animationend', () => {
                el.classList.remove('revealing');
            }, { once: true });
        }
    }

    _createConnection(parentId, childId, animate = false) {
        const key = `${parentId}->${childId}`;
        if (this.domConnections[key]) return;

        const parent = UPGRADE_TREE[parentId];
        const child = UPGRADE_TREE[childId];
        if (!parent || !child) return;

        const px = parent.position.x;
        const py = parent.position.y;
        const cx = child.position.x;
        const cy = child.position.y;

        const parentOffset = (parentId === 'root' ? TREE_NODE_SIZE * Math.SQRT2 / 2 : TREE_NODE_SIZE / 2) - 2;
        const childOffset = (childId === 'root' ? TREE_NODE_SIZE * Math.SQRT2 / 2 : TREE_NODE_SIZE / 2) - 2;

        const midY = (py + cy) / 2;

        const d = `M ${px} ${py + parentOffset} ` +
                  `L ${px} ${midY} ` +
                  `L ${cx} ${midY} ` +
                  `L ${cx} ${cy - childOffset}`;

        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');

        if (this.upgradeTree.isUnlocked(childId)) {
            const branch = getNodeBranch(childId);
            path.classList.add('active');
            if (branch) path.classList.add('branch-' + branch);
        }

        if (animate) {
            const length = 500;
            path.style.strokeDasharray = length;
            path.style.strokeDashoffset = length;
            path.classList.add('drawing');
            path.addEventListener('animationend', () => {
                path.style.strokeDasharray = 'none';
                path.style.strokeDashoffset = '0';
                path.classList.remove('drawing');
            }, { once: true });
        }

        this.svgLayer.appendChild(path);
        this.domConnections[key] = path;
    }

    updateNodeState(id) {
        const el = this.domNodes[id];
        if (!el) return;

        el.classList.remove('state-unlocked', 'state-available', 'state-locked');
        el.classList.remove('branch-damage', 'branch-attack', 'branch-health', 'branch-economy');

        const state = this.upgradeTree.getState(id);
        const branch = getNodeBranch(id);

        el.classList.add('state-' + state);
        if (branch) el.classList.add('branch-' + branch);

        const existingIcon = el.querySelector('.tree-node-icon');
        const existingLock = el.querySelector('.tree-node-lock');
        const existingCheck = el.querySelector('.tree-node-check');

        if (existingLock) existingLock.remove();
        if (existingCheck) existingCheck.remove();

        if (state === NODE_STATE.UNLOCKED) {
            if (!existingIcon) {
                const icon = document.createElement('span');
                icon.className = 'tree-node-icon';
                icon.textContent = UPGRADE_TREE[id].icon;
                el.appendChild(icon);
            }
            if (id !== 'root') {
                const check = document.createElement('span');
                check.className = 'tree-node-check';
                check.textContent = '✓';
                el.appendChild(check);
            }
            for (const key of Object.keys(this.domConnections)) {
                if (key.endsWith('->' + id)) {
                    this.domConnections[key].classList.add('active');
                    if (branch) this.domConnections[key].classList.add('branch-' + branch);
                }
            }
        } else if (state === NODE_STATE.AVAILABLE) {
            if (existingIcon) {
                existingIcon.textContent = UPGRADE_TREE[id].icon;
            }
        }

        this._updateConnectionStates();
    }

    _updateConnectionStates() {
        for (const key of Object.keys(this.domConnections)) {
            const childId = key.split('->')[1];
            const childState = this.upgradeTree.getState(childId);
            const path = this.domConnections[key];

            path.classList.remove('active', 'branch-damage', 'branch-attack', 'branch-health', 'branch-economy');

            if (childState === NODE_STATE.UNLOCKED) {
                const branch = getNodeBranch(childId);
                path.classList.add('active');
                if (branch) path.classList.add('branch-' + branch);
            }
        }
    }

    _showTooltip(nodeId, el) {
        const node = UPGRADE_TREE[nodeId];
        if (!node) return;

        this._tooltipNodeId = nodeId;
        this.pendingNodeId = nodeId;
        const state = this.upgradeTree.getState(nodeId);

        this.cardName.textContent = node.name;
        this.cardDesc.textContent = node.description;

        if (state === NODE_STATE.UNLOCKED) {
            this.cardCost.textContent = '✓ UNLOCKED';
            this.cardBuy.classList.add('hidden');
        } else if (state === NODE_STATE.LOCKED) {
            this.cardCost.textContent = '🔒 LOCKED';
            this.cardBuy.classList.add('hidden');
        } else if (node.cost.amount === 0) {
            this.cardCost.textContent = 'FREE';
            this.cardBuy.classList.remove('hidden');
            this.cardBuy.disabled = false;
            this.cardBuy.textContent = 'UNLOCK';
        } else {
            this.cardCost.textContent = `$${node.cost.amount}`;
            const canUnlock = this.upgradeTree.canUnlock(nodeId, this.shop.coins);
            this.cardBuy.classList.remove('hidden');
            this.cardBuy.disabled = !canUnlock;
            this.cardBuy.textContent = canUnlock ? 'UNLOCK' : 'NOT ENOUGH COINS';
        }

        const nodeRect = el.getBoundingClientRect();
        const cardWidth = 280;
        let left = nodeRect.left + nodeRect.width / 2 - cardWidth / 2;
        let top = nodeRect.top - 14;

        if (left < 10) left = 10;
        if (left + cardWidth > window.innerWidth - 10) left = window.innerWidth - cardWidth - 10;

        this.cardEl.style.left = left + 'px';
        this.cardEl.style.top = top + 'px';
        this.cardEl.style.transform = 'translateY(-100%)';
        this.cardEl.classList.remove('hidden');
    }

    hideTooltip() {
        this.cardEl.classList.add('hidden');
        this.cardEl.style.transform = '';
        this.pendingNodeId = null;
        this._tooltipNodeId = null;
    }

    destroy() {
        this.viewport.removeEventListener('mousedown', this._onMouseDown);
        window.removeEventListener('mousemove', this._onMouseMove);
        window.removeEventListener('mouseup', this._onMouseUp);
        this.viewport.removeEventListener('wheel', this._onWheel);
    }
}
