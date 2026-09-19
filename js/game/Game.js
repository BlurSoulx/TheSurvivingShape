import { Player } from '../entities/Player.js';
import { Base } from '../entities/Base.js';
import { Camera } from './Camera.js';
import { Input } from '../systems/Input.js';
import { RoundManager } from '../systems/RoundManager.js';
import { Shop } from '../systems/Shop.js';
import { AbilitySystem } from '../systems/AbilitySystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { ChestSystem } from '../systems/ChestSystem.js';
import { BaseDefense } from '../systems/BaseDefense.js';
import { PlacementSystem } from '../systems/PlacementSystem.js';
import { STRUCTURES } from '../data/structures.js';
import { ScreenShake } from '../utils/ScreenShake.js';
import { DamageNumbers } from '../utils/DamageNumbers.js';
import { ABILITIES } from '../data/abilities.js';
import { CoreEvolution } from '../systems/CoreEvolution.js';
import { XPOrb } from '../entities/XPOrb.js';
import { XPSystem } from '../systems/XPSystem.js';
import { WEAPONS } from '../data/weapons.js';
import { CHEST_REWARDS } from '../data/chestRewards.js';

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

        this.input = new Input(canvas);
        this.camera = new Camera(0, 0);
        this.player = new Player(0, 0);
        this.base = new Base(0, 0);
        this.projectiles = [];
        this.xpOrbs = [];
        this.explosions = [];
        this.particles = new ParticleSystem(500);
        this.screenShake = new ScreenShake();
        this.damageNumbers = new DamageNumbers(100);
        this.roundManager = new RoundManager();
        this.shop = new Shop();
        this.abilitySystem = new AbilitySystem();
        this.chestSystem = new ChestSystem();
        this.baseDefense = new BaseDefense();
        this.placementSystem = new PlacementSystem();
        this.coreEvolution = new CoreEvolution();
        this.xpSystem = new XPSystem();

        this.gridCanvas = null;
        this.gridCtx = null;
        this.lastGridCamX = -9999;
        this.lastGridCamY = -9999;

        this._prevHp = -1;
        this._prevMaxHp = -1;
        this._prevXp = -1;
        this._prevLevel = -1;
        this._prevCoins = -1;
        this._prevLevelText = '';
        this._prevWeapon = '';
        this._prevWeaponLevel = -1;

        this.pendingLevelUp = false;
        this.pendingChestOpen = null;
        this._chestRewardShown = false;

        this.hpFill = document.querySelector('.hp-fill');
        this.hpText = document.getElementById('hp-text');
        this.xpBarFill = document.getElementById('xp-bar-fill');
        this.xpBarLevel = document.getElementById('xp-bar-level');
        this.xpBarText = document.getElementById('xp-bar-text');
        this.waveInfo = document.getElementById('wave-info');
        this.waveLevel = document.getElementById('wave-level');
        this.waveEnemies = document.getElementById('wave-enemies');
        this.coinsCount = document.getElementById('coins-count');
        this.weaponIcon = document.getElementById('weapon-icon');
        this.weaponName = document.getElementById('weapon-name');
        this.weaponLevel = document.getElementById('weapon-level');

        this.bossHpContainer = document.getElementById('boss-hp-container');
        this.bossName = document.getElementById('boss-name');
        this.bossHpFill = document.getElementById('boss-hp-fill');

        this.shopPanel = document.getElementById('shop-panel');
        this.shopCoinsCount = document.getElementById('shop-coins-count');
        this.shopClose = document.getElementById('shop-close');

        this.levelupPanel = document.getElementById('levelup-panel');
        this.xpSystem._shouldQueue = () => this._chestRewardShown;
        this.xpSystem.onLevelUp = (level) => {
            if (this._chestRewardShown) {
                this.pendingLevelUp = true;
            } else {
                this.input.cursor.setCursor('ui');
            }
        };
        this.xpSystem.onUpgradeSelected = (upgrade, level) => {
            this.xpSystem.applyUpgrade(this.player, upgrade);
            this.input.cursor.reset();
            if (this.pendingChestOpen) {
                const reward = this.pendingChestOpen;
                this.pendingChestOpen = null;
                setTimeout(() => this._openChestAfterDelay(reward), 100);
            }
        };

        this.abilitySlot = document.getElementById('ability-slot');
        this.abilityCooldown = document.getElementById('ability-cooldown');

        this.gameoverPanel = document.getElementById('gameover-panel');
        this.gameoverLevel = document.getElementById('gameover-level');
        this.gameoverKills = document.getElementById('gameover-kills');
        this.gameoverRestart = document.getElementById('gameover-restart');

        this.pausePanel = document.getElementById('pause-panel');

        this.menus = document.getElementById('menus');

        this.shopItems = document.querySelectorAll('.shop-item');
        this.shopItems.forEach(item => {
            item.addEventListener('click', () => this.handleShopAction(item.dataset.action));
            item.addEventListener('mouseover', () => {
                const action = item.dataset.action;
                if (action === 'buy-explosion' && this.abilitySystem.unlocked.includes('explosion')) {
                    this.input.cursor.setCursor('uiLocked');
                } else {
                    this.input.cursor.setCursor('uiHover');
                }
            });
            item.addEventListener('mouseout', () => {
                this.input.cursor.setCursor('ui');
            });
        });

        this.shopClose.addEventListener('click', () => this.toggleShop());
        this.shopClose.addEventListener('mouseover', () => this.input.cursor.setCursor('uiHover'));
        this.shopClose.addEventListener('mouseout', () => this.input.cursor.setCursor('ui'));
        this.abilitySlot.addEventListener('click', () => this.useAbility());
        this.gameoverRestart.addEventListener('click', () => this.restart());
        this.gameoverRestart.addEventListener('mouseover', () => this.input.cursor.setCursor('uiHover'));
        this.gameoverRestart.addEventListener('mouseout', () => this.input.cursor.setCursor('ui'));

        this.chestRewardPopup = document.getElementById('chest-reward-popup');
        this.chestRewardRarity = document.getElementById('chest-reward-rarity');
        this.chestRewardIcon = document.getElementById('chest-reward-icon');
        this.chestRewardName = document.getElementById('chest-reward-name');
        this.chestRewardDesc = document.getElementById('chest-reward-desc');
        this.chestRewardClose = document.getElementById('chest-reward-close');
        if (this.chestRewardClose) {
            this.chestRewardClose.addEventListener('click', () => this.closeChestReward());
        }

        document.getElementById('pause-resume').addEventListener('click', () => this.togglePause());
        document.getElementById('pause-restart').addEventListener('click', () => this.restart());

        window.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            if (this.xpSystem.isLevelingUp) return;
            if (e.key === 'Escape') {
                if (this.shop.isOpen) {
                    this.toggleShop();
                } else {
                    this.togglePause();
                }
            }
            if (e.key === 'b' || e.key === 'B') {
                if (!this.paused) this.toggleShop();
            }
            if (e.key === 'q' || e.key === 'Q') {
                this.useAbility();
            }
            if (e.key === 'e' || e.key === 'E') {
                this.tryOpenChest();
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
        this.pendingLevelUp = false;
        this.pendingChestOpen = null;
        this._chestRewardShown = false;
        this.player = new Player(0, 0);
        this.base = new Base(0, 0);
        this.projectiles = [];
        this.xpOrbs = [];
        this.explosions = [];
        this.roundManager = new RoundManager();
        this.abilitySystem = new AbilitySystem();
        this.coreEvolution = new CoreEvolution();
        this.xpSystem = new XPSystem();
        this.xpSystem._shouldQueue = () => this._chestRewardShown;
        this.xpSystem.onLevelUp = (level) => {
            if (this._chestRewardShown) {
                this.pendingLevelUp = true;
            } else {
                this.input.cursor.setCursor('ui');
            }
        };
        this.xpSystem.onUpgradeSelected = (upgrade, level) => {
            this.xpSystem.applyUpgrade(this.player, upgrade);
            this.input.cursor.reset();
            if (this.pendingChestOpen) {
                const reward = this.pendingChestOpen;
                this.pendingChestOpen = null;
                setTimeout(() => this._openChestAfterDelay(reward), 100);
            }
        };
        this.abilitySlot.classList.remove('unlocked');
        document.getElementById('ability-icon').textContent = '';
        this.gameoverPanel.classList.add('hidden');
        this.pausePanel.classList.add('hidden');
        this.levelupPanel.classList.add('hidden');
        this._prevHp = -1;
        this._prevXp = -1;
        this._prevLevel = -1;
        this._prevCoins = -1;
        this._prevLevelText = '';
        this.roundManager.startRound();
    }

    togglePause() {
        if (this.gameOver || this.shop.isOpen || this.xpSystem.isLevelingUp) return;
        this.paused = !this.paused;
        if (this.paused) {
            this.pausePanel.classList.remove('hidden');
            this.input.cursor.setCursor('ui');
        } else {
            this.pausePanel.classList.add('hidden');
            this.input.cursor.reset();
        }
    }

    useAbility() {
        if (this.shop.isOpen || this.gameOver || this.paused || this.xpSystem.isLevelingUp) return;

        const result = this.abilitySystem.use('explosion', this.player.x, this.player.y, this.roundManager.enemies);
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

    tryOpenChest() {
        if (this.gameOver || this.paused) return;
        if (!this.chestSystem.promptVisible) return;

        const reward = this.chestSystem.openNearestChest(this.shop.coins);
        if (reward) {
            this.shop.spend(this.chestSystem.chestCost);
            this.updateShopUI();
            if (this.xpSystem.isLevelingUp) {
                this.pendingChestOpen = reward;
            } else {
                this._openChestAfterDelay(reward);
            }
        }
    }

    _openChestAfterDelay(reward) {
        this._chestRewardShown = true;
        this.showChestReward(reward);
    }

    toggleShop() {
        if (this.paused) return;
        this.shop.isOpen = !this.shop.isOpen;
        if (this.shop.isOpen) {
            this.shopPanel.classList.remove('hidden');
            this.shopCoinsCount.textContent = this.shop.coins;
            this.updateShopItems();
            this.input.cursor.setCursor('ui');
        } else {
            this.shopPanel.classList.add('hidden');
            this.input.cursor.reset();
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
        if (action === 'buy-explosion') {
            if (this.shop.canAfford(50) && !this.abilitySystem.unlocked.includes('explosion')) {
                this.shop.spend(50);
                this.abilitySystem.unlock('explosion');
                this.abilitySlot.classList.add('unlocked');
                document.getElementById('ability-icon').textContent = '💥';
                this.updateShopUI();
                this.updateShopItems();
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
        }
    }

    updateShopUI() {
        this.shopCoinsCount.textContent = this.shop.coins;
        this.coinsCount.textContent = this.shop.coins;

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
        this.chestRewardPopup.classList.remove('hidden');
        this.chestRewardClose.classList.remove('visible');
        this.input.cursor.setCursor('ui');
        this._startSlotAnimation(reward);
    }

    _startSlotAnimation(reward) {
        const iconEl = this.chestRewardIcon;
        const nameEl = this.chestRewardName;
        const descEl = this.chestRewardDesc;
        const rarityEl = this.chestRewardRarity;
        const innerEl = document.getElementById('chest-reward-inner');

        const allRewards = CHEST_REWARDS;
        let currentIndex = 0;
        let interval = 50;
        let elapsed = 0;
        const totalDuration = 1200;

        innerEl.className = 'rarity-common';
        iconEl.classList.remove('resolved');
        iconEl.textContent = allRewards[0].icon;
        nameEl.textContent = allRewards[0].name;
        descEl.textContent = '';
        rarityEl.textContent = 'COMMON';
        rarityEl.style.color = '#aaa';

        const spin = () => {
            elapsed += interval;
            const r = allRewards[currentIndex % allRewards.length];
            const rColor = r.rarity === 'EPIC' ? '#ffd54f' : r.rarity === 'RARE' ? '#4fc3f7' : '#aaa';
            iconEl.textContent = r.icon;
            nameEl.textContent = r.name;
            rarityEl.textContent = r.rarity;
            rarityEl.style.color = rColor;

            const rClass = r.rarity === 'EPIC' ? 'rarity-epic' : r.rarity === 'RARE' ? 'rarity-rare' : 'rarity-common';
            innerEl.className = rClass;

            currentIndex++;

            if (elapsed < totalDuration * 0.6) {
                interval = 50;
            } else if (elapsed < totalDuration * 0.85) {
                interval = 120;
            } else if (elapsed < totalDuration) {
                interval = 250;
            } else {
                const finalColor = reward.rarity === 'EPIC' ? '#ffd54f' : reward.rarity === 'RARE' ? '#4fc3f7' : '#aaa';
                const finalClass = reward.rarity === 'EPIC' ? 'rarity-epic' : reward.rarity === 'RARE' ? 'rarity-rare' : 'rarity-common';
                iconEl.textContent = reward.icon;
                nameEl.textContent = reward.name;
                descEl.textContent = reward.description;
                rarityEl.textContent = reward.rarity;
                rarityEl.style.color = finalColor;
                innerEl.className = finalClass;
                iconEl.classList.add('resolved');
                this.chestRewardClose.classList.add('visible');
                return;
            }

            setTimeout(spin, interval);
        };

        spin();
    }

    closeChestReward() {
        if (this.pendingChestReward) {
            this.applyChestReward(this.pendingChestReward);
            this.pendingChestReward = null;
        }
        this.chestRewardPopup.classList.add('hidden');
        this.chestRewardClose.classList.remove('visible');
        this._chestRewardShown = false;
        this.input.cursor.reset();

        if (this.pendingLevelUp) {
            this.pendingLevelUp = false;
            setTimeout(() => this.xpSystem.processQueuedLevelUp(), 100);
        }
    }

    _onCoreEvolve() {
        this.screenShake.trigger(8, 0.4);
        this.particles.emit(this.player.x, this.player.y, '#4caf50', 30);
        this.damageNumbers.add(this.player.x, this.player.y - 40, 'CORE LV.' + (this.coreEvolution.level + 1), '#4caf50');
    }

    applyChestReward(reward) {
        const { stat, percent, flat, bracketA, bracketB, bracketC } = reward.effect;
        if (stat === 'heal') {
            this.player.hp = Math.min(this.player.hp + flat, this.player.maxHp);
        } else if (bracketA) {
            this.player.bracketA += bracketA;
        } else if (bracketB) {
            this.player.bracketB += bracketB;
        } else if (bracketC) {
            this.player.bracketC += bracketC;
        } else if (stat === 'multishot') {
            this.player.multishot = (this.player.multishot || 0) + flat;
        } else if (stat === 'chainLightning') {
            this.player.chainLightning = (this.player.chainLightning || 0) + flat;
        } else if (stat === 'pierce') {
            this.player.pierce = (this.player.pierce || 0) + flat;
        } else if (stat === 'soulsOnKill') {
            this.player.soulsOnKill = (this.player.soulsOnKill || 0) + flat;
        } else if (percent) {
            this.player[stat] = this.player[stat] * (1 + percent);
        } else if (flat) {
            this.player[stat] += flat;
        }
    }

    closeUpgrades() {
        this.input.cursor.reset();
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
        this.roundManager.startRound();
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
        if (this.shop.isOpen) return;
        if (this.xpSystem.isLevelingUp) return;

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

        const projectiles = this.player.autoShoot(this.roundManager.enemies);
        if (projectiles) {
            for (const p of projectiles) {
                this.projectiles.push(p);
            }
        }

        if (this.player.frostNova && this.player.frostNovaTimer >= 5) {
            this.player.frostNovaTimer = 0;
            for (const enemy of this.roundManager.enemies) {
                if (!enemy.alive) continue;
                const dx = enemy.x - this.player.x;
                const dy = enemy.y - this.player.y;
                if (dx * dx + dy * dy < 150 * 150) {
                    enemy.speed *= 0.3;
                    enemy._frostTimer = 1;
                    this.particles.emit(enemy.x, enemy.y, '#4fc3f7', 6);
                }
            }
        }

        for (const enemy of this.roundManager.enemies) {
            if (enemy._frostTimer > 0) {
                enemy._frostTimer -= this.deltaTime;
                if (enemy._frostTimer <= 0) {
                    enemy.speed = enemy.config.speed;
                    enemy._frostTimer = 0;
                }
            }
        }

        if (this.player.blackHole) {
            for (const enemy of this.roundManager.enemies) {
                if (!enemy.alive) continue;
                const dx = this.player.x - enemy.x;
                const dy = this.player.y - enemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 200 && dist > 0) {
                    const pull = 80;
                    enemy.x += (dx / dist) * pull * this.deltaTime;
                    enemy.y += (dy / dist) * pull * this.deltaTime;
                }
            }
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

        this.roundManager.mapRadius = this.coreEvolution.getMapRadius();
        this.player.mapRadius = this.coreEvolution.getMapRadius();
        this.roundManager.update(
            this.deltaTime,
            this.camera,
            this.base.x, this.base.y,
            this.player.x, this.player.y,
            this.base.collisionRadius
        );

        const enemies = this.roundManager.enemies;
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

        const structureCoins = this.baseDefense.update(this.deltaTime, this.roundManager.enemies, this.projectiles, this.roundManager.enemyProjectiles);
        if (structureCoins > 0) {
            this.shop.coins += structureCoins;
        }

        for (const enemy of this.roundManager.enemies) {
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
                    let dmg = p.damage;
                    const killBonus = 1 + Math.floor(this.killCount / 10) * 0.25;
                    dmg *= killBonus;
                    const isCrit = Math.random() < (this.player.critChance || 0);
                    if (isCrit) dmg *= 2;

                    const isBurn = (this.player.burnDamage || 0) > 0;
                    if (isBurn) {
                        enemy.burnDamage = this.player.burnDamage;
                        enemy.burnDuration = 3;
                        enemy.burnTimer = 0;
                        enemy.burnTickTimer = 0;
                    }

                    const isChain = (this.player.chainLightning || 0) > 0;
                    if (isChain && !enemy.chainHit) {
                        enemy.chainHit = true;
                        let closest = null;
                        let closestDist = Infinity;
                        for (const other of this.roundManager.enemies) {
                            if (other === enemy || !other.alive || other.chainHit) continue;
                            const cdx = other.x - enemy.x;
                            const cdy = other.y - enemy.y;
                            const cdist = cdx * cdx + cdy * cdy;
                            if (cdist < closestDist && cdist < 150 * 150) {
                                closestDist = cdist;
                                closest = other;
                            }
                        }
                        if (closest) {
                            const chainDmg = dmg * 0.5;
                            closest.takeDamage(Math.round(chainDmg));
                            closest.chainHit = true;
                            this.particles.emit(closest.x, closest.y, '#42a5f5', 6);
                            this.damageNumbers.add(closest.x, closest.y - closest.radius - 10, Math.round(chainDmg), '#42a5f5');
                        }
                    }

                    enemy.takeDamage(dmg);
                    this.particles.emit(enemy.x, enemy.y, enemy.color, 4);
                    const label = isCrit ? 'CRIT!' : '';
                    this.damageNumbers.add(enemy.x, enemy.y - enemy.radius - 10, dmg, isCrit ? '#ffd54f' : '#fff', label);
                    this.input.showHit();

                    if ((this.player.pierce || 0) > 0 && !p.pierceCount) {
                        p.pierceCount = 0;
                    }
                    if ((this.player.pierce || 0) > 0 && p.pierceCount < this.player.pierce) {
                        p.pierceCount++;
                    } else if ((this.player.bounce || 0) > 0 && !p.bounceCount) {
                        p.bounceCount = 0;
                    } else if ((this.player.bounce || 0) > 0 && p.bounceCount < this.player.bounce) {
                        let nextTarget = null;
                        let nextDist = Infinity;
                        for (const other of this.roundManager.enemies) {
                            if (other === enemy || !other.alive) continue;
                            const bdx = other.x - p.x;
                            const bdy = other.y - p.y;
                            const bdist = bdx * bdx + bdy * bdy;
                            if (bdist < nextDist && bdist < 200 * 200) {
                                nextDist = bdist;
                                nextTarget = other;
                            }
                        }
                        if (nextTarget) {
                            const angle = Math.atan2(nextTarget.y - p.y, nextTarget.x - p.x);
                            p.vx = Math.cos(angle) * this.player.getProjectileSpeed();
                            p.vy = Math.sin(angle) * this.player.getProjectileSpeed();
                            p.bounceCount++;
                        } else {
                            p.alive = false;
                        }
                    } else {
                        p.alive = false;
                    }
                }
            }
        }

        this.projectiles = this.projectiles.filter(p => p.alive);
        this.roundManager.enemies = this.roundManager.enemies.filter(e => e.alive);

        for (let i = this.roundManager.enemies.length - 1; i >= 0; i--) {
            const enemy = this.roundManager.enemies[i];
            if (!enemy.alive && enemy.hp <= 0) {
                const coinReward = Math.ceil(enemy.reward.fragments * this.roundManager.coinMult);
                this.shop.coins += coinReward;
                this.roundManager.roundCoinsEarned += coinReward;
                this.roundManager.roundKills++;
                this.killCount++;

                const typeName = enemy.config.name;
                if (!this.roundManager.roundKillsByType[typeName]) {
                    this.roundManager.roundKillsByType[typeName] = { count: 0, coins: 0 };
                }
                this.roundManager.roundKillsByType[typeName].count++;
                this.roundManager.roundKillsByType[typeName].coins += coinReward;

                const result = this.coreEvolution.addEnergy(typeName);
                if (result.evolved) {
                    this._onCoreEvolve();
                    this.shop.coins += result.coinReward;
                    this.roundManager.roundCoinsEarned += result.coinReward;
                    this.damageNumbers.add(this.player.x, this.player.y - 60, result.coinReward, '#ffc107', '$');
                }

                this.particles.emit(enemy.x, enemy.y, enemy.color, 16);
                this.particles.emit(enemy.x, enemy.y, '#fff', 6);
                this.screenShake.trigger(3, 0.15);
                this.damageNumbers.add(enemy.x, enemy.y - enemy.radius - 10, coinReward, '#4caf50', '$');

                const xpAmount = enemy.xpValue || enemy.reward.fragments || 1;
                for (let f = 0; f < xpAmount; f++) {
                    const fx = enemy.x + (Math.random() - 0.5) * 10;
                    const fy = enemy.y + (Math.random() - 0.5) * 10;
                    this.xpOrbs.push(new XPOrb(fx, fy, 1));
                }

                if (enemy.isBrilliant) {
                    this.chestSystem.spawnChest(enemy.x, enemy.y);
                    this.particles.emit(enemy.x, enemy.y, '#ffd54f', 20);
                }

                if ((this.player.lifesteal || 0) > 0) {
                    const heal = Math.ceil(enemy.maxHp * this.player.lifesteal);
                    this.player.hp = Math.min(this.player.hp + heal, this.player.maxHp);
                    this.damageNumbers.add(this.player.x, this.player.y - 30, '+' + heal, '#4caf50');
                }

                if ((this.player.soulsOnKill || 0) > 0) {
                    const soulDmg = this.player.getEffectiveDamage() * (1 + Math.floor(this.killCount / 10) * 0.25) * 0.5;
                    for (let s = 0; s < this.player.soulsOnKill; s++) {
                        let nearestEnemy = null;
                        let nearestDist = 200 * 200;
                        for (const other of this.roundManager.enemies) {
                            if (other === enemy || !other.alive) continue;
                            const sdx = other.x - enemy.x;
                            const sdy = other.y - enemy.y;
                            const sdist = sdx * sdx + sdy * sdy;
                            if (sdist < nearestDist) {
                                nearestDist = sdist;
                                nearestEnemy = other;
                            }
                        }
                        if (nearestEnemy) {
                            nearestEnemy.takeDamage(Math.round(soulDmg));
                            this.particles.emit(nearestEnemy.x, nearestEnemy.y, '#ab47bc', 6);
                            this.damageNumbers.add(nearestEnemy.x, nearestEnemy.y - nearestEnemy.radius - 10, Math.round(soulDmg), '#ab47bc');
                        }
                    }
                }
            }
        }

        for (const enemy of this.roundManager.enemies) {
            if (enemy.alive) enemy.chainHit = false;
        }

        for (const enemy of this.roundManager.enemies) {
            if (enemy.alive && enemy.isCollidingWith(this.player) && enemy.canDamage()) {
                this.player.takeDamage(enemy.damage);
                enemy.applyDamageCooldown();
                this.damageFlash = 0.2;
                this.screenShake.trigger(6, 0.25);
                this.particles.emit(this.player.x, this.player.y, '#4fc3f7', 8);
            }
        }

        for (const p of this.roundManager.enemyProjectiles) {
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

        this.chestSystem.update(this.deltaTime);

        this.chestSystem.findNearestChest(this.player.x, this.player.y, this.player.pickupRadius || 80);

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

        for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
            const orb = this.xpOrbs[i];
            orb.update(this.deltaTime, this.player.x, this.player.y, this.player.pickupRadius || 80);
            if (orb.absorbed) {
                this.xpSystem.addXp(orb.amount);
                this.particles.emit(orb.x, orb.y, '#4caf50', 3);
            }
            if (!orb.alive) {
                this.xpOrbs.splice(i, 1);
            }
        }

        if (this.player.hpRegen > 0) {
            this.player.hp = Math.min(this.player.hp + this.player.hpRegen * this.deltaTime, this.player.maxHp);
        }

        if (this.player.hp <= 0 || this.base.hp <= 0) {
            if (this.player.hp <= 0 && this.player.phoenixWings && !this.player.phoenixWingsUsed) {
                this.player.hp = Math.floor(this.player.maxHp * 0.5);
                this.player.phoenixWingsUsed = true;
                this.player.invulnerable = true;
                this.player.invulnerableTimer = 0;
                this.particles.emit(this.player.x, this.player.y, '#ffc107', 30);
                this.damageNumbers.add(this.player.x, this.player.y - 40, 'PHOENIX!', '#ffc107');
                this.screenShake.trigger(8, 0.4);
                return;
            }
            this.gameOver = true;
            this.gameoverLevel.textContent = this.roundManager.currentRound;
            this.gameoverKills.textContent = this.killCount;
            this.gameoverPanel.classList.remove('hidden');
            this.input.cursor.setCursor('ui');
            this.screenShake.trigger(10, 0.5);
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.ctx.save();
        this.screenShake.apply(this.ctx);
        this.ctx.translate(-this.camera.x, -this.camera.y);

        this.drawMapBoundary();
        this.drawGrid();

        this.chestSystem.render(this.ctx);

        if (this.chestSystem.promptVisible && this.chestSystem.nearestChest) {
            const chest = this.chestSystem.nearestChest;
            const sx = chest.x;
            const sy = chest.y - 45;
            const canAfford = this.shop.coins >= this.chestSystem.chestCost;

            this.ctx.font = 'bold 14px sans-serif';
            this.ctx.textAlign = 'center';

            const text = canAfford
                ? '[E] Open (' + this.chestSystem.chestCost + ' coins)'
                : 'Need ' + this.chestSystem.chestCost + ' coins';

            const tw = this.ctx.measureText(text).width;
            const px = 10;
            const py = 6;
            const bw = tw + px * 2;
            const bh = 22 + py * 2;

            this.ctx.fillStyle = canAfford ? 'rgba(20, 20, 30, 0.9)' : 'rgba(50, 20, 20, 0.9)';
            this.ctx.beginPath();
            this.ctx.roundRect(sx - bw / 2, sy - bh / 2, bw, bh, 6);
            this.ctx.fill();

            this.ctx.strokeStyle = canAfford ? '#4caf50' : '#f44336';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.roundRect(sx - bw / 2, sy - bh / 2, bw, bh, 6);
            this.ctx.stroke();

            this.ctx.fillStyle = canAfford ? '#4caf50' : '#f44336';
            this.ctx.fillText(text, sx, sy + 5);
        }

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

        this.roundManager.render(this.ctx);

        for (const p of this.projectiles) {
            p.renderTrail(this.ctx);
            p.render(this.ctx);
        }

        for (const p of this.roundManager.enemyProjectiles) {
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
        for (const orb of this.xpOrbs) {
            orb.render(this.ctx);
        }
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
    }

    drawMapBoundary() {
        const r = this.coreEvolution.getMapRadius();
        this.ctx.strokeStyle = 'rgba(79, 195, 247, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([20, 10]);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, r, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawVignette() {
        const r = this.coreEvolution.getMapRadius();
        const screenCenter = this.camera.worldToScreen(0, 0);
        const screenEdge = this.camera.worldToScreen(r, 0);
        const screenRadius = Math.abs(screenEdge.x - screenCenter.x);

        const innerRadius = Math.max(screenRadius * 0.6, 100);
        const outerRadius = screenRadius + 200;

        const gradient = this.ctx.createRadialGradient(
            screenCenter.x, screenCenter.y, innerRadius,
            screenCenter.x, screenCenter.y, outerRadius
        );
        gradient.addColorStop(0, 'rgba(18, 18, 26, 0)');
        gradient.addColorStop(0.3, 'rgba(18, 18, 26, 0.05)');
        gradient.addColorStop(0.5, 'rgba(18, 18, 26, 0.15)');
        gradient.addColorStop(0.65, 'rgba(18, 18, 26, 0.3)');
        gradient.addColorStop(0.8, 'rgba(18, 18, 26, 0.55)');
        gradient.addColorStop(0.9, 'rgba(18, 18, 26, 0.75)');
        gradient.addColorStop(1, 'rgba(18, 18, 26, 1)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    updateHud() {
        const circumference = 283;
        const hpPercent = this.player.hp / this.player.maxHp;

        if (this._prevHp !== Math.ceil(this.player.hp) || this._prevMaxHp !== this.player.maxHp) {
            this.hpFill.style.strokeDashoffset = circumference * (1 - hpPercent);
            this.hpText.textContent = Math.ceil(this.player.hp);
            this._prevHp = Math.ceil(this.player.hp);
            this._prevMaxHp = this.player.maxHp;
        }

        const xpProgress = this.xpSystem.getProgress();
        const xpCurrent = this.xpSystem.xp;
        const xpNeeded = this.xpSystem.getThreshold();
        if (this._prevXp !== xpProgress || this._prevLevel !== this.xpSystem.level) {
            this.xpBarFill.style.width = (xpProgress * 100) + '%';
            this.xpBarLevel.textContent = 'LVL ' + (this.xpSystem.level + 1);
            this.xpBarText.textContent = xpCurrent + ' / ' + xpNeeded;
            this._prevXp = xpProgress;
            this._prevLevel = this.xpSystem.level;
        }

        if (this._prevCoins !== this.shop.coins) {
            this.coinsCount.textContent = this.shop.coins;
            this._prevCoins = this.shop.coins;
        }

        if (this._prevWeapon !== this.player.currentWeapon || this._prevWeaponLevel !== this.player.weaponLevel) {
            const weaponData = WEAPONS[this.player.currentWeapon];
            this.weaponIcon.textContent = weaponData.icon;
            this.weaponName.textContent = weaponData.name;
            this.weaponLevel.textContent = 'Lv.' + this.player.weaponLevel;
            this._prevWeapon = this.player.currentWeapon;
            this._prevWeaponLevel = this.player.weaponLevel;
        }

        const roundText = 'ROUND ' + this.roundManager.currentRound;
        if (this._prevLevelText !== roundText) {
            this.waveLevel.textContent = roundText;
            this._prevLevelText = roundText;
        }

        if (this.roundManager.roundActive) {
            const enemyCount = this.roundManager.enemies.length;
            this.waveEnemies.textContent = 'ENEMIES: ' + enemyCount;
        } else {
            this.waveEnemies.textContent = '';
        }

        if (this.abilitySystem.unlocked.includes('explosion')) {
            const cd = this.abilitySystem.getCooldown('explosion');
            const maxCd = ABILITIES.explosion.cooldown;
            this.abilityCooldown.style.height = (cd / maxCd * 100) + '%';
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
