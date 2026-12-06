// Heart part: loads heart.glb (built by tools/parts/build_heart.py) and drives contraction from per-vertex attributes.
// Clips (pure functions of t, seconds): rest | paced (wave from heart.RV_target) | natural (atria from SA node, ventricles after AV delay) | skipping.
export async function build({ THREE, GLTFLoader, heartMaterial, meta, base, variant }) {
  const g = await new GLTFLoader().loadAsync(base + (variant === 'cut' ? 'heart_cut.glb' : 'heart.glb'));
  const mat = heartMaterial(THREE); const U = mat.userData.uniforms;
  const root = new THREE.Group(); root.name = 'heart';
  g.scene.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = true; } });
  root.add(g.scene);
  const C = meta.clips;
  // one heartbeat starting at t0: returns {front, amp, atr}
  function beat(t, t0, mode) {
    const dt = t - t0; if (dt < 0) return null;
    if (mode === 'natural') {
      const atr = Math.max(0, Math.sin(Math.PI * Math.min(1, dt / 0.12))) * (dt < 0.12 ? 1 : 0) * 0.9;
      const tv = dt - C.av_delay_s; const front = tv < 0 ? -1 : tv * C.natural_speed_mm_s;
      const amp = tv < 0 ? 0 : Math.sin(Math.PI * Math.min(1, tv / C.systole_s)) * (tv < C.systole_s ? 1 : 0);
      return { front, amp, atr, mode: 2 };
    }
    const front = dt * C.paced_speed_mm_s;                       // paced: slower, cell-to-cell spread from the tip (C-05)
    const amp = Math.sin(Math.PI * Math.min(1, dt / C.systole_s)) * (dt < C.systole_s ? 1 : 0);
    return { front, amp, atr: 0, mode: 1 };
  }
  // events = [{t, mode:'paced'|'natural'}] from the timeline; update(t) picks the latest started beat
  let events = [];
  const anchorsIn = await (await fetch(base + 'anchors_in.json')).json();   // RV_target comes from the lead route build
  const api = {
    root, anchors: { ...meta.anchors, ...anchorsIn },
    setEvents(ev) { events = [...ev].sort((a, b) => a.t - b.t); },
    update(t) {
      let b = null; for (const e of events) if (e.t <= t) b = beat(t, e.t, e.mode);
      if (!b) { U.uAmp.value = 0; U.uAtr.value = 0; U.uFront.value = -1; return; }
      U.uFront.value = b.front; U.uAmp.value = b.amp; U.uAtr.value = b.atr; U.uMode.value = b.mode;
    },
  };
  // default demo clip for turntables: one paced beat at t=0
  api.setEvents([{ t: 0, mode: 'paced' }]);
  return api;
}
