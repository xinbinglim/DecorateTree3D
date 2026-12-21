import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js' ;
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js' ;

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

const ambientLight = new THREE.ambientLight(0xffffff, 1.5);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(5, 8, 5);
sunlight.castShadow = true;
scene.add(sunlight);

const tree = new THREE.Group()
scene.add(tree)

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

    tree.add(layer)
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