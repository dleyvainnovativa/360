import {
    mapHotspots
} from './hotspots.js';

import{animateZoom} from './navigate.js';

export {
    raycaster,
    mouse,
    camera,
    sphere,
    hotspots,
    controls,
    addHotspot,
    init,
    changeScene
};

let scene = new THREE.Scene();
let isTransitioning = false;

let camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    1,
    1100
);

let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

let controls = new OrbitControls(camera, renderer.domElement);
controls.enableZoom = true;
controls.enablePan = true;
// controls.rotateSpeed = -0.3;
controls.minDistance = 0.1; // how close you can zoom in
controls.maxDistance = 1; // how far (keep tight for 360)
controls.zoomSpeed = 0.5;
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.rotateSpeed = -0.5;

let initialDistance = null;
let hotspots = [];
let texture = null;
let geometry = new THREE.SphereGeometry(500, 60, 40);

function init(hotspotData) {
    console.log(`${app_url}img/${hotspotData.id}.webp`);
    texture = new THREE.TextureLoader().load(`${app_url}/img/${hotspotData.id}.webp`);
    loadHotspots(hotspotData.hotspots);
    // Load 360 texture
}
init(mapHotspots[0]);
const textureCache = {};
const loader = new THREE.TextureLoader();

function changeScene(hotspotData) {

    // 🧹 Destroy tooltips
    document.querySelectorAll('.hotspot').forEach(el => {
        const tooltip = bootstrap.Tooltip.getInstance(el);
        if (tooltip) tooltip.dispose();
    });

    // 🧹 Remove old hotspots
    hotspots.forEach(h => h.el?.remove());
    hotspots = [];

    const cachedTexture = textureCache[hotspotData.id];

    if (cachedTexture) {
        console.log('Using cached texture for:', hotspotData.id);
        applyTexture(cachedTexture, hotspotData);
    } else {
        console.log('Loading new texture for:', hotspotData.id);

        loader.load(`${app_url}img/${hotspotData.id}.webp`, (newTexture) => {

            // 💾 Save in cache
            textureCache[hotspotData.id] = newTexture;

            applyTexture(newTexture, hotspotData);
        });
    }
}
async function applyTexture(texture, hotspotData) {

    // 🧹 Free old texture (important for mobile)
    if (sphere.material.map && sphere.material.map !== texture) {
        sphere.material.map.dispose();
    }

    // 🔁 Apply new texture
    sphere.material.map = texture;
    sphere.material.needsUpdate = true;

    // 📍 Load hotspots
    loadHotspots(hotspotData.hotspots);

    // ⚡ Preload connected scenes
    preloadConnectedScenes(hotspotData.hotspots);

    // 🎬 Fade out overlay smoothly
    const overlay = document.getElementById('fadeOverlay');
    
    
    requestAnimationFrame(() => {
        requestAnimationFrame(async () => {
            overlay.style.opacity = 0;
            await animateZoom(75, 400);
        });
    });

    // 🔓 Unlock navigation
    window.isTransitioning = false;
}

// THIS is important for touch
controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN // pinch = zoom
};
// Create sphere
geometry.scale(-1, 1, 1); // IMPORTANT: invert sphere

let material = new THREE.MeshBasicMaterial({
    map: texture
});
let sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

camera.position.set(0, 0, 0.1);

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function preloadScene(id) {
    if (textureCache[id]) return; // already loaded

    loader.load(`${app_url}img/${id}.webp`, (texture) => {
        textureCache[id] = texture;
        console.log('Preloaded:', id);
    });
}

function preloadConnectedScenes(hotspots) {
    hotspots.forEach(h => {
        if (h.type === 'navigation' && h.route) {
            preloadScene(h.route);
        }
    });
}

// window.addEventListener('click', (event) => {
//     // 👉 ONLY proceed if CTRL is pressed
//     if (!(event.ctrlKey || event.metaKey)) return;

//     mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
//     mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

//     raycaster.setFromCamera(mouse, camera);

//     const intersects = raycaster.intersectObject(sphere);

//     if (intersects.length > 0) {
//         const point = intersects[0].point.clone().normalize();

//         const yaw = Math.atan2(point.x, point.z);
//         const pitch = Math.asin(point.y);
//         console.log({
//             yaw,
//             pitch
//         });
//         addHotspot(yaw, pitch);
//     }
// });

