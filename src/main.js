import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.querySelector('#webgl');
const loader = document.querySelector('#loader');
const loaderProgress = document.querySelector('#loader-progress');
const loaderLabel = document.querySelector('#loader-label');
const chapterLabel = document.querySelector('#chapter-label');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07090b);
scene.fog = new THREE.FogExp2(0x0a0d11, 0.012);

const camera = new THREE.PerspectiveCamera(37, innerWidth / innerHeight, 0.1, 300);
const cameraTarget = new THREE.Vector3();

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const world = new THREE.Group();
scene.add(world);

function material(color, roughness = 0.55, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(name, size, position, mat, parent = world) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createCar() {
  const rig = new THREE.Group();
  rig.name = 'carRig';

  const paint = new THREE.MeshPhysicalMaterial({
    color: 0xa70f20,
    metalness: 0.72,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.075,
    envMapIntensity: 1.45
  });
  const carbon = material(0x090b0d, 0.24, 0.76);
  const rubber = material(0x08090a, 0.82, 0.05);
  const metal = material(0xa7adb2, 0.2, 0.9);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8ba8b4,
    transmission: 0.32,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.1,
    envMapIntensity: 1.2
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.72, 1.82, 12, 4, 6), paint);
  body.position.y = 0.78;
  body.scale.z = 1.04;
  body.castShadow = body.receiveShadow = true;
  rig.add(body);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 1.75, 8, 2, 5), paint);
  hood.position.set(1.35, 1.08, 0);
  hood.rotation.z = -0.035;
  hood.castShadow = true;
  rig.add(hood);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.82, 1.55, 6, 4, 4), glass);
  cabin.position.set(-0.3, 1.48, 0);
  cabin.rotation.z = -0.035;
  cabin.castShadow = true;
  rig.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 1.47), carbon);
  roof.position.set(-0.38, 1.91, 0);
  rig.add(roof);

  const splitter = box('splitter', [0.48, 0.18, 1.96], [2.12, 0.5, 0], carbon, rig);
  splitter.rotation.z = -0.03;
  box('rear-bumper', [0.34, 0.24, 1.93], [-2.15, 0.57, 0], carbon, rig);

  const wheelPivots = [];
  for (const x of [-1.43, 1.43]) {
    for (const z of [-0.94, 0.94]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.47, z);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 40), rubber);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      pivot.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 16), metal);
      rim.rotation.x = Math.PI / 2;
      pivot.add(rim);
      rig.add(pivot);
      wheelPivots.push(pivot);
    }
  }

  const headMat = new THREE.MeshStandardMaterial({ color: 0xeaf7ff, emissive: 0xbfe9ff, emissiveIntensity: 0.2 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x7f0711, emissive: 0xff1028, emissiveIntensity: 0.15 });
  for (const z of [-0.58, 0.58]) {
    box('headlight', [0.12, 0.18, 0.42], [2.29, 0.88, z], headMat, rig);
    box('taillight', [0.10, 0.15, 0.52], [-2.29, 0.86, z], tailMat, rig);
  }

  rig.userData.wheels = wheelPivots;
  rig.userData.headMat = headMat;
  rig.userData.tailMat = tailMat;
  return rig;
}

function createGarage() {
  const garage = new THREE.Group();
  const concrete = material(0x171a1d, 0.83, 0.06);
  const dark = material(0x090b0d, 0.76, 0.12);

  box('garage-floor', [16, 0.18, 12], [0, -0.1, 0], concrete, garage);
  box('garage-back', [0.35, 5.6, 12], [-5.7, 2.65, 0], dark, garage);
  box('garage-left', [11.5, 5.6, 0.35], [0, 2.65, -5.6], concrete, garage);
  box('garage-right', [11.5, 5.6, 0.35], [0, 2.65, 5.6], concrete, garage);
  box('garage-ceiling', [11.5, 0.25, 12], [0, 5.45, 0], dark, garage);

  for (let i = -2; i <= 2; i++) {
    const strip = box(`ceiling-strip-${i}`, [0.12, 0.05, 7.5], [i * 1.8, 5.28, 0], material(0xe7f4ff, 0.3, 0.1), garage);
    strip.material.emissive = new THREE.Color(0xb8d8f4);
    strip.material.emissiveIntensity = 2.2;
  }

  const door = box('garage-door', [0.28, 4.8, 8.6], [5.55, 2.35, 0], material(0x20252a, 0.58, 0.32), garage);
  for (let y = -1.7; y <= 1.7; y += 0.55) {
    box('door-slat', [0.04, 0.035, 8.7], [5.39, 2.35 + y, 0], material(0x050607, 0.8, 0.1), garage);
  }
  garage.userData.door = door;
  return garage;
}

