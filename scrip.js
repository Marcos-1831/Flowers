
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// 1. CONFIGURACIÓN DEL MUNDO
// ==========================================

const canvas = document.getElementById('garden');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10091f);
scene.fog = new THREE.FogExp2(0x10091f, 0.027);

const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 4.5, 13);

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ==========================================
// 2. ILUMINACIÓN MÁGICA
// ==========================================

scene.add(new THREE.AmbientLight(0x9273c9, 1.4));

const moonLight = new THREE.DirectionalLight(0xc8b5ff, 2.5);
moonLight.position.set(-5, 9, -8);
moonLight.castShadow = true;
scene.add(moonLight);

const pinkLight = new THREE.PointLight(0xff55c8, 65, 25);
pinkLight.position.set(-4, 3, 2);
scene.add(pinkLight);

const blueLight = new THREE.PointLight(0x7860ff, 55, 25);
blueLight.position.set(5, 4, -4);
scene.add(blueLight);

// ==========================================
// 3. LUNA
// ==========================================

const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 64, 64),
    new THREE.MeshStandardMaterial({
        color: 0xffe0f5,
        emissive: 0xffa9e8,
        emissiveIntensity: 0.35,
        roughness: 1
    })
);

moon.position.set(0, 7, -13);
scene.add(moon);

const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 40, 40),
    new THREE.MeshBasicMaterial({
        color: 0xd68aff,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide
    })
);

moonHalo.position.copy(moon.position);
scene.add(moonHalo);

// ==========================================
// 4. SUELO DEL JARDÍN
// ==========================================

const ground = new THREE.Mesh(
    new THREE.CircleGeometry(25, 100),
    new THREE.MeshStandardMaterial({
        color: 0x17112a,
        roughness: 0.95
    })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

// ==========================================
// 5. CAMINO DE PIEDRA
// ==========================================

const stones = [];

const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x51415f,
    roughness: 0.35,
    metalness: 0.15
});

for (let i = 0; i < 18; i++) {

    const stone = new THREE.Mesh(
        new THREE.BoxGeometry(
            1.5 + Math.random() * 0.5,
            0.13,
            0.8 + Math.random() * 0.3
        ),
        stoneMaterial
    );

    stone.position.set(
        Math.sin(i * 0.4) * 0.7,
        -0.03,
        5 - i * 0.8
    );

    stone.rotation.y = Math.random() * 0.3;
    stone.rotation.x = (Math.random() - 0.5) * 0.08;
    stone.castShadow = true;
    stone.receiveShadow = true;

    scene.add(stone);
    stones.push(stone);
}

// ==========================================
// 6. MATERIALES DE LAS FLORES
// ==========================================

const flowerColors = [
    0xf451a7,
    0xffa5d4,
    0xb77aff,
    0xffd4e9,
    0xc52e76,
    0x9b65db
];

const flowers = [];

const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x28744c,
    roughness: 0.85
});

const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x39865c,
    roughness: 0.8,
    side: THREE.DoubleSide
});

// ==========================================
// 7. CREACIÓN DE PÉTALOS ORGÁNICOS
// ==========================================

