import { Player } from '../entities/Player.js';
import { Base } from '../entities/Base.js';
import { Camera } from './Camera.js';
import { Input } from '../systems/Input.js';
import { SpawnManager } from '../systems/SpawnManager.js';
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
import { MapExpansion } from '../systems/MapExpansion.js';
import { XPOrb } from '../entities/XPOrb.js';
import { Fragment } from '../entities/Fragment.js';
import { XPSystem } from '../systems/XPSystem.js';
import { WEAPONS } from '../data/weapons.js';
import { CHEST_REWARDS } from '../data/chestRewards.js';
import { getUpgradeValue } from '../data/upgradePool.js';
import { AudioManager } from '../utils/Audio.js';
import { CHARACTERS, CHARACTER_IDS } from '../data/characters.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isRunning = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.gameOver = false;
        this.paused = false;
        this.inMainMenu = true;
        this.isTransitioning = false;
        this.transitionTimer = 0;
        this.selectedCharacter = 'gunner';
        this.killCount = 0;
        this.damageFlash = 0;
        this.baseFlash = 0;
        this.hitStop = 0;
        this.muzzleFlashes = [];
        this.fragmentBeams = [];
        this.lowHpPulse = 0;
        this.shockwaves = [];

        this.input = new Input(canvas);
        this.camera = new Camera(0, 0);
        this.player = new Player(0, 0);
        this.base = new Base(0, 0);
        this.projectiles = [];
        this.xpOrbs = [];
        this.fragments = [];
        this.explosions = [];
        this.particles = new ParticleSystem(500);
        this.screenShake = new ScreenShake();
        this.damageNumbers = new DamageNumbers(100);
        this.spawnManager = new SpawnManager();
        this.shop = new Shop();
        this.abilitySystem = new AbilitySystem();
        this.chestSystem = new ChestSystem();
        this.baseDefense = new BaseDefense();
        this.placementSystem = new PlacementSystem();
        this.mapExpansion = new MapExpansion();
        this.mapExpansion.onExpand = (level, radius) => this._onMapExpand(level, radius);
        this.xpSystem = new XPSystem();
        this.audio = new AudioManager();
        const resumeAudio = () => { this.audio.resume(); document.removeEventListener('click', resumeAudio); document.removeEventListener('keydown', resumeAudio); };
        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);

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
        this.coinsContainer = document.getElementById('coins-container');
        this.xpBarContainer = document.getElementById('xp-bar-container');
        this.weaponIcon = document.getElementById('weapon-icon');
        this.weaponName = document.getElementById('weapon-name');
        this.weaponLevel = document.getElementById('weapon-level');
        this.statsPanel = document.getElementById('stats-panel');
        this._buildStatsPanel();

        this.bossHpContainer = document.getElementById('boss-hp-container');
        this.bossName = document.getElementById('boss-name');
        this.bossHpFill = document.getElementById('boss-hp-fill');

        this.shopPanel = document.getElementById('shop-panel');
        this.shopCoinsCount = document.getElementById('shop-coins-count');
        this.shopClose = document.getElementById('shop-close');

        this.levelupPanel = document.getElementById('levelup-panel');
        this.xpSystem._shouldQueue = () => this._chestRewardShown;
        this.xpSystem.onLevelUp = (level) => {
            this.audio.playLevelUp();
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
        this.xpSystem.onPreviewUpgrade = (upgrade, currentLevel) => this._previewUpgrade(upgrade, currentLevel);
        this.xpSystem.onPreviewClear = () => this._previewClear();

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

        this.mainMenu = document.getElementById('main-menu');
        this.howtoPanel = document.getElementById('howto-panel');
        this.characterSelect = document.getElementById('character-select');
        this.hudEl = document.getElementById('hud');
        this._bindMainMenu();
        this._bindCharacterSelect();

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
        const pauseMenu = document.getElementById('pause-menu');
        if (pauseMenu) {
            pauseMenu.addEventListener('click', () => this.backToMenu());
            pauseMenu.addEventListener('mouseover', () => this.input.cursor.setCursor('uiHover'));
            pauseMenu.addEventListener('mouseout', () => this.input.cursor.setCursor('ui'));
        }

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
            if (e.key === 'm' || e.key === 'M') {
                this.audio.toggleMute();
            }
        });

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    restart() {
        this.gameOver = false;
        this.paused = false;
        this.inMainMenu = false;
        this.camera.setGameView();
        if (this.mainMenu) this.mainMenu.classList.add('hidden');
        this._syncMenuHud();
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
        this.fragments = [];
        this.explosions = [];
        this.muzzleFlashes = [];
        this.fragmentBeams = [];
        this.shockwaves = [];
        this.hitStop = 0;
        this.spawnManager = new SpawnManager();
        this.abilitySystem = new AbilitySystem();
        this.mapExpansion = new MapExpansion();
        this.mapExpansion.onExpand = (level, radius) => this._onMapExpand(level, radius);
        this.xpSystem = new XPSystem();
        this.xpSystem._shouldQueue = () => this._chestRewardShown;
        this.xpSystem.onLevelUp = (level) => {
            this.audio.playLevelUp();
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

        const result = this.abilitySystem.use('explosion', this.player.x, this.player.y, this.spawnManager.enemies);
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

    _onMapExpand(level, radius) {
        this.audio.playExpand();
        this.screenShake.trigger(8, 0.4);
        this.particles.emit(this.player.x, this.player.y, '#4caf50', 30);
        this.particles.emit(this.base.x, this.base.y, '#4fc3f7', 20);
        this.shockwaves.push({ x: this.base.x, y: this.base.y, radius: 0, maxRadius: radius, timer: 0, duration: 0.6 });
        this.damageNumbers.add(this.player.x, this.player.y - 40, 'MAP EXPANDED!', '#4caf50');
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

    _bindMainMenu() {
        const playBtn = document.getElementById('menu-play');
        const howtoBtn = document.getElementById('menu-howto');
        const settingsBtn = document.getElementById('menu-settings');
        const howtoBack = document.getElementById('howto-back');
        if (playBtn) {
            playBtn.addEventListener('click', () => this.startGame());
            playBtn.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            playBtn.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (howtoBtn) {
            howtoBtn.addEventListener('click', () => this.howtoPanel.classList.remove('hidden'));
            howtoBtn.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            howtoBtn.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.toggleShop());
            settingsBtn.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            settingsBtn.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (howtoBack) {
            howtoBack.addEventListener('click', () => this.howtoPanel.classList.add('hidden'));
            howtoBack.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            howtoBack.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (this.howtoPanel) {
            this.howtoPanel.addEventListener('click', (e) => { if (e.target === this.howtoPanel) this.howtoPanel.classList.add('hidden'); });
        }
        this._syncMenuHud();
    }

    _syncMenuHud() {
        const selecting = this.characterSelect && !this.characterSelect.classList.contains('hidden');
        if (this.hudEl) this.hudEl.style.display = (this.inMainMenu || selecting) ? 'none' : '';
    }

    startGame() {
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        this.transitionTimer = 0;
        this.transitionDuration = 1.1;
        this._transStartX = this.camera.x;
        this._transStartY = this.camera.y;
        this._transStartZoom = this.camera.zoom;
        this._transTargetX = this.player.x - this.width / 2;
        this._transTargetY = this.player.y - this.height / 2;
        this._transTargetZoom = 1;
        if (this.mainMenu) this.mainMenu.style.pointerEvents = 'none';
        this.audio.resume();
    }

    _finishTransition() {
        this.camera.x = this.player.x - this.width / 2;
        this.camera.y = this.player.y - this.height / 2;
        this._transStartX = this.camera.x;
        this._transStartY = this.camera.y;
        this._transStartZoom = this.camera.zoom;
        this._transTargetX = this.player.x - this.width / 2;
        this._transTargetY = this.player.y - this.height / 2;
        this._transTargetZoom = 2.1;
        this.transitionTimer = 0;
        this.transitionDuration = 0.65;
        this._afterZoom = 'select';
        if (this.mainMenu) {
            this.mainMenu.classList.add('hidden');
            this.mainMenu.style.pointerEvents = '';
            this.mainMenu.style.opacity = '';
        }
    }

    _finishZoomToSelect() {
        this.isTransitioning = false;
        this.inMainMenu = false;
        this.camera.zoom = 2.1;
        this.camera.x = this.player.x - this.width / 2;
        this.camera.y = this.player.y - this.height / 2;
        this._showCharacterSelect();
        this._syncMenuHud();
    }

    _finishZoomToGame() {
        this.isTransitioning = false;
        this.camera.setGameView();
        this.camera.x = this.player.x - this.width / 2;
        this.camera.y = this.player.y - this.height / 2;
        if (this.characterSelect) this.characterSelect.classList.add('hidden');
        this._syncMenuHud();
        this.input.cursor.reset();
    }

    _showCharacterSelect() {
        if (!this.characterSelect) {
            this._syncMenuHud();
            this.input.cursor.reset();
            return;
        }
        this.characterSelect.classList.remove('hidden');
        this.input.cursor.setCursor('ui');
        this._updateCharacterPreview(this.selectedCharacter);
    }

    _buildCharacterCards() {}

    _updateCharacterPreview(id) {
        const ch = CHARACTERS[id];
        if (!ch) return;
        const banner = document.getElementById('character-banner-center');
        if (banner) banner.style.borderColor = ch.color + '55';
        const nameEl = document.getElementById('character-preview-name');
        const titleEl = document.getElementById('character-preview-title');
        const descEl = document.getElementById('character-preview-desc');
        const statsEl = document.getElementById('character-preview-stats');
        if (nameEl) { nameEl.textContent = ch.name; nameEl.style.color = ch.color; }
        if (titleEl) titleEl.textContent = ch.title;
        if (descEl) descEl.textContent = ch.preview;
        if (statsEl) {
            const s = ch.stats;
            statsEl.innerHTML = `
                <span>HP <b>${s.hp}</b></span>
                <span>SPD <b>${s.speed}</b></span>
                <span>RNG <b>${s.attackRange}</b></span>
                <span>DMG <b>x${s.damageMult}</b></span>
            `;
        }
        this.player.applyCharacter(id);
    }

    _renderPreviewCanvas() {}

    _bindCharacterSelect() {
        const confirm = document.getElementById('character-confirm');
        if (confirm) {
            confirm.addEventListener('click', () => this._confirmCharacter());
            confirm.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            confirm.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        const prev = document.getElementById('char-prev');
        const next = document.getElementById('char-next');
        if (prev) {
            prev.addEventListener('click', () => this._cycleCharacter(-1));
            prev.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            prev.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (next) {
            next.addEventListener('click', () => this._cycleCharacter(1));
            next.addEventListener('mouseenter', () => this.input.cursor.setCursor('uiHover'));
            next.addEventListener('mouseleave', () => this.input.cursor.setCursor('ui'));
        }
        if (this.characterSelect) {
            this.characterSelect.addEventListener('click', (e) => {
                if (e.target === this.characterSelect) this._confirmCharacter();
            });
        }
        window.addEventListener('keydown', (e) => {
            if (!this.characterSelect || this.characterSelect.classList.contains('hidden')) return;
            if (e.key === 'ArrowLeft') this._cycleCharacter(-1);
            if (e.key === 'ArrowRight') this._cycleCharacter(1);
            if (e.key === 'Enter') this._confirmCharacter();
        });
    }

    _cycleCharacter(dir) {
        const idx = CHARACTER_IDS.indexOf(this.selectedCharacter);
        const next = (idx + dir + CHARACTER_IDS.length) % CHARACTER_IDS.length;
        this.selectedCharacter = CHARACTER_IDS[next];
        this._updateCharacterPreview(this.selectedCharacter);
    }

    _confirmCharacter() {
        this.player.applyCharacter(this.selectedCharacter);
        this.player.x = 0; this.player.y = 0;
        // zoom out to game view
        this.isTransitioning = true;
        this.transitionTimer = 0;
        this.transitionDuration = 0.7;
        this._transStartX = this.camera.x;
        this._transStartY = this.camera.y;
        this._transStartZoom = this.camera.zoom;
        this._transTargetX = this.player.x - this.width / 2;
        this._transTargetY = this.player.y - this.height / 2;
        this._transTargetZoom = 1;
        this._afterZoom = 'game';
        // keep select visible during zoom, will hide on finish
    }

    openMainMenu() {
        this.inMainMenu = true;
        if (this.mainMenu) this.mainMenu.classList.remove('hidden');
        this._syncMenuHud();
        this.input.cursor.setCursor('ui');
    }

    // Reinicia la partida y vuelve al menu principal (boton MAIN MENU del pause)
    backToMenu() {
        this.restart();
        // estado de sesion nuevo: sin estructuras, cofres ni monedas de la partida anterior
        this.baseDefense = new BaseDefense();
        this.placementSystem = new PlacementSystem();
        this.chestSystem = new ChestSystem();
        this.shop = new Shop();
        this.inMainMenu = true;
        this.isTransitioning = false;
        this._afterZoom = null;
        this.paused = false;
        this.gameOver = false;
        if (this.characterSelect) this.characterSelect.classList.add('hidden');
        if (this.chestRewardPopup) this.chestRewardPopup.classList.add('hidden');
        if (this.mainMenu) {
            this.mainMenu.classList.remove('hidden');
            this.mainMenu.style.opacity = '';
            this.mainMenu.style.pointerEvents = '';
        }
        this.camera.setMenuView();
        this._syncMenuHud();
        this.input.cursor.setCursor('ui');
    }

    _createMenuDecor() {
        const types = [
            { shape: 'polygon', sides: 4, size: 18, color: '#e53935', strokeColor: '#ef5350' },
            { shape: 'polygon', sides: 3, size: 16, color: '#ff9800', strokeColor: '#ffb74d' },
            { shape: 'star', sides: 5, size: 20, color: '#ab47bc', strokeColor: '#ce93d8' },
            { shape: 'diamond', sides: 4, size: 15, color: '#26c6da', strokeColor: '#80deea' },
        ];
        this._menuDecor = [];
        const cx = 0, cy = 0, r = 160;
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 + Math.random() * 0.4;
            const rr = r + (Math.random() - 0.5) * 40;
            const t = types[i % types.length];
            this._menuDecor.push({
                x: cx + Math.cos(a) * rr,
                y: cy + Math.sin(a) * rr,
                ...t,
                angle: Math.random() * Math.PI,
                spin: (Math.random() - 0.5) * 0.6,
                bob: Math.random() * Math.PI * 2,
                points: 5
            });
        }
    }

    _renderMenuDecor(ctx) {
        if (!this._menuDecor) return;
        for (const d of this._menuDecor) {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.globalAlpha = 0.9;
            if (d.shape === 'star') {
                const { ShapeRenderer } = this._shapeRendererRef || {};
                // fallback inline star
                ctx.fillStyle = d.color;
                ctx.strokeStyle = d.strokeColor;
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < 10; i++) {
                    const rad = i % 2 === 0 ? d.size : d.size * 0.45;
                    const ang = d.angle + (i / 10) * Math.PI * 2;
                    const px = Math.cos(ang) * rad;
                    const py = Math.sin(ang) * rad;
                    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (d.shape === 'diamond') {
                ctx.fillStyle = d.color;
                ctx.strokeStyle = d.strokeColor;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -d.size); ctx.lineTo(d.size, 0); ctx.lineTo(0, d.size); ctx.lineTo(-d.size, 0);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            } else {
                ctx.fillStyle = d.color;
                ctx.strokeStyle = d.strokeColor;
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < d.sides; i++) {
                    const ang = d.angle + (i / d.sides) * Math.PI * 2;
                    const px = Math.cos(ang) * d.size;
                    const py = Math.sin(ang) * d.size;
                    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            }
            ctx.restore();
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

        if (this.hitStop > 0) {
            this.hitStop -= this.deltaTime;
            requestAnimationFrame((time) => this.gameLoop(time));
            return;
        }

        this.update();
        this.render();
        this.updateHud();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        if (this.isTransitioning) {
            this.transitionTimer += this.deltaTime;
            const t = Math.min(this.transitionTimer / this.transitionDuration, 1);
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            this.camera.x = this._transStartX + (this._transTargetX - this._transStartX) * eased;
            this.camera.y = this._transStartY + (this._transTargetY - this._transStartY) * eased;
            this.camera.zoom = this._transStartZoom + (this._transTargetZoom - this._transStartZoom) * eased;
            this.base._hideTooltip = true;
            this.particles.update(this.deltaTime);
            if (this.mainMenu) this.mainMenu.style.opacity = String(1 - eased);
            if (t >= 1) {
                if (this._afterZoom === 'select') { this._afterZoom = null; this._finishZoomToSelect(); }
                else if (this._afterZoom === 'game') { this._afterZoom = null; this._finishZoomToGame(); }
                else this._finishTransition();
            }
            return;
        }
        if (this.inMainMenu) {
            this.camera.setMenuView();
            this.particles.update(this.deltaTime);
            this.base.pulseTimer += this.deltaTime;
            this.base._hideTooltip = true;
            if (!this._menuDecor) this._createMenuDecor();
            for (const d of this._menuDecor) {
                d.angle += d.spin * this.deltaTime;
                d.y += Math.sin(d.bob += this.deltaTime * 2) * 0.3;
            }
            return;
        }
        if (this.characterSelect && !this.characterSelect.classList.contains('hidden')) {
            // keep camera zoomed on player for real-time preview
            this.camera.zoom = 2.1;
            this.camera.x = this.player.x - this.width / 2;
            this.camera.y = this.player.y - this.height / 2;
            this.particles.update(this.deltaTime);
            this.base.pulseTimer += this.deltaTime;
            // allow player to rotate to mouse even in select
            const mdx = (this.input.mouse.x + this.camera.x) - this.player.x;
            const mdy = (this.input.mouse.y + this.camera.y) - this.player.y;
            this.player.angle = Math.atan2(mdy, mdx);
            return;
        }
        this.base._hideTooltip = false;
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

        const projectiles = this.player.autoShoot(this.spawnManager.enemies);
        if (projectiles) {
            for (const p of projectiles) {
                this.projectiles.push(p);
            }
            this.muzzleFlashes.push({ x: this.player.x, y: this.player.y, angle: this.player.angle, timer: 0, duration: 0.07 });
            this.audio.playShoot();
        }

        if (this.player.frostNova && this.player.frostNovaTimer >= 5) {
            this.player.frostNovaTimer = 0;
            for (const enemy of this.spawnManager.enemies) {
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

        for (const enemy of this.spawnManager.enemies) {
            if (enemy._frostTimer > 0) {
                enemy._frostTimer -= this.deltaTime;
                if (enemy._frostTimer <= 0) {
                    enemy.speed = enemy.config.speed;
                    enemy._frostTimer = 0;
                }
            }
        }

        if (this.player.blackHole) {
            for (const enemy of this.spawnManager.enemies) {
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

        this.spawnManager.mapRadius = this.mapExpansion.getMapRadius();
        this.player.mapRadius = this.mapExpansion.getMapRadius();
        this.spawnManager.update(
            this.deltaTime,
            this.camera,
            this.player.x, this.player.y,
            this.mapExpansion.expansionLevel
        );

        const enemies = this.spawnManager.enemies;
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

        const structureCoins = this.baseDefense.update(this.deltaTime, this.spawnManager.enemies, this.projectiles, this.spawnManager.enemyProjectiles);
        if (structureCoins > 0) {
            this.shop.coins += structureCoins;
        }

        for (const enemy of this.spawnManager.enemies) {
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
                        for (const other of this.spawnManager.enemies) {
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
                    enemy.hitFlash = 0.08;
                    const knockDir = Math.atan2(enemy.y - p.y, enemy.x - p.x);
                    enemy.knockX = Math.cos(knockDir) * 140;
                    enemy.knockY = Math.sin(knockDir) * 140;
                    this.particles.emitCone(enemy.x, enemy.y, enemy.color, 5, knockDir, 0.9);
                    const label = isCrit ? 'CRIT!' : '';
                    this.damageNumbers.add(enemy.x, enemy.y - enemy.radius - 10, dmg, isCrit ? '#ffd54f' : '#fff', label);
                    this.input.showHit();
                    if (isCrit) this.screenShake.trigger(4, 0.12);
                    if (enemy.alive) this.audio.playHit(isCrit);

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
                        for (const other of this.spawnManager.enemies) {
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
        for (let i = this.spawnManager.enemies.length - 1; i >= 0; i--) {
            const enemy = this.spawnManager.enemies[i];
            if (!enemy.alive && enemy.hp <= 0) {
                this.killCount++;

                const coinReward = Math.max(1, Math.floor(enemy.reward.fragments * 0.5));
                this.shop.coins += coinReward;
                this._popCoins();

                this.audio.playKill();
                this.audio.playCoin();
                this.particles.emit(enemy.x, enemy.y, enemy.color, 18);
                this.particles.emit(enemy.x, enemy.y, '#fff', 10);
                this.particles.emit(enemy.x, enemy.y, enemy.color, 6);
                this.screenShake.trigger(5, 0.18);
                this.hitStop = 0.05;
                this.damageNumbers.add(enemy.x, enemy.y - enemy.radius - 10, coinReward, '#ffc107', '$');

                const fragmentCount = enemy.reward.fragments || 1;
                for (let f = 0; f < fragmentCount; f++) {
                    const fx = enemy.x + (Math.random() - 0.5) * 16;
                    const fy = enemy.y + (Math.random() - 0.5) * 16;
                    this.fragments.push(new Fragment(fx, fy, 0, 0, '#4fc3f7', enemy.config.shape, enemy.config.sides));
                }

                const xpAmount = enemy.xpValue || 1;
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
                        for (const other of this.spawnManager.enemies) {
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

        this.spawnManager.enemies = this.spawnManager.enemies.filter(e => e.alive);

        for (const enemy of this.spawnManager.enemies) {
            if (enemy.alive) enemy.chainHit = false;
        }

        for (const enemy of this.spawnManager.enemies) {
            if (enemy.alive && enemy.isCollidingWith(this.player) && enemy.canDamage()) {
                this.player.takeDamage(enemy.damage);
                enemy.applyDamageCooldown();
                this.damageFlash = 0.2;
                this.screenShake.trigger(6, 0.25);
                this.particles.emit(this.player.x, this.player.y, '#4fc3f7', 8);
            }
        }

        for (const p of this.spawnManager.enemyProjectiles) {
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

        for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
            this.muzzleFlashes[i].timer += this.deltaTime;
            if (this.muzzleFlashes[i].timer >= this.muzzleFlashes[i].duration) this.muzzleFlashes.splice(i, 1);
        }
        for (let i = this.fragmentBeams.length - 1; i >= 0; i--) {
            this.fragmentBeams[i].timer += this.deltaTime;
            if (this.fragmentBeams[i].timer >= this.fragmentBeams[i].duration) this.fragmentBeams.splice(i, 1);
        }
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            this.shockwaves[i].timer += this.deltaTime;
            this.shockwaves[i].radius = (this.shockwaves[i].timer / this.shockwaves[i].duration) * this.shockwaves[i].maxRadius;
            if (this.shockwaves[i].timer >= this.shockwaves[i].duration) this.shockwaves.splice(i, 1);
        }

        this.particles.update(this.deltaTime);

        for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
            const orb = this.xpOrbs[i];
            orb.update(this.deltaTime, this.player.x, this.player.y, this.player.pickupRadius || 80);
            if (orb.absorbed) {
                this.xpSystem.addXp(orb.amount);
                this.particles.emit(orb.x, orb.y, '#4caf50', 3);
                this._xpSoundTimer = (this._xpSoundTimer || 0) + 1;
                if (this._xpSoundTimer % 3 === 0) this.audio.playXpPick();
                if (this.xpBarFill) {
                    this.xpBarFill.classList.add('flash');
                    setTimeout(() => this.xpBarFill.classList.remove('flash'), 150);
                }
            }
            if (!orb.alive) {
                this.xpOrbs.splice(i, 1);
            }
        }

        for (let i = this.fragments.length - 1; i >= 0; i--) {
            const frag = this.fragments[i];
            if (frag.onGround) {
                const dx = this.player.x - frag.x;
                const dy = this.player.y - frag.y;
                if (dx * dx + dy * dy < (this.player.pickupRadius || 80) * (this.player.pickupRadius || 80)) {
                    frag.pickup();
                    frag.targetX = this.base.x;
                    frag.targetY = this.base.y;
                    this.fragmentBeams.push({ x1: frag.x, y1: frag.y, x2: this.base.x, y2: this.base.y, timer: 0, duration: 0.35 });
                }
            }
            frag.update(this.deltaTime);
            if (!frag.onGround) {
                const dx = this.base.x - frag.x;
                const dy = this.base.y - frag.y;
                    if (dx * dx + dy * dy < 20 * 20) {
                        this.mapExpansion.addFragments(1);
                        this.base.fragmentProgress = this.mapExpansion.getProgress();
                        this.base.flash();
                        this.audio.playFragmentDeliver();
                        this.particles.emit(frag.x, frag.y, '#4fc3f7', 8);
                        this.particles.emit(frag.x, frag.y, '#fff', 4);
                        this.screenShake.trigger(2, 0.08);
                        frag.alive = false;
                    }
            }
            if (!frag.alive) {
                this.fragments.splice(i, 1);
            }
        }

        this.lowHpPulse += this.deltaTime * 3;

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
            this.gameoverLevel.textContent = this.killCount;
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
        if (this.camera.zoom !== 1) {
            this.ctx.translate(this.width / 2, this.height / 2);
            this.ctx.scale(this.camera.zoom, this.camera.zoom);
            this.ctx.translate(-this.width / 2, -this.height / 2);
        }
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

        if (this.inMainMenu) {
            this.base.fragmentProgress = 0;
            this.base.fragmentCount = 0;
            this.base.fragmentNeeded = 0;
        } else {
            this.base.fragmentProgress = this.mapExpansion.getProgress();
            this.base.fragmentCount = this.mapExpansion.fragments;
            this.base.fragmentNeeded = this.mapExpansion.getNextCost();
        }
        this.base.render(this.ctx, this.camera, this.player.x, this.player.y, this.input.mouse.x, this.input.mouse.y);
        if (this.inMainMenu) this._renderMenuDecor(this.ctx);

        for (const sw of this.shockwaves) {
            const t = sw.timer / sw.duration;
            const alpha = (1 - t) * 0.35;
            this.ctx.globalAlpha = alpha;
            this.ctx.strokeStyle = '#4fc3f7';
            this.ctx.lineWidth = 4 * (1 - t) + 1;
            this.ctx.beginPath();
            this.ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.globalAlpha = alpha * 0.5;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(sw.x, sw.y, sw.radius * 0.92, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.globalAlpha = 1;
        }

        this.baseDefense.render(this.ctx);

        if (this.baseFlash > 0) {
            this.ctx.globalAlpha = this.baseFlash * 0.6;
            this.ctx.fillStyle = '#f44336';
            this.ctx.beginPath();
            this.ctx.arc(this.base.x, this.base.y, this.base.radius + 5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        }

        this.spawnManager.render(this.ctx);

        for (const p of this.projectiles) {
            p.renderTrail(this.ctx);
            p.render(this.ctx);
        }

        for (const p of this.spawnManager.enemyProjectiles) {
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

        for (const mf of this.muzzleFlashes) {
            const t = mf.timer / mf.duration;
            const alpha = 1 - t;
            const r = 8 + t * 10;
            this.ctx.globalAlpha = alpha * 0.9;
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(mf.x + Math.cos(mf.angle) * 18, mf.y + Math.sin(mf.angle) * 18, r * 0.5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = alpha * 0.5;
            this.ctx.fillStyle = '#ffeb3b';
            this.ctx.beginPath();
            this.ctx.arc(mf.x + Math.cos(mf.angle) * 18, mf.y + Math.sin(mf.angle) * 18, r, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        }

        for (const beam of this.fragmentBeams) {
            const t = beam.timer / beam.duration;
            const alpha = (1 - t) * 0.5;
            this.ctx.globalAlpha = alpha;
            this.ctx.strokeStyle = '#4fc3f7';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([6, 6]);
            this.ctx.lineDashOffset = -t * 20;
            this.ctx.beginPath();
            this.ctx.moveTo(beam.x1, beam.y1);
            this.ctx.lineTo(beam.x2, beam.y2);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            this.ctx.globalAlpha = 1;
        }

        this.particles.render(this.ctx);
        for (const orb of this.xpOrbs) {
            orb.render(this.ctx);
        }
        for (const frag of this.fragments) {
            frag.render(this.ctx);
        }
        this.damageNumbers.render(this.ctx);

        this.player.render(this.ctx);

        this.ctx.restore();

        this.drawVignette();
        this.drawLowHpVignette();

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
        const r = this.mapExpansion.getMapRadius();
        this.ctx.strokeStyle = 'rgba(79, 195, 247, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([20, 10]);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, r, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawVignette() {
        const r = this.mapExpansion.getMapRadius();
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

    drawLowHpVignette() {
        const hpPct = this.player.hp / this.player.maxHp;
        if (hpPct >= 0.3) return;
        const intensity = (0.3 - hpPct) / 0.3;
        const pulse = 0.6 + Math.sin(this.lowHpPulse) * 0.4;
        const alpha = intensity * pulse * 0.35;
        const grad = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, Math.min(this.width, this.height) * 0.3,
            this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(180, 20, 20, ${alpha})`);
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.width, this.height);
        this.ctx.fillStyle = `rgba(180, 20, 20, ${alpha * 0.15})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    _buildStatsPanel() {
        this._statDefs = [
            { key: '_damage', label: 'DMG', format: v => v.toFixed(1) },
            { key: 'hp', label: 'HP', format: v => Math.ceil(v) + '/' + this.player.maxHp },
            { key: 'critChance', label: 'CRIT', format: v => (v * 100).toFixed(0) + '%' },
            { key: 'critDamage', label: 'CRIT DMG', format: v => v.toFixed(1) + 'x' },
            { key: 'armor', label: 'ARMOR', format: v => v.toFixed(0) },
            { key: 'hpRegen', label: 'REGEN', format: v => v.toFixed(1) + '/s' },
            { key: 'thorns', label: 'THORNS', format: v => v.toFixed(0) },
            { key: 'chainLightning', label: 'CHAIN', format: v => v > 0 ? '+' + v : '0' },
            { key: 'burnDamage', label: 'BURN', format: v => v > 0 ? '+' + v : '0' },
            { key: 'pierce', label: 'PIERCE', format: v => v > 0 ? '+' + v : '0' },
            { key: 'bounce', label: 'BOUNCE', format: v => v > 0 ? '+' + v : '0' },
            { key: 'multishot', label: 'MULTI', format: v => v > 0 ? '+' + v : '0' },
            { key: 'lifesteal', label: 'STEAL', format: v => (v * 100).toFixed(0) + '%' },
            { key: 'pickupRadius', label: 'MAGNET', format: v => v.toFixed(0) },
        ];
        this._statEls = {};
        for (const def of this._statDefs) {
            const row = document.createElement('div');
            row.className = 'stat-row';
            const name = document.createElement('span');
            name.className = 'stat-name';
            name.textContent = def.label;
            const value = document.createElement('span');
            value.className = 'stat-value';
            row.appendChild(name);
            row.appendChild(value);
            this.statsPanel.appendChild(row);
            this._statEls[def.key] = value;
        }
    }

    _updateStatsPanel() {
        for (const def of this._statDefs) {
            let val;
            if (def.key === '_damage') {
                val = this.player.getEffectiveDamage();
            } else {
                val = this.player[def.key] || 0;
            }
            const display = def.format(val);
            if (this._statEls[def.key].textContent !== display) {
                this._statEls[def.key].textContent = display;
            }
        }
    }

    _getAffectedStats(upgrade) {
        const affected = [];
        if (upgrade.type === 'weapon') {
            affected.push('_damage');
        } else if ((upgrade.type === 'bracketA' || upgrade.type === 'bracketB' || upgrade.type === 'bracketC') && !upgrade.stat) {
            affected.push('_damage');
        }
        if (upgrade.stat) {
            const statMap = {
                burnDamage: 'burnDamage', chainLightning: 'chainLightning',
                critChance: 'critChance', pierce: 'pierce', bounce: 'bounce',
                multishot: 'multishot', soulsOnKill: null,
                maxHp: 'maxHp', hpRegen: 'hpRegen', armor: 'armor',
                speed: 'speed', pickupRadius: 'pickupRadius',
                frostNova: null, holyShield: null, blackHole: null, phoenixWings: null
            };
            const key = statMap[upgrade.stat];
            if (key) affected.push(key);
            if (upgrade.type === 'bracketA' || upgrade.type === 'bracketB' || upgrade.type === 'bracketC') {
                if (!affected.includes('_damage')) affected.push('_damage');
            }
        }
        return affected;
    }

    _previewUpgrade(upgrade, currentLevel) {
        const affected = this._getAffectedStats(upgrade);
        const value = getUpgradeValue(upgrade, currentLevel);

        for (const key of affected) {
            const el = this._statEls[key];
            if (!el) continue;
            const row = el.closest('.stat-row');
            if (row) row.classList.add('highlight');

            const current = el.textContent;
            let preview = '';
            if (key === '_damage') {
                preview = '+' + Math.round(this.player.getEffectiveDamage() * 0.15);
            } else if (key === 'maxHp') {
                preview = '+' + value;
            } else if (key === 'speed') {
                preview = '+' + Math.round(value) + '%';
            } else if (key === 'pickupRadius') {
                preview = '+' + Math.round(value) + '%';
            } else if (key === 'critChance') {
                preview = '+' + Math.round(value) + '%';
            } else if (key === 'hpRegen') {
                preview = '+' + value + '/s';
            } else if (key === 'armor') {
                preview = '+' + value;
            } else {
                preview = '+' + value;
            }
            el.innerHTML = current + ' <span style="color:#ffd54f">' + preview + '</span>';
        }
        this._previewAffected = affected;
    }

    _previewClear() {
        if (this._previewAffected) {
            for (const key of this._previewAffected) {
                const el = this._statEls[key];
                if (!el) continue;
                const row = el.closest('.stat-row');
                if (row) row.classList.remove('highlight');
                const def = this._statDefs.find(d => d.key === key);
                if (def) {
                    let val;
                    if (key === '_damage') {
                        val = this.player.getEffectiveDamage();
                    } else {
                        val = this.player[key] || 0;
                    }
                    el.textContent = def.format(val);
                }
            }
            this._previewAffected = null;
        }
    }

    _popCoins() {
        if (!this.coinsContainer) return;
        this.coinsContainer.classList.remove('pop');
        void this.coinsContainer.offsetWidth;
        this.coinsContainer.classList.add('pop');
        setTimeout(() => this.coinsContainer.classList.remove('pop'), 300);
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

        const timeSeconds = Math.floor(this.spawnManager.elapsedTime);
        const minutes = Math.floor(timeSeconds / 60);
        const seconds = timeSeconds % 60;
        const timeText = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
        if (this.waveLevel) {
            this.waveLevel.textContent = timeText;
        }

        if (this.waveEnemies) {
            const enemyCount = this.spawnManager.enemies.length;
            this.waveEnemies.textContent = 'ENEMIES: ' + enemyCount;
        }

        if (this.abilitySystem.unlocked.includes('explosion')) {
            const cd = this.abilitySystem.getCooldown('explosion');
            const maxCd = ABILITIES.explosion.cooldown;
            this.abilityCooldown.style.height = (cd / maxCd * 100) + '%';
        }

        this._updateStatsPanel();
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
