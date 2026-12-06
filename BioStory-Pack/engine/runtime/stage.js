// Shared renderer/stage setup for every engine page (turntables, shots). Look values are placeholders until G1 (style.json).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export const DEFAULT_STYLE = {            // placeholder look (locked at G1 into style.json)
  background: [0.93, 0.91, 0.88], exposure: 1.15, env: 0.6,
  key: { pos: [900, 1200, 1400], power: 7.5, size: 1000 }, fill: { pos: [-1200, 300, 900], power: 2.7, size: 1500 },
  rim: { pos: [-400, 800, -1200], power: 3.7, size: 800 }, sun: 1.4, gtao: 0.55, bloom: [0.45, 0.35, 3.0], dof: null,
};

// Deterministic Math.random for library internals (GTAO noise texture etc.): every worker page gets the same sequence.
export function seedRandom(seed = 1234567) { let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function makeStage(W, H, style = DEFAULT_STYLE, { aspect } = {}) {
  seedRandom();
  RectAreaLightUniformsLib.init();
  const c3 = a => new THREE.Color().setRGB(a[0], a[1], a[2], THREE.SRGBColorSpace);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = style.exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = c3(style.background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = style.env;
  const cam = new THREE.PerspectiveCamera(30, W / H, 1, 20000);       // world units = mm
  const rig = new THREE.Group(); scene.add(rig);                        // lights follow the camera so turntables stay lit
  for (const k of ['key', 'fill', 'rim']) {
    const L = style[k]; const r = new THREE.RectAreaLight(0xffffff, L.power, L.size, L.size);
    r.position.fromArray(L.pos); r.lookAt(0, 0, 0); rig.add(r);
  }
  const sun = new THREE.DirectionalLight(0xffffff, style.sun); sun.position.fromArray(style.key.pos); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 8; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0004;
  rig.add(sun); rig.add(sun.target);
  const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, cam));
  const gtao = new GTAOPass(scene, cam, W, H); gtao.blendIntensity = style.gtao; composer.addPass(gtao);
  let bokeh = null;
  if (style.dof) { bokeh = new BokehPass(scene, cam, { focus: 1000, aperture: style.dof.aperture, maxblur: style.dof.maxblur }); composer.addPass(bokeh); }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), ...style.bloom));
  composer.addPass(new OutputPass());
  // keep the light rig aligned with the camera's orbit (rig yaw = camera yaw)
  const syncRig = () => { const d = new THREE.Vector3().subVectors(cam.position, new THREE.Vector3()); rig.rotation.y = Math.atan2(d.x, d.z);
    const s = sun.shadow.camera, R = Math.max(200, cam.position.length() * 0.6); Object.assign(s, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 6000 }); s.updateProjectionMatrix(); };
  const render = () => { syncRig(); composer.render(); renderer.getContext().finish(); return renderer.domElement.toDataURL('image/png'); };
  return { THREE, renderer, scene, cam, rig, composer, bokeh, render, c3 };
}

// Heart material: vertex-coloured physical material + contraction from per-vertex attributes (deterministic in t).
// uniforms: uAct (0..1 activation front position in mm), uMode (0 rest, 1 paced, 2 natural), uPhase, uWaveSpeed.
export function heartMaterial(THREE, opts = {}) {
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.3, sheenRoughness: 0.5, side: THREE.DoubleSide, ...opts });
  mat.userData.uniforms = { uFront: { value: -1 }, uAmp: { value: 0 }, uMode: { value: 0 }, uWidth: { value: 25 } , uAtr: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, mat.userData.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute float _region; attribute float _dpace; attribute float _dnat; attribute vec3 _cdir; attribute float _wv; attribute float _wa;
      uniform float uFront, uAmp, uMode, uWidth, uAtr; varying float vGlow;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float d = (uMode > 1.5) ? _dnat : _dpace;
      float isV = _wv, isA = _wa;
      // activation: 1 behind the wave front, smooth over uWidth mm
      float act = 1.0 - smoothstep(uFront - uWidth, uFront, d);
      float k = isV * uAmp * act + isA * uAtr;
      transformed += _cdir * k;
      vGlow = isV * act * (1.0 - smoothstep(0.0, uWidth * 2.0, uFront - d)) * step(0.01, uAmp);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1.0, 0.55, 0.45) * vGlow * 0.35;`);
  };
  return mat;
}