function createPetal(material) {

    const vertices = [];
    const indices = [];
    const normals = [];

    const lengthSegments = 16;
    const widthSegments = 12;

    for (let i = 0; i <= lengthSegments; i++) {

        const t = i / lengthSegments;

        for (let j = 0; j <= widthSegments; j++) {

            const u = (j / widthSegments) * 2 - 1;

            const width =
                Math.sin(t * Math.PI) *
                (0.13 + 0.13 * t);

            const x = u * width;

            const y = t * 0.75;

            const z =
                0.12 * Math.sin(t * Math.PI) +
                0.12 * t * t +
                0.09 * u * u * Math.sin(t * Math.PI);

            vertices.push(x, y, z);
        }
    }

    for (let i = 0; i < lengthSegments; i++) {

        for (let j = 0; j < widthSegments; j++) {

            const a = i * (widthSegments + 1) + j;
            const b = a + widthSegments + 1;

            indices.push(
                a, b, a + 1,
                b, b + 1, a + 1
            );
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return new THREE.Mesh(geometry, material);
}

// ==========================================
// 8. CREAR UNA FLOR COMPLETA
// ==========================================

function createFlower(x, z, scale = 1, colorIndex = 0) {

    const flower = new THREE.Group();

    flower.position.set(x, 0, z);
    flower.scale.setScalar(scale);

    const height = 1.3;

    // Tallo

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.07, height, 10),
        stemMaterial
    );

    stem.position.y = height / 2;
    stem.castShadow = true;

    flower.add(stem);

    // Hojas

    for (let i = 0; i < 3; i++) {

        const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.23, 16, 12),
            leafMaterial
        );

        leaf.scale.set(1.6, 0.25, 0.55);

        leaf.position.set(
            i % 2 === 0 ? 0.2 : -0.2,
            0.45 + i * 0.18,
            0
        );

        leaf.rotation.z = i % 2 === 0 ? 0.55 : -0.55;

        flower.add(leaf);
    }

    // Centro de la flor

    const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 24, 24),
        new THREE.MeshStandardMaterial({
            color: 0xffdc76,
            emissive: 0xffa52b,
            emissiveIntensity: 0.55
        })
    );

    center.position.y = height + 0.05;
    flower.add(center);

    // Pétalos

    const material = new THREE.MeshStandardMaterial({
        color: flowerColors[colorIndex % flowerColors.length],
        roughness: 0.35,
        metalness: 0.05,
        side: THREE.DoubleSide,
        emissive: flowerColors[colorIndex % flowerColors.length],
        emissiveIntensity: 0.12
    });

    const petalCount = 9;

    for (let i = 0; i < petalCount; i++) {

        const angle = (i / petalCount) * Math.PI * 2;

        const petal = createPetal(material);

        petal.position.set(
            Math.cos(angle) * 0.18,
            height,
            Math.sin(angle) * 0.18
        );

        petal.rotation.y = -angle;
        petal.rotation.x = 0.2;

        petal.castShadow = true;

        flower.add(petal);
    }

    flower.userData.phase = Math.random() * 10;
    flower.userData.speed = 0.6 + Math.random() * 0.6;

    scene.add(flower);
    flowers.push(flower);
}

// ==========================================
// 9. PLANTAR EL JARDÍN
// ==========================================

for (let i = 0; i < 100; i++) {

    const x = (Math.random() - 0.5) * 19;
    const z = 4 - Math.random() * 17;

    let scale = 0.5 + Math.random() * 0.8;

    if (Math.abs(x) < 2.5 && z > -2) {
        scale *= 0.65;
    }

    createFlower(
        x,
        z,
        scale,
        Math.floor(Math.random() * flowerColors.length)
    );
}

// ==========================================
// 10. ÁRBOLES FANTÁSTICOS
// ==========================================

for (let i = 0; i < 24; i++) {

    const x = (Math.random() - 0.5) * 25;
    const z = -7 - Math.random() * 12;

    const height = 2 + Math.random() * 3;

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.25, height, 9),
        new THREE.MeshStandardMaterial({
            color: 0x30203a
        })
    );

    trunk.position.set(x, height / 2, z);
    scene.add(trunk);

    const crown = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0x49244e,
            roughness: 1
        })
    );

    crown.scale.set(1.2, 1.8, 1.1);
    crown.position.set(x, height + 1, z);

    scene.add(crown);
}

// ==========================================
// 11. LUCIÉRNAGAS
// ==========================================

const fireflyCount = 260;

const fireflyGeometry = new THREE.BufferGeometry();

const fireflyPositions = new Float32Array(
    fireflyCount * 3
);

const fireflyPhases = [];

for (let i = 0; i < fireflyCount; i++) {

    fireflyPositions[i * 3] =
        (Math.random() - 0.5) * 22;

    fireflyPositions[i * 3 + 1] =
        Math.random() * 7;

    fireflyPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 22;

    fireflyPhases.push(Math.random() * 10);
}

fireflyGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(fireflyPositions, 3)
);

const fireflies = new THREE.Points(
    fireflyGeometry,
    new THREE.PointsMaterial({
        color: 0xffb9eb,
        size: 0.085,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    })
);

scene.add(fireflies);

