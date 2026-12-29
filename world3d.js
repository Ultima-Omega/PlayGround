/* Three.js world renderer. Gameplay continues to own all positions, collisions,
   interactions, quests, characters, and state; this layer only draws them. */
(() => {
  const THREE = window.THREE;
  if (!THREE) return;

  const WORLD_W = 2200, WORLD_H = 1500;
  const palette = {
    sea: 0x174451, sand: 0xcab882, grass: 0x64815a, grassLight: 0x799567,
    path: 0xc4ae7b, pathEdge: 0x867c5e, gold: 0xe8c779
  };
  const mat = (color, roughness = .9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  let renderer, scene, camera, land, player, playerLabel, water, shoreline, signature = '', viewHeight = 700;
  const npcModels = new Map(), treeModels = [], chips = [], dateMarkers = [], structures = {};
  const vec = (x, z, y = 0) => new THREE.Vector3(x, y, z);

  function makeLabel(text, color = '#f5e5c6', width = 256) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = 56;
    const c = canvas.getContext('2d');
    c.fillStyle = 'rgba(7,16,18,.82)';
    c.beginPath(); c.roundRect(5, 5, width - 10, 46, 14); c.fill();
    c.strokeStyle = 'rgba(237,201,118,.32)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = color; c.font = '700 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, width / 2, 29, width - 26);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
    sprite.scale.set(width * .20, width * .20 * (56 / width), 1);
    return sprite;
  }
  function addMesh(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh); return mesh;
  }
  function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat(color, opts.roughness ?? .88, opts.material || {}), x, y, z);
  }
  function addCylinder(parent, rt, rb, h, color, x, y, z, sides = 10) {
    return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, sides), mat(color), x, y, z);
  }
  function makeHouse(x, z, owned, upgrades = []) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const plaster = owned ? 0xe1cf9f : 0xb7a985;
    addBox(g, 112, 50, 76, plaster, 0, 31, 0);
    const roof = addMesh(g, new THREE.ConeGeometry(83, 46, 4), mat(owned ? 0x76503e : 0x6d5847), 0, 78, 0);
    roof.rotation.y = Math.PI / 4;
    addBox(g, 20, 40, 3, 0x87563f, 0, 24, 39);
    addBox(g, 24, 22, 3, 0x83b9ae, -34, 36, 39, { material: { metalness: .12 } });
    addBox(g, 25, 22, 3, 0x97cfc0, 34, 36, 39, { material: { metalness: .12 } });
    if (upgrades.includes('library')) {
      for (let i = 0; i < 4; i++) addBox(g, 6, 18, 4, [0x9c674c, 0xe4c47b, 0x607c67, 0x775a84][i], -38 + i * 9, 36, 43);
    }
    if (upgrades.includes('duelWing')) {
      addBox(g, 43, 38, 48, 0x8ba9a4, 77, 25, 0);
      const wingRoof = addMesh(g, new THREE.ConeGeometry(37, 25, 4), mat(0x614638), 77, 55, 0); wingRoof.rotation.y = Math.PI / 4;
    }
    if (upgrades.includes('garden')) {
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7;
        addMesh(g, new THREE.SphereGeometry(4, 8, 6), mat(i % 2 ? 0xe4c77e : 0xe4a5b0, .5, { emissive: 0x5c3920 }), Math.cos(a) * 78, 8, Math.sin(a) * 53);
      }
    }
    if (!owned) {
      const sign = makeLabel('COTTAGE FOR SALE', '#e8d8b7', 250); sign.position.set(0, 113, 0); sign.scale.set(48, 10, 1); g.add(sign);
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  function makeShop() {
    const g = new THREE.Group(); g.position.set(620, 0, 950);
    addBox(g, 112, 54, 78, 0xd8c393, 0, 32, 0);
    const roof = addMesh(g, new THREE.ConeGeometry(82, 42, 4), mat(0x624a39), 0, 79, 0); roof.rotation.y = Math.PI / 4;
    addBox(g, 24, 38, 4, 0xb96048, -28, 23, 41);
    addBox(g, 33, 24, 3, 0x9ccfc0, 23, 40, 41);
    for (let i = 0; i < 6; i++) addBox(g, 15, 10, 10, i % 2 ? 0xe8cc7e : 0xb35f4c, -50 + i * 17, 61, 42);
    const sign = makeLabel('IVY’S CARD SHOP', '#362b21', 290); sign.material.color.set(0xf0dfbb); sign.position.set(0, 105, 4); sign.scale.set(55, 11, 1); g.add(sign);
    return g;
  }
  function makeLandmark(id, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    if (id === 'arena') {
      addMesh(g, new THREE.CylinderGeometry(108, 118, 8, 40), mat(0xb6a16f), 0, 4, 0);
      addMesh(g, new THREE.CylinderGeometry(88, 92, 3, 40), mat(0x254d4e), 0, 9, 0);
      addMesh(g, new THREE.TorusGeometry(96, 3, 8, 48), mat(0xe7cc8a), 0, 12, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        const p = addBox(g, 6, 45, 5, 0x7e3f42, -98 + i * 65, 28, -8);
        const flag = addBox(g, 21, 13, 2, i % 2 ? 0xe4c77e : 0xc86b55, p.position.x + 12, 42, -8);
      }
      const label = makeLabel('CIRCUIT', '#eac779', 180); label.position.set(0, 34, 0); g.add(label);
    } else if (id === 'shrine') {
      addBox(g, 18, 80, 20, 0x716453, -55, 40, 0); addBox(g, 18, 80, 20, 0x716453, 55, 40, 0);
      addBox(g, 138, 16, 30, 0x84755f, 0, 83, 0);
      const roof = addMesh(g, new THREE.ConeGeometry(99, 34, 4), mat(0x4d4263), 0, 106, 0); roof.rotation.y = Math.PI / 4;
      const glow = addMesh(g, new THREE.SphereGeometry(36, 16, 12), new THREE.MeshStandardMaterial({ color: 0xb5a2e8, transparent: true, opacity: .22, emissive: 0x46396b }), 0, 42, 0); glow.scale.y = 1.5;
      const label = makeLabel('SHRINE HEIGHTS', '#e3d6fa', 300); label.position.set(0, 17, 0); label.scale.set(58, 11, 1); g.add(label);
    } else if (id === 'estate') {
      addBox(g, 132, 78, 80, 0x72617a, 0, 42, 0);
      const roof = addMesh(g, new THREE.ConeGeometry(112, 58, 5), mat(0x362d42), 0, 105, 0); roof.rotation.y = .25;
      for (const wx of [-43, 37]) addBox(g, 28, 25, 4, 0xd2b07a, wx, 51, 42);
      addBox(g, 22, 39, 4, 0x2b202e, 0, 21, 42);
      const label = makeLabel('OLD ESTATE', '#ead7b1', 220); label.position.set(0, 15, 0); label.scale.set(45, 9, 1); g.add(label);
    } else if (id === 'docks') {
      addMesh(g, new THREE.ConeGeometry(66, 76, 5), mat(0x4e4d5e), -20, 37, 0);
      addBox(g, 48, 42, 38, 0x1f2631, 0, 23, 0);
      const label = makeLabel('SHADOW DOCKS', '#d1c5db', 260); label.position.set(0, 12, 0); label.scale.set(52, 10, 1); g.add(label);
    } else if (id === 'ruins') {
      for (const [x0, h, w] of [[-44, 57, 17], [0, 82, 19], [45, 46, 16]]) {
        addBox(g, w, h, w, 0x5f5668, x0, h / 2, 0);
        addBox(g, w + 8, 9, w + 8, 0x7b7085, x0, h + 4, 0);
      }
      const label = makeLabel('DARK RUINS', '#d6c1d8', 210); label.position.set(0, 14, 0); label.scale.set(42, 9, 1); g.add(label);
    }
    return g;
  }
  function makePerson(npc = null) {
    const group = new THREE.Group();
    const color = npc?.color || '#275f68';
    const bodyColor = new THREE.Color(color);
    const body = mat(bodyColor, .72);
    const skin = mat(npc?.id === 'yugi' ? 0xe9c39f : 0xebc6a2, .8);
    const hairColor = npc?.id === 'mai' ? 0x7b4a3e : npc?.id === 'yugi' ? 0x302c4a : npc?.id === 'tea' ? 0x5b4638 : npc?.id === 'whimsy' ? 0xf4b3c3 : npc?.id === 'necrova' ? 0x9bbdb4 : npc ? 0x4d3b31 : 0x47352d;
    const hair = mat(hairColor, .74);
    const accent = mat(npc?.partner ? 0xf2d9c0 : palette.gold, .62, { metalness: .18 });
    addMesh(group, new THREE.CylinderGeometry(7, 10, 25, 10), mat(0x29353a), 0, 14, 0);
    if (!npc && !npc?.spirit) {
      const cape = addMesh(group, new THREE.ConeGeometry(17, 37, 4), mat(0xb78f4d), 0, 28, -9); cape.rotation.z = Math.PI;
    }
    addMesh(group, new THREE.CapsuleGeometry(12, 17, 4, 8), body, 0, 35, 0);
    addMesh(group, new THREE.BoxGeometry(5, 20, 5), accent, 0, 35, 12);
    for (const s of [-1, 1]) {
      addMesh(group, new THREE.CapsuleGeometry(3.7, 14, 3, 6), body, s * 15, 32, 0).rotation.z = s * -.12;
      addMesh(group, new THREE.CapsuleGeometry(4, 14, 3, 6), mat(0x29353a), s * 6, 8, 0);
    }
    addMesh(group, new THREE.CylinderGeometry(3.5, 4, 8, 8), skin, 0, 48, 0);
    addMesh(group, new THREE.SphereGeometry(10, 14, 12), skin, 0, 60, 0);
    addMesh(group, new THREE.SphereGeometry(10.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * .58), hair, 0, 65, -1);
    if (npc?.spirit) {
      group.traverse(o => { if (o.material && o.material.transparent !== undefined) { o.material.transparent = true; o.material.opacity = .78; } });
      const aura = addMesh(group, new THREE.TorusGeometry(17, 1.2, 6, 32), mat(npc.color, .5, { emissive: npc.color, emissiveIntensity: .45 }), 0, 2, 0); aura.rotation.x = Math.PI / 2;
    }
    if (npc?.id === 'mai') addMesh(group, new THREE.ConeGeometry(4, 20, 7), hair, 0, 64, -11).rotation.x = Math.PI / 2;
    if (!npc) {
      addMesh(group, new THREE.SphereGeometry(2.1, 8, 6), mat(0x49372f), 0, 55, 9);
      addMesh(group, new THREE.BoxGeometry(20, 2.2, 3), accent, 0, 47, 10);
    }
    const label = makeLabel(npc ? npc.name.toUpperCase() : 'ULTIMA • 25', npc?.partner ? '#f0c7cf' : '#f5e5c6', npc ? 300 : 250);
    label.position.set(0, 86, 0); group.add(label);
    group.userData.label = label;
    return group;
  }
  function makeTree(tree) {
    const g = new THREE.Group(); g.position.set(tree.x, 0, tree.y);
    addCylinder(g, 6, 9, 36, 0x574a35, 0, 18, 0, 7);
    const hue = tree.seed > .55 ? 0xa1ad68 : 0x84a25f;
    const green = new THREE.Color(hue);
    addMesh(g, new THREE.SphereGeometry(tree.r, 9, 7), mat(green, .96), 0, 45, 0, 1, 1.15, 1);
    addMesh(g, new THREE.SphereGeometry(tree.r * .53, 8, 6), mat(0x426e4c, .98), -tree.r * .5, 35, 3, 1, 1.2, 1);
    return g;
  }
  function makeMarker(spot) {
    const group = new THREE.Group(); group.position.set(spot.x, 3, spot.y);
    const ring = addMesh(group, new THREE.TorusGeometry(24, 1.5, 8, 32), mat(0xeab5c0, .45, { emissive: 0x5c2637, emissiveIntensity: .3 }), 0, 0, 0);
    ring.rotation.x = Math.PI / 2;
    addMesh(group, new THREE.OctahedronGeometry(8, 0), mat(0xf0b9c4, .36, { emissive: 0x6f3045, emissiveIntensity: .4 }), 0, 13, 0);
    group.userData.spot = spot;
    return group;
  }
  function init(stage) {
    const canvas = document.createElement('canvas');
    canvas.id = 'world3d'; canvas.setAttribute('aria-hidden', 'true');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    stage.insertBefore(canvas, stage.firstChild);
    const oldCanvas = stage.querySelector('#world'); if (oldCanvas) oldCanvas.style.visibility = 'hidden';

    scene = new THREE.Scene(); scene.background = new THREE.Color(0x153c48); scene.fog = new THREE.FogExp2(0x153c48, .00036);
    camera = new THREE.PerspectiveCamera(49, 1, 1, 4800);
    const hemi = new THREE.HemisphereLight(0xdcebd6, 0x344947, 2.05); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe3ad, 3.2); sun.position.set(-420, 850, -300); sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536); sun.shadow.camera.left = -1250; sun.shadow.camera.right = 1250; sun.shadow.camera.top = 1000; sun.shadow.camera.bottom = -1000; sun.shadow.bias = -.0004;
    scene.add(sun); scene.add(sun.target);
    water = addMesh(scene, new THREE.PlaneGeometry(7000, 7000), mat(palette.sea, .32, { metalness: .12 }), 1100, -34, 750);
    water.rotation.x = -Math.PI / 2;
    // A second, thin shore layer makes the island visibly raised above the sea.
    shoreline = addMesh(scene, new THREE.SphereGeometry(1, 72, 48), mat(palette.sand), 1100, -38, 750, 1030, 22, 665);
    land = addMesh(scene, new THREE.SphereGeometry(1, 96, 60), mat(palette.grass, .96), 1100, -34, 750, 1000, 34, 645);

    // Subtle meadow color patches, shallow stones, and flowers add terrain scale.
    for (let i = 0; i < 52; i++) {
      const x = 220 + (i * 173 % 1760), z = 220 + (i * 127 % 1060);
      if (((x - 1100) / 960) ** 2 + ((z - 750) / 600) ** 2 > 1) continue;
      addMesh(scene, new THREE.CircleGeometry(26 + (i % 5) * 9, 16), mat(i % 3 ? 0x57794f : 0x78925a, 1, { transparent: true, opacity: .22, depthWrite: false }), x, 1.5, z, 1, 1, .55).rotation.x = -Math.PI / 2;
    }
    for (let i = 0; i < 100; i++) {
      const x = 160 + (i * 137 % 1850), z = 210 + (i * 83 % 1110);
      if (((x - 1100) / 950) ** 2 + ((z - 750) / 595) ** 2 > 1) continue;
      const flower = addMesh(scene, new THREE.SphereGeometry(i % 2 ? 2 : 2.7, 6, 5), mat(i % 4 === 0 ? 0xead38e : 0xda9d86, .65, { emissive: 0x291b12, emissiveIntensity: .12 }), x, 2, z);
      flower.scale.y = .55;
    }

    // Beveled footpaths follow the original traversal graph exactly.
    for (const points of window.StarfallWorldData?.trails || []) {
      const pts = points.map(p => vec(p[0], p[1], 28));
      const curve = new THREE.CatmullRomCurve3(pts);
      const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(20, pts.length * 16), 22, 8, false), mat(palette.pathEdge));
      edge.position.y = 2; edge.receiveShadow = true; scene.add(edge);
      const path = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(20, pts.length * 16), 16, 8, false), mat(palette.path));
      path.position.y = 4; path.receiveShadow = true; scene.add(path);
    }
    for (const t of window.StarfallWorldData?.trees || []) { const model = makeTree(t); scene.add(model); treeModels.push(model); }
    structures.shop = makeShop(); scene.add(structures.shop);
    structures.house = makeHouse(1180, 1020, false); scene.add(structures.house);
    for (const [id, x, z] of [['arena', 1390, 1278], ['shrine', 1525, 385], ['estate', 1880, 456], ['docks', 322, 452], ['ruins', 1860, 1030]]) {
      structures[id] = makeLandmark(id, x, z); scene.add(structures[id]);
    }
    player = makePerson(); scene.add(player); playerLabel = player.userData.label;
    for (let i = 0; i < (window.StarfallWorldData?.chips || []).length; i++) {
      const chip = window.StarfallWorldData.chips[i];
      const g = new THREE.Group(); g.position.set(chip.x, 42, chip.y);
      const gem = addMesh(g, new THREE.OctahedronGeometry(9, 0), mat(0xf7d36f, .25, { emissive: 0x665020, emissiveIntensity: .5, metalness: .35 }), 0, 0, 0);
      const halo = addMesh(g, new THREE.TorusGeometry(15, 1.1, 7, 24), mat(0xffe289, .4, { emissive: 0x806025, emissiveIntensity: .55 }), 0, 0, 0); halo.rotation.x = Math.PI / 2;
      g.userData.index = i; scene.add(g); chips.push(g);
    }
    for (const spot of window.StarfallWorldData?.dates || []) { const marker = makeMarker(spot); scene.add(marker); dateMarkers.push(marker); }
    resize(stage.clientWidth, stage.clientHeight);
    return true;
  }
  function resize(w, h) {
    if (!renderer || !w || !h) return;
    viewHeight = h;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function updateHouse(state) {
    const next = `${state.house?.owned ? 1 : 0}:${(state.house?.upgrades || []).slice().sort().join(',')}`;
    if (next === signature) return;
    signature = next;
    if (structures.house) scene.remove(structures.house);
    structures.house = makeHouse(1180, 1020, !!state.house?.owned, state.house?.upgrades || []);
    scene.add(structures.house);
  }
  function render(t, state, npcs, trees) {
    if (!renderer || !scene) return;
    updateHouse(state);
    const px = state.x, pz = state.y;
    player.position.set(px, 2 + Math.sin(t * ((window.StarfallWorldData?.moving) ? 11 : 2)) * 1.4, pz);
    const facing = { up: Math.PI, down: 0, left: -Math.PI / 2, right: Math.PI / 2 }[state.dir] || 0;
    player.rotation.y = facing;
    player.scale.setScalar(1.12);
    playerLabel.position.y = 103;
    for (const npc of npcs) {
      let model = npcModels.get(npc.id);
      if (!model) { model = makePerson(npc); scene.add(model); npcModels.set(npc.id, model); }
      model.position.set(npc.x, 2 + Math.sin(t * 1.8 + npc.x * .01) * 1.5, npc.y);
      model.rotation.y = npc.x < px ? Math.PI / 2 : -Math.PI / 2;
      const relationship = npc.partner ? state.relationships[npc.partner] : null;
      const spirit = !!npc.spirit && !(relationship && relationship.incarnated);
      model.traverse(o => {
        if (o.isMesh && o.material && o.material.transparent !== undefined && npc.spirit) {
          o.material.transparent = spirit; o.material.opacity = spirit ? .78 : 1;
        }
      });
      const label = model.userData.label;
      if (label) label.visible = npc.partner || Math.hypot(npc.x - px, npc.y - pz) < 570;
    }
    for (const chip of chips) {
      const found = (state.chipsFound || []).includes(chip.userData.index);
      chip.visible = !found;
      chip.position.y = 42 + Math.sin(t * 2 + chip.userData.index) * 4;
      chip.rotation.y = t * .7 + chip.userData.index;
    }
    for (const marker of dateMarkers) {
      marker.position.y = 3 + Math.sin(t * 1.5 + marker.userData.spot.x) * 2;
      marker.rotation.y = t * .18;
    }
    // A low, angled follow camera keeps world coordinates and collision logic unchanged.
    const cameraDistance = Math.max(500, Math.min(650, 525 + (viewHeight - 600) * .16));
    const target = vec(px, pz, 38);
    camera.position.set(px + 35, cameraDistance * .86, pz + cameraDistance * .82);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const sun = scene.children.find(o => o.isDirectionalLight);
    if (sun) { sun.position.set(px - 420, 850, pz - 300); sun.target.position.copy(target); }
    renderer.render(scene, camera);
  }
  window.Starfall3D = { init, resize, render };
})();
