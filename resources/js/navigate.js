import { mapHotspots } from './hotspots.js';
import { changeScene, controls, camera } from './script.js';
export {animateZoom};


async function navigateTo(route, yaw, pitch) {
    console.log('Navigating to route:', route);
    // 🚫 BLOCK if already transitioning
    if (window.isTransitioning) return;

    const target = mapHotspots.find(m => m.id === String(route));
    if (!target) return;

    window.isTransitioning = true; // 🔥 lock

    await rotateTo(yaw, pitch);
    
    const overlay = document.getElementById('fadeOverlay');
    overlay.style.opacity = 1;
    await animateZoom(40, 300);

    setTimeout(() => {
        changeScene(target);
    }, 50);
}
async function animateZoom(targetFov, duration = 500) {
    return new Promise(resolve => {

        const startFov = camera.fov;
        const delta = targetFov - startFov;

        const startTime = performance.now();

        function animate() {
            const now = performance.now();
            const t = Math.min((now - startTime) / duration, 1);

            const eased = t * (2 - t);

            camera.fov = startFov + delta * eased;
            camera.updateProjectionMatrix();

            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve();
            }
        }

        animate();
    });
}
function rotateTo(targetYaw, targetPitch, duration = 800) {
    return new Promise(resolve => {

        // 🎯 Convert yaw/pitch → direction
        const targetDirection = new THREE.Vector3(
            Math.sin(targetYaw) * Math.cos(targetPitch),
            Math.sin(targetPitch),
            Math.cos(targetYaw) * Math.cos(targetPitch)
        ).normalize();

        // 🎥 Current direction
        const startDirection = new THREE.Vector3();
        camera.getWorldDirection(startDirection);

        const startTime = performance.now();

        function animate() {
            const now = performance.now();
            const t = Math.min((now - startTime) / duration, 1);

            const eased = t * (2 - t);

            const currentDirection = startDirection.clone()
                .lerp(targetDirection, eased)
                .normalize();

            // 🔥 KEY: move controls target instead of camera
            const newTarget = camera.position.clone().add(currentDirection);
            controls.target.copy(newTarget);

            controls.update();

            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve();
            }
        }

        animate();
    });
}
window.navigateTo = navigateTo;