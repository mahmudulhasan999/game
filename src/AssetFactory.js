import * as THREE from 'three';

export class AssetFactory {
    static createHuman() {
        const group = new THREE.Group();
        const material = new THREE.MeshStandardMaterial({ color: 0x00f2ff, roughness: 0.2 });

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), material);
        head.position.y = 1.5;
        group.add(head);

        // Body
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.4), material);
        body.position.y = 0.75;
        group.add(body);

        // Arms (separate meshes for animation)
        const armGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
        const leftArm = new THREE.Mesh(armGeo, material);
        leftArm.position.set(-0.5, 1.0, 0);
        leftArm.name = 'LeftArm';
        group.add(leftArm);

        const rightArm = new THREE.Mesh(armGeo, material);
        rightArm.position.set(0.5, 1.0, 0);
        rightArm.name = 'RightArm';
        group.add(rightArm);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.25, 0.8, 0.25);
        const leftLeg = new THREE.Mesh(legGeo, material);
        leftLeg.position.set(-0.2, 0.1, 0);
        leftLeg.name = 'LeftLeg';
        group.add(leftLeg);

        const rightLeg = new THREE.Mesh(legGeo, material);
        rightLeg.position.set(0.2, 0.1, 0);
        rightLeg.name = 'RightLeg';
        group.add(rightLeg);

        // Enable Shadows
        group.traverse(obj => {
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        return group;
    }

    static createSnake() {
        const group = new THREE.Group();
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });

        // Coiled Body
        const bodyGeo = new THREE.TorusGeometry(0.4, 0.15, 8, 20);
        const body = new THREE.Mesh(bodyGeo, greenMat);
        body.rotation.x = Math.PI / 2;
        body.position.y = 0.15;
        group.add(body);

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.4), greenMat);
        head.position.set(0, 0.4, 0.3);
        group.add(head);

        // Tongue
        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.2), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
        tongue.position.set(0, 0.4, 0.6);
        group.add(tongue);

        group.userData.type = 'snake';

        // Enable Shadows
        group.traverse(obj => {
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        return group;
    }

    static createTiger() {
        const group = new THREE.Group();
        const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
        const stripMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

        // Body
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1.2), orangeMat);
        body.position.y = 0.6;
        group.add(body);

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), orangeMat);
        head.position.set(0, 1.0, 0.7);
        group.add(head);

        // Stripes (simple boxes)
        const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.4, 0.1), stripMat);
        stripe1.position.set(0, 0.6, 0);
        group.add(stripe1);

        const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.4, 0.1), stripMat);
        stripe2.position.set(0, 0.6, -0.3);
        group.add(stripe2);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
        const positions = [
            [-0.3, 0.3, 0.5], [0.3, 0.3, 0.5], // Front
            [-0.3, 0.3, -0.5], [0.3, 0.3, -0.5] // Back
        ];

        positions.forEach(pos => {
            const leg = new THREE.Mesh(legGeo, orangeMat);
            leg.position.set(...pos);
            group.add(leg);
        });

        group.userData.type = 'tiger';

        // Enable Shadows
        group.traverse(obj => {
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        return group;
    }
}