// ==========================================
// 12. PÉTALOS FLOTANTES
// ==========================================

const fallingPetals = [];

const fallingMaterial = new THREE.MeshStandardMaterial({
    color: 0xff83ca,
    side: THREE.DoubleSide,
    roughness: 0.45,
    emissive: 0xb42d7c,
    emissiveIntensity: 0.25
});

for (let i = 0; i < 55; i++) {

    const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 10),
        fallingMaterial
    );

    petal.scale.set(1.6, 0.5, 0.7);

    petal.position.set(
        (Math.random() - 0.5) * 18,
        Math.random() * 9,
        (Math.random() - 0.5) * 15
    );

    petal.userData.speed = 0.3 + Math.random() * 0.6;
    petal.userData.phase = Math.random() * 10;

    scene.add(petal);
    fallingPetals.push(petal);
}

// ==========================================
// 13. ESTRELLAS
// ==========================================

const starPositions = [];

for (let i = 0; i < 600; i++) {

    starPositions.push(
        (Math.random() - 0.5) * 35,
        Math.random() * 15 + 3,
        -Math.random() * 25 - 5
    );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: 0xffdafa,
        size: 0.045,
        transparent: true,
        opacity: 0.8
    })
);

scene.add(stars);

// ==========================================
// 14. MOVIMIENTO DE CÁMARA
// ==========================================

let mouseX = 0;
let mouseY = 0;

window.addEventListener('pointermove', (event) => {

    mouseX = (event.clientX / window.innerWidth - 0.5) * 0.8;

    mouseY = (event.clientY / window.innerHeight - 0.5) * 0.4;

});

// ==========================================
// 15. ANIMACIÓN PRINCIPAL
// ==========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Balanceo de flores

    flowers.forEach((flower) => {

        flower.rotation.z =
            Math.sin(time * flower.userData.speed + flower.userData.phase) * 0.045;

        flower.rotation.x =
            Math.cos(time * 0.5 + flower.userData.phase) * 0.025;

    });

    // Movimiento de luciérnagas

    const positions = fireflyGeometry.attributes.position;

    for (let i = 0; i < fireflyCount; i++) {

        positions.array[i * 3 + 1] +=
            Math.sin(time + fireflyPhases[i]) * 0.003;

        positions.array[i * 3] +=
            Math.cos(time * 0.5 + fireflyPhases[i]) * 0.002;

    }

    positions.needsUpdate = true;

    // Caída de pétalos

    fallingPetals.forEach((petal) => {

        petal.position.y -= petal.userData.speed * 0.012;

        petal.position.x +=
            Math.sin(time + petal.userData.phase) * 0.006;

        petal.rotation.x += 0.01;
        petal.rotation.z += 0.015;

        if (petal.position.y < -0.2) {

            petal.position.y = 8 + Math.random() * 3;

            petal.position.x =
                (Math.random() - 0.5) * 18;

        }

    });

    // Cámara con movimiento suave

    camera.position.x +=
        (mouseX - camera.position.x) * 0.025;

    camera.position.y +=
        (4.5 - mouseY - camera.position.y) * 0.025;

    camera.lookAt(0, 2, 0);

    // Respiración de la iluminación

    pinkLight.intensity = 65 + Math.sin(time * 1.5) * 8;

    renderer.render(scene, camera);

}

animate();

// ==========================================
// 16. ADAPTACIÓN A PANTALLAS
// ==========================================

window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});

// ==========================================
// 17. CARTA PARA ALEJANDRA
// ==========================================

const openButton = document.getElementById('open-garden');
const closeButton = document.getElementById('close-letter');
const letter = document.getElementById('love-letter');

openButton.addEventListener('click', () => {

    letter.classList.add('show');

});

closeButton.addEventListener('click', () => {

    letter.classList.remove('show');

});

letter.addEventListener('click', (event) => {

    if (event.target === letter) {
        letter.classList.remove('show');
    }

});

// ==========================================
// 18. BOTÓN DE MÚSICA
// ==========================================

const musicButton = document.getElementById('music-button');

musicButton.addEventListener('click', () => {

    musicButton.textContent = '♫ Música próximamente';

});
