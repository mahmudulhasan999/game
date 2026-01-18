import * as THREE from 'three';
import { CONSTANTS } from './Constants.js';
import { AssetFactory } from './AssetFactory.js';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.tiles = [];
        this.obstacles = [];
        this.nextTileZ = 0;

        // Reusable geometries (only for floor now)
        this.tileGeo = new THREE.PlaneGeometry(CONSTANTS.LANE_WIDTH * CONSTANTS.TOTAL_LANES, CONSTANTS.TILE_LENGTH);
        this.tileMat = new THREE.MeshStandardMaterial({ color: CONSTANTS.COLOR_TRACK });

        // Init
        this.init();
    }

    init() {
        // Spawn initial tiles
        for (let i = 0; i < CONSTANTS.TILES_AHEAD; i++) {
            // Only first 3 tiles are safe
            this.spawnTile(i > 3);
        }
    }

    spawnTile(withObstacles = true) {
        const tile = new THREE.Mesh(this.tileGeo, this.tileMat);
        tile.rotation.x = -Math.PI / 2;
        tile.position.z = -this.nextTileZ;
        tile.receiveShadow = true; // Enable shadow reception
        this.scene.add(tile);

        // Add lane lines for visual feedback
        const grid = new THREE.GridHelper(CONSTANTS.LANE_WIDTH * CONSTANTS.TOTAL_LANES, 3, CONSTANTS.COLOR_LANE_LINES, CONSTANTS.COLOR_LANE_LINES);
        grid.rotation.x = -Math.PI / 2;
        tile.add(grid);

        this.tiles.push(tile);

        if (withObstacles && Math.random() > 0.4) {
            this.spawnObstacle(-this.nextTileZ);
        }

        this.nextTileZ += CONSTANTS.TILE_LENGTH;
    }

    spawnObstacle(zPos) {
        const lane = Math.floor(Math.random() * 3) - 1; // -1, 0, 1

        // Randomly choose obstacle type
        const type = Math.random() > 0.5 ? 'snake' : 'tiger';
        let obstacle;

        if (type === 'snake') {
            obstacle = AssetFactory.createSnake();
        } else {
            obstacle = AssetFactory.createTiger();
        }

        obstacle.position.set(lane * CONSTANTS.LANE_WIDTH, 0, zPos);

        // Random rotation (face player mostly)
        obstacle.rotation.y = Math.PI + (Math.random() - 0.5);

        this.scene.add(obstacle);
        this.obstacles.push({
            mesh: obstacle,
            box: new THREE.Box3().setFromObject(obstacle)
        });
    }

    update(playerZ, dt) {
        // Recycle tiles: spawn new ones and remove old ones
        // playerZ is distance derived from Math.abs(player.z)
        // nextTileZ is the absolute distance of the world generated so far
        if (this.nextTileZ - playerZ < CONSTANTS.TILES_AHEAD * CONSTANTS.TILE_LENGTH) {
            this.spawnTile(true);
        }

        // Clean up old objects behind player
        this.tiles = this.tiles.filter(tile => {
            if (tile.position.z > -playerZ + 20) {
                this.scene.remove(tile);
                return false;
            }
            return true;
        });

        this.obstacles = this.obstacles.filter(obs => {
            if (obs.mesh.position.z > -playerZ + 20) {
                this.scene.remove(obs.mesh);
                return false;
            }
            return true;
        });
    }

    checkCollisions(playerBox) {
        for (const obs of this.obstacles) {
            if (playerBox.intersectsBox(obs.box)) {
                return true;
            }
        }
        return false;
    }

    reset() {
        this.tiles.forEach(t => this.scene.remove(t));
        this.obstacles.forEach(o => this.scene.remove(o.mesh));
        this.tiles = [];
        this.obstacles = [];
        this.nextTileZ = 0;
        this.init();
    }
}
