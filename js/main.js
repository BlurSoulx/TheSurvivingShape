import { Game } from './game/Game.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const game = new Game(canvas);
    
    game.start();
    
    console.log('The Surviving Shape - Phase 1 Complete');
    console.log('Canvas is running. You should see a grid background with a center marker.');
});