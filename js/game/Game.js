import { Player } from '../entities/Player.js';
import { Base } from '../entities/Base.js';
import { Camera } from './Camera.js';
import { Input } from '../systems/Input.js';
import { WaveManager } from '../systems/WaveManager.js';
import { Fragment } from '../entities/Fragment.js';
import { Shop } from '../systems/Shop.js';
import { UpgradeSystem } from '../systems/UpgradeSystem.js';
import { AbilitySystem } from '../systems/AbilitySystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { ChestSystem } from '../systems/ChestSystem.js';
import { BaseDefense } from '../systems/BaseDefense.js';
import { PlacementSystem } from '../systems/PlacementSystem.js';
import { UpgradeTree } from '../systems/UpgradeTree.js';
import { TreeRenderer } from '../systems/TreeRenderer.js';
import { STRUCTURES } from '../data/structures.js';
import { ScreenShake } from '../utils/ScreenShake.js';
import { DamageNumbers } from '../utils/DamageNumbers.js';
import { ABILITIES } from '../data/abilities.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isRunning = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.gameOver = false;
        this.paused = false;
        this.killCount = 0;
        this.damageFlash = 0;
        this.baseFlash = 0;
        this.levelUpFlash = 0;

        this.input = new Input(canvas);
        this.camera = new Camera(0, 0);
        this.player = new Player(0, 0);
        this.base = new Base(0, 0);
        this.projectiles = [];
        this.fragments = [];
        this.explosions = [];
        this.particles = new ParticleSystem(500);
        this.screenShake = new ScreenShake();
        this.damageNumbers = new DamageNumbers(100);
        this.waveManager = new WaveManager();
        this.fragmentCount = 0;
        this.shop = new Shop();
        this.upgradeSystem = new UpgradeSystem();
        this.abilitySystem = new AbilitySystem();
        this.chestSystem = new ChestSystem();
        this.baseDefense = new BaseDefense();
        this.placementSystem = new PlacementSystem();
        this.upgradeTree = new UpgradeTree();
        this.treeRenderer = null;

        this.gridCanvas = null;
        this.gridCtx = null;
        this.lastGridCamX = -9999;
        this.lastGridCamY = -9999;

        this._prevHp = -1;
        this._prevMaxHp = -1;
        this._prevXp = -1;
        this._prevXpToNext = -1;
        this._prevLevel = -1;
        this._prevFragments = -1;
        this._prevCoins = -1;
        this._prevWaveText = '';
        this._prevLevelText = '';

        this.hpFill = document.querySelector('.hp-fill');
        this.hpText = document.getElementById('hp-text');
        this.xpFill = document.querySelector('.xp-fill');
        this.xpLevel = document.getElementById('xp-level');
        this.upgradeBtn = document.getElementById('upgrade-btn');
        this.fragmentsCount = document.getElementById('fragments-count');
        this.waveInfo = document.getElementById('wave-info');
        this.waveLevel = document.getElementById('wave-level');
        this.waveEnemies = document.getElementById('wave-enemies');
        this.coinsCount = document.getElementById('coins-count');

        this.bossHpContainer = document.getElementById('boss-hp-container');
        this.bossName = document.getElementById('boss-name');
        this.bossHpFill = document.getElementById('boss-hp-fill');

        this.shopPanel = document.getElementById('shop-panel');
        this.shopCoinsCount = document.getElementById('shop-coins-count');
        this.shopClose = document.getElementById('shop-close');

        this.upgradePanel = document.getElementById('upgrade-panel');
        this.upgradeOptions = document.getElementById('upgrade-options');

        this.abilitySlot = document.getElementById('ability-slot');
        this.abilityCooldown = document.getElementById('ability-cooldown');

        this.gameoverPanel = document.getElementById('gameover-panel');
        this.gameoverLevel = document.getElementById('gameover-level');
        this.gameoverKills = document.getElementById('gameover-kills');
        this.gameoverRestart = document.getElementById('gameover-restart');

        this.pausePanel = document.getElementById('pause-panel');

        this.treePanel = document.getElementById('tree-panel');
        this.treeViewport = document.getElementById('tree-viewport');
        this.treeCoinsCount = document.getElementById('tree-coins-count');
        this.treeClose = document.getElementById('tree-close');

        this.shopItems = document.querySelectorAll('.shop-item');
        this.shopItems.forEach(item => {
            item.addEventListener('click', () => this.handleShopAction(item.dataset.action));
        });

        this.shopClose.addEventListener('click', () => this.toggleShop());
        this.treeClose.addEventListener('click', () => this.toggleTree());
        this.upgradeBtn.addEventListener('click', () => this.toggleTree());
        this.abilitySlot.addEventListener('click', () => this.useAbility());
        this.gameoverRestart.addEventListener('click', () => this.restart());

        this.chestRewardPopup = document.getElementById('chest-reward-popup');
        this.chestRewardRarity = document.getElementById('chest-reward-rarity');
        this.chestRewardIcon = document.getElementById('chest-reward-icon');
        this.chestRewardName = document.getElementById('chest-reward-name');
        this.chestRewardDesc = document.getElementById('chest-reward-desc');
        this.chestRewardClose = document.getElementById('chest-reward-close');
        this.chestRewardClose.addEventListener('click', () => this.closeChestReward());

        document.getElementById('pause-resume').addEventListener('click', () => this.togglePause());
        document.getElementById('pause-restart').addEventListener('click', () => this.restart());

        window.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            if (e.key === 'Escape') {
                if (this.upgradeTree.isOpen) {
                    this.toggleTree();
                } else if (this.shop.isOpen) {
                    this.toggleShop();
                } else if (this.upgradeSystem.isShowingUpgrades) {
                    this.closeUpgrades();
                } else {
                    this.togglePause();
                }
            }
            if (e.key === 'b' || e.key === 'B') {
                if (!this.paused) this.toggleShop();
            }
            if (e.key === 'e' || e.key === 'E') {
                if (!this.paused) this.toggleTree();
            }
            if (e.key === 'q' || e.key === 'Q') {
                this.useAbility();
            }
            if (e.key === 't' || e.key === 'T') {
                if (!this.paused) this.toggleTree();
            }
        });

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    restart() {
        this.gameOver = false;
        this.paused = false;
        this.killCount = 0;
        this.damageFlash = 0;
        this.baseFlash = 0;
        this.levelUpFlash = 0;
        this.player = new Player(0, 0);
        this.base = new Base(0, 0);
        this.projectiles = [];
        this.fragments = [];
        this.explosions = [];
        this.waveManager = new WaveManager();
        this.fragmentCount = 0;
        this.upgradeSystem = new UpgradeSystem();
        this.abilitySystem = new AbilitySystem();
        this.upgradeTree = new UpgradeTree();
        if (this.treeRenderer) {
            this.treeRenderer.destroy();
            this.treeRenderer = null;
        }
        this.abilitySlot.classList.remove('unlocked');
        document.getElementById('ability-icon').textContent = '';
        this.gameoverPanel.classList.add('hidden');
        this.pausePanel.classList.add('hidden');
        this._prevHp = -1;
        this._prevXp = -1;
        this._prevLevel = -1;
        this._prevFragments = -1;
        this._prevCoins = -1;
        this._prevWaveText = '';
        this._prevLevelText = '';
    }

    togglePause() {
        if (this.gameOver || this.shop.isOpen || this.upgradeSystem.isShowingUpgrades || this.upgradeTree.isOpen) return;
        this.paused = !this.paused;
        if (this.paused) {
            this.pausePanel.classList.remove('hidden');
        } else {
            this.pausePanel.classList.add('hidden');
        }
    }

    useAbility() {
        if (this.shop.isOpen || this.upgradeSystem.isShowingUpgrades || this.upgradeTree.isOpen || this.gameOver || this.paused) return;

        const result = this.abilitySystem.use('explosion', this.player.x, this.player.y, this.waveManager.enemies);
        if (result) {
            this.explosions.push({
                x: result.x,
                y: result.y,
                radius: 0,
                maxRadius: result.radius,
                alpha: 1,
                duration: 0.3,
                timer: 0
            });
            this.screenShake.trigger(8, 0.3);
            for (const enemy of result.hitEnemies) {
                this.damageNumbers.add(enemy.x, enemy.y - enemy.radius, 40, '#ffeb3b');
            }
        }
    }

    toggleShop() {
        if (this.paused) return;
        this.shop.isOpen = !this.shop.isOpen;
        if (this.shop.isOpen) {
            this.shopPanel.classList.remove('hidden');
            this.shopCoinsCount.textContent = this.shop.coins;
            this.updateShopItems();
        } else {
            this.shopPanel.classList.add('hidden');
        }
    }

    toggleTree() {
        if (this.paused) return;
        this.upgradeTree.isOpen = !this.upgradeTree.isOpen;
        if (this.upgradeTree.isOpen) {
            this.treePanel.classList.remove('hidden');
            this.treeCoinsCount.textContent = this.shop.coins;

            if (!this.treeRenderer) {
                this.treeRenderer = new TreeRenderer(this.treeViewport, this.upgradeTree, this.shop);
                this.treeRenderer.onUnlock = (nodeId) => this.unlockTreeNode(nodeId);
            }
            this.treeRenderer.renderAll();
        } else {
            this.treePanel.classList.add('hidden');
            if (this.treeRenderer) this.treeRenderer.hideTooltip();
        }
    }

    unlockTreeNode(nodeId) {
        const result = this.upgradeTree.unlock(nodeId, this.shop);
        if (!result) return;

        this.treeRenderer.updateNodeState(nodeId);
        this.treeRenderer.revealChildren(nodeId, result.revealed);
        this.treeRenderer.hideTooltip();
        this.applyTreeEffects();
        this.treeCoinsCount.textContent = this.shop.coins;
    }

    applyTreeEffects() {
        const effects = this.upgradeTree.getUnlockedEffects();
        for (const effect of effects) {
            const { stat, percent, flat } = effect;
            if (stat === 'heal') {
                this.player.hp = Math.min(this.player.hp + flat, this.player.maxHp);
            } else if (percent) {
                this.player[stat] = this.player[stat] * (1 + percent);
            } else if (flat) {
                this.player[stat] += flat;
                if (stat === 'maxHp') {
                    this.player.hp += flat;
                }
            }
        }
    }

    updateShopItems() {
        const explosionItem = document.querySelector('[data-action="buy-explosion"]');
        if (this.abilitySystem.unlocked.includes('explosion')) {
            explosionItem.querySelector('.shop-price').textContent = 'OWNED';
            explosionItem.style.opacity = '0.5';
        }
    }

    handleShopAction(action) {
        if (action === 'sell-square') {
            if (this.fragmentCount >= 1) {
                this.fragmentCount -= 1;
                this.shop.sellFragments('square', 1);
                this.updateShopUI();
            }
        } else if (action === 'sell-triangle') {
            if (this.fragmentCount >= 1) {
                this.fragmentCount -= 1;
                this.shop.sellFragments('triangle', 1);
                this.updateShopUI();
            }
        } else if (action === 'buy-explosion') {
            if (this.shop.canAfford(50) && !this.abilitySystem.unlocked.includes('explosion')) {
                this.shop.spend(50);
                this.abilitySystem.unlock('explosion');
                this.abilitySlot.classList.add('unlocked');
                document.getElementById('ability-icon').textContent = '💥';
                this.updateShopUI();
                this.updateShopItems();
            }
        } else if (action === 'open-chest') {
            if (this.chestSystem.canOpen(this.shop.coins)) {
                this.shop.spend(this.chestSystem.chestCost);
                const reward = this.chestSystem.openChest();
                if (reward) {
                    this.showChestReward(reward);
                    this.updateShopUI();
                }
            }
        } else if (action.startsWith('buy-')) {
            const type = action.replace('buy-', '');
            const config = STRUCTURES[type];
            if (config) {
                const count = this.baseDefense.getStructureCount(type);
                const level = Math.min(count, config.levels.length - 1);
                const cost = config.levels[level].cost;
                if (this.shop.canAfford(cost)) {
                    this.shop.spend(cost);
                    this.placementSystem.start(type, level);
                    this.toggleShop();
                    this.updateShopUI();
                }
            }
        } else if (action === 'repair-walls') {
            const cost = 5;
            if (this.shop.canAfford(cost) && this.baseDefense.hasDamagedWalls()) {
                this.shop.spend(cost);
                this.baseDefense.repairAllWalls();
                this.updateShopUI();
            }
        } else if (action === 'refuel-generator') {
            const cost = 3;
            if (this.fragmentCount >= cost && this.baseDefense.hasInactiveGenerators()) {
                this.fragmentCount -= cost;
                this.baseDefense.refuelAllGenerators();
                this.updateShopUI();
            }
        }
    }

    updateShopUI() {
        this.shopCoinsCount.textContent = this.shop.coins;
        this.coinsCount.textContent = this.shop.coins;

        const chestItem = document.querySelector('[data-action="open-chest"]');
        if (this.chestSystem.getChestCount() === 0) {
            chestItem.classList.add('disabled');
            document.getElementById('chest-price').textContent = 'No chests';
        } else if (!this.shop.canAfford(this.chestSystem.chestCost)) {
            chestItem.classList.add('disabled');
            document.getElementById('chest-price').textContent = this.chestSystem.chestCost + ' coins';
        } else {
            chestItem.classList.remove('disabled');
            document.getElementById('chest-price').textContent = this.chestSystem.chestCost + ' coins';
        }

        this.updateStructureShopItem('turret');
        this.updateStructureShopItem('wall');
        this.updateStructureShopItem('shield');
        this.updateStructureShopItem('generator');

        const repairItem = document.querySelector('[data-action="repair-walls"]');
        const repairPriceEl = document.getElementById('repair-price');
        if (!this.baseDefense.hasDamagedWalls()) {
            repairItem.classList.add('disabled');
            repairPriceEl.textContent = 'No walls';
        } else if (!this.shop.canAfford(5)) {
            repairItem.classList.add('disabled');
            repairPriceEl.textContent = '5 coins';
        } else {
            repairItem.classList.remove('disabled');
            repairPriceEl.textContent = '5 coins';
        }

        const refuelItem = document.querySelector('[data-action="refuel-generator"]');
        const refuelPriceEl = document.getElementById('refuel-price');
        if (!this.baseDefense.hasInactiveGenerators()) {
            refuelItem.classList.add('disabled');
            refuelPriceEl.textContent = 'All active';
        } else if (this.fragmentCount < 3) {
            refuelItem.classList.add('disabled');
            refuelPriceEl.textContent = '3 fragments';
        } else {
            refuelItem.classList.remove('disabled');
            refuelPriceEl.textContent = '3 fragments';
        }
    }

    updateStructureShopItem(type) {
        const config = STRUCTURES[type];
        const item = document.querySelector(`[data-action="buy-${type}"]`);
        const priceEl = document.getElementById(`${type}-price`);
        const count = this.baseDefense.getStructureCount(type);
        const level = Math.min(count, config.levels.length - 1);
        const cost = config.levels[level].cost;

        priceEl.textContent = cost + ' coins';
        if (level > 0) {
            priceEl.textContent += ' (Lv.' + (level + 1) + ')';
        }

        if (!this.shop.canAfford(cost)) {
            item.classList.add('disabled');
        } else {
            item.classList.remove('disabled');
        }
    }

    showChestReward(reward) {
        this.pendingChestReward = reward;
        this.chestRewardRarity.textContent = reward.rarity;
        this.chestRewardRarity.style.color = reward.rarity === 'EPIC' ? '#ffd54f' : reward.rarity === 'RARE' ? '#4fc3f7' : '#aaa';
        this.chestRewardIcon.textContent = reward.icon;
        this.chestRewardName.textContent = reward.name;
        this.chestRewardDesc.textContent = reward.description;
        this.chestRewardPopup.classList.remove('hidden');
    }

    closeChestReward() {
        if (this.pendingChestReward) {
            this.applyChestReward(this.pendingChestReward);
            this.pendingChestReward = null;
        }
        this.chestRewardPopup.classList.add('hidden');
    }

    applyChestReward(reward) {
        const { stat, percent, flat } = reward.effect;
        if (stat === 'heal') {
            this.player.hp = Math.min(this.player.hp + flat, this.player.maxHp);
        } else if (stat === 'multishot') {
            this.player.multishot = (this.player.multishot || 0) + flat;
        } else if (stat === 'ricochet') {
            this.player.ricochet = (this.player.ricochet || 0) + flat;
        } else if (stat === 'critChance') {
            this.player.critChance = (this.player.critChance || 0) + percent;
        } else if (stat === 'chainLightning') {
            this.player.chainLightning = (this.player.chainLightning || 0) + flat;
        } else if (stat === 'tempShield') {
            this.player.tempShieldDuration = flat;
        } else if (percent) {
            this.player[stat] = this.player[stat] * (1 + percent);
        } else if (flat) {
            this.player[stat] += flat;
        }
    }

    showUpgrades() {
        if (this.paused) return;
        this.upgradeSystem.showUpgradeOptions();
        this.renderUpgradeOptions();
        this.levelUpFlash = 0.5;
    }

    renderUpgradeOptions() {
        this.upgradeOptions.innerHTML = '';
        for (const upgrade of this.upgradeSystem.pendingUpgrades) {
            const el = document.createElement('div');
            el.className = 'upgrade-option';
            el.innerHTML = `
                <span class="upgrade-icon">${upgrade.icon}</span>
                <div class="upgrade-info">
                    <div class="upgrade-name">${upgrade.name}</div>
                    <div class="upgrade-desc">${upgrade.description}</div>
                </div>
            `;
            el.addEventListener('click', () => this.selectUpgrade(upgrade.id));
            this.upgradeOptions.appendChild(el);
        }
        this.upgradePanel.classList.remove('hidden');
    }

    selectUpgrade(upgradeId) {
        const upgrade = this.upgradeSystem.selectUpgrade(upgradeId);
        if (upgrade) {
            this.applyUpgrade(upgrade);
        }
        this.upgradePanel.classList.add('hidden');
    }

    closeUpgrades() {
        this.upgradeSystem.isShowingUpgrades = false;
        this.upgradePanel.classList.add('hidden');
    }

    applyUpgrade(upgrade) {
        const { stat, percent, flat } = upgrade.effect;
        if (stat === 'heal') {
            this.player.hp = Math.min(this.player.hp + flat, this.player.maxHp);
        } else if (percent) {
            this.player[stat] = this.player[stat] * (1 + percent);
        } else if (flat) {
            this.player[stat] += flat;
            if (stat === 'maxHp') {
                this.player.hp += flat;
            }
        }
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.width = rect.width;
        this.height = rect.height;

        this.camera.resize(this.width, this.height);
        this.gridCanvas = null;
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop(this.lastTime);
    }

    stop() {
        this.isRunning = false;
    }

    gameLoop(currentTime) {
        if (!this.isRunning) return;

        this.deltaTime = (currentTime - this.lastTime) / 1000;
        if (this.deltaTime > 0.1) this.deltaTime = 0.1;
        this.lastTime = currentTime;

        this.update();
        this.render();
        this.updateHud();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        if (this.gameOver || this.paused) return;
        if (this.shop.isOpen || this.upgradeSystem.isShowingUpgrades || this.upgradeTree.isOpen) return;

        this.player.update(this.deltaTime, this.input, this.camera);
        this.camera.follow(this.player);

        this.abilitySystem.update(this.deltaTime);
        this.screenShake.update(this.deltaTime);
        this.damageNumbers.update(this.deltaTime);

        if (this.placementSystem.active) {
            this.placementSystem.update(this.input.mouse.x, this.input.mouse.y, this.camera, this.base.x, this.base.y, this.baseDefense);

            if (this.input.keys['r']) {
                this.placementSystem.toggleRotation();
                this.input.keys['r'] = false;
            }

            if (this.input.consumeClick()) {
                if (this.placementSystem.isValid) {
                    this.baseDefense.createStructure(
                        this.placementSystem.structureType,
                        this.placementSystem.x,
                        this.placementSystem.y,
                        this.placementSystem.level,
                        this.placementSystem.rotation
                    );
                }
                this.placementSystem.cancel();
                return;
            }

            if (this.input.keys['escape']) {
                this.placementSystem.cancel();
                return;
            }
        }

        if (this.damageFlash > 0) this.damageFlash -= this.deltaTime;
        if (this.baseFlash > 0) this.baseFlash -= this.deltaTime;
        if (this.levelUpFlash > 0) this.levelUpFlash -= this.deltaTime;

        const projectile = this.player.tryShoot(this.input);
        if (projectile) {
            this.projectiles.push(projectile);
        }

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            if (p.update) {
                p.update(this.deltaTime);
            } else {
                p.x += p.vx * this.deltaTime;
                p.y += p.vy * this.deltaTime;
                p.distanceTraveled = (p.distanceTraveled || 0) + Math.sqrt(p.vx * p.vx + p.vy * p.vy) * this.deltaTime;
                if (p.distanceTraveled >= (p.maxDistance || 800)) {
                    p.alive = false;
                }
            }
            if (!p.alive) {
                this.projectiles[i] = this.projectiles[this.projectiles.length - 1];
                this.projectiles.pop();
            }
        }

        this.waveManager.update(
            this.deltaTime,
            this.camera,
            this.base.x, this.base.y,
            this.player.x, this.player.y,
            this.base.collisionRadius
        );

        const enemies = this.waveManager.enemies;
        for (let i = 0; i < enemies.length; i++) {
            for (let j = i + 1; j < enemies.length; j++) {
                const a = enemies[i];
                const b = enemies[j];
                if (!a.alive || !b.alive) continue;
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const minDist = a.collisionRadius + b.collisionRadius;
                if (dist < minDist && dist > 0) {
                    const overlap = (minDist - dist) * 0.5;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    a.x -= nx * overlap;
                    a.y -= ny * overlap;
                    b.x += nx * overlap;
                    b.y += ny * overlap;
                }
            }
        }

        const structureCoins = this.baseDefense.update(this.deltaTime, this.waveManager.enemies, this.projectiles, this.waveManager.enemyProjectiles);
        if (structureCoins > 0) {
            this.shop.coins += structureCoins;
        }

        for (const enemy of this.waveManager.enemies) {
            for (let i = this.projectiles.length - 1; i >= 0; i--) {
                const p = this.projectiles[i];
                if (!p.alive || !enemy.alive) continue;
                let hit = false;
                if (p.isCollidingWith) {
                    hit = p.isCollidingWith(enemy);
                } else {
                    const dx = p.x - enemy.x;
                    const dy = p.y - enemy.y;
                    const rSum = (p.radius || 3) + enemy.collisionRadius;
                    hit = dx * dx + dy * dy < rSum * rSum;
                }
                if (hit) {
                    enemy.takeDamage(p.damage);
                    p.alive = false;
                    this.particles.emit(enemy.x, enemy.y, enemy.color, 4);
                    this.damageNumbers.add(enemy.x, enemy.y - enemy.radius - 10, p.damage, '#fff');
                    this.input.showHit();
                }
            }
        }

        this.projectiles = this.projectiles.filter(p => p.alive);

        for (let i = this.waveManager.enemies.length - 1; i >= 0; i--) {
            const enemy = this.waveManager.enemies[i];
            if (!enemy.alive && enemy.hp <= 0) {
                this.dropFragments(enemy);
                this.upgradeSystem.addXp(enemy.reward.fragments * 10);
                this.killCount++;
                this.particles.emit(enemy.x, enemy.y, enemy.color, 16);
                this.particles.emit(enemy.x, enemy.y, '#fff', 6);
                this.screenShake.trigger(3, 0.15);

                if (enemy.isBrilliant) {
                    this.chestSystem.spawnChest(enemy.x, enemy.y);
                    this.particles.emit(enemy.x, enemy.y, '#ffd54f', 20);
                }
            }
        }

        for (const enemy of this.waveManager.enemies) {
            if (enemy.alive && enemy.isCollidingWith(this.base) && enemy.canDamage()) {
                let damage = enemy.damage;
                damage = this.baseDefense.absorbDamageForBase(damage);
                if (damage > 0) {
                    this.base.takeDamage(damage);
                }
                enemy.applyDamageCooldown();
                this.baseFlash = 0.2;
                this.screenShake.trigger(5, 0.2);
            }
        }

        for (const enemy of this.waveManager.enemies) {
            if (enemy.alive && enemy.isCollidingWith(this.player) && enemy.canDamage()) {
                this.player.takeDamage(enemy.damage);
                enemy.applyDamageCooldown();
                this.damageFlash = 0.2;
                this.screenShake.trigger(6, 0.25);
                this.particles.emit(this.player.x, this.player.y, '#4fc3f7', 8);
            }
        }

        for (const p of this.waveManager.enemyProjectiles) {
            if (!p.alive) continue;
            const dx = p.x - this.player.x;
            const dy = p.y - this.player.y;
            const rSum = p.radius + this.player.collisionRadius;
            if (dx * dx + dy * dy < rSum * rSum) {
                this.player.takeDamage(p.damage);
                p.alive = false;
                this.damageFlash = 0.2;
                this.screenShake.trigger(4, 0.2);
                this.particles.emit(this.player.x, this.player.y, '#4fc3f7', 6);
            }
        }

        for (const p of this.waveManager.enemyProjectiles) {
            if (!p.alive) continue;
            const dx = p.x - this.base.x;
            const dy = p.y - this.base.y;
            const rSum = p.radius + this.base.collisionRadius;
            if (dx * dx + dy * dy < rSum * rSum) {
                let damage = p.damage;
                damage = this.baseDefense.absorbDamageForBase(damage);
                if (damage > 0) {
                    this.base.takeDamage(damage);
                }
                p.alive = false;
                this.baseFlash = 0.2;
                this.screenShake.trigger(4, 0.2);
            }
        }

        for (let i = this.fragments.length - 1; i >= 0; i--) {
            const frag = this.fragments[i];
            if (frag.alive) {
                frag.update(this.deltaTime, this.player.x, this.player.y);
                if (frag.canCollect(this.player.x, this.player.y)) {
                    frag.alive = false;
                    this.fragmentCount++;
                    this.particles.emit(frag.x, frag.y, frag.color, 4);
                }
            }
            if (!frag.alive) {
                this.fragments[i] = this.fragments[this.fragments.length - 1];
                this.fragments.pop();
            }
        }

        this.chestSystem.update(this.deltaTime);

        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.timer += this.deltaTime;
            exp.radius = (exp.timer / exp.duration) * exp.maxRadius;
            exp.alpha = 1 - (exp.timer / exp.duration);
            if (exp.timer >= exp.duration) {
                this.explosions[i] = this.explosions[this.explosions.length - 1];
                this.explosions.pop();
            }
        }

        this.particles.update(this.deltaTime);

        if (this.player.hp <= 0 || this.base.hp <= 0) {
            this.gameOver = true;
            this.gameoverLevel.textContent = this.waveManager.currentLevel + 1;
            this.gameoverKills.textContent = this.killCount;
            this.gameoverPanel.classList.remove('hidden');
            this.screenShake.trigger(10, 0.5);
        }

        if (this.waveManager.levelComplete && !this.waveManager.betweenLevels) {
            this.waveManager.nextLevel();
        }
    }

    dropFragments(enemy) {
        const count = enemy.reward.fragments;
        for (let i = 0; i < count; i++) {
            const offsetX = (Math.random() - 0.5) * 30;
            const offsetY = (Math.random() - 0.5) * 30;
            this.fragments.push(new Fragment(enemy.x + offsetX, enemy.y + offsetY, enemy.config));
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.ctx.save();
        this.screenShake.apply(this.ctx);
        this.ctx.translate(-this.camera.x, -this.camera.y);

        this.drawMapBoundary();
        this.drawGrid();

        for (const frag of this.fragments) {
            frag.render(this.ctx);
        }

        this.chestSystem.render(this.ctx);

        this.base.render(this.ctx, this.camera, this.player.x, this.player.y, this.input.mouse.x, this.input.mouse.y);

        this.baseDefense.render(this.ctx);

        if (this.baseFlash > 0) {
            this.ctx.globalAlpha = this.baseFlash * 0.6;
            this.ctx.fillStyle = '#f44336';
            this.ctx.beginPath();
            this.ctx.arc(this.base.x, this.base.y, this.base.radius + 5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        }

        this.waveManager.render(this.ctx);

        for (const p of this.projectiles) {
            p.renderTrail(this.ctx);
            p.render(this.ctx);
        }

        for (const p of this.waveManager.enemyProjectiles) {
            if (p.alive) {
                this.ctx.fillStyle = '#ff5252';
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }

        for (const exp of this.explosions) {
            this.ctx.globalAlpha = exp.alpha * 0.4;
            this.ctx.fillStyle = '#ff9800';
            this.ctx.beginPath();
            this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.globalAlpha = exp.alpha;
            this.ctx.strokeStyle = '#ffeb3b';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.globalAlpha = 1;
        }

        this.particles.render(this.ctx);
        this.damageNumbers.render(this.ctx);

        this.player.render(this.ctx);

        this.ctx.restore();

        this.drawVignette();

        if (this.placementSystem.active) {
            this.placementSystem.render(this.ctx);
        }

        if (this.damageFlash > 0) {
            this.ctx.globalAlpha = this.damageFlash * 0.4;
            this.ctx.fillStyle = '#f44336';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.globalAlpha = 1;
        }

        if (this.levelUpFlash > 0) {
            this.ctx.globalAlpha = this.levelUpFlash * 0.3;
            this.ctx.fillStyle = '#ffd54f';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.globalAlpha = 1;
        }
    }

    drawMapBoundary() {
        const r = 1750;
        this.ctx.strokeStyle = 'rgba(79, 195, 247, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([20, 10]);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, r, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawVignette() {
        const r = 1750;
        const screenCenter = this.camera.worldToScreen(0, 0);
        const screenEdge = this.camera.worldToScreen(r, 0);
        const screenRadius = Math.abs(screenEdge.x - screenCenter.x);

        const innerRadius = Math.max(screenRadius * 0.6, 100);
        const outerRadius = screenRadius + 200;

        const gradient = this.ctx.createRadialGradient(
            screenCenter.x, screenCenter.y, innerRadius,
            screenCenter.x, screenCenter.y, outerRadius
        );
        gradient.addColorStop(0, 'oklch(0 0 0 / 0)');
        gradient.addColorStop(0.3, 'oklch(0.05 0 0 / 0.05)');
        gradient.addColorStop(0.5, 'oklch(0.08 0 0 / 0.15)');
        gradient.addColorStop(0.65, 'oklch(0.1 0 0 / 0.3)');
        gradient.addColorStop(0.8, 'oklch(0.08 0 0 / 0.55)');
        gradient.addColorStop(0.9, 'oklch(0.05 0 0 / 0.75)');
        gradient.addColorStop(1, 'oklch(0.03 0 0 / 0.95)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    updateHud() {
        const circumference = 283;
        const hpPercent = this.player.hp / this.player.maxHp;
        const xpPercent = this.upgradeSystem.xp / this.upgradeSystem.xpToNext;

        if (this._prevHp !== Math.ceil(this.player.hp) || this._prevMaxHp !== this.player.maxHp) {
            this.hpFill.style.strokeDashoffset = circumference * (1 - hpPercent);
            this.hpText.textContent = Math.ceil(this.player.hp);
            this._prevHp = Math.ceil(this.player.hp);
            this._prevMaxHp = this.player.maxHp;
        }

        if (this._prevXp !== this.upgradeSystem.xp || this._prevXpToNext !== this.upgradeSystem.xpToNext) {
            this.xpFill.style.strokeDashoffset = circumference * (1 - xpPercent);
            this._prevXp = this.upgradeSystem.xp;
            this._prevXpToNext = this.upgradeSystem.xpToNext;
        }

        if (this._prevLevel !== this.upgradeSystem.playerLevel) {
            this.xpLevel.textContent = this.upgradeSystem.playerLevel;
            this._prevLevel = this.upgradeSystem.playerLevel;
        }

        if (this.upgradeSystem.xp >= this.upgradeSystem.xpToNext) {
            this.upgradeBtn.classList.remove('hidden');
        } else {
            this.upgradeBtn.classList.add('hidden');
        }

        if (this.abilitySystem.unlocked.includes('explosion')) {
            const cd = this.abilitySystem.getCooldown('explosion');
            const maxCd = ABILITIES.explosion.cooldown;
            this.abilityCooldown.style.height = (cd / maxCd * 100) + '%';
        }

        if (this._prevFragments !== this.fragmentCount) {
            this.fragmentsCount.textContent = this.fragmentCount;
            this._prevFragments = this.fragmentCount;
        }

        if (this._prevCoins !== this.shop.coins) {
            this.coinsCount.textContent = this.shop.coins;
            this._prevCoins = this.shop.coins;
        }

        const config = this.waveManager.getLevelConfig();
        const boss = this.waveManager.enemies.find(e => e.config.name.includes('BOSS'));

        const levelText = 'LEVEL ' + (this.waveManager.currentLevel + 1);
        if (this._prevLevelText !== levelText) {
            this.waveLevel.textContent = levelText;
            this._prevLevelText = levelText;
        }

        if (config.isBoss && boss) {
            this.bossHpContainer.classList.remove('hidden');
            this.bossName.textContent = boss.config.name;
            this.bossHpFill.style.width = (boss.hp / boss.maxHp * 100) + '%';
            if (this._prevWaveText !== 'boss') {
                this.waveEnemies.textContent = 'BOSS FIGHT';
                this._prevWaveText = 'boss';
            }
        } else {
            this.bossHpContainer.classList.add('hidden');
            let enemyText;
            if (config.isBoss) {
                enemyText = '';
            } else if (this.waveManager.betweenLevels) {
                const countdown = Math.ceil(this.waveManager.betweenLevelsDuration - this.waveManager.betweenLevelsTimer);
                enemyText = 'NEXT WAVE IN ' + countdown;
            } else {
                const killed = this.waveManager.enemiesSpawned - this.waveManager.enemies.length;
                enemyText = 'ENEMIES: ' + Math.max(killed, 0) + ' / ' + config.enemyCount;
            }
            if (this._prevWaveText !== enemyText) {
                this.waveEnemies.textContent = enemyText;
                this._prevWaveText = enemyText;
            }
        }
    }

    drawGrid() {
        const gridSize = 50;
        const camX = Math.round(this.camera.x);
        const camY = Math.round(this.camera.y);

        if (!this.gridCanvas || camX !== this.lastGridCamX || camY !== this.lastGridCamY) {
            this.lastGridCamX = camX;
            this.lastGridCamY = camY;

            if (!this.gridCanvas) {
                this.gridCanvas = document.createElement('canvas');
                this.gridCtx = this.gridCanvas.getContext('2d');
            }

            this.gridCanvas.width = this.width + gridSize * 2;
            this.gridCanvas.height = this.height + gridSize * 2;

            this.gridCtx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);
            this.gridCtx.strokeStyle = '#1a1a2e';
            this.gridCtx.lineWidth = 1;

            const offsetX = camX % gridSize;
            const offsetY = camY % gridSize;

            this.gridCtx.beginPath();
            for (let x = -gridSize; x <= this.gridCanvas.width; x += gridSize) {
                this.gridCtx.moveTo(x - offsetX, 0);
                this.gridCtx.lineTo(x - offsetX, this.gridCanvas.height);
            }
            for (let y = -gridSize; y <= this.gridCanvas.height; y += gridSize) {
                this.gridCtx.moveTo(0, y - offsetY);
                this.gridCtx.lineTo(this.gridCanvas.width, y - offsetY);
            }
            this.gridCtx.stroke();
        }

        this.ctx.drawImage(this.gridCanvas, this.camera.x - gridSize, this.camera.y - gridSize);
    }
}
