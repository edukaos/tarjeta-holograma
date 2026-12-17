import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RGBShiftShader } from 'three/addons/shaders/RGBShiftShader.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { crearMaterialHolograma, crearBase, holoUniforms } from './hologram.js';
import { armarDatos } from './ui.js';

armarDatos();

const stage = document.getElementById('stage');
const canvas = document.getElementById('holo');
const loading = document.getElementById('loading');
const pct = document.getElementById('loading-pct');
const hint = document.getElementById('hint');
const gyroBtn = document.getElementById('gyro-btn');
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mostrarFallback() {
  loading.classList.add('oculto');
  canvas.hidden = true;
  document.getElementById('fallback').hidden = false;
  hint.hidden = true;
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
  mostrarFallback();
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x02060c, 1);

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
const camBase = new THREE.Vector3(0, 1.0, 4.6);
camara.position.copy(camBase);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(escena, camara));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.45, 0.35);
composer.addPass(bloom);
const rgbShift = new ShaderPass(RGBShiftShader);
rgbShift.uniforms.amount.value = 0;
composer.addPass(rgbShift);
composer.addPass(new OutputPass());

const pivote = new THREE.Group();
escena.add(pivote);
const base = crearBase();
escena.add(base);

let mixer, accionIdle, accionSaludo, saludando = false;

new GLTFLoader().load(
  'assets/models/edu.glb',
  (gltf) => {
    const modelo = gltf.scene;
    modelo.traverse((o) => {
      if (o.isMesh) {
        o.material = crearMaterialHolograma(o.material.map);
        o.frustumCulled = false;
      }
    });
    pivote.add(modelo);

    mixer = new THREE.AnimationMixer(modelo);
    const clip = (n) => gltf.animations.find((a) => a.name === n);
    accionIdle = mixer.clipAction(clip('Idle_espera'));
    accionIdle.play();
    const saludo = clip('Saludo');
    if (saludo) {
      accionSaludo = mixer.clipAction(saludo);
      accionSaludo.setLoop(THREE.LoopOnce, 1);
      accionSaludo.clampWhenFinished = true;
    }
    mixer.addEventListener('finished', (e) => {
      if (e.action === accionSaludo) {
        accionIdle.reset().play();
        accionSaludo.crossFadeTo(accionIdle, 0.4, false);
        saludando = false;
      }
    });

    loading.classList.add('oculto');
    // Aparece con un glitch
    disparoGlitch(0.5);
  },
  (xhr) => { if (xhr.total) pct.textContent = Math.round((xhr.loaded / xhr.total) * 100) + '%'; },
  () => mostrarFallback()
);

function saludar() {
  if (!accionSaludo || saludando) return;
  saludando = true;
  accionSaludo.reset().play();
  accionIdle.crossFadeTo(accionSaludo, 0.3, false);
  disparoGlitch(0.18);
}

// ---------- Glitches ----------
let glitchHasta = 0;
let proximoGlitch = 2;
function disparoGlitch(duracion) {
  if (reducirMovimiento) return;
  glitchHasta = reloj.elapsedTime + duracion;
}

// ---------- Girar con el dedo / mouse ----------
let rotObjetivo = 0, rotActual = 0, arrastrando = false, ultimoX = 0, movido = 0, tInicio = 0, soltadoEn = -10;

// ---------- Zoom: pellizcar con dos dedos o ruedita del mouse ----------
// 0 = cuerpo entero, 1 = primer plano de la cara
let zoomObjetivo = 0, zoomActual = 0, distPellizco = 0, pellizcando = false;
const dedos = new Map();
const distanciaDedos = () => {
  const [a, b] = [...dedos.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoomObjetivo = THREE.MathUtils.clamp(zoomObjetivo - e.deltaY * 0.0015, 0, 1);
  ocultarAyuda();
}, { passive: false });

