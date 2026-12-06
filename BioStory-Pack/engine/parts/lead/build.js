// Lead part (P090013C 5086MRI: body 2.3 mm, tip-to-ring 10 mm, helix 1.8 mm; P930039 4068: polyurethane insulation).
// State (from the timeline, all pure functions of t):
//   advance 0..1  visible length from the generator end (lead threading through the vein)
//   insulation 0..1  fraction of the visible lead covered (0 = bare conductor for the leak shot)
//   helix 0..1  helix extension (screw-in), rotates 4 turns while extending
//   slip 0..1  tip pulled off the wall (B04 problem: the beating heart moves the unanchored tip)
//   pulses [{t0, dir:+1 (paced, generator->tip) | -1 (sensed, tip->generator), speed_mm_s}]
export async function build({ THREE, meta, base }) {
  const R = await (await fetch(base + 'route.json')).json();
  const pts = R.points.map(p => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const L = curve.getLength();            // arc length of the rendered curve (TubeGeometry uv.x is arc-length uniform)
  const D = meta.dims_mm; const root = new THREE.Group(); root.name = 'lead';
  const seg = Math.round(L * 2);
  const mk = (r, opts) => { const g = new THREE.TubeGeometry(curve, seg, r, 20, false); const m = new THREE.Mesh(g, opts); m.castShadow = true; m.receiveShadow = true; return m; };
  // shared shader hook: arc-length window (uS0..uS1 visible) + travelling glow
  function hook(mat, kind) {
    mat.userData.u = { uS0: { value: 0 }, uS1: { value: L }, uP: { value: -1e4 }, uPc: { value: new THREE.Color(0.1, 0.65, 1.0) }, uL: { value: L }, uW: { value: 8 }, uSlip: { value: new THREE.Vector3() } };
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, mat.userData.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vS; uniform float uL; uniform vec3 uSlip;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = uv.x * uL; transformed += uSlip * smoothstep(uL - 25.0, uL, vS);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS; uniform float uS0, uS1, uP, uW; uniform vec3 uPc;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vS < uS0 || vS > uS1) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float gl = exp(-pow((vS - uP) / uW, 2.0)); diffuseColor.rgb = mix(diffuseColor.rgb, uPc, gl * 0.9);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += uPc * gl * ${kind === 'core' ? '0.9' : '0.35'};`); };
    return mat;
  }
  const insMat = hook(new THREE.MeshPhysicalMaterial({ color: 0xdfe2e6, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5 }), 'ins');
  const coreMat = hook(new THREE.MeshPhysicalMaterial({ color: 0xc9ccd2, metalness: 1.0, roughness: 0.28 }), 'core');
  const ins = mk(D.body_diameter / 2, insMat); const core = mk(D.body_diameter * 0.28, coreMat);
  root.add(ins, core);
  // electrodes near the tip
  const tip = pts[pts.length - 1].clone(); const tdir = new THREE.Vector3(...R.tip_dir).normalize();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xd8dade, metalness: 1.0, roughness: 0.22, emissive: 0x000000 });
  const ringU = (L - D.tip_to_ring) / L; const ringP = curve.getPointAt(ringU), ringT = curve.getTangentAt(ringU);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(D.body_diameter / 2 + 0.05, D.body_diameter / 2 + 0.05, D.ring_length, 32, 1, true), metal.clone());
  ring.position.copy(ringP); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ringT); root.add(ring);
  const tipT = curve.getTangentAt(1);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(D.body_diameter / 2, D.body_diameter / 2, 1.2, 32), metal.clone());
  collar.position.copy(tip).addScaledVector(tipT, -0.6); collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tipT); root.add(collar);
  // helix: coil radius 0.65 mm, wire 0.18 mm, 1.8 mm long, ~3.5 turns
  class Helix extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { const a = u * Math.PI * 2 * 3.5; return o.set(0.65 * Math.cos(a), u * D.helix_length, 0.65 * Math.sin(a)); } }
  const helix = new THREE.Mesh(new THREE.TubeGeometry(new Helix(), 120, 0.18, 8, false), metal.clone());
  const helixHolder = new THREE.Group(); helixHolder.position.copy(tip);   // helix base at the tip face; extends into the wall
  helixHolder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tipT); helixHolder.add(helix); root.add(helixHolder);
  const electrodes = [ring, collar, helix];
  // travelling bead (the visible pulse / sensed signal): additive sprite riding the conductor (C-04 / C-07)
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d');
  const gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  const bead = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false, transparent: true }));
  bead.scale.setScalar(D.body_diameter * 4.5); bead.visible = false; bead.renderOrder = 10; root.add(bead);
  let state = { advance: 1, insulation: 1, helix: 1, slip: 0, pulses: [] };
  const side = new THREE.Vector3().crossVectors(tipT, new THREE.Vector3(0, 0, 1)).normalize();
  const slipDir = tipT.clone().multiplyScalar(-3.5).addScaledVector(side, 1.5);   // mm at slip = 1
  const rest = new Map([[ring, ring.position.clone()], [collar, collar.position.clone()], [helixHolder, helixHolder.position.clone()]]);
  const ringW = (x => x * x * (3 - 2 * x))(Math.min(1, Math.max(0, (L - D.tip_to_ring - (L - 25)) / 25)));
  const api = {
    root, length_mm: L, curve,
    anchors: { tip: tip.toArray(), ring: ringP.toArray(), entry: R.vein_entry, header: R.generator_header, RV_target: R.RV_target },
    pointAt(s) { return curve.getPointAt(Math.max(0, Math.min(1, s / L))); },
    tangentAt(s) { return curve.getTangentAt(Math.max(0, Math.min(1, s / L))); },
    setState(s) { state = { ...state, ...s }; },
    update(t) {
      const vis = state.advance * L;
      for (const m of [insMat, coreMat]) { m.userData.u.uS1.value = vis; }
      insMat.userData.u.uS1.value = Math.min(vis, state.insulation >= 1 ? vis : state.insulation * L);
      if (state.insulation >= 1) insMat.userData.u.uS1.value = Math.min(vis, L - D.tip_to_ring - D.ring_length / 2);
      const off = slipDir.clone().multiplyScalar(state.slip || 0);
      for (const m of [insMat, coreMat]) m.userData.u.uSlip.value.copy(off);
      for (const [o, p0] of rest) o.position.copy(p0).addScaledVector(off, o === ring ? ringW : 1);
      const tipVisible = vis >= L - 0.01; electrodes.forEach(e => e.visible = tipVisible);
      // helix extension: slides out of the collar and turns
      const h = state.helix; helix.position.y = (h - 1) * D.helix_length; helix.rotation.y = -h * Math.PI * 2 * 4;
      helix.visible = tipVisible && h > 0.001;
      // travelling glow: latest active pulse
      let p = -1e4, col = [0.1, 0.65, 1.0], glowE = 0;
      for (const e of state.pulses) { const dt = t - e.t0; if (dt < 0) continue; const s = dt * (e.speed_mm_s || 500);
        if (s > L + 40) continue; p = e.dir > 0 ? s : L - s; col = e.dir > 0 ? [0.1, 0.65, 1.0] : [1.0, 0.62, 0.1];
        glowE = e.dir > 0 ? Math.exp(-Math.pow((s - L) / 30, 2)) : Math.exp(-Math.pow(s / 30, 2)); }
      for (const m of [insMat, coreMat]) { m.userData.u.uP.value = p; m.userData.u.uPc.value.setRGB(...col); }
      // threading (advance < 1): a soft white bead marks the advancing end so the thin wire reads at chest scale
      if (state.advance > 0.001 && state.advance < 0.999 && p < -1e3) { p = vis; col = [0.85, 0.9, 1.0]; }
      bead.visible = p > -1e3 && p >= 0 && p <= vis;
      if (bead.visible) { const cam = api.camera; const q = api.pointAt(p);
        if (cam) q.addScaledVector(cam.position.clone().sub(q).normalize(), D.body_diameter * 0.75);
        bead.position.copy(q); bead.material.color.setRGB(col[0] * 3.5, col[1] * 3.5, col[2] * 3.5); }
      for (const e of [ring, collar, helix]) e.material.emissive.setRGB(col[0] * glowE * 4, col[1] * glowE * 4, col[2] * glowE * 4);
    },
  };
  return api;
}
