import { Game } from './game.js';
import { AuthUI } from './src/AuthUI.js';

// Initialize Game
const game = new Game();

// Initialize Auth Interface
const auth = new AuthUI((user) => {
    console.log('Logged in as:', user.email);
    // Could manually trigger a leaderboard refresh here if needed
});
