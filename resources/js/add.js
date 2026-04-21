
import {mouse, raycaster, camera, sphere, hotspots, addHotspot} from './script.js';

document.getElementById('typeInput').addEventListener('change', function () {
    const routeContainer = document.getElementById('routeContainer');

    if (this.value === 'navigation') {
        routeContainer.classList.remove('d-none');
    } else {
        routeContainer.classList.add('d-none');
    }
});
const modal = new bootstrap.Modal(document.getElementById('hotspotModal'));

window.addEventListener('click', (event) => {

    if (!(event.ctrlKey || event.metaKey)) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObject(sphere);

    if (intersects.length > 0) {
        const point = intersects[0].point.clone().normalize();

        const yaw = Math.atan2(point.x, point.z);
        const pitch = Math.asin(point.y);

        // 👉 store temporarily in modal
        document.getElementById('yawInput').value = yaw;
        document.getElementById('pitchInput').value = pitch;

        resetForm();
        modal.show();
    }
});
function resetForm() {
    document.getElementById('titleInput').value = '';
    document.getElementById('descInput').value = '';
    document.getElementById('typeInput').value = 'info';
    document.getElementById('routeInput').value = '';
    document.getElementById('routeContainer').classList.add('d-none');
}
document.getElementById('saveHotspotBtn').addEventListener('click', () => {

    const yaw = parseFloat(document.getElementById('yawInput').value);
    const pitch = parseFloat(document.getElementById('pitchInput').value);
    const title = document.getElementById('titleInput').value;
    const description = document.getElementById('descInput').value;
    const type = document.getElementById('typeInput').value;
    const route = document.getElementById('routeInput').value;

    const hotspotData = {
        yaw,
        pitch,
        title,
        description,
        route: type === 'navigation' ? route : null,
        type
    };

    console.log(hotspotData);

    // 👉 Save in your array
    hotspots.push({
        ...hotspotData,
        el: null // will assign after rendering
    });

    // 👉 Render visually
    addHotspot(yaw, pitch, title, type, description, route);

    modal.hide();
});