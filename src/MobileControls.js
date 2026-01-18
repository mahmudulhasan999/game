/**
 * Mobile Controls for the Endless Runner Game
 * Provides touch gestures (swipe) and on-screen buttons
 */
export class MobileControls {
    constructor(onLeft, onRight, onJump) {
        this.onLeft = onLeft;
        this.onRight = onRight;
        this.onJump = onJump;

        // Touch tracking for swipe detection
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchStartTime = 0;
        this.minSwipeDistance = 50;
        this.maxSwipeTime = 300;

        // Create UI and bind events
        this.createMobileUI();
        this.bindTouchEvents();
    }

    createMobileUI() {
        // Check if already exists
        if (document.getElementById('mobile-controls')) return;

        // Create mobile controls container
        const container = document.createElement('div');
        container.id = 'mobile-controls';
        container.innerHTML = `
            <div class="mobile-controls-wrapper">
                <div class="mobile-btn-row">
                    <button id="btn-left" class="mobile-btn" aria-label="Move Left">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                    <button id="btn-jump" class="mobile-btn mobile-btn-jump" aria-label="Jump">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="18 15 12 9 6 15"></polyline>
                        </svg>
                    </button>
                    <button id="btn-right" class="mobile-btn" aria-label="Move Right">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            #mobile-controls {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                pointer-events: none;
                padding: 20px;
                padding-bottom: max(20px, env(safe-area-inset-bottom));
            }

            .mobile-controls-wrapper {
                max-width: 400px;
                margin: 0 auto;
            }

            .mobile-btn-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
            }

            .mobile-btn {
                pointer-events: auto;
                width: 70px;
                height: 70px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.15);
                backdrop-filter: blur(10px);
                border: 2px solid rgba(255, 255, 255, 0.3);
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.15s ease;
                -webkit-tap-highlight-color: transparent;
                touch-action: manipulation;
            }

            .mobile-btn:active {
                background: rgba(255, 255, 255, 0.35);
                transform: scale(0.92);
            }

            .mobile-btn-jump {
                width: 90px;
                height: 90px;
                background: linear-gradient(135deg, rgba(100, 200, 255, 0.4), rgba(50, 150, 255, 0.3));
                border-color: rgba(100, 200, 255, 0.5);
            }

            .mobile-btn-jump:active {
                background: linear-gradient(135deg, rgba(100, 200, 255, 0.6), rgba(50, 150, 255, 0.5));
            }

            /* Always show on mobile, optionally show on desktop for testing */
            @media (min-width: 769px) and (hover: hover) {
                #mobile-controls {
                    /* Controls visible but semi-transparent on desktop */
                    opacity: 0.5;
                }
                #mobile-controls:hover {
                    opacity: 1;
                }
            }

            /* Swipe hint overlay */
            .swipe-hint {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 20px 30px;
                border-radius: 15px;
                font-family: 'Orbitron', sans-serif;
                text-align: center;
                z-index: 999;
                animation: fadeInOut 3s ease forwards;
            }

            .swipe-hint p {
                margin: 10px 0;
                font-size: 14px;
            }

            @keyframes fadeInOut {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
                15% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                85% { opacity: 1; }
                100% { opacity: 0; pointer-events: none; }
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(container);

        // Bind button events
        this.bindButtonEvents();
    }

    bindButtonEvents() {
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnJump = document.getElementById('btn-jump');

        // Helper to add both touch and click events
        const addButtonHandler = (btn, handler) => {
            if (!btn) return;

            // Touch events for mobile
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handler();
            }, { passive: false });

            // Click events for desktop/testing
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handler();
            });

            // Prevent context menu on long press
            btn.addEventListener('contextmenu', (e) => e.preventDefault());
        };

        addButtonHandler(btnLeft, () => this.onLeft());
        addButtonHandler(btnRight, () => this.onRight());
        addButtonHandler(btnJump, () => this.onJump());

        console.log('[MobileControls] Button events bound:', {
            left: !!btnLeft,
            right: !!btnRight,
            jump: !!btnJump
        });
    }

    bindTouchEvents() {
        // Get the game container for swipe detection
        const gameContainer = document.getElementById('game-container');
        if (!gameContainer) return;

        gameContainer.addEventListener('touchstart', (e) => {
            // Ignore if touching mobile controls
            if (e.target.closest('#mobile-controls')) return;

            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
            this.touchStartTime = Date.now();
        }, { passive: true });

        gameContainer.addEventListener('touchend', (e) => {
            // Ignore if touching mobile controls
            if (e.target.closest('#mobile-controls')) return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const touchEndTime = Date.now();

            const deltaX = touchEndX - this.touchStartX;
            const deltaY = touchEndY - this.touchStartY;
            const deltaTime = touchEndTime - this.touchStartTime;

            // Check if it's a valid swipe
            if (deltaTime <= this.maxSwipeTime) {
                const absX = Math.abs(deltaX);
                const absY = Math.abs(deltaY);

                // Horizontal swipe
                if (absX > this.minSwipeDistance && absX > absY) {
                    if (deltaX > 0) {
                        this.onRight();
                    } else {
                        this.onLeft();
                    }
                }
                // Vertical swipe (up = jump)
                else if (absY > this.minSwipeDistance && absY > absX && deltaY < 0) {
                    this.onJump();
                }
                // Tap detection for jump (little to no movement)
                else if (absX < 10 && absY < 10 && deltaTime < 200) {
                    this.onJump();
                }
            }
        }, { passive: true });
    }

    showSwipeHint() {
        // Only show on mobile devices
        if (window.innerWidth >= 769 && window.matchMedia('(hover: hover)').matches) return;

        const hint = document.createElement('div');
        hint.className = 'swipe-hint';
        hint.innerHTML = `
            <p>👆 Tap or Swipe Up to Jump</p>
            <p>👈 Swipe Left / Right 👉</p>
            <p>Or use the buttons below</p>
        `;
        document.body.appendChild(hint);

        // Remove after animation
        setTimeout(() => hint.remove(), 3000);
    }

    destroy() {
        const container = document.getElementById('mobile-controls');
        if (container) container.remove();
    }
}
