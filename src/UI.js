export class UI {
    constructor(onStart, onRestart) {
        // Elements
        this.scoreVal = document.getElementById('score-value');
        this.finalScore = document.getElementById('final-score');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');

        // Events
        this.startBtn.addEventListener('click', onStart);
        this.restartBtn.addEventListener('click', onRestart);
    }

    updateScore(score) {
        this.scoreVal.innerText = Math.floor(score);
    }

    showStart() {
        this.startScreen.classList.add('active');
        this.gameOverScreen.classList.remove('active');
    }

    showGameOver(score) {
        this.finalScore.innerText = Math.floor(score);
        this.gameOverScreen.classList.add('active');
        this.startScreen.classList.remove('active');

        // Clear previous leaderboard
        const list = document.getElementById('leaderboard-list');
        if (list) list.innerHTML = '<p>Loading...</p>';
    }

    updateLeaderboard(data) {
        console.log('UI updateLeaderboard called with:', data);
        const list = document.getElementById('leaderboard-list');
        if (!list) {
            console.error('Leaderboard list element not found!');
            return;
        }

        if (data.length === 0) {
            list.innerHTML = '<p>No scores yet</p>';
            return;
        }

        list.innerHTML = data.map((entry, index) => `
            <div style="display: flex; justify-content: space-between; padding: 5px; border-bottom: 1px solid #333;">
                <span>#${index + 1} ${entry.username}</span>
                <span>${entry.score}m</span>
            </div>
        `).join('');
    }

    hideOverlays() {
        this.startScreen.classList.remove('active');
        this.gameOverScreen.classList.remove('active');
    }
}
