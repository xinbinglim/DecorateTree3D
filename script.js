
import * as THREE from 'three';

import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';


const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    1,
    0.1,
    100
)

camera.position.set(5, 3.5, 7);

const container = document.getElementById("scene");

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
})

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(5, 8, 5);
sunlight.castShadow = true;
scene.add(sunlight);

const tree = new THREE.Group();
scene.add(tree);

const treeSurfaceMeshes = [];

const treeMaterial = new THREE.MeshStandardMaterial({
    color: 0x24734b,
    roughness: 0.85,
    flatShading: true
})

function addTreeLayer(radius, height, y) {
    const geometry = new THREE.ConeGeometry(
        radius,
        height,
        8
    )
    const layer = new THREE.Mesh(
        geometry,
        treeMaterial
    )
    layer.position.y = y;
    layer.castShadow = true;
    layer.receiveShadow = true;

    tree.add(layer);
treeSurfaceMeshes.push(layer);
}

addTreeLayer(1.6, 2.2, 0.65);
addTreeLayer(1.25, 1.9, 1.55);
addTreeLayer(0.9, 1.6, 2.35);

const trunkGeometry = new THREE.CylinderGeometry(
    0.3,
    0.4,
    1,
    8
)

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x75472a,
    roughness: 1
});

const trunk = new THREE.Mesh(
    trunkGeometry,
    trunkMaterial
);

trunk.position.y = -0.75;
trunk.castShadow = true;
tree.add(trunk);

const starGeometry = new THREE.OctahedronGeometry(0.25);

const starMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd447,
    metalness: 0.5,
    roughness: 0.3
})

const star = new THREE.Mesh(
    starGeometry,
    starMaterial
);

star.position.y = 3.35;
tree.add(star);


const decorationColors = [
    0xff4545,
    0xffd447,
    0x4ca6ff,
    0xff82b8
];

const decorationRows = [
    { y: 0.15, radius: 1.21, count: 8 },
    { y: 0.95, radius: 1.07, count: 8 },
    { y: 1.75, radius: 0.83, count: 7 },
    { y: 2.45, radius: 0.43, count: 6 }
];

decorationRows.forEach((row, rowIndex) => {
    for (let i = 0; i < row.count; i++) {

        const angle =
            (i / row.count) * Math.PI * 2 + rowIndex * 0.25;

        const x = Math.cos(angle) * row.radius;
        const z = Math.sin(angle) * row.radius;

        const geometry = new THREE.SphereGeometry(0.13, 16, 12);

        const material = new THREE.MeshStandardMaterial({
            color: decorationColors[i % decorationColors.length],
            metalness: 0.3,
            roughness: 0.25
        });

        const ornament = new THREE.Mesh(geometry, material);

        ornament.position.set(x, row.y, z);

        tree.add(ornament);
    }
});


const platformGeometry = new THREE.CylinderGeometry(
    1.7,
    1.7,
    0.18,
    32
);

const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b714c
});

const platform = new THREE.Mesh(
    platformGeometry,
    platformMaterial
);

platform.position.y = -1.35;
tree.add(platform);

const groundGeometry = new THREE.PlaneGeometry(200, 200);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x182c29
});

const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.46;
ground.receiveShadow = true;
scene.add(ground);

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI / 2;


function resizeScene() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.addEventListener("resize", resizeScene);
resizeScene();

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

animate();