<<<<<<< HEAD

import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
    getDatabase,
    ref,
    push,
    set,
    onValue
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const firebaseConfig = {
    apiKey: "AIzaSyBi9RGqqCwieFn-594NSD_stGavwunqCbU",
    authDomain: "christmastree-a7a9d.firebaseapp.com",
    databaseURL: "https://christmastree-a7a9d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "christmastree-a7a9d",
    storageBucket: "christmastree-a7a9d.firebasestorage.app",
    messagingSenderId: "80105841243",
    appId: "1:80105841243:web:f195d2e4d2b282f79e557e"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const giftsRef = ref(database, 'gifts');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(5, 3.5, 7);

const container = document.getElementById("scene");

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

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
});

function addTreeLayer(radius, height, y) {
    const geometry = new THREE.ConeGeometry(radius, height, 8);
    const layer = new THREE.Mesh(geometry, treeMaterial);

    layer.position.y = y;
    layer.castShadow = true;
    layer.receiveShadow = true;

    tree.add(layer);
    treeSurfaceMeshes.push(layer);
}

addTreeLayer(1.6, 2.2, 0.65);
addTreeLayer(1.25, 1.9, 1.55);
addTreeLayer(0.9, 1.6, 2.35);

const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1, 8);

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x75472a,
    roughness: 1
});

const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
trunk.position.y = -0.75;
trunk.castShadow = true;
tree.add(trunk);

const starGeometry = new THREE.OctahedronGeometry(0.25);

const starMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd447,
    metalness: 0.5,
    roughness: 0.3
});

const star = new THREE.Mesh(starGeometry, starMaterial);
star.position.y = 3.35;
tree.add(star);

const platformGeometry = new THREE.CylinderGeometry(1.7, 1.7, 0.18, 32);

const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b714c
});

const platform = new THREE.Mesh(platformGeometry, platformMaterial);
platform.position.y = -1.35;
tree.add(platform);

const groundGeometry = new THREE.PlaneGeometry(200, 200);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x182c29
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.46;
ground.receiveShadow = true;
scene.add(ground);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI / 2;

let selectedColor = 0xff4545;

const colorButtons = document.querySelectorAll(".color-option");

colorButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedColor = Number(button.dataset.color.replace("#", "0x"));

        colorButtons.forEach(btn => {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");
    });
});

const visitorName = document.getElementById("visitorName");
const visitorMessage = document.getElementById("visitorMessage");

const messageCard = document.getElementById("messageCard");
const messageAuthor = document.getElementById("messageAuthor");
const messageContent = document.getElementById("messageContent");
const closeMessage = document.getElementById("closeMessage");

closeMessage.addEventListener("click", () => {
    messageCard.hidden = true;
});

const placedOrnaments = [];

function clearOrnaments() {
    placedOrnaments.forEach(ornament => {
        tree.remove(ornament);
        ornament.geometry.dispose();
        ornament.material.dispose();
    });

    placedOrnaments.length = 0;
}

function createOrnament(gift) {
    const geometry = new THREE.SphereGeometry(0.13, 16, 12);

    const material = new THREE.MeshStandardMaterial({
        color: gift.color,
        metalness: 0.3,
        roughness: 0.25
    });

    const ornament = new THREE.Mesh(geometry, material);

    ornament.position.set(
        Number(gift.x),
        Number(gift.y),
        Number(gift.z)
    );

    ornament.userData.name = gift.name;
    ornament.userData.message = gift.message;

    tree.add(ornament);
    placedOrnaments.push(ornament);
}

onValue(giftsRef, snapshot => {
    clearOrnaments();

    snapshot.forEach(childSnapshot => {
        const gift = childSnapshot.val();
        createOrnament(gift);
    });

    console.log("Gifts loaded from Firebase!");
}, error => {
    console.error("Firebase error:", error);
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let pointerStart = null;

renderer.domElement.addEventListener("pointerdown", event => {
    pointerStart = {
        x: event.clientX,
        y: event.clientY
    };
});

renderer.domElement.addEventListener("pointerup", async event => {
    if (!pointerStart) return;

    const distance = Math.hypot(
        event.clientX - pointerStart.x,
        event.clientY - pointerStart.y
    );

    pointerStart = null;

    if (distance > 5) return;

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const ornamentHits = raycaster.intersectObjects(placedOrnaments);

    if (ornamentHits.length > 0) {
        const ornament = ornamentHits[0].object;

        messageAuthor.textContent = ornament.userData.name;
        messageContent.textContent = ornament.userData.message;

        messageCard.hidden = false;
        return;
    }

    const treeHits = raycaster.intersectObjects(treeSurfaceMeshes);

    if (treeHits.length === 0) return;

    const name = visitorName.value.trim();
    const message = visitorMessage.value.trim();

    if (!name || !message) {
        alert("Please enter your name and message first!");
        return;
    }

    const hit = treeHits[0];

    const normal = hit.face.normal.clone()
        .transformDirection(hit.object.matrixWorld);

    const worldPosition = hit.point.clone()
        .add(normal.multiplyScalar(0.14));

    const localPosition = tree.worldToLocal(worldPosition);

    const giftData = {
        name: name,
        message: message,
        color: "#" + new THREE.Color(selectedColor).getHexString(),
        x: localPosition.x,
        y: localPosition.y,
        z: localPosition.z
    };

    try {
        const newGiftRef = push(giftsRef);
        await set(newGiftRef, giftData);

        visitorMessage.value = "";

        console.log("Gift saved successfully!");
    } catch (error) {
        console.error("Could not save gift:", error);
        alert("Could not save your decoration. Please try again.");
    }
});

function resizeScene() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.addEventListener("resize", resizeScene);
resizeScene();

function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

animate();
=======

import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
    getDatabase,
    ref,
    push,
    set,
    onValue
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const firebaseConfig = {
    apiKey: "AIzaSyBi9RGqqCwieFn-594NSD_stGavwunqCbU",
    authDomain: "christmastree-a7a9d.firebaseapp.com",
    databaseURL: "https://christmastree-a7a9d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "christmastree-a7a9d",
    storageBucket: "christmastree-a7a9d.firebasestorage.app",
    messagingSenderId: "80105841243",
    appId: "1:80105841243:web:f195d2e4d2b282f79e557e"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const giftsRef = ref(database, 'gifts');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(5, 3.5, 7);

const container = document.getElementById("scene");

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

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
});

function addTreeLayer(radius, height, y) {
    const geometry = new THREE.ConeGeometry(radius, height, 8);
    const layer = new THREE.Mesh(geometry, treeMaterial);

    layer.position.y = y;
    layer.castShadow = true;
    layer.receiveShadow = true;

    tree.add(layer);
    treeSurfaceMeshes.push(layer);
}

addTreeLayer(1.6, 2.2, 0.65);
addTreeLayer(1.25, 1.9, 1.55);
addTreeLayer(0.9, 1.6, 2.35);

const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1, 8);

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x75472a,
    roughness: 1
});

