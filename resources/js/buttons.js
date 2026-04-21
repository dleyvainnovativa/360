import {hotspots, controls, camera} from './script.js';
let gyroEnabled = false;

const btn = document.getElementById('fullscreenBtn');
btn.addEventListener('click', () => {
    const elem = document.body;

    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        // Enter fullscreen
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) { // Safari
            elem.webkitRequestFullscreen();
        }
    } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) { // Safari
            document.webkitExitFullscreen();
        }
    }
});


document.getElementById('saveBtn').addEventListener('click', () => {
    const data = hotspots.map(h => ({
        yaw: h.yaw,
        pitch: h.pitch,
        title: h.title,
        description: h.description,
        route: h.route,
        type: h.type,
    }));
    const json = JSON.stringify(data, null, 2);
    console.log(json);
    // Copy to clipboard
    navigator.clipboard.writeText(json)
        .then(() => {})
        .catch(() => alert('Copy failed'));

    // Optional: download file
    downloadJSON(json);
});

function downloadJSON(json) {
    const blob = new Blob([json], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'hotspots.json';
    a.click();

    URL.revokeObjectURL(url);
}

const gyroBtn = document.getElementById('gyroBtn');

gyroBtn.addEventListener('click', async () => {

    if (gyroEnabled) {
        disableGyro();
        return;
    }

    gyroBtn.classList.toggle('active');

    // 🍎 iOS requires permission
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
            const permission = await DeviceOrientationEvent.requestPermission();
            if (permission === 'granted') {
                enableGyro();
            }
        } catch (err) {
            console.error(err);
        }
    } else {
        // 🤖 Android
        enableGyro();
    }
});

let orientationHandler = null;

function enableGyro() {
    gyroEnabled = true;
    controls.enabled = false; // 🔥 disable touch controls

    orientationHandler = (event) => {
        const alpha = THREE.MathUtils.degToRad(event.alpha || 0); // Z
        const beta  = THREE.MathUtils.degToRad(event.beta || 0);  // X
        const gamma = THREE.MathUtils.degToRad(event.gamma || 0); // Y

        updateCameraFromGyro(alpha, beta, gamma);
    };

    window.addEventListener('deviceorientation', orientationHandler);

    console.log('Gyro ON');
}

function disableGyro() {
    gyroEnabled = false;
    controls.enabled = true;

    window.removeEventListener('deviceorientation', orientationHandler);

    console.log('Gyro OFF');
}

function updateCameraFromGyro(alpha, beta, gamma) {

    const euler = new THREE.Euler();
    const quaternion = new THREE.Quaternion();

    // 🔥 Convert device orientation → camera rotation
    euler.set(beta, alpha, -gamma, 'YXZ');

    quaternion.setFromEuler(euler);

    camera.quaternion.slerp(quaternion, 0.1); // smooth motion
}

