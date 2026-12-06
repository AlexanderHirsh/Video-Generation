// Pulse generator (P090013C p.21: 45 x 51 x 8 mm, 21.5 g; titanium can; lithium battery; p.83: battery, circuitry, connector block, sealed).
// Local frame: x across (51 mm), y up (45 mm incl. header), z = thickness (8 mm), front face +z. World placement from meta.placement.
// State: open 0..1 (front shell lifts off), battery 0..1 (0 = above, 1 = seated), seal 0..1 (weld seam glow at 0..1, fades),
//        accel 0..1 (accelerometer highlight), board_glow 0..1 (circuit active), wet 0..1 (handled by FX part)
export async function build({ THREE, meta }) {
  const D = meta.dims_mm; const root = new THREE.Group(); root.name = 'generator';
  const body = new THREE.Group(); root.add(body);
  const W = D.width, H = D.body_height, T = D.thickness;
  // can outline: rounded shape, larger radius at the bottom
  function canShape(inset = 0) { const s = new THREE.Shape(); const w = W / 2 - inset, top = H / 2 - inset, bot = -H / 2 + inset, rb = 17 - inset, rt = 6 - inset;
    s.moveTo(-w + rt, top); s.lineTo(w - rt, top); s.quadraticCurveTo(w, top, w, top - rt); s.lineTo(w, bot + rb); s.quadraticCurveTo(w, bot, w - rb, bot);
    s.lineTo(-w + rb, bot); s.quadraticCurveTo(-w, bot, -w, bot + rb); s.lineTo(-w, top - rt); s.quadraticCurveTo(-w, top, -w + rt, top); return s; }
  const ti = new THREE.MeshPhysicalMaterial({ color: 0xc3c6cc, metalness: 1.0, roughness: 0.32, clearcoat: 0.2 });
  // hollow shells: a thin bevelled plate + a wall ring (shape with hole), so the can opens onto real internals
  function tray(sign) { const g = new THREE.Group(); const bev = 0.6, pt = 0.9;
    const pg = new THREE.ExtrudeGeometry(canShape(bev), { depth: pt - 2 * bev > 0 ? 0.01 : 0.01, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 24 });
    const plate = new THREE.Mesh(pg, ti); plate.position.z = sign > 0 ? T / 2 - bev - 0.01 : -T / 2 + bev; g.add(plate);
    const ring = canShape(0); ring.holes.push(canShape(0.7));
    const wg = new THREE.ExtrudeGeometry(ring, { depth: T / 2 - 0.4, bevelEnabled: false, curveSegments: 24 });
    const wall = new THREE.Mesh(wg, ti); wall.position.z = sign > 0 ? 0 : -T / 2 + 0.4; g.add(wall);
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g; }
  const back = tray(-1); const front = tray(+1); body.add(back);
  const frontPivot = new THREE.Group(); frontPivot.position.set(-W / 2, 0, 0); front.position.x = W / 2; frontPivot.add(front); body.add(frontPivot);
  // seam ring (weld line) at z = 0
  const seamPts = canShape(0).getSpacedPoints(160).map(p => new THREE.Vector3(p.x, p.y, 0.0));
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x9a9ca2, metalness: 1, roughness: 0.4, emissive: 0x000000 });
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts, true), 200, 0.35, 6, true), seamMat); body.add(seam);
  // header (connector block): translucent epoxy with a lead bore and setscrew
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(D.header[0], D.header[1], D.header[2], 1, 1, 1),
    new THREE.MeshPhysicalMaterial({ color: 0xeef3f7, roughness: 0.15, transparent: true, opacity: 0.62, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  hdr.position.set(-4, H / 2 + D.header[1] / 2 - 0.5, 0); hdr.renderOrder = 2; body.add(hdr);
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, D.header[0] - 4, 24), new THREE.MeshPhysicalMaterial({ color: 0x8c9199, metalness: 1, roughness: 0.3 }));
  bore.rotation.z = Math.PI / 2; bore.position.set(-4 + 1, H / 2 + D.header[1] / 2 - 0.5, 0); body.add(bore);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2, 12), bore.material); screw.position.set(2, H / 2 + D.header[1] - 1.5, 0); body.add(screw);
  // internals
  const inner = new THREE.Group(); body.add(inner);
  const battMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb4c8, metalness: 0.6, roughness: 0.35 });
  const rbox = (w, h, d, r, mat) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.8, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 3 }); g.translate(0, 0, -d / 2 + 0.4); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const battery = rbox(D.battery[0], D.battery[1], D.battery[2], 6, battMat); battery.position.set(0, -H / 2 + D.battery[1] / 2 + 3.5, 0); inner.add(battery);
  const board = rbox(D.board[0], D.board[1], D.board[2], 2, new THREE.MeshPhysicalMaterial({ color: 0x3f8f6a, roughness: 0.5, emissive: 0x000000 }));
  board.position.set(0, H / 2 - D.board[1] / 2 - 3.0, -1.2); inner.add(board);
  const chips = []; const chipMat = new THREE.MeshPhysicalMaterial({ color: 0x2b2f36, roughness: 0.45 });
  [[-11, 0, 6, 5], [-2, 1, 5, 4], [8, -1, 7, 4]].forEach(([x, y, w, h]) => { const c = rbox(w, h, 1.0, 0.4, chipMat); c.position.set(x, board.position.y + y, board.position.z + D.board[2] / 2 + 0.5); inner.add(c); chips.push(c); });
  const accel = rbox(3, 3, 1.0, 0.3, new THREE.MeshPhysicalMaterial({ color: 0x30343c, roughness: 0.4, emissive: 0x000000 }));
  accel.position.set(15, board.position.y + 2, board.position.z + D.board[2] / 2 + 0.5); inner.add(accel);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 8, 24), new THREE.MeshPhysicalMaterial({ color: 0xb7bcc4, metalness: 0.9, roughness: 0.3 }));
  cap.rotation.z = Math.PI / 2; cap.position.set(-12, board.position.y - 5.5, -0.5); inner.add(cap);
  // world placement (body frame): device lies flat under the skin, front face anterior
  const P = meta.placement; root.position.fromArray(P.centre); root.rotation.set(...P.rot_deg.map(a => a * Math.PI / 180));
  let st = { open: 0, battery: 1, seal: 0, accel: 0, board_glow: 0 };
  const api = {
    root, anchors: { port: meta.anchors.port, accelerometer: 'local accel chip', battery: 'local' },
    setState(s) { st = { ...st, ...s }; },
    update(t) {
      frontPivot.rotation.y = -st.open * 1.95;   // book-like hinge on the left edge
      battery.position.y = -H / 2 + D.battery[1] / 2 + 3.5 + (1 - st.battery) * 55; battery.visible = st.battery > 0.001 || st.open > 0;
      const sg = Math.sin(Math.PI * Math.min(1, Math.max(0, st.seal)));
      seamMat.emissive.setRGB(3.2 * sg, 2.2 * sg, 1.2 * sg);
      const a = st.accel * (0.6 + 0.4 * Math.sin(t * 12)); accel.material.emissive.setRGB(0.2 * a, 1.6 * a, 2.4 * a);
      board.material.emissive.setRGB(0.0, 0.25 * st.board_glow, 0.15 * st.board_glow);
    },
    worldPort() { return root.localToWorld(new THREE.Vector3(...meta.anchors.port)); },
  };
  return api;
}