const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
trunk.position.y = -0.75;
trunk.castShadow = true;
tree.add(trunk);

const starGeometry = new THREE.OctahedronGeometry(0.25);

const starMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd447,
    metalness: 0.5,
    roughness: 0.3
});

const star = new THREE.Mesh(starGeometry, starMaterial);
star.position.y = 3.35;
tree.add(star);

const platformGeometry = new THREE.CylinderGeometry(1.7, 1.7, 0.18, 32);

const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b714c
});

const platform = new THREE.Mesh(platformGeometry, platformMaterial);
platform.position.y = -1.35;
tree.add(platform);

const groundGeometry = new THREE.PlaneGeometry(200, 200);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x182c29
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.46;
ground.receiveShadow = true;
scene.add(ground);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI / 2;

let selectedColor = 0xff4545;

const colorButtons = document.querySelectorAll(".color-option");

colorButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedColor = Number(button.dataset.color.replace("#", "0x"));

        colorButtons.forEach(btn => {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");
    });
});

const visitorName = document.getElementById("visitorName");
const visitorMessage = document.getElementById("visitorMessage");

const messageCard = document.getElementById("messageCard");
const messageAuthor = document.getElementById("messageAuthor");
const messageContent = document.getElementById("messageContent");
const closeMessage = document.getElementById("closeMessage");

closeMessage.addEventListener("click", () => {
    messageCard.hidden = true;
});

const placedOrnaments = [];

function clearOrnaments() {
    placedOrnaments.forEach(ornament => {
        tree.remove(ornament);
        ornament.geometry.dispose();
        ornament.material.dispose();
    });

    placedOrnaments.length = 0;
}

function createOrnament(gift) {
    const geometry = new THREE.SphereGeometry(0.13, 16, 12);

    const material = new THREE.MeshStandardMaterial({
        color: gift.color,
        metalness: 0.3,
        roughness: 0.25
    });

    const ornament = new THREE.Mesh(geometry, material);

    ornament.position.set(
        Number(gift.x),
        Number(gift.y),
        Number(gift.z)
    );

    ornament.userData.name = gift.name;
    ornament.userData.message = gift.message;

    tree.add(ornament);
    placedOrnaments.push(ornament);
}

onValue(giftsRef, snapshot => {
    clearOrnaments();

    snapshot.forEach(childSnapshot => {
        const gift = childSnapshot.val();
        createOrnament(gift);
    });

    console.log("Gifts loaded from Firebase!");
}, error => {
    console.error("Firebase error:", error);
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let pointerStart = null;

renderer.domElement.addEventListener("pointerdown", event => {
    pointerStart = {
        x: event.clientX,
        y: event.clientY
    };
});

renderer.domElement.addEventListener("pointerup", async event => {
    if (!pointerStart) return;

    const distance = Math.hypot(
        event.clientX - pointerStart.x,
        event.clientY - pointerStart.y
    );

    pointerStart = null;

    if (distance > 5) return;

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const ornamentHits = raycaster.intersectObjects(placedOrnaments);

    if (ornamentHits.length > 0) {
        const ornament = ornamentHits[0].object;

        messageAuthor.textContent = ornament.userData.name;
        messageContent.textContent = ornament.userData.message;

        messageCard.hidden = false;
        return;
    }

    const treeHits = raycaster.intersectObjects(treeSurfaceMeshes);

    if (treeHits.length === 0) return;

    const name = visitorName.value.trim();
    const message = visitorMessage.value.trim();

    if (!name || !message) {
        alert("Please enter your name and message first!");
        return;
    }

    const hit = treeHits[0];

    const normal = hit.face.normal.clone()
        .transformDirection(hit.object.matrixWorld);

    const worldPosition = hit.point.clone()
        .add(normal.multiplyScalar(0.14));

    const localPosition = tree.worldToLocal(worldPosition);

    const giftData = {
        name: name,
        message: message,
        color: "#" + new THREE.Color(selectedColor).getHexString(),
        x: localPosition.x,
        y: localPosition.y,
        z: localPosition.z
    };

    try {
        const newGiftRef = push(giftsRef);
        await set(newGiftRef, giftData);

        visitorMessage.value = "";

        console.log("Gift saved successfully!");
    } catch (error) {
        console.error("Could not save gift:", error);
        alert("Could not save your decoration. Please try again.");
    }
});

function resizeScene() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.addEventListener("resize", resizeScene);
resizeScene();

function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

animate();
>>>>>>> 28487fd7ff526ca6cd66467cbef51a0c543144ca
