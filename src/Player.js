import * as THREE from 'three';
import { CONSTANTS } from './Constants.js';
import { AssetFactory } from './AssetFactory.js';

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.lane = 0; // -1 (left), 0 (center), 1 (right)
        this.targetX = 0;
        this.velocityY = 0;
        this.isJumping = false;

        this.mesh = this.createMesh();
        this.scene.add(this.mesh);

        // Setup collision box (slightly smaller than visual mesh)
        this.box = new THREE.Box3();

        // Animation Helpers
        this.limbs = {
            leftArm: this.mesh.getObjectByName('LeftArm'),
            rightArm: this.mesh.getObjectByName('RightArm'),
            leftLeg: this.mesh.getObjectByName('LeftLeg'),
            rightLeg: this.mesh.getObjectByName('RightLeg')
        };
        this.animTime = 0;
    }

    createMesh() {
        // Use AssetFactory to get the Human model
        const human = AssetFactory.createHuman();
        return human;
    }

    update(dt) {
        // Smooth lane movement
        this.targetX = this.lane * CONSTANTS.LANE_WIDTH;
        this.mesh.position.x = THREE.MathUtils.lerp(this.mesh.position.x, this.targetX, 10 * dt);

        // Jump Physics
        if (this.isJumping) {
            this.velocityY -= CONSTANTS.GRAVITY * dt;
            this.mesh.position.y += this.velocityY * dt;

            // Simple ground collision (feet at 0)
            if (this.mesh.position.y <= 0) {
                this.mesh.position.y = 0;
                this.isJumping = false;
                this.velocityY = 0;
            }
        }

        // Running Animation (Simple Sine Wave)
        if (!this.isJumping) {
            this.animTime += dt * 10;
            const angle = Math.sin(this.animTime) * 0.5;

            if (this.limbs.leftArm) this.limbs.leftArm.rotation.x = angle;
            if (this.limbs.rightArm) this.limbs.rightArm.rotation.x = -angle;
            if (this.limbs.leftLeg) this.limbs.leftLeg.rotation.x = -angle;
            if (this.limbs.rightLeg) this.limbs.rightLeg.rotation.x = angle;
        } else {
            // Jump Pose: Arms up
            if (this.limbs.leftArm) this.limbs.leftArm.rotation.x = Math.PI;
            if (this.limbs.rightArm) this.limbs.rightArm.rotation.x = Math.PI;
        }

        // Update bounding box for collision
        this.box.setFromObject(this.mesh);
        // Shrink box slightly to be more forgiving for "real" objects
        this.box.expandByScalar(-0.3);
    }

    move(direction) {
        if (direction === 'left' && this.lane > -1) {
            this.lane--;
        } else if (direction === 'right' && this.lane < 1) {
            this.lane++;
        }
    }

    jump() {
        if (!this.isJumping) {
            this.isJumping = true;
            this.velocityY = CONSTANTS.JUMP_FORCE;
        }
    }

    reset() {
        this.lane = 0;
        this.targetX = 0;
        this.mesh.position.set(0, 0, 0);
        this.velocityY = 0;
        this.isJumping = false;
        this.animTime = 0;
    }
}
