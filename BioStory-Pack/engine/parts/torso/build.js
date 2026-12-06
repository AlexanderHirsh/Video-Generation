// torso part: static GLB variants (default, window, pocket). Built by tools/parts/build_body.py.
export async function build({ THREE, GLTFLoader, meta, base, variant }) {
  const root = new THREE.Group(); root.name = 'torso';
  const files = meta.variants[variant || 'default'];
  for (const f of files) { const g = await new GLTFLoader().loadAsync(base + f);
    g.scene.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, sheen: 0.5, sheenRoughness: 0.6, side: THREE.DoubleSide }); o.castShadow = o.receiveShadow = true; } });
    root.add(g.scene); }
  let st = { opacity: 1 };
  return { root, anchors: meta.anchors, setState(s) { st = { ...st, ...s }; root.traverse(o => { if (o.isMesh) { o.material.transparent = st.opacity < 1; o.material.side = st.opacity < 1 ? THREE.FrontSide : THREE.DoubleSide; o.material.opacity = st.opacity; o.material.depthWrite = st.opacity >= 1; } }); }, update() {} };
}