function createRoadAndCity() {
  const city = new THREE.Group();
  const roadMat = material(0x111419, 0.88, 0.04);
  const curbMat = material(0x32373d, 0.78, 0.08);
  const buildingMats = [
    material(0x171d24, 0.72, 0.12),
    material(0x20262c, 0.68, 0.08),
    material(0x11161c, 0.78, 0.14)
  ];

  box('road', [150, 0.14, 10], [72, -0.06, 0], roadMat, city);
  box('left-curb', [150, 0.24, 0.5], [72, 0.03, -5.15], curbMat, city);
  box('right-curb', [150, 0.24, 0.5], [72, 0.03, 5.15], curbMat, city);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb9aa75, emissive: 0x635b31, emissiveIntensity: 0.2, roughness: 0.75 });
  for (let x = 8; x < 145; x += 8) box('lane-stripe', [3.2, 0.02, 0.12], [x, 0.03, 0], stripeMat, city);

  const windowMat = new THREE.MeshStandardMaterial({ color: 0x8fb3c7, emissive: 0x345a70, emissiveIntensity: 0.4, roughness: 0.35, metalness: 0.2 });
  for (let i = 0; i < 32; i++) {
    const x = 12 + i * 4.7;
    const side = i % 2 ? -1 : 1;
    const depth = 7.2 + (i % 3) * 1.1;
    const width = 2.5 + (i % 4) * 0.65;
    const height = 5 + ((i * 7) % 11);
    const building = box(`building-${i}`, [width, height, 3.8], [x, height / 2, side * depth], buildingMats[i % buildingMats.length], city);
    building.rotation.y = (i % 3 - 1) * 0.035;
    for (let row = 1.2; row < height - 0.7; row += 1.35) {
      for (let col = -0.7; col <= 0.7; col += 1.4) {
        const z = side * (depth - 1.93 * Math.sign(side));
        box('window', [0.62, 0.55, 0.025], [x + col, row, z], windowMat, city);
      }
    }
  }

  const lampMat = new THREE.MeshStandardMaterial({ color: 0xd9e8ef, emissive: 0xbdd9e6, emissiveIntensity: 2.4 });
  for (let x = 10; x < 145; x += 12) {
    for (const z of [-4.6, 4.6]) {
      box('lamp-post', [0.08, 3.2, 0.08], [x, 1.6, z], material(0x252b30, 0.5, 0.5), city);
      box('lamp-head', [0.5, 0.12, 0.22], [x, 3.18, z - Math.sign(z) * 0.16], lampMat, city);
    }
  }
  return city;
}

const garage = createGarage();
world.add(garage);
const city = createRoadAndCity();
world.add(city);
const car = createCar();
car.position.set(0, 0.02, 0);
world.add(car);

const ambient = new THREE.HemisphereLight(0xa8c7df, 0x14100d, 1.25);
scene.add(ambient);
const key = new THREE.SpotLight(0xffffff, 150, 32, Math.PI / 4.2, 0.55, 1.4);
key.position.set(-1, 8, 5);
key.target.position.set(0, 0.5, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key, key.target);
const exitLight = new THREE.DirectionalLight(0xb9dcff, 1.9);
exitLight.position.set(11, 8, -4);
scene.add(exitLight);

const roadPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.02, 0),
  new THREE.Vector3(5, 0.02, 0),
  new THREE.Vector3(16, 0.02, -0.4),
  new THREE.Vector3(34, 0.02, 0.6),
  new THREE.Vector3(55, 0.02, -0.45),
  new THREE.Vector3(80, 0.02, 0.35),
  new THREE.Vector3(112, 0.02, -0.25),
  new THREE.Vector3(142, 0.02, 0)
]);

const state = { progress: 0, drive: 0, wheelAngle: 0, lastPathPoint: new THREE.Vector3() };
const camStart = new THREE.Vector3(1.72, 1.26, 0.1);
const camReveal = new THREE.Vector3(6.9, 3.1, 5.8);
const camRear = new THREE.Vector3(-6.1, 2.35, 4.8);

function setCamera(position, target) {
  camera.position.copy(position);
  cameraTarget.copy(target);
}
setCamera(camStart, new THREE.Vector3(1.1, 0.88, 0));

function updateCarOnPath(t) {
  const point = roadPath.getPointAt(t);
  const tangent = roadPath.getTangentAt(Math.min(0.999, t + 0.0001));
  car.position.copy(point);
  car.rotation.y = Math.atan2(tangent.z, tangent.x) - Math.PI / 2;

  const distance = point.distanceTo(state.lastPathPoint);
  state.wheelAngle -= distance / 0.45;
  car.userData.wheels.forEach((wheel) => { wheel.rotation.z = state.wheelAngle; });
  state.lastPathPoint.copy(point);
}

