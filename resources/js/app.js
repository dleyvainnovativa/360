import 'bootstrap';
import $ from 'jquery';
import * as bootstrap from 'bootstrap';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let app_url = document.querySelector('meta[name="app-url"]').getAttribute('content');

window.bootstrap = bootstrap;
window.app_url = app_url;
window.jQuery = $;
window.$ = $;
window.THREE = THREE;
window.OrbitControls = OrbitControls;
