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
  const CHAR_GEO = {
    sphere: new THREE.SphereGeometry(1, 18, 14),
    face: new THREE.SphereGeometry(10.16, 28, 18, Math.PI / 2 - .78, 1.56, Math.PI * .16, Math.PI * .66),
    hairCap: new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * .56),
    hairBack: new THREE.SphereGeometry(1, 18, 12, Math.PI * .45, Math.PI * 1.1, Math.PI * .2, Math.PI * .72),
    capsule: new THREE.CapsuleGeometry(1, 1.6, 4, 8),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
    taper: new THREE.CylinderGeometry(1, .76, 1, 12),
    cone: new THREE.ConeGeometry(1, 1, 8)
  };
  const faceCache = new Map(), fabricCache = new Map();
  let renderer, scene, camera, land, player, playerLabel, water, shoreline, signature = '', viewHeight = 700;
  const npcModels = new Map(), treeModels = [], chips = [], dateMarkers = [], structures = {};
  let sunsetUntil = 0, cutsceneT = 0, cutsceneCamera = null;
  let zoneGroup = null, activeZoneId = '', hemiLight = null, sunLight = null;
  const banners = [], crowd = [], gulls = [], embers = [];
  let rainField = null, weatherMode = 'sunny', weatherUntil = 75;
  let tagModel = null, tagDiskA = null, tagDiskB = null, tagZoomUntil = 0;
  const vec = (x, z, y = 0) => new THREE.Vector3(x, y, z);

  function makeLabel(text, color = '#f5e5c6', width = 256, roleIcon = '') {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = 56;
    const c = canvas.getContext('2d');
    c.fillStyle = 'rgba(4,10,13,.78)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${roleIcon ? 21 : 23}px sans-serif`; c.shadowColor = 'rgba(0,0,0,.88)'; c.shadowBlur = 7; c.shadowOffsetY = 2;
    c.fillText(roleIcon ? `${roleIcon}  ${text}` : text, width / 2, 29, width - 12);
    c.shadowBlur = 0; c.shadowOffsetY = 0;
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
    if (upgrades.includes('relics')) {
      const alcove = addBox(g, 30, 22, 5, 0x3c323b, 0, 37, 40);
      addBox(g, 30, 3, 7, 0xe8c779, 0, 49, 41);
      for (let i = 0; i < 3; i++) addMesh(g, new THREE.OctahedronGeometry(3.4, 0), mat(0xf2d486, .6, { emissive: 0xb98d4d, emissiveIntensity: .8 }), -9 + i * 9, 37, 43);
      alcove.receiveShadow = true;
    }
    if (upgrades.includes('trophyShelf')) {
      addBox(g, 44, 4, 8, 0x6d4b39, -34, 26, 42);
      addBox(g, 44, 4, 8, 0x6d4b39, -34, 39, 42);
      for (let i = 0; i < 4; i++) addMesh(g, new THREE.ConeGeometry(2.6, 6.5, 6), mat(i % 2 ? 0xf0c978 : 0x9ad5c0, .7, { metalness: .35 }), -49 + i * 10, 31, 44);
    }
    if (upgrades.includes('overlook')) {
      const deck = addBox(g, 52, 3, 42, 0x9c7a56, -4, 5, -66);
      addBox(g, 36, 3, 6, 0x6f4e3b, -4, 12, -77);
      for (const bx of [-18, 10]) addBox(g, 3, 10, 24, 0x6f4e3b, bx, 8, -66);
      addBox(g, 7, 14, 7, 0x3b2d24, -27, 11, -84);
      const lamp = addMesh(g, new THREE.SphereGeometry(4, 8, 6), mat(0xffd68a, .6, { emissive: 0xffb858, emissiveIntensity: 1.2 }), -27, 20, -84);
      lamp.name = 'overlookLamp';
      deck.receiveShadow = true;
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
    const sign = makeLabel('IVY’S CARD SHOP', '#f0dfbb', 290); sign.position.set(0, 105, 4); sign.scale.set(55, 11, 1); g.add(sign);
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
  function hexStr(color) { return '#' + new THREE.Color(color).getHexString(); }
  function hashId(id) {
    let h = 17;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h;
  }
  function makeFaceTexture(key, skinColor, eyeColor, expression, stubble) {
    const cacheKey = `${key}|${skinColor}|${eyeColor}|${expression}|${stubble ? 1 : 0}`;
    if (faceCache.has(cacheKey)) return faceCache.get(cacheKey);
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    const skin = hexStr(skinColor), eye = hexStr(eyeColor);
    const base = x.createRadialGradient(128, 108, 16, 128, 128, 148);
    base.addColorStop(0, '#fbe2c4'); base.addColorStop(.45, skin); base.addColorStop(1, '#c59b78');
    x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    for (const cx of [64, 192]) {
      const blush = x.createRadialGradient(cx, 152, 3, cx, 152, 34);
      blush.addColorStop(0, 'rgba(216,124,114,.24)'); blush.addColorStop(1, 'rgba(216,124,114,0)');
      x.fillStyle = blush; x.beginPath(); x.arc(cx, 152, 34, 0, Math.PI * 2); x.fill();
    }
    // Expressive eyebrows
    x.strokeStyle = 'rgba(54,39,32,.88)'; x.lineWidth = 6; x.lineCap = 'round';
    const browLift = expression === 'solemn' ? 5 : expression === 'determined' ? -3 : 0;
    for (const s of [-1, 1]) {
      const bx = 128 + s * 50;
      x.beginPath();
      x.moveTo(bx - s * 21, 78 + browLift + (expression === 'smirk' ? -3 * s : 0));
      x.quadraticCurveTo(bx, 68 + browLift, bx + s * 21, 76 + browLift + (expression === 'determined' ? -5 : 2));
      x.stroke();
    }
    // Large RPG eyes with iris gradient, pupils, and catchlights
    for (const s of [-1, 1]) {
      const ex = 128 + s * 48, ey = 112;
      if (expression === 'wink' && s === 1) {
        x.strokeStyle = '#302420'; x.lineWidth = 5;
        x.beginPath(); x.arc(ex, ey + 3, 17, .12 * Math.PI, .88 * Math.PI); x.stroke();
        continue;
      }
      x.fillStyle = '#f8f3ea';
      x.beginPath(); x.moveTo(ex - 22, ey + 2); x.quadraticCurveTo(ex, ey - 17, ex + 22, ey + 2); x.quadraticCurveTo(ex, ey + 17, ex - 22, ey + 2); x.fill();
      const iris = x.createRadialGradient(ex - 3, ey - 3, 2, ex, ey + 1, 13);
      iris.addColorStop(0, '#ffffff'); iris.addColorStop(.22, eye); iris.addColorStop(1, '#1a2a37');
      x.fillStyle = iris; x.beginPath(); x.arc(ex, ey + 1, 12.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#141b22'; x.beginPath(); x.arc(ex, ey + 1, 5.4, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 4.5, ey - 4, 3.3, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(ex + 4.5, ey + 5, 1.7, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#241d1b'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(ex - 23, ey + 1); x.quadraticCurveTo(ex, ey - 18, ex + 23, ey + 1); x.stroke();
    }
    // Nose bridge highlight and tip shadow
    const nose = x.createLinearGradient(128, 116, 140, 160);
    nose.addColorStop(0, 'rgba(255,246,230,.36)'); nose.addColorStop(1, 'rgba(118,74,56,.3)');
    x.fillStyle = nose; x.beginPath(); x.moveTo(128, 118); x.lineTo(140, 158); x.lineTo(118, 158); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(108,64,50,.38)'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(119, 159); x.quadraticCurveTo(128, 164, 137, 159); x.stroke();
    // Mouth expression
    x.strokeStyle = '#7a423b'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath();
    if (expression === 'smile' || expression === 'warm') { x.moveTo(104, 186); x.quadraticCurveTo(128, 202, 152, 186); }
    else if (expression === 'smirk') { x.moveTo(108, 190); x.quadraticCurveTo(130, 196, 154, 182); }
    else if (expression === 'playful' || expression === 'wink') { x.moveTo(105, 184); x.quadraticCurveTo(128, 206, 151, 184); x.fillStyle = '#8e4a44'; x.quadraticCurveTo(128, 204, 105, 184); x.fill(); }
    else if (expression === 'solemn') { x.moveTo(110, 192); x.quadraticCurveTo(128, 186, 146, 192); }
    else { x.moveTo(109, 189); x.quadraticCurveTo(128, 193, 147, 189); }
    x.stroke();
    if (stubble) { x.fillStyle = 'rgba(58,43,36,.17)'; x.beginPath(); x.ellipse(128, 198, 38, 17, 0, 0, Math.PI * 2); x.fill(); }
    // Feather the patch edges into the head sphere so there is no hard seam.
    x.globalCompositeOperation = 'destination-in';
    const fade = x.createRadialGradient(128, 132, 74, 128, 132, 126);
    fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(.78, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = fade; x.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    faceCache.set(cacheKey, tex);
    return tex;
  }
  function makeFabricTexture(base, trim) {
    const key = base + '|' + trim;
    if (fabricCache.has(key)) return fabricCache.get(key);
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = hexStr(base); x.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 8; i++) {
      const fx = i * 16, fold = x.createLinearGradient(fx, 0, fx + 16, 0);
      fold.addColorStop(0, 'rgba(255,244,214,.16)'); fold.addColorStop(.45, 'rgba(0,0,0,0)'); fold.addColorStop(1, 'rgba(8,16,18,.24)');
      x.fillStyle = fold; x.fillRect(fx, 0, 16, 256);
    }
    x.fillStyle = hexStr(trim); x.fillRect(0, 226, 128, 10);
    x.fillStyle = 'rgba(10,18,20,.26)'; x.fillRect(0, 240, 128, 16);
    x.strokeStyle = hexStr(trim); x.lineWidth = 2; x.setLineDash([4, 6]);
    x.beginPath(); x.moveTo(0, 216); x.lineTo(128, 216); x.stroke(); x.setLineDash([]);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    fabricCache.set(key, tex);
    return tex;
  }
  function makeCanvasTexture(size, draw, repeatX = 1, repeatY = 1, bump = false) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    draw(c.getContext('2d'), size);
    const tex = new THREE.CanvasTexture(c);
    if (!bump) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    return tex;
  }
  const GRASS_TEX = makeCanvasTexture(512, (x, s) => {
    const g = x.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#759465'); g.addColorStop(.5, '#5d7f54'); g.addColorStop(1, '#4c704d');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    let seed = 1337; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 2600; i++) {
      const bx = rnd() * s, by = rnd() * s, len = 5 + rnd() * 12, lean = (rnd() - .5) * 6;
      x.strokeStyle = ['rgba(171,194,116,.24)', 'rgba(98,138,84,.3)', 'rgba(42,82,58,.24)', 'rgba(204,206,128,.14)'][i % 4];
      x.lineWidth = 1 + rnd() * 1.4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + lean * .4, by - len * .55, bx + lean, by - len); x.stroke();
    }
  }, 10, 7);
  const GRASS_BUMP = makeCanvasTexture(512, (x, s) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, s, s);
    let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 2600; i++) {
      const bx = rnd() * s, by = rnd() * s, len = 5 + rnd() * 12, lean = (rnd() - .5) * 6;
      x.strokeStyle = i % 2 ? 'rgba(225,225,225,.36)' : 'rgba(45,45,45,.3)';
      x.lineWidth = 1 + rnd() * 1.2;
      x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + lean, by - len); x.stroke();
    }
  }, 10, 7, true);
  const COBBLE_TEX = makeCanvasTexture(512, (x, s) => {
    x.fillStyle = '#6e6350'; x.fillRect(0, 0, s, s);
    let seed = 9001; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rows = 10, rowH = s / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 26;
      for (let cx = -40 + offset; cx < s + 40; cx += 52) {
        const w = 44 + rnd() * 8, h = rowH - 6, px = cx + rnd() * 5, py = r * rowH + 3 + rnd() * 3;
        const shade = ['#d2bf90', '#c6b283', '#bda77a', '#d9c79a', '#b6a276'][Math.floor(rnd() * 5)];
        x.fillStyle = shade;
        x.beginPath(); x.roundRect(px, py, w, h, 7); x.fill();
        x.strokeStyle = 'rgba(255,246,220,.3)'; x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(px + 5, py + 2); x.lineTo(px + w - 6, py + 2); x.stroke();
        x.strokeStyle = 'rgba(60,50,38,.28)';
        x.beginPath(); x.moveTo(px + 4, py + h - 2); x.lineTo(px + w - 4, py + h - 2); x.stroke();
        for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(78,66,50,.12)'; x.beginPath(); x.arc(px + 8 + rnd() * (w - 16), py + 5 + rnd() * (h - 10), 1.5 + rnd() * 2, 0, Math.PI * 2); x.fill(); }
      }
    }
  }, 1, 1);
  const COBBLE_BUMP = makeCanvasTexture(512, (x, s) => {
    x.fillStyle = '#3b3b3b'; x.fillRect(0, 0, s, s);
    let seed = 9001; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rows = 10, rowH = s / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 26;
      for (let cx = -40 + offset; cx < s + 40; cx += 52) {
        const w = 44 + rnd() * 8, h = rowH - 6, px = cx + rnd() * 5, py = r * rowH + 3 + rnd() * 3;
        const g = x.createRadialGradient(px + w / 2, py + h / 2, 2, px + w / 2, py + h / 2, w * .7);
        g.addColorStop(0, '#e0e0e0'); g.addColorStop(.75, '#b0b0b0'); g.addColorStop(1, '#6a6a6a');
        x.fillStyle = g; x.beginPath(); x.roundRect(px, py, w, h, 7); x.fill();
      }
    }
  }, 1, 1, true);
  const BARK_TEX = makeCanvasTexture(256, (x, s) => {
    x.fillStyle = '#594734'; x.fillRect(0, 0, s, s);
    let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 180; i++) {
      const bx = rnd() * s;
      x.strokeStyle = i % 3 === 0 ? 'rgba(38,28,22,.42)' : 'rgba(138,112,78,.24)';
      x.lineWidth = 1 + rnd() * 3.5;
      x.beginPath(); x.moveTo(bx, 0); x.bezierCurveTo(bx + rnd() * 8 - 4, s * .35, bx + rnd() * 10 - 5, s * .7, bx + rnd() * 6 - 3, s); x.stroke();
    }
    for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(34,24,18,.35)'; x.beginPath(); x.ellipse(30 + rnd() * 196, 40 + rnd() * 170, 6 + rnd() * 6, 12 + rnd() * 8, 0, 0, Math.PI * 2); x.fill(); }
  }, 1, 2);
  const BARK_BUMP = makeCanvasTexture(256, (x, s) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, s, s);
    let seed = 777; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 180; i++) {
      const bx = rnd() * s;
      x.strokeStyle = i % 3 === 0 ? 'rgba(30,30,30,.42)' : 'rgba(220,220,220,.28)';
      x.lineWidth = 1 + rnd() * 3.5;
      x.beginPath(); x.moveTo(bx, 0); x.bezierCurveTo(bx + rnd() * 8 - 4, s * .35, bx + rnd() * 10 - 5, s * .7, bx + rnd() * 6 - 3, s); x.stroke();
    }
  }, 1, 2, true);
  const WOOD_TEX = makeCanvasTexture(256, (x, s) => {
    x.fillStyle = '#8a6647'; x.fillRect(0, 0, s, s);
    for (let p = 0; p < 5; p++) {
      const py = p * (s / 5);
      x.fillStyle = p % 2 ? '#9a7351' : '#825f42'; x.fillRect(0, py + 2, s, s / 5 - 4);
      x.strokeStyle = 'rgba(48,32,22,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, py + 1); x.lineTo(s, py + 1); x.stroke();
      for (let g = 0; g < 8; g++) { x.strokeStyle = 'rgba(62,42,28,.16)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, py + 6 + g * 5); x.lineTo(s, py + 6 + g * 5 + (g % 2 ? 2 : -2)); x.stroke(); }
      for (const nx of [14, s - 14]) { x.fillStyle = '#3c312a'; x.beginPath(); x.arc(nx, py + s / 10, 2.6, 0, Math.PI * 2); x.fill(); }
    }
  }, 1, 1);
  const AO_TEX = makeCanvasTexture(64, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(4,12,14,.52)'); g.addColorStop(.55, 'rgba(4,12,14,.26)'); g.addColorStop(1, 'rgba(4,12,14,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  });
  const AO_MAT = new THREE.MeshBasicMaterial({ map: AO_TEX, transparent: true, depthWrite: false, opacity: .85 });
  const AO_GEO = new THREE.CircleGeometry(1, 18); AO_GEO.rotateX(-Math.PI / 2);
  const GLOW_TEX = makeCanvasTexture(64, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,229,160,.85)'); g.addColorStop(.35, 'rgba(255,206,118,.35)'); g.addColorStop(1, 'rgba(255,190,100,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  });
  function makePathRibbon(points, width) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => vec(p[0], .75, p[1])));
    const steps = Math.max(24, points.length * 16), pos = [], uv = [], idx = [];
    let dist = 0, last = curve.getPoint(0);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, pt = curve.getPoint(u), tan = curve.getTangent(u).normalize();
      const nx = -tan.z, nz = tan.x;
      if (i) dist += pt.distanceTo(last); last = pt;
      const half = width * (.45 + .08 * Math.sin(u * Math.PI * 3));
      pos.push(pt.x + nx * half, pt.y, pt.z + nz * half, pt.x - nx * half, pt.y, pt.z - nz * half);
      uv.push(dist / 30, 0, dist / 30, 1);
      if (i < steps) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const CAPE_GEO = (() => {
    const g = new THREE.PlaneGeometry(30, 34, 10, 12);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), f = (y + 17) / 34;
      p.setXYZ(i, x * (.72 + f * .34), y, Math.sin((x / 30 + .5) * Math.PI * 5) * 1.4 * (1.2 - f * .4) - f * 2.2);
    }
    g.computeVertexNormals();
    return g;
  })();
  const CHAR_STYLES = {
    yugi:{eye:0x6d5bd0, expr:'warm', hair:0x302c4a},
    mira:{eye:0x4f8fa0, expr:'smile', hair:0x8a5b42, longHair:true, cape:true},
    ivy:{eye:0x5b8a5a, expr:'smirk', hair:0x634733, longHair:true, cape:true},
    rowan:{eye:0x5e8d78, expr:'solemn', hair:0x4a3b31, cape:true},
    jax:{eye:0xc2864b, expr:'playful', hair:0xc6944e},
    sol:{eye:0x67839a, expr:'solemn', hair:0x8b8b83, cape:true},
    mai:{eye:0x5486a8, expr:'smirk', hair:0x7b4a3e, longHair:true, ponytail:true},
    tea:{eye:0x5f9468, expr:'smile', hair:0x5b4638, longHair:true},
    joey:{eye:0x5c8a4b, expr:'smirk', hair:0xc9a05a},
    tristan:{eye:0x6a533f, expr:'calm', hair:0x4a392f},
    whimsy:{eye:0xd47f9c, expr:'wink', hair:0xf4b3c3, longHair:true, ribbon:true},
    necrova:{eye:0x79b8a5, expr:'solemn', hair:0x9bbdb4, longHair:true, cape:true},
    pegasus:{eye:0x8c5a8a, expr:'smirk', hair:0x6e4d5e, cape:true},
    hunter:{eye:0x9c7bb0, expr:'solemn', hair:0x41384d, cape:true},
    special:{eye:0xb06080, expr:'smirk', hair:0x5b3d55, cape:true},
    steward:{eye:0x8a7652, expr:'calm', hair:0x4c4135, cape:true},
    bram:{eye:0x4e8aa4, expr:'warm', hair:0x6c5742, cape:true},
    sienna:{eye:0x7f9c66, expr:'smile', hair:0xa06b49, longHair:true},
    kestrel:{eye:0x8f70b4, expr:'smirk', hair:0x443652},
    maren:{eye:0x6d9d84, expr:'solemn', hair:0x5e5544, longHair:true, cape:true},
    orlo:{eye:0x6f7fa8, expr:'calm', hair:0x59535f},
    vesper:{eye:0x4f9fb8, expr:'smirk', hair:0xd9c494, longHair:true, cape:true},
    kaiba:{eye:0x4e9be0, expr:'determined', hair:0x3a4e6b},
    mokuba:{eye:0x62b3e6, expr:'playful', hair:0x4b5f7c}
  };
  const EYE_PALETTE = [0x4a7fa5, 0x5f9468, 0x8a6d4b, 0x6e5b9e, 0xa46f5b, 0x3f7f88];
  const EXPR_PALETTE = ['warm', 'smile', 'smirk', 'determined', 'calm', 'playful'];
  function part(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true; parent.add(m);
    return m;
  }
  function makePerson(npc = null) {
    const group = new THREE.Group();
    const id = npc?.id || 'ultima';
    const h = hashId(id);
    const style = CHAR_STYLES[id] || { eye: EYE_PALETTE[h % EYE_PALETTE.length], expr: EXPR_PALETTE[(h >> 3) % EXPR_PALETTE.length], hair: 0x4d3b31 };
    const coatColor = new THREE.Color(npc?.color || '#275f68');
    const trimColor = npc?.partner ? 0xf2d9c0 : palette.gold;
    const skinColor = npc?.id === 'yugi' ? 0xe9c39f : 0xebc6a2;
    const bootColor = 0x2b3236;
    const body = mat(coatColor, .76);
    const darkCoat = mat(coatColor.clone().multiplyScalar(.75), .82);
    const hair = mat(style.hair, .72);
    const hairLight = mat(new THREE.Color(style.hair).lerp(new THREE.Color(0xffffff), .16), .7);
    const skin = mat(skinColor, .82);
    const accent = mat(trimColor, .56, { metalness: .26 });
    const leather = mat(bootColor, .84);
    const lining = mat(0x243b40, .9);

    // Tapered torso, vest lapels, belt and buckle.
    const bodyPivot = new THREE.Group(); bodyPivot.position.set(0, 22, 0); group.add(bodyPivot);
    part(bodyPivot, CHAR_GEO.taper, body, 0, 13.5, 0, 10.4, 23, 7.4);
    part(bodyPivot, CHAR_GEO.box, darkCoat, 0, 16, 6.9, 7.6, 16, 1.4);
    for (const s of [-1, 1]) part(bodyPivot, CHAR_GEO.box, accent, s * 4.5, 18, 7.4, 1.2, 13, .6).rotation.z = s * .26;
    part(bodyPivot, CHAR_GEO.cyl, leather, 0, 4.2, 0, 9.7, 2.8, 7.1);
    part(bodyPivot, CHAR_GEO.box, accent, 0, 4.2, 7.3, 3.4, 2.6, 1.2);
    part(bodyPivot, CHAR_GEO.cyl, accent, 0, 25.4, 0, 5.3, 1.6, 4.6);
    for (const s of [-1, 1]) part(bodyPivot, CHAR_GEO.box, accent, s * 5.4, 24.8, 4.6, 6.4, 2.2, 1.2).rotation.z = s * -.32;

    // Flowing cape or split coat tails with fabric folds painted on canvas.
    const capePivot = new THREE.Group(); capePivot.position.set(0, 44, -4); group.add(capePivot);
    const fabric = new THREE.MeshStandardMaterial({ map: makeFabricTexture(style.cape ? 0xb78f4d : coatColor, trimColor), side: THREE.DoubleSide, roughness: .95 });
    if (style.cape) {
      part(capePivot, CAPE_GEO, fabric, 0, -17, -3.6, 1, 1, 1);
      for (const s of [-1, 1]) part(capePivot, CHAR_GEO.box, accent, s * 9.5, -2, 1.2, 2.4, 3.6, 2.4).rotation.z = s * .22;
    } else {
      for (const s of [-1, 1]) part(capePivot, CAPE_GEO, fabric, s * 6, -15, -3.2, .45, .9, 1).rotation.z = s * .08;
    }

    // Articulated arms with shoulder pads, sleeves, cuffs, hands, and duel disk.
    const arms = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(s * 12.4, 43, 0); group.add(pivot);
      part(pivot, CHAR_GEO.sphere, body, s * .6, .6, 0, 4.6, 3.8, 4.6);
      part(pivot, CHAR_GEO.sphere, accent, s * 1.2, -.6, 1.8, 3.2, 1.3, 2.8);
      part(pivot, CHAR_GEO.capsule, body, s * .4, -5.8, 0, 3.2, 2.9, 3.2);
      part(pivot, CHAR_GEO.capsule, darkCoat, s * .8, -12.2, .6, 2.9, 2.4, 2.9);
      part(pivot, CHAR_GEO.cyl, accent, s * .8, -15.4, .6, 3.2, 1.5, 3.2);
      part(pivot, CHAR_GEO.sphere, skin, s * .8, -17.4, .8, 2.4, 2.6, 2.4);
      if (s === -1) part(pivot, CHAR_GEO.cyl, accent, -1.2, -11.5, 3.4, 3.1, .8, 3.1).rotation.x = Math.PI / 2;
      arms.push(pivot);
    }

    // Articulated legs with boots, soles, and cuff trim.
    const legs = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(s * 5, 12, 0); group.add(pivot);
      part(pivot, CHAR_GEO.capsule, lining, 0, -5.2, 0, 3.5, 3, 3.5);
      part(pivot, CHAR_GEO.cyl, leather, 0, -11.4, .5, 3.7, 8.4, 4.1);
      part(pivot, CHAR_GEO.cyl, accent, 0, -8, .5, 3.9, 1.3, 4.3);
      part(pivot, CHAR_GEO.box, leather, 0, -15.6, 2, 7.4, 2, 9.4);
      legs.push(pivot);
    }

    // Sculpted head with procedural expressive face, nose, chin, and layered hair.
    const head = new THREE.Group(); head.position.set(0, 59, 0); group.add(head);
    part(head, CHAR_GEO.sphere, skin, 0, 0, 0, 9.8, 10.6, 9.4);
    part(head, CHAR_GEO.sphere, skin, 0, -9.2, 4.8, 4.8, 3.4, 3.6);
    part(head, CHAR_GEO.sphere, skin, 0, -2.4, 9.4, 1.5, 2.3, 2.2);
    const faceMat = new THREE.MeshStandardMaterial({ map: makeFaceTexture(id, skinColor, style.eye, style.expr, !npc), transparent: true, roughness: .82, depthWrite: false });
    const face = new THREE.Mesh(CHAR_GEO.face, faceMat); face.renderOrder = 1; face.userData.keepAlpha = true; head.add(face);
    part(head, CHAR_GEO.cyl, skin, 0, -11.8, 0, 3.4, 6, 3.4);
    part(head, CHAR_GEO.hairCap, hair, 0, 1.4, -.6, 10.6, 10.4, 10.3);
    part(head, CHAR_GEO.hairBack, hair, 0, -.8, -.8, 10.9, 11.6, 10.6);
    // Front bangs and side locks
    const bangCount = 4;
    for (let i = 0; i < bangCount; i++) {
      const bx = -6.2 + i * 4.1, sway = (i - 1.5) * .16;
      part(head, CHAR_GEO.cone, i % 2 ? hairLight : hair, bx, 7.2 - Math.abs(sway) * 3, 7.4, 2.5, 5.8 - Math.abs(sway), 2.1).rotation.set(-.24, 0, sway);
    }
    for (const s of [-1, 1]) {
      part(head, CHAR_GEO.capsule, hair, s * 9.4, style.longHair ? -5 : -1.5, 3.2, 2.2, style.longHair ? 4.8 : 2.9, 2.2).rotation.z = s * .11;
    }
    if (style.longHair) {
      part(head, CHAR_GEO.capsule, hair, 0, -8.5, -7, 5.4, 6, 3.8);
      for (const s of [-1, 1]) part(head, CHAR_GEO.capsule, hairLight, s * 7.2, -11, -4.8, 2.4, 5.4, 2.4).rotation.z = s * -.08;
    }
    if (style.ponytail) part(head, CHAR_GEO.cone, hair, 0, -6, -12, 3.4, 11, 3.4).rotation.x = -.25;
    if (style.ribbon) {
      for (const s of [-1, 1]) part(head, CHAR_GEO.cone, accent, s * 10.5, 6, 0, 2.4, 5.2, 1.6).rotation.z = s * .85;
    }
    if (!npc) {
      part(group, CHAR_GEO.cone, accent, 0, 49, 8.8, 2.6, 3.4, 1.2).rotation.x = Math.PI;
      part(group, CHAR_GEO.sphere, accent, 0, 45, 9.6, 1.6, 1.6, 1);
    }
    if (npc?.id === 'yugi') part(group, CHAR_GEO.cone, accent, 0, 47, 8.8, 2.2, 3.2, 1).rotation.x = Math.PI;

    if (npc?.spirit) {
      group.traverse(o => { if (o.material && o.material.transparent !== undefined) { o.material.transparent = true; o.material.opacity = .78; } });
      const aura = part(group, CHAR_GEO.cyl, mat(npc.color, .5, { emissive: npc.color, emissiveIntensity: .45 }), 0, 2, 0, 17, .8, 17);
      aura.rotation.x = 0;
    }
    const ao = new THREE.Mesh(AO_GEO, AO_MAT);
    ao.position.set(0, .2, 0); ao.scale.set(17, 1, 13); ao.renderOrder = -1; ao.userData.keepAlpha = true; group.add(ao);
    const roleIcon = !npc ? '✦' : npc.shop ? '▤' : npc.steward ? '♛' : npc.shadowTier ? '⚔' : npc.partner ? '♥' : ['pegasus','kaiba','joey'].includes(npc.id) ? '⚔' : '✧';
    const label = makeLabel(npc ? npc.name.toUpperCase() : 'ULTIMA • 25', npc?.partner ? '#f0c7cf' : '#f5e5c6', npc ? 300 : 250, roleIcon);
    label.position.set(0, 97, 0); group.add(label);
    group.userData.label = label;
    group.userData.rig = { bodyPivot, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], capePivot, phase: (h % 97) * .09, walk: 0, lastT: 0, prevX: npc?.x, prevZ: npc?.y };
    return group;
  }
  const BARK_MAT = new THREE.MeshStandardMaterial({ map: BARK_TEX, bumpMap: BARK_BUMP, bumpScale: 1.1, roughness: .96 });
  const FOLIAGE_GEO = new THREE.IcosahedronGeometry(1, 1);
  function makeTree(tree) {
    const g = new THREE.Group(); g.position.set(tree.x, 0, tree.y);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 7.2, 36, 9), BARK_MAT);
    trunk.position.set(0, 18, 0); trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + tree.seed * 2, root = new THREE.Mesh(new THREE.ConeGeometry(2.8, 11, 6), BARK_MAT);
      root.position.set(Math.cos(a) * 5.5, 3.5, Math.sin(a) * 5.5);
      root.rotation.z = -Math.cos(a) * .65; root.rotation.x = Math.sin(a) * .65;
      root.castShadow = true; g.add(root);
    }
    const foliage = new THREE.Group(); foliage.position.set(0, 42, 0); g.add(foliage);
    const base = new THREE.Color(tree.seed > .55 ? 0x9fb067 : 0x7fa05f);
    const clusters = [
      [0, 4, 0, tree.r * .92], [-tree.r * .48, -2, tree.r * .18, tree.r * .62],
      [tree.r * .46, -1, -tree.r * .16, tree.r * .64], [tree.r * .1, tree.r * .46, -tree.r * .14, tree.r * .58],
      [-tree.r * .18, tree.r * .2, tree.r * .4, tree.r * .52]
    ];
    for (let i = 0; i < clusters.length; i++) {
      const [cx, cy, cz, r] = clusters[i];
      const shade = base.clone().multiplyScalar(.84 + (i % 3) * .12);
      const m = new THREE.Mesh(FOLIAGE_GEO, mat(shade, .95, { flatShading: true }));
      m.position.set(cx, cy, cz); m.scale.set(r, r * 1.12, r); m.rotation.set(i * .7, i * 1.1, i * .3);
      m.castShadow = true; m.receiveShadow = true; foliage.add(m);
    }
    const ao = new THREE.Mesh(AO_GEO, AO_MAT);
    ao.position.set(2, .3, 2); ao.scale.set(tree.r * 1.5, 1, tree.r * 1.1); ao.renderOrder = -1; g.add(ao);
    g.userData.foliage = foliage; g.userData.phase = tree.seed * 9;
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
  function makeGrassTuftGeometry() {
    const pos = [], col = [], idx = [];
    let v = 0;
    for (let b = 0; b < 5; b++) {
      const a = b * Math.PI * 2 / 5, cx = Math.cos(a) * 2.5, cz = Math.sin(a) * 2.5;
      const tipX = Math.cos(a) * 6.5, tipZ = Math.sin(a) * 6.5, h = 5 + (b % 3) * 2.4;
      const w = 1.3, px = -Math.sin(a) * w, pz = Math.cos(a) * w;
      pos.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, tipX, h, tipZ);
      col.push(.22, .36, .22, .22, .36, .22, .58, .72, .38);
      idx.push(v, v + 1, v + 2); v += 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const TUFT_GEO = makeGrassTuftGeometry();
  const WIND_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .95, flatShading: true });
  const windUniform = { value: 0 };
  WIND_MAT.onBeforeCompile = shader => {
    shader.uniforms.uWindTime = windUniform;
    shader.vertexShader = 'uniform float uWindTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vec4 inst = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
       float sway = sin(uWindTime * 1.7 + inst.x * .018 + inst.z * .014) * .11;
       transformed.x += sway * max(position.y, 0.0);
       transformed.z += sway * .5 * max(position.y, 0.0);`
    );
  };
  function segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    if (!l2) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function addGroundFoliage() {
    let seed = 2027; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const tuftSpots = [], flowerSpots = [];
    for (let i = 0; i < 520 && tuftSpots.length < 210; i++) {
      const x = 180 + rnd() * 1840, z = 210 + rnd() * 1080;
      if (((x - 1100) / 960) ** 2 + ((z - 750) / 600) ** 2 > .96) continue;
      if (window.StarfallWorldData?.trees?.some(t => Math.hypot(t.x - x, t.y - z) < 30)) continue;
      if (window.StarfallWorldData?.trails?.some(p => p.some((q, j) => j < p.length - 1 && segDist(x, z, q[0], q[1], p[j + 1][0], p[j + 1][1]) < 26))) continue;
      tuftSpots.push([x, z, .7 + rnd() * .6, rnd() * Math.PI * 2]);
      if (i % 3 === 0) flowerSpots.push([x + (rnd() - .5) * 12, z + (rnd() - .5) * 12, rnd()]);
    }
    const dummy = new THREE.Object3D();
    const tufts = new THREE.InstancedMesh(TUFT_GEO, WIND_MAT, tuftSpots.length);
    tuftSpots.forEach(([x, z, s, r], i) => { dummy.position.set(x, .4, z); dummy.rotation.set(0, r, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); tufts.setMatrixAt(i, dummy.matrix); });
    tufts.receiveShadow = true; (zoneGroup || scene).add(tufts);
    const stemGeo = new THREE.CylinderGeometry(.35, .45, 5, 5);
    const headGeo = new THREE.SphereGeometry(1.9, 7, 5);
    const stems = new THREE.InstancedMesh(stemGeo, mat(0x4c7a4f, .95), flowerSpots.length);
    const heads = new THREE.InstancedMesh(headGeo, mat(0xffffff, .68, { emissive: 0x241810, emissiveIntensity: .08 }), flowerSpots.length);
    const flowerColors = [0xf0d489, 0xe6a0ad, 0xf2e6c2, 0xc9a3d6];
    flowerSpots.forEach(([x, z, c], i) => {
      dummy.position.set(x, 2.9, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); stems.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.6, z); dummy.scale.set(1, .55, 1); dummy.updateMatrix(); heads.setMatrixAt(i, dummy.matrix);
      heads.setColorAt(i, new THREE.Color(flowerColors[Math.floor(c * flowerColors.length)]));
    });
    (zoneGroup || scene).add(stems); (zoneGroup || scene).add(heads);
  }
  const lanterns = [];
  function addHarborLantern(x, z, withLight = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 34, 7), BARK_MAT);
    post.position.y = 17; post.castShadow = true; g.add(post);
    addBox(g, 9, 1.8, 9, 0x3b2d24, 0, 34, 0);
    const glass = addBox(g, 7.5, 10, 7.5, 0xffd68a, 0, 39.5, 0, { material: { emissive: 0xffb858, emissiveIntensity: 1.15, roughness: .35 } });
    addBox(g, 10, 2, 10, 0x3b2d24, 0, 45.2, 0);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.set(0, 39.5, 0); glow.scale.set(38, 38, 1); g.add(glow);
    let light = null;
    if (withLight) { light = new THREE.PointLight(0xffc978, 2.6, 260, 1.6); light.position.set(0, 40, 0); g.add(light); }
    (zoneGroup || scene).add(g); lanterns.push({ glass, glow, light, phase: x * .01 + z * .02 });
  }
  function addHarborDock(x, z, length = 130) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const wood = new THREE.MeshStandardMaterial({ map: WOOD_TEX, roughness: .92 });
    for (let i = 0; i < 12; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(58, 2.2, length / 12 - 1.2), wood);
      plank.position.set(0, 6, -length / 2 + (i + .5) * (length / 12));
      plank.castShadow = true; plank.receiveShadow = true; g.add(plank);
    }
    for (const px of [-28, 28]) for (const pz of [-length / 2 + 8, -8, length / 2 - 8]) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 32, 7), BARK_MAT);
      pile.position.set(px, -8, pz); pile.castShadow = true; g.add(pile);
    }
    addHarborLantern(x - 26, z - length / 2 + 8, true);
    addHarborLantern(x + 26, z + length / 2 - 8, false);
    (zoneGroup || scene).add(g);
  }
  function zoneOf(x, z) {
    const zones = window.StarfallWorldData?.zones || [];
    let best = zones[0]?.id || 'town', bd = Infinity;
    for (const zn of zones) { const d = Math.hypot(x - zn.x, z - zn.y); if (d < bd) { bd = d; best = zn.id; } }
    return best;
  }
  const ZONE_GROUND = {
    town:{color:0xb8a376, top:'cobble'}, boardwalk:{color:0x8e704c, top:'wood'},
    estate:{color:0x738c62, top:'grass'}, coliseum:{color:0xc8bda0, top:'cobble'},
    forest:{color:0x4b6d4c, top:'grass'}, neon:{color:0x273541, top:'stone'},
    skytower:{color:0x9fb6c8, top:'stone'}
  };
  function makeBanner(x, z, color, height = 52) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    addMesh(g, new THREE.CylinderGeometry(1.4, 1.8, height, 6), BARK_MAT, 0, height / 2, 0);
    const cloth = addMesh(g, new THREE.PlaneGeometry(22, 34, 4, 4), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: .8 }), 11, height - 20, 0);
    (zoneGroup || scene).add(g);
    banners.push({ cloth, phase: x * .02 + z * .01 });
  }
  function makeArch(x, z, color, label) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    for (const s of [-1, 1]) addMesh(g, new THREE.CylinderGeometry(3.2, 4.4, 62, 8), mat(0x424d56, .7), s * 24, 31, 0);
    const ring = addMesh(g, new THREE.TorusGeometry(24, 2.2, 8, 28, Math.PI), mat(color, .35, { emissive: color, emissiveIntensity: 1.1 }), 0, 60, 0);
    const glow = addMesh(g, new THREE.PlaneGeometry(44, 56), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false }), 0, 30, 0);
    const tag = makeLabel(label, '#f5e5c6', 210); tag.position.set(0, 74, 0); tag.scale.set(42, 9, 1); g.add(tag);
    g.userData.ring = ring; g.userData.glow = glow;
    (zoneGroup || scene).add(g);
    return g;
  }
  function makeFountain(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    addMesh(g, new THREE.CylinderGeometry(42, 46, 12, 24), mat(0xb9aa8b, .85), 0, 6, 0);
    addMesh(g, new THREE.CylinderGeometry(36, 36, 3, 24), mat(0x2e8fa3, .18, { metalness: .25, emissive: 0x0d3c4a, emissiveIntensity: .25 }), 0, 12, 0);
    addMesh(g, new THREE.CylinderGeometry(6, 10, 34, 12), mat(0xc9b896, .8), 0, 24, 0);
    addMesh(g, new THREE.SphereGeometry(9, 12, 10), mat(0x64c9d8, .2, { emissive: 0x175a6b, emissiveIntensity: .5 }), 0, 44, 0);
    (zoneGroup || scene).add(g);
  }
  function makeStall(x, z, color) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    addBox(g, 42, 16, 30, 0x8b6643, 0, 8, 0);
    for (const s of [-1, 1]) addBox(g, 3, 28, 3, 0x6d4c31, s * 18, 26, -12);
    const canopy = addBox(g, 48, 4, 36, color, 0, 40, 0); canopy.rotation.x = -.1;
    for (let i = 0; i < 5; i++) addBox(g, 8, 3, 6, 0xd9b56a, -16 + i * 8, 20, 10);
    (zoneGroup || scene).add(g);
  }
  function makeSailboat(x, z, rot = 0) {
    const g = new THREE.Group(); g.position.set(x, -10, z); g.rotation.y = rot;
    addMesh(g, new THREE.BoxGeometry(26, 9, 68), mat(0xd8c8a4, .7), 0, 4, 0);
    addMesh(g, new THREE.CylinderGeometry(1.4, 1.8, 66, 6), BARK_MAT, 0, 36, 0);
    const sail = addMesh(g, new THREE.PlaneGeometry(42, 52), mat(0xf3e8cf, .9, { side: THREE.DoubleSide }), 0, 44, -2);
    sail.rotation.y = Math.PI / 2;
    (zoneGroup || scene).add(g);
    banners.push({ cloth: sail, phase: x * .03 });
  }
  function makeNeonSign(x, z, color, width = 46) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const panel = addMesh(g, new THREE.PlaneGeometry(width, 14), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), 0, 56, 0);
    addBox(g, width + 4, 2, 2, 0x1b2430, 0, 64, 0);
    (zoneGroup || scene).add(g);
    return panel;
  }
  function buildZone(id) {
    const data = window.StarfallWorldData || {}, zn = (data.zones || []).find(z => z.id === id) || data.zones?.[0];
    if (!zn) return;
    const theme = ZONE_GROUND[id] || ZONE_GROUND.town;
    // One themed ground disc per active zone; surrounding ocean stays visible.
    const groundMat = new THREE.MeshStandardMaterial({
      map: theme.top === 'grass' ? GRASS_TEX : theme.top === 'cobble' ? COBBLE_TEX : theme.top === 'wood' ? WOOD_TEX : COBBLE_TEX,
      bumpMap: theme.top === 'grass' ? GRASS_BUMP : theme.top === 'cobble' ? COBBLE_BUMP : null,
      bumpScale: .8, color: theme.color, roughness: .96, side: THREE.DoubleSide
    });
    const disc = addMesh(zoneGroup, new THREE.CylinderGeometry(1, .98, 1, 64), groundMat, zn.x, -17, zn.y, zn.r, 34, zn.r);
    disc.receiveShadow = true;
    addMesh(zoneGroup, new THREE.TorusGeometry(zn.r * .92, 4, 6, 64), mat(theme.color, .8), zn.x, 1, zn.y).rotation.x = Math.PI / 2;
    // Cobblestone / dirt trails belonging to this zone.
    const cobbleMat = new THREE.MeshStandardMaterial({ map: COBBLE_TEX, bumpMap: COBBLE_BUMP, bumpScale: .8, roughness: .95, side: THREE.DoubleSide });
    for (const points of data.trails || []) {
      if (zoneOf(points[0][0], points[0][1]) !== id) continue;
      const path = new THREE.Mesh(makePathRibbon(points, 30), cobbleMat);
      path.receiveShadow = true; zoneGroup.add(path);
    }
    // Glowing exit archways to linked zones.
    for (const link of zn.links || []) {
      const other = (data.zones || []).find(z => z.id === link); if (!other) continue;
      const mx = (zn.x + other.x) / 2, mz = (zn.y + other.y) / 2;
      makeArch(mx, mz, new THREE.Color(other.color), other.short);
    }
    // Zone-specific landmarks, props, and ambient life.
    if (id === 'town') {
      makeFountain(900, 1080);
      for (const [x, z, c] of [[720, 1180, 0xc86b55], [1040, 1180, 0xe8cc7e], [760, 940, 0x5b9c89]]) makeStall(x, z, c);
      zoneGroup.add(makeShop());
      addHarborLantern(840, 1040, true); addHarborLantern(900, 1160, true); addHarborLantern(980, 1000, false);
      makeBanner(790, 1020, 0xe8c779); makeBanner(1010, 1020, 0x5aa9a0);
      addGroundFoliage();
    } else if (id === 'boardwalk') {
      addHarborDock(322, 452, 210);
      for (const [x, z, r] of [[240, 560, .3], [430, 500, -.4], [300, 760, .9]]) makeSailboat(x, z, r);
      for (let i = 0; i < 6; i++) addBox(zoneGroup, 18, 14, 18, i % 2 ? 0x9d7446 : 0x7c5b39, 280 + (i % 3) * 22, 10 + Math.floor(i / 3) * 14, 690);
      // Tall stone lighthouse at the pier tip.
      const lh = new THREE.Group(); lh.position.set(290, 0, 370);
      addMesh(lh, new THREE.CylinderGeometry(14, 22, 118, 14), mat(0xdcd5c4, .85), 0, 59, 0);
      addMesh(lh, new THREE.CylinderGeometry(18, 18, 16, 14), mat(0xb94f4c, .7), 0, 90, 0);
      addMesh(lh, new THREE.CylinderGeometry(16, 16, 20, 12), mat(0xffe8a8, .2, { emissive: 0xffc46b, emissiveIntensity: 1.4 }), 0, 126, 0);
      addMesh(lh, new THREE.ConeGeometry(22, 20, 12), mat(0x424f5c, .7), 0, 146, 0);
      zoneGroup.add(lh);
      addHarborLantern(450, 1160, true); addHarborLantern(520, 900, false);
      addBox(zoneGroup, 34, 6, 12, 0x8a6442, 470, 12, 1100);
      makeBanner(380, 620, 0x7dcbb0);
    } else if (id === 'estate') {
      for (let i = 0; i < 3; i++) {
        const s = 1 - i * .16;
        addMesh(zoneGroup, new THREE.CylinderGeometry(1, .98, 1, 32), mat(0xc3b494, .9), 1180, -12 + i * 5, 1020, 190 * s, 7, 150 * s);
      }
      zoneGroup.add(makeHouse(1180, 1020, false)); structures.house = zoneGroup.children[zoneGroup.children.length - 1];
      for (let i = 0; i < 10; i++) addBox(zoneGroup, 22, 14, 22, 0x4f7b4e, 1000 + i * 40, 7, 1140);
      addHarborDock(1300, 1140, 110);
      addHarborLantern(1120, 960, true); addHarborLantern(1260, 960, true);
      makeBanner(1080, 1060, 0x8ed3b3);
      addGroundFoliage();
    } else if (id === 'coliseum') {
      zoneGroup.add(makeLandmark('arena', 1390, 1278));
      for (let i = 0; i < 5; i++) {
        addMesh(zoneGroup, new THREE.CylinderGeometry(150 + i * 18, 150 + i * 18, 8, 32), mat(i % 2 ? 0xc9bfa5 : 0xb3a78c, .9), 1390, 6 + i * 8, 1278);
      }
      for (const s of [-1, 1]) {
        addMesh(zoneGroup, new THREE.CylinderGeometry(46, 46, 3, 28), mat(0x2e90b4, .3, { emissive: 0x1d7ca6, emissiveIntensity: .8 }), 1390 + s * 90, 22, 1278);
        addMesh(zoneGroup, new THREE.TorusGeometry(48, 2, 8, 32), mat(0x8ce6ff, .3, { emissive: 0x3bc4ee, emissiveIntensity: 1.1 }), 1390 + s * 90, 24, 1278).rotation.x = Math.PI / 2;
      }
      makeBanner(1280, 1200, 0xeac779, 70); makeBanner(1500, 1200, 0xc86b55, 70);
      addHarborLantern(1330, 1210, true);
    } else if (id === 'forest') {
      zoneGroup.add(makeLandmark('shrine', 1525, 385));
      for (const t of data.trees || []) if (zoneOf(t.x, t.y) === id) { const m = makeTree(t); zoneGroup.add(m); treeModels.push(m); }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        addMesh(zoneGroup, new THREE.CylinderGeometry(8, 11, 34 + (i % 3) * 12, 7), mat(0x6b7464, .95), 1525 + Math.cos(a) * 150, 17, 440 + Math.sin(a) * 130);
      }
      addGroundFoliage();
      // Golden spirit pyreflies.
      const pos = []; for (let i = 0; i < 90; i++) pos.push(1300 + (i * 97 % 450), 12 + (i * 31 % 70), 250 + (i * 67 % 420));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      embers.push(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xf3d277, size: 5, transparent: true, opacity: .8 })));
      embers.forEach(e => zoneGroup.add(e));
    } else if (id === 'neon') {
      for (let i = 0; i < 8; i++) {
        const x = 1600 + (i % 4) * 150, z = 820 + Math.floor(i / 4) * 190, h = 90 + (i % 3) * 45;
        addBox(zoneGroup, 64, h, 56, 0x1f2b38, x, h / 2, z);
        for (let w = 0; w < 4; w++) addBox(zoneGroup, 12, 5, 2, 0x6fd6ee, x - 20 + w * 14, 20 + w * 18, z + 29, { material: { emissive: 0x49c6e8, emissiveIntensity: .8 } });
        makeNeonSign(x, z, [0xff6b9d, 0x6fe6ff, 0xf5d36b][i % 3]);
      }
      addBox(zoneGroup, 220, 6, 24, 0x344558, 1740, 60, 950);
      zoneGroup.add(makeLandmark('ruins', 1860, 1030));
      makeArch(1820, 980, 0xd26aff, 'RARE-HUNTER BACKROOM');
      addHarborLantern(1780, 960, true);
    } else if (id === 'skytower') {
      // Glass-and-steel KaibaCorp towers, hologram helipad, and panoramic skybridge.
      for (const [x, z, h] of [[700, 250, 190], [880, 260, 230], [760, 470, 140]]) {
        addBox(zoneGroup, 84, h, 70, 0x8aa9c4, x, h / 2, z, { material: { metalness: .5, roughness: .3, emissive: 0x183d5c, emissiveIntensity: .35 } });
        for (let r = 0; r < 5; r++) addBox(zoneGroup, 74, 3, 72, 0x7cd8ff, x, 30 + r * (h / 6), z, { material: { emissive: 0x3fb8f0, emissiveIntensity: .9 } });
      }
      addMesh(zoneGroup, new THREE.CylinderGeometry(64, 68, 4, 32), mat(0x3a5874, .35, { metalness: .6 }), 760, 8, 330);
      addMesh(zoneGroup, new THREE.TorusGeometry(58, 2.5, 8, 40), mat(0x7ce5ff, .25, { emissive: 0x35c6ff, emissiveIntensity: 1.4 }), 760, 14, 330).rotation.x = Math.PI / 2;
      addBox(zoneGroup, 200, 5, 18, 0x9fb8cc, 780, 76, 350, { material: { metalness: .5, roughness: .25 } });
      for (const [x, z] of [[700, 380], [840, 300]]) addBox(zoneGroup, 14, 22, 8, 0x1f3a52, x, 11, z, { material: { emissive: 0x3fb8f0, emissiveIntensity: .6 } });
      makeBanner(680, 330, 0x7cc4ff, 64); makeBanner(850, 330, 0xd8ebff, 64);
      addHarborLantern(760, 360, true);
    }
    // Lightweight ambient crowd walkers tailored to the zone.
    const crowdCount = id === 'coliseum' || id === 'town' ? 6 : 4;
    for (let i = 0; i < crowdCount; i++) {
      const a = (i / crowdCount) * Math.PI * 2;
      const cx = zn.x + Math.cos(a) * 110, cz = zn.y + Math.sin(a) * 90;
      const colors = [0x6c9c92, 0xc58b6b, 0x8c86b8, 0xd6b36e, 0x9c6f8c, 0x5e8ba8];
      const model = makePerson({id:`crowd_${id}_${i}`, name:'', color:colors[i % colors.length], x:cx, y:cz});
      model.userData.label.visible = false;
      model.userData.walker = {cx, cz, phase:i * 1.4, radius:22 + (i % 3) * 10};
      zoneGroup.add(model); crowd.push(model);
    }
  }
  function clearZone() {
    if (zoneGroup) {
      scene.remove(zoneGroup);
      zoneGroup.traverse(o => { if (o.geometry && o.geometry !== AO_GEO && o.geometry !== FOLIAGE_GEO && o.geometry !== TUFT_GEO) o.geometry.dispose?.(); });
    }
    zoneGroup = null; lanterns.length = 0; banners.length = 0; treeModels.length = 0; crowd.length = 0; gulls.length = 0; embers.length = 0;
    structures.house = null; signature = '';
  }
  function setZone(id) {
    if (id === activeZoneId && zoneGroup) return;
    activeZoneId = id; signature = '';
    clearZone();
    zoneGroup = new THREE.Group(); scene.add(zoneGroup);
    buildZone(id);
  }
  const WEATHER_MODES = [
    {id:'sunny', label:'Sunny Day', bg:0x153c48, sun:0xffe3ad, intensity:3.2, hemi:2.05, fog:.00036},
    {id:'sunset', label:'Golden Sunset', bg:0x3a263f, sun:0xff975e, intensity:2.9, hemi:1.55, fog:.00042},
    {id:'night', label:'Starlit Night', bg:0x0c1830, sun:0x9ab7ff, intensity:1.15, hemi:.85, fog:.0005},
    {id:'rain', label:'Light Harbor Rain', bg:0x1a313c, sun:0xc2d8dc, intensity:1.5, hemi:1.25, fog:.00065}
  ];
  function updateWeather(t) {
    if (t > weatherUntil) { weatherUntil = t + 75; weatherMode = WEATHER_MODES[(WEATHER_MODES.findIndex(w => w.id === weatherMode) + 1) % WEATHER_MODES.length].id; }
    const w = WEATHER_MODES.find(x => x.id === weatherMode) || WEATHER_MODES[0];
    if (window.StarfallWorldData) window.StarfallWorldData.weather = w.label;
    if (t >= sunsetUntil) {
      scene.background.lerp(new THREE.Color(w.bg), .06);
      if (scene.fog) { scene.fog.color.copy(scene.background); scene.fog.density += (w.fog - scene.fog.density) * .06; }
      if (sunLight) { sunLight.color.lerp(new THREE.Color(w.sun), .06); sunLight.intensity += (w.intensity - sunLight.intensity) * .06; }
      if (hemiLight) hemiLight.intensity += (w.hemi - hemiLight.intensity) * .06;
    }
    const nightFactor = weatherMode === 'night' || weatherMode === 'rain' || weatherMode === 'sunset' ? 1 : .25;
    for (const l of lanterns) {
      const flicker = .88 + Math.sin(t * 4.7 + l.phase) * .1 + Math.sin(t * 9.3 + l.phase) * .04;
      if (l.light) l.light.intensity = 2.6 * flicker * nightFactor;
      if (l.glow) l.glow.material.opacity = .85 * flicker * nightFactor;
    }
    if (rainField) rainField.visible = weatherMode === 'rain';
  }
  function updateAmbient(t, px, pz) {
    windUniform.value = t;
    for (const tree of treeModels) if (tree.userData.foliage) tree.userData.foliage.rotation.z = Math.sin(t * 1.1 + tree.userData.phase) * .018;
    for (const b of banners) b.cloth.rotation.z = Math.sin(t * 2.1 + b.phase) * .09;
    for (const e of embers) { e.rotation.y = t * .08; e.position.y = Math.sin(t * .8) * 3; }
    if (water) water.position.y = -34 + Math.sin(t * 1.1) * 1.4;
    const mood = window.StarfallWorldData?.crowdMood || 'curious';
    for (const c of crowd) {
      const w = c.userData.walker, rig = c.userData.rig; if (!w || !rig) continue;
      c.position.set(w.cx + Math.cos(t * .35 + w.phase) * w.radius, 2, w.cz + Math.sin(t * .35 + w.phase) * w.radius);
      const dist = Math.hypot(px - c.position.x, pz - c.position.z);
      if (dist < 130) {
        c.rotation.y = Math.atan2(px - c.position.x, pz - c.position.z);
        c.position.y += mood === 'cheer' ? Math.abs(Math.sin(t * 5 + w.phase)) * 3 : 0;
        if (mood === 'wary') { c.position.x += (c.position.x - px) / Math.max(20, dist) * 8; }
      } else c.rotation.y = Math.sin(t * .35 + w.phase) * Math.PI;
      animateRig(c, t, .35);
    }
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
    hemiLight = new THREE.HemisphereLight(0xdcebd6, 0x344947, 2.05); scene.add(hemiLight);
    sunLight = new THREE.DirectionalLight(0xffe3ad, 3.2); sunLight.position.set(-420, 850, -300); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024); sunLight.shadow.camera.left = -1250; sunLight.shadow.camera.right = 1250; sunLight.shadow.camera.top = 1000; sunLight.shadow.camera.bottom = -1000; sunLight.shadow.bias = -.0004;
    scene.add(sunLight); scene.add(sunLight.target);
    water = addMesh(scene, new THREE.PlaneGeometry(7000, 7000), mat(palette.sea, .32, { metalness: .12 }), 1100, -34, 750);
    water.rotation.x = -Math.PI / 2;
    shoreline = addMesh(scene, new THREE.CylinderGeometry(1, .97, 1, 64, 1, false), mat(palette.sand, .98), 1100, -27, 750, 1030, 22, 665);
    // Lightweight rain particle field shared across all zones.
    const rpos = []; for (let i = 0; i < 140; i++) rpos.push(200 + (i * 137 % 1800), 10 + (i * 53 % 180), 200 + (i * 91 % 1100));
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rpos, 3));
    rainField = new THREE.Points(rg, new THREE.PointsMaterial({ color: 0xb7dbe8, size: 3, transparent: true, opacity: .55 }));
    rainField.visible = false; scene.add(rainField);
    player = makePerson(); scene.add(player); playerLabel = player.userData.label;
    setZone(window.StarfallWorldData?.activeZone || 'town');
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
    const next = `${activeZoneId}:${state.house?.owned ? 1 : 0}:${(state.house?.upgrades || []).slice().sort().join(',')}`;
    if (next === signature) return;
    signature = next;
    if (structures.house) (structures.house.parent || scene).remove(structures.house);
    structures.house = makeHouse(1180, 1020, !!state.house?.owned, state.house?.upgrades || []);
    (zoneGroup || scene).add(structures.house);
  }
  function animateRig(model, t, walk, bob = 0) {
    const rig = model.userData.rig;
    if (!rig) return;
    const breath = Math.sin(t * 1.9 + rig.phase);
    rig.bodyPivot.position.y = 22 + breath * .35 + bob;
    rig.bodyPivot.scale.y = 1 + breath * .014;
    rig.head.position.y = 59 + breath * .42 + bob;
    rig.head.rotation.z = Math.sin(t * .95 + rig.phase) * .025;
    const stride = Math.sin(t * 9 + rig.phase) * walk;
    rig.armL.rotation.x = stride * .52;
    rig.armR.rotation.x = -stride * .52;
    rig.legL.rotation.x = -stride * .48;
    rig.legR.rotation.x = stride * .48;
    rig.capePivot.rotation.x = -.06 - Math.abs(stride) * .14 + Math.sin(t * 2.2 + rig.phase) * .05;
    rig.capePivot.rotation.z = Math.sin(t * 1.4 + rig.phase) * .045;
  }
  function render(t, state, npcs, trees) {
    if (!renderer || !scene) return;
    updateHouse(state);
    updateWeather(t);
    const px = state.x, pz = state.y;
    updateAmbient(t, px, pz);
    const targetWalk = window.StarfallWorldData?.moving ? 1 : 0;
    player.userData.walk = (player.userData.walk || 0) + (targetWalk - (player.userData.walk || 0)) * .22;
    const walk = player.userData.walk;
    player.position.set(px, 2 - Math.abs(Math.sin(t * 9)) * 1.1 * walk, pz);
    const facing = { up: Math.PI, down: 0, left: -Math.PI / 2, right: Math.PI / 2 }[state.dir] || 0;
    player.rotation.y = facing;
    player.scale.setScalar(1.12);
    playerLabel.position.y = 97;
    animateRig(player, t, walk);
    for (const npc of npcs) {
      let model = npcModels.get(npc.id);
      if (!model) { model = makePerson(npc); scene.add(model); npcModels.set(npc.id, model); }
      const rig = model.userData.rig;
      const dt = Math.max(.001, t - (rig.lastT || t));
      const speed = Math.hypot(npc.x - (rig.prevX ?? npc.x), npc.y - (rig.prevZ ?? npc.y)) / dt;
      rig.prevX = npc.x; rig.prevZ = npc.y; rig.lastT = t;
      rig.walk += (Math.min(1, speed / 4.5) - rig.walk) * .18;
      model.position.set(npc.x, 2 + Math.sin(t * 1.8 + npc.x * .01) * 1.5, npc.y);
      model.rotation.y = npc.x < px ? Math.PI / 2 : -Math.PI / 2;
      animateRig(model, t, rig.walk);
      const relationship = npc.partner ? state.relationships[npc.partner] : null;
      const spirit = !!npc.spirit && !(relationship && relationship.incarnated);
      model.traverse(o => {
        if (o.isMesh && !o.userData.keepAlpha && o.material && o.material.transparent !== undefined && npc.spirit) {
          o.material.transparent = spirit; o.material.opacity = spirit ? .78 : 1;
        }
      });
      const label = model.userData.label;
      model.visible = zoneOf(npc.x, npc.y) === activeZoneId || Math.hypot(npc.x - px, npc.y - pz) < 140;
      if (label) label.visible = model.visible && (npc.partner || Math.hypot(npc.x - px, npc.y - pz) < 570);
    }
    for (const chip of chips) {
      const found = (state.chipsFound || []).includes(chip.userData.index);
      const data = window.StarfallWorldData?.chips?.[chip.userData.index];
      chip.visible = !found && (!data || zoneOf(data.x, data.y) === activeZoneId);
      chip.position.y = 42 + Math.sin(t * 2 + chip.userData.index) * 4;
      chip.rotation.y = t * .7 + chip.userData.index;
    }
    for (const marker of dateMarkers) {
      marker.visible = zoneOf(marker.userData.spot.x, marker.userData.spot.y) === activeZoneId;
      marker.position.y = 3 + Math.sin(t * 1.5 + marker.userData.spot.x) * 2;
      marker.rotation.y = t * .18;
    }
    // A low, angled follow camera keeps world coordinates and collision logic unchanged.
    const cameraDistance = Math.max(500, Math.min(650, 525 + (viewHeight - 600) * .16));
    const target = vec(px, pz, 38);
    camera.position.set(px + 35, cameraDistance * .86, pz + cameraDistance * .82);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // 2v2 Tag-Team: stand Ultima and his partner side-by-side with dual holographic Duel Disks.
    const tagId = window.StarfallWorldData?.tagPartner || '';
    if (tagId) {
      if (!tagModel || tagModel.userData.tagId !== tagId) {
        if (tagModel) scene.remove(tagModel);
        const partnerNpc = (window.StarfallWorldData?.tagPartners || []).find(p => p.id === tagId) || {id:tagId, name:'', color:'#8fd4f2'};
        tagModel = makePerson(partnerNpc); tagModel.userData.tagId = tagId; tagModel.userData.label.visible = false;
        tagDiskB = addMesh(tagModel, new THREE.TorusGeometry(9, 1.1, 6, 18), mat(0x7ce5ff, .25, { emissive: 0x3bc4ee, emissiveIntensity: 1.4 }), -10, 28, 8);
        tagDiskB.rotation.y = Math.PI / 2;
        scene.add(tagModel);
        if (!tagDiskA) {
          tagDiskA = addMesh(player, new THREE.TorusGeometry(9, 1.1, 6, 18), mat(0xeac779, .25, { emissive: 0xd8a44e, emissiveIntensity: 1.3 }), -10, 28, 8);
          tagDiskA.rotation.y = Math.PI / 2;
        }
      }
      tagModel.visible = true; tagDiskA.visible = true;
      tagModel.position.set(px - 34, 2, pz - 6);
      tagModel.rotation.y = facing;
      animateRig(tagModel, t, 0);
      tagDiskA.rotation.z = t * 2.2; tagDiskB.rotation.z = -t * 2.2;
    } else {
      if (tagModel) tagModel.visible = false;
      if (tagDiskA) tagDiskA.visible = false;
    }
    if (sunLight) { sunLight.position.set(px - 420, 850, pz - 300); sunLight.target.position.copy(target); }
    if (t < tagZoomUntil) {
      camera.position.lerp(vec(px + 30, 240, pz + 260), .12);
      camera.lookAt(vec(px - 16, pz - 4, 44));
    }
    if (t < sunsetUntil && cutsceneCamera) {
      const f = Math.max(0, Math.min(1, (sunsetUntil - t) / 6));
      if (cutsceneCamera.dawn) {
        const sunrise = Math.max(0, Math.min(1, (1-f) * 1.35));
        scene.background.setHex(0x101b32).lerp(new THREE.Color(0xf1a36d), sunrise).lerp(new THREE.Color(0x153c48), Math.max(0, sunrise - .55) * 2.2);
      } else scene.background.setHex(0x3a263f).lerp(new THREE.Color(0x153c48), 1 - f);
      if (scene.fog) scene.fog.color.copy(scene.background);
      if (water) water.material.color.setHex(0x174451).lerp(new THREE.Color(cutsceneCamera.dawn ? 0x527d8a : 0x8a554c), cutsceneCamera.dawn ? Math.max(0,1-f)*.45 : f*.65);
      if (sunLight) { sunLight.color.setHex(0xffe3ad).lerp(new THREE.Color(cutsceneCamera.dawn ? 0xffc47b : 0xff975e), cutsceneCamera.dawn ? Math.max(0,1-f) : f); sunLight.intensity = 2.8 + f * .9; }
      camera.position.lerp(cutsceneCamera.pos, .06);
      camera.lookAt(cutsceneCamera.target);
      const bride = cutsceneCamera.bride;
      const bpos = bride ? (npcModels.get(bride)?.position || vec(1180, 954, 2)) : vec(1180, 954, 2);
      player.position.lerp(bpos.clone().add(vec(-10, 0, 0)), .04);
      player.rotation.y = Math.PI;
      animateRig(player, t, 0);
    }
    renderer.render(scene, camera);
  }
  function playSunsetCutscene(bride) {
    if (!renderer || !scene) return;
    cutsceneT = performance.now() / 1000;
    sunsetUntil = cutsceneT + 6;
    cutsceneCamera = { pos: vec(1232, 848, 96), target: vec(1176, 960, 34), bride };
    const partner = npcModels.get(bride);
    if (partner) { partner.position.set(1192, 2, 954); partner.rotation.y = -Math.PI / 2; }
  }
  function playDawnCutscene(partnerId) {
    if (!renderer || !scene) return;
    cutsceneT = performance.now() / 1000;
    sunsetUntil = cutsceneT + 8;
    cutsceneCamera = { pos: vec(1224, 780, 115), target: vec(1180, 1000, 42), bride: partnerId, dawn: true };
    const partner = partnerId ? npcModels.get(partnerId) : null;
    if (partner) { partner.position.set(1192, 2, 954); partner.rotation.y = -Math.PI / 2; }
  }
  function playTagCutIn() { tagZoomUntil = performance.now() / 1000 + 1.3; }
  window.Starfall3D = { init, resize, render, setZone, playTagCutIn, playSunsetCutscene, playDawnCutscene };
})();