function updateFollowCamera(t) {
  const point = roadPath.getPointAt(t);
  const tangent = roadPath.getTangentAt(Math.min(0.999, t + 0.0001));
  const side = new THREE.Vector3(-tangent.z, 0, tangent.x);
  const desired = point.clone()
    .addScaledVector(tangent, -7.2)
    .addScaledVector(side, 3.2)
    .add(new THREE.Vector3(0, 2.65, 0));
  camera.position.lerp(desired, 0.085);
  cameraTarget.lerp(point.clone().addScaledVector(tangent, 5).add(new THREE.Vector3(0, 0.9, 0)), 0.1);
}

const timeline = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: {
    trigger: 'main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: reducedMotion ? 0 : 1.15,
    onUpdate: (self) => { state.progress = self.progress; }
  }
});

const camProxy = { x: camStart.x, y: camStart.y, z: camStart.z, tx: 1.1, ty: 0.88, tz: 0 };
function applyProxy() {
  camera.position.set(camProxy.x, camProxy.y, camProxy.z);
  cameraTarget.set(camProxy.tx, camProxy.ty, camProxy.tz);
}

timeline
  .to(camProxy, { x: camReveal.x, y: camReveal.y, z: camReveal.z, tx: 0, ty: 0.95, tz: 0, duration: 1.65, onUpdate: applyProxy }, 0)
  .to(camProxy, { x: camRear.x, y: camRear.y, z: camRear.z, tx: -0.2, ty: 0.9, tz: 0, duration: 1.55, onUpdate: applyProxy }, 1.65)
  .to(car.userData.headMat, { emissiveIntensity: 3.4, duration: 0.25 }, 2.8)
  .to(car.userData.tailMat, { emissiveIntensity: 4.2, duration: 0.25 }, 2.8)
  .to(garage.userData.door.position, { y: 7.35, duration: 1.05, ease: 'power2.inOut' }, 2.85)
  .to(state, {
    drive: 0.17,
    duration: 1.4,
    onUpdate: () => {
      updateCarOnPath(state.drive);
      const p = roadPath.getPointAt(state.drive);
      camera.position.set(p.x - 7.1, 2.5, p.z + 4.4);
      cameraTarget.copy(p).add(new THREE.Vector3(1.6, 0.75, 0));
    }
  }, 3.35)
  .to(state, {
    drive: 1,
    duration: 3.3,
    onUpdate: () => {
      updateCarOnPath(state.drive);
      updateFollowCamera(state.drive);
    }
  }, 4.75)
  .to(renderer, { toneMappingExposure: 1.08, duration: 1.5 }, 4.75);

const chapters = [...document.querySelectorAll('[data-chapter]')];
chapters.forEach((section) => {
  ScrollTrigger.create({
    trigger: section,
    start: 'top center',
    end: 'bottom center',
    onEnter: () => { chapterLabel.textContent = section.dataset.chapter; },
    onEnterBack: () => { chapterLabel.textContent = section.dataset.chapter; }
  });
});

document.querySelector('#replay').addEventListener('click', (event) => {
  event.preventDefault();
  scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

let pointerX = 0;
let pointerY = 0;
addEventListener('pointermove', (event) => {
  pointerX = (event.clientX / innerWidth - 0.5) * 2;
  pointerY = (event.clientY / innerHeight - 0.5) * 2;
}, { passive: true });

const clock = new THREE.Clock();
function render() {
  const elapsed = clock.getElapsedTime();
  if (!reducedMotion && state.drive < 0.03) {
    camera.position.x += pointerX * 0.0015;
    camera.position.y -= pointerY * 0.0008;
    car.position.y = 0.02 + Math.sin(elapsed * 1.4) * 0.006;
  }
  camera.lookAt(cameraTarget);
  renderer.render(scene, camera);
  requestAnimationFrame(render);
}

function finishLoading() {
  let progress = 0;
  const timer = setInterval(() => {
    progress += Math.ceil(Math.random() * 12);
    progress = Math.min(progress, 100);
    loaderProgress.style.width = `${progress}%`;
    loaderLabel.textContent = progress < 100 ? `Building scene… ${progress}%` : 'Ready';
    if (progress === 100) {
      clearInterval(timer);
      setTimeout(() => loader.classList.add('is-hidden'), 300);
    }
  }, 80);
}
finishLoading();
render();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  ScrollTrigger.refresh();
});