stage.addEventListener('pointerdown', (e) => {
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  stage.setPointerCapture(e.pointerId);
  pedirGiroscopio();
  if (dedos.size === 2) {
    // segundo dedo: empieza el pellizco y se cancela el giro / saludo
    pellizcando = true; arrastrando = false; movido = 999;
    distPellizco = distanciaDedos();
    return;
  }
  arrastrando = true; ultimoX = e.clientX; movido = 0; tInicio = performance.now();
});
stage.addEventListener('pointermove', (e) => {
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pellizcando && dedos.size === 2) {
    const d = distanciaDedos();
    zoomObjetivo = THREE.MathUtils.clamp(zoomObjetivo + (d - distPellizco) * 0.004, 0, 1);
    distPellizco = d;
    return;
  }
  if (!arrastrando) return;
  const dx = e.clientX - ultimoX; ultimoX = e.clientX;
  movido += Math.abs(dx);
  rotObjetivo += dx * 0.012;
});
const soltar = (e) => {
  dedos.delete(e.pointerId);
  if (pellizcando) {
    if (dedos.size === 0) { pellizcando = false; soltadoEn = reloj.elapsedTime; }
    ocultarAyuda();
    return;
  }
  if (!arrastrando) return;
  arrastrando = false;
  soltadoEn = reloj.elapsedTime;
  if (movido < 8 && performance.now() - tInicio < 400) saludar();
  ocultarAyuda();
};
stage.addEventListener('pointerup', soltar);
stage.addEventListener('pointercancel', soltar);

function ocultarAyuda() { hint.classList.add('oculto'); }
setTimeout(ocultarAyuda, 9000);

// ---------- Movimiento del celular ----------
let gyroX = 0, gyroY = 0, gyroActivo = false;
function escucharGiroscopio() {
  if (gyroActivo) return;
  gyroActivo = true;
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    gyroY = THREE.MathUtils.clamp(e.gamma / 45, -1, 1) * 0.45;
    gyroX = THREE.MathUtils.clamp((e.beta - 45) / 45, -1, 1) * 0.25;
  });
}
const necesitaPermiso = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
if (necesitaPermiso) gyroBtn.hidden = false;
else if ('ondeviceorientation' in window) escucharGiroscopio();
function pedirGiroscopio() {
  if (!necesitaPermiso || gyroActivo) return;
  DeviceOrientationEvent.requestPermission()
    .then((r) => { if (r === 'granted') escucharGiroscopio(); gyroBtn.hidden = true; })
    .catch(() => { gyroBtn.hidden = true; });
}
gyroBtn.addEventListener('click', (e) => { e.stopPropagation(); pedirGiroscopio(); });
gyroBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

// En compu: el mouse mueve un poquito la cámara
let mouseX = 0, mouseY = 0;
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  mouseX = (e.clientX / innerWidth - 0.5) * 2;
  mouseY = (e.clientY / innerHeight - 0.5) * 2;
});

// ---------- Tamaño ----------
function ajustar() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.setSize(w, h);
  camara.aspect = w / h;
  camara.updateProjectionMatrix();
}
new ResizeObserver(ajustar).observe(stage);
ajustar();

// ---------- Loop ----------
const reloj = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(reloj.getDelta(), 0.05);
  const t = reloj.elapsedTime;
  holoUniforms.uTime.value = t;

  // glitch al azar cada 2 a 5 s
  if (!reducirMovimiento && t > proximoGlitch) {
    disparoGlitch(0.08 + Math.random() * 0.14);
    proximoGlitch = t + 2 + Math.random() * 3;
  }
  const g = t < glitchHasta ? 1 : 0;
  holoUniforms.uGlitch.value += (g - holoUniforms.uGlitch.value) * 0.5;
  rgbShift.uniforms.amount.value = holoUniforms.uGlitch.value * 0.006;
  rgbShift.uniforms.angle.value = t * 2;

  // vuelve solo al frente 1,5 s después de soltar
  if (!arrastrando && t - soltadoEn > 1.5) {
    const vueltas = Math.round(rotObjetivo / (Math.PI * 2)) * Math.PI * 2;
    rotObjetivo += (vueltas - rotObjetivo) * 0.03;
  }
  rotActual += (rotObjetivo - rotActual) * 0.15;
  pivote.rotation.y = rotActual + gyroY + Math.sin(t * 0.4) * 0.06;

  // zoom: la cámara se acerca y sube hacia la cara
  zoomActual += (zoomObjetivo - zoomActual) * 0.12;
  const zDist = THREE.MathUtils.lerp(camBase.z, 1.5, zoomActual);
  const mirarY = THREE.MathUtils.lerp(0.9, 1.55, zoomActual);
  const objetivoCam = new THREE.Vector3(mouseX * 0.25, THREE.MathUtils.lerp(camBase.y, 1.55, zoomActual) - mouseY * 0.15 + gyroX, zDist);
  camara.position.lerp(objetivoCam, 0.08);
  camara.lookAt(0, mirarY, 0);

  if (mixer) mixer.update(dt);
  base.userData.actualizar(dt);
  composer.render();
});
