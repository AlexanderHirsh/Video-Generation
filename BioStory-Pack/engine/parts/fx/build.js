// FX part: deterministic seeded particles (no Math.random). Pure function of t.
//  leak (B03, C-02): droplets leave the BARE conductor into the blood around it, travel <= maxTravel_mm (stays inside the lumen), fade.
//  fluid (B11): droplets fall onto the open circuit board (generator local frame) and spread.
export async function build({ THREE, meta }) {
  const root = new THREE.Group(); root.name = 'fx';
  const rng = (i) => { let x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const N = meta.leak_count;
  const dropGeo = new THREE.SphereGeometry(1, 12, 8);
  const leakMat = new THREE.MeshPhysicalMaterial({ color: 0xffd36b, emissive: 0xffb020, emissiveIntensity: 1.2, transparent: true, opacity: 0.9, depthWrite: false });
  const leak = new THREE.InstancedMesh(dropGeo, leakMat, N); leak.visible = false; root.add(leak);
  const fluidMat = new THREE.MeshPhysicalMaterial({ color: 0x9fd2ff, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.75, clearcoat: 1 });
  const FN = meta.fluid_count; const fluid = new THREE.InstancedMesh(dropGeo, fluidMat, FN); fluid.visible = false; root.add(fluid);
  let st = { leak: null, fluid: null }; let lead = null, gen = null;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  return {
    root,
    bind(parts) { lead = parts.lead; gen = parts.generator; },
    setState(s) { st = { ...st, ...s }; },
    update(t) {
      leak.visible = !!(st.leak && lead);
      if (leak.visible) { const { t0, s0, s1, period = 0.9, maxTravel_mm = 3.2, intensity = 1 } = st.leak;
        for (let i = 0; i < N; i++) {
          const ph = ((t - t0) / period + rng(i)) % 1; const born = t - t0 >= rng(i) * period;
          const s = s0 + (s1 - s0) * rng(i + 101); const p = lead.pointAt(s), tg = lead.tangentAt(s);
          const n = new THREE.Vector3(rng(i + 7) - 0.5, rng(i + 13) - 0.5, rng(i + 19) - 0.5).cross(tg).normalize();
          const d = 0.9 + ph * maxTravel_mm; const r = (0.35 + 0.25 * rng(i + 3)) * (1 - ph * 0.6) * (born ? intensity : 0);
          V.copy(p).addScaledVector(n, d); S.setScalar(Math.max(r, 1e-4)); M.compose(V, Q, S); leak.setMatrixAt(i, M); }
        leak.instanceMatrix.needsUpdate = true; leakMat.opacity = 0.9 * (st.leak.intensity ?? 1); }
      fluid.visible = !!(st.fluid && gen);
      if (fluid.visible) { const { t0, spread = 1 } = st.fluid;
        for (let i = 0; i < FN; i++) { const td = t - t0 - rng(i + 50) * 1.2; const fall = Math.max(0, 1 - td / 0.5);
          const lx = (rng(i + 60) - 0.5) * 36, ly = 6 + (rng(i + 70) - 0.5) * 10, lz = 1.0 + fall * 30;
          const r = td < 0 ? 1e-4 : (fall > 0 ? 0.8 : 0.8 + Math.min(1, (td - 0.5) * 2) * 1.2 * spread);
          V.set(lx, ly, lz); gen.root.localToWorld(V); S.set(r, r, fall > 0 ? r : r * 0.35); M.compose(V, gen.root.quaternion, S); fluid.setMatrixAt(i, M); }
        fluid.instanceMatrix.needsUpdate = true; }
    },
  };
}
