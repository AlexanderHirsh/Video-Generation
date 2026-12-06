// Props part: generic story objects. variant 'battery' | 'stairs'. Pure geometry, no textures with text.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export async function build({ THREE, variant }) {
  const root = new THREE.Group(); root.name = 'props_' + variant; let st = { glow: 0 }; let tab = null;
  if (variant === 'battery') {
    const body = new THREE.Mesh(new RoundedBoxGeometry(40, 26, 8, 4, 3.5), new THREE.MeshPhysicalMaterial({ color: 0xb9bec6, metalness: 0.85, roughness: 0.32 }));
    const band = new THREE.Mesh(new RoundedBoxGeometry(40.4, 7, 8.4, 3, 2.5), new THREE.MeshStandardMaterial({ color: 0x6f8fb0, roughness: 0.5 }));
    band.position.y = -6;
    tab = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 1.2), new THREE.MeshPhysicalMaterial({ color: 0xd9b45a, metalness: 1, roughness: 0.3, emissive: 0x000000 }));
    tab.position.set(10, 15, 0);
    for (const m of [body, band, tab]) { m.castShadow = m.receiveShadow = true; root.add(m); }
  } else if (variant === 'stairs') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x9c8f80, roughness: 0.8 });
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(900, 170 * (i + 1), 280), mat);
      m.position.set(0, 85 * (i + 1), -280 * i - 140); m.castShadow = m.receiveShadow = true; root.add(m); }
  }
  return { root, setState(s) { st = { ...st, ...s }; }, update() { if (tab) tab.material.emissive.setRGB(0.1 * st.glow * 4, 0.65 * st.glow * 4, 1.0 * st.glow * 4); } };
}
