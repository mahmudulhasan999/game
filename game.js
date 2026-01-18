import * as THREE from 'three';
import { Player } from './src/Player.js';
import { World } from './src/World.js';
import { UI } from './src/UI.js';
import { CONSTANTS } from './src/Constants.js';
import { SupabaseManager } from './src/Supabase.js';
import { MobileControls } from './src/MobileControls.js';

export class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.Fog(0x050505, 10, 80);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 6, 8);
        this.camera.lookAt(0, 0, -5);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true; // Enable Shadows
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        const sunLight = new THREE.DirectionalLight(0xffffff, 1);
        sunLight.position.set(5, 10, 5);
        sunLight.castShadow = true; // Sun casts shadow
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 50;
        this.scene.add(sunLight);

        // Game Components
        this.player = new Player(this.scene);
        this.world = new World(this.scene);
        this.ui = new UI(() => this.start(), () => this.restart());

        // State
        this.isRunning = false;
        this.score = 0;
        this.speed = CONSTANTS.INITIAL_SPEED;

        this.clock = new THREE.Clock();

        // Input - Keyboard
        window.addEventListener('keydown', (e) => this.handleInput(e));
        window.addEventListener('resize', () => this.onWindowResize());

        // Input - Mobile Controls
        this.mobileControls = new MobileControls(
            () => this.handleMobileInput('left'),
            () => this.handleMobileInput('right'),
            () => this.handleMobileInput('jump')
        );

        this.animate();
    }

    handleMobileInput(action) {
        console.log('[Game] Mobile input:', action, 'isRunning:', this.isRunning);
        if (!this.isRunning) return;

        switch (action) {
            case 'left': this.player.move('left'); break;
            case 'right': this.player.move('right'); break;
            case 'jump': this.player.jump(); break;
        }
    }

    start() {
        this.isRunning = true;
        this.ui.hideOverlays();
        this.clock.getDelta(); // Reset clock

        // Show mobile controls hint on first play
        if (!this.hasShownMobileHint && this.mobileControls) {
            this.mobileControls.showSwipeHint();
            this.hasShownMobileHint = true;
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    handleInput(e) {
        if (!this.isRunning) return;

        switch (e.key) {
            case 'ArrowLeft': this.player.move('left'); break;
            case 'ArrowRight': this.player.move('right'); break;
            case 'ArrowUp':
            case ' ':
                this.player.jump();
                break;
        }
    }

    update(dt) {
        if (!this.isRunning) return;

        // Increase speed
        this.speed += CONSTANTS.SPEED_INCREMENT * dt;

        // Move player forward (virtual movement)
        this.player.mesh.position.z -= this.speed * dt;
        this.player.update(dt);

        // Update camera position to follow player
        this.camera.position.z = this.player.mesh.position.z + 8;
        this.camera.lookAt(0, 0, this.player.mesh.position.z - 5);

        // Update world (recycling tiles)
        this.world.update(Math.abs(this.player.mesh.position.z), dt);

        // Update score
        this.score = Math.abs(this.player.mesh.position.z);
        this.ui.updateScore(this.score);

        // Check Collisions
        if (this.world.checkCollisions(this.player.box)) {
            this.gameOver();
        }
    }

    async gameOver() {
        this.isRunning = false;
        console.log('Game Over triggered. Score:', this.score);
        this.ui.showGameOver(this.score);

        // Submit Score and Update Leaderboard
        console.log('Submitting score...');
        const submitError = await SupabaseManager.submitScore(this.score);
        if (submitError) console.error('Score submit error:', submitError);
        else console.log('Score submitted successfully');

        console.log('Fetching leaderboard...');
        const leaderboard = await SupabaseManager.getLeaderboard();
        console.log('Leaderboard fetched:', leaderboard);
        this.ui.updateLeaderboard(leaderboard);
    }

    restart() {
        this.player.reset();
        this.world.reset();
        this.score = 0;
        this.speed = CONSTANTS.INITIAL_SPEED;
        this.ui.updateScore(0);
        this.start();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = Math.min(this.clock.getDelta(), 0.1); // Cap delta to avoid lag spikes
        this.update(dt);
        this.renderer.render(this.scene, this.camera);
    }
}