function addHotspot(
    yaw,
    pitch,
    title = 'Hotspot',
    type = 'navigation',
    description = '',
    route = null
) {
    const hotspot = document.createElement('div');
    hotspot.className = 'hotspot';

    // 🎨 ICONS
    switch (type) {
        case 'navigation':
            hotspot.innerHTML = `
                <div class="hotspot-icon">
                    <i class="fas fa-map-marker-alt"></i>
                </div>
            `;
            break;

        case 'info':
            hotspot.innerHTML = `
                <div class="hotspot-icon">
                    <i class="fas fa-info-circle"></i>
                </div>
            `;
            break;

        default:
            hotspot.innerHTML = `
                <div class="hotspot-icon">
                    <i class="fas fa-question-circle"></i>
                </div>
            `;
    }

    document.getElementById('hotspots-container').appendChild(hotspot);

    const last = hotspots[hotspots.length - 1];
    if (last) last.el = hotspot;

    const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

if (type === 'navigation') {

    // 👉 ONLY add tooltip on desktop
    if (!isMobile) {
        hotspot.setAttribute('data-bs-toggle', 'tooltip');
        hotspot.setAttribute('title', title);
        new bootstrap.Tooltip(hotspot);
    }

    hotspot.addEventListener('click', () => {
        navigateTo(route, yaw, pitch);
    });
}
    if (type === 'info') {

        hotspot.classList.add('btn-group', 'dropend');

        hotspot.innerHTML = `
        <div class="hotspot-icon dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="fas fa-info-circle"></i>
        </div>

        <ul class="dropdown-menu p-0 overflow-hidden text-dark shadow">
            <li class="px-3 py-3">
                <div class="fw-bold">${title}</div>
                <div class="mt-2">
                    <small class="text-muted">${description}</small>
                </div>
            </li>
        </ul>
    `;

        // 🔥 IMPORTANT: prevent camera drag when clicking
        hotspot.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
        });

        

        // 🔥 Initialize Bootstrap dropdown
        const trigger = hotspot.querySelector('[data-bs-toggle="dropdown"]');
        new bootstrap.Dropdown(trigger, {
            autoClose: true
        });
    }
}

// function addHotspot(yaw, pitch, title = 'Hotspot') {
//     const hotspot = document.createElement('div');
//     hotspot.className = 'hotspot';
//     hotspot.innerHTML = '<i class="fas fa-map-marker-alt"></i>';

//     hotspot.setAttribute('data-bs-toggle', 'tooltip');
//     hotspot.setAttribute('title', title);

//     document.getElementById('hotspots-container').appendChild(hotspot);

//     const last = hotspots[hotspots.length - 1];
//     if (last) last.el = hotspot;

//     new bootstrap.Tooltip(hotspot);
// }

function updateHotspots() {
    hotspots.forEach(h => {
        const radius = 500;

        const x = radius * Math.sin(h.yaw) * Math.cos(h.pitch);
        const y = radius * Math.sin(h.pitch);
        const z = radius * Math.cos(h.yaw) * Math.cos(h.pitch);

        const vector = new THREE.Vector3(x, y, z);

        vector.project(camera);

        const screenX = (vector.x * 0.5 + 0.5) * window.innerWidth;
        const screenY = (-vector.y * 0.5 + 0.5) * window.innerHeight;

        // h.el.style.left = `${screenX}px`;
        // h.el.style.top = `${screenY}px`;
        h.el.style.transform = `translate(-50%, -50%) translate(${screenX}px, ${screenY}px)`;

        // Hide if behind camera
        h.el.style.display = vector.z < 1 ? 'block' : 'none';
    });
}

// Render loop
function animate() {
    requestAnimationFrame(animate);

    controls.update();
    updateHotspots();

    renderer.render(scene, camera);
}
animate();

// ZOOM

window.addEventListener('touchmove', (event) => {
    if (event.touches.length === 2) {
        event.preventDefault();
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (initialDistance === null) {
            initialDistance = distance;
        } else {
            const delta = distance - initialDistance;
            camera.fov -= delta * 0.2;
            camera.fov = Math.max(30, Math.min(90, camera.fov));
            camera.updateProjectionMatrix();
            initialDistance = distance;
        }
    }
}, {
    passive: false
});

window.addEventListener('touchend', () => {
    initialDistance = null;
});

// Resize
window.addEventListener('resize', resize);
window.visualViewport?.addEventListener('resize', resize);

window.addEventListener('wheel', (event) => {
    camera.fov += event.deltaY * 0.05;

    camera.fov = Math.max(30, Math.min(90, camera.fov)); // limits

    camera.updateProjectionMatrix();
});


function loadHotspots(data) {
    hotspots.forEach(h => h.el.remove());
    hotspots = [];

    data.forEach(h => {
        hotspots.push(h);
        addHotspot(h.yaw, h.pitch, h.title, h.type, h.description || '', h.route);
    });
}

// document.getElementById('loadBtn').addEventListener('click', () => {
//     document.getElementById('fileInput').click();
// });

// document.getElementById('fileInput').addEventListener('change', (event) => {
//     const file = event.target.files[0];

//     if (!file) return;

//     const reader = new FileReader();

//     reader.onload = function (e) {
//         const json = JSON.parse(e.target.result);
//         loadHotspots(json);
//     };
//     reader.readAsText(file);
// });

document.addEventListener('fullscreenchange', resize);
document.addEventListener('webkitfullscreenchange', resize);

function getStableHeight() {
    return window.visualViewport ? window.visualViewport.height : window.innerHeight;
}

function resize() {
    const width = window.innerWidth;
    const height = getStableHeight();

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.isTransitioning = isTransitioning; // export for navigate.js
