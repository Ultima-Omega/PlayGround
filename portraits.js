/* Procedural 2D canvas character portraits for Starfall Isles.
   Zero external image URLs. Pure presentation: reads only the speaker names and
   dialogue lines already supplied by game.js and never touches game state. */
(() => {
  const EXPRS = ['neutral', 'serious', 'determined', 'surprised', 'smiling', 'emotional'];
  const STYLES = {
    ultima:    {skin:'#e7bf98', hair:'#3a2c26', eye:'#4f8f9b', coat:'#225f68', trim:'#e8c779', style:'spiky', collar:'high', pendant:'puzzle'},
    yugi:      {skin:'#e9c39f', hair:'#2e2a48', eye:'#7b64d6', coat:'#5c4c9a', trim:'#f0d79a', style:'spiky', collar:'jacket', pendant:'puzzle'},
    mira:      {skin:'#ecc6a4', hair:'#8f5f42', eye:'#4d93a5', coat:'#d9966b', trim:'#f5e4c4', style:'long', collar:'scarf', accessory:'compass'},
    ivy:       {skin:'#e8c29d', hair:'#634733', eye:'#5f9462', coat:'#c2a35d', trim:'#4c6f68', style:'bob', collar:'high', accessory:'book'},
    rowan:     {skin:'#e3bc96', hair:'#4a3b31', eye:'#6b9d86', coat:'#5f8674', trim:'#e3d3a8', style:'bob', collar:'high'},
    jax:       {skin:'#ebc49c', hair:'#cf9b4e', eye:'#c2864b', coat:'#c98f51', trim:'#f7e2ad', style:'spiky', collar:'playful'},
    sol:       {skin:'#dfb894', hair:'#8a8a84', eye:'#6b879f', coat:'#6f7c88', trim:'#e4d3aa', style:'short', collar:'cloak', accessory:'lantern'},
    mai:       {skin:'#ecc5a2', hair:'#7b4a3e', eye:'#5486a8', coat:'#c56b7e', trim:'#f0d9a5', style:'ponytail', collar:'wing'},
    tea:       {skin:'#e9c39e', hair:'#5b4638', eye:'#5f9468', coat:'#7ea88e', trim:'#f2e2c6', style:'long', collar:'jacket'},
    joey:      {skin:'#e8bf98', hair:'#d1a65c', eye:'#5c8a4b', coat:'#c98c4e', trim:'#f2e3bd', style:'spiky', collar:'jacket'},
    tristan:   {skin:'#e5bd98', hair:'#4a392f', eye:'#6a533f', coat:'#6d8f80', trim:'#e8d8b6', style:'short', collar:'jacket'},
    whimsy:    {skin:'#f5d7cd', hair:'#f2b0c0', eye:'#d47f9c', coat:'#e5a3b4', trim:'#fff0d6', style:'ribbon', collar:'playful', glow:'#f7c4d1'},
    necrova:   {skin:'#e3d1c6', hair:'#9bbdb4', eye:'#79b8a5', coat:'#587a72', trim:'#dce9df', style:'veil', collar:'cloak'},
    pegasus:   {skin:'#ecc2a6', hair:'#6e4d5e', eye:'#8c5a8a', coat:'#8a6382', trim:'#e9d2a4', style:'short', collar:'high', accessory:'rose'},
    hunter:    {skin:'#d8b7a0', hair:'#41384d', eye:'#9c7bb0', coat:'#494760', trim:'#b8a7c9', style:'hood', collar:'cloak'},
    special:   {skin:'#e8c2ad', hair:'#5b3d55', eye:'#b06080', coat:'#7c4f6f', trim:'#ecd29f', style:'long', collar:'cloak'},
    steward:   {skin:'#e4bc96', hair:'#4c4135', eye:'#8a7652', coat:'#a99063', trim:'#f2e1b6', style:'short', collar:'high'},
    bram:      {skin:'#dfb894', hair:'#6c5742', eye:'#4e8aa4', coat:'#5e899d', trim:'#e8d6b0', style:'short', collar:'cloak'},
    sienna:    {skin:'#ebc4a0', hair:'#a06b49', eye:'#7f9c66', coat:'#b98a63', trim:'#f4e4c4', style:'long', collar:'scarf'},
    kestrel:   {skin:'#e7c09d', hair:'#443652', eye:'#8f70b4', coat:'#84689f', trim:'#e9d4a6', style:'spiky', collar:'jacket'},
    maren:     {skin:'#e2ba96', hair:'#5e5544', eye:'#6d9d84', coat:'#6f8e7b', trim:'#e5d9b6', style:'long', collar:'cloak'},
    orlo:      {skin:'#e6c19e', hair:'#59535f', eye:'#6f7fa8', coat:'#6c6a85', trim:'#e6d6b5', style:'bob', collar:'high', accessory:'book'},
    vesper:    {skin:'#ecc5a2', hair:'#d9c494', eye:'#4f9fb8', coat:'#6c9eb5', trim:'#f2e7c5', style:'long', collar:'cloak'},
    orin:      {skin:'#dfb894', hair:'#8c8578', eye:'#6d8ea4', coat:'#6b7b84', trim:'#e8c779', style:'short', collar:'cloak', accessory:'lantern'},
    voss:      {skin:'#d7b9a2', hair:'#5c5364', eye:'#a66c82', coat:'#4d435b', trim:'#d8ba7a', style:'short', collar:'high'},
    grandpa:   {skin:'#e5c09b', hair:'#c8c2b6', eye:'#6b8a74', coat:'#6d5b4d', trim:'#e8d6ae', style:'short', collar:'jacket'},
    pharaoh:   {skin:'#e6bf9b', hair:'#302b48', eye:'#8e76e0', coat:'#5b4c9a', trim:'#f1d79b', style:'spiky', collar:'high', pendant:'puzzle', glow:'#e5d29a'},
    serpent:   {skin:'#d9c3ad', hair:'#6e6350', eye:'#c29652', coat:'#7d6a4f', trim:'#e8c779', style:'hood', collar:'cloak', glow:'#e8c779'},
    thief:     {skin:'#e3c0a5', hair:'#8a5b4e', eye:'#b07862', coat:'#7e5b6b', trim:'#eed39a', style:'bob', collar:'cloak'},
    eye:       {skin:'#e3cbb6', hair:'#d8d0c2', eye:'#6094a8', coat:'#5c7280', trim:'#eedba8', style:'hood', collar:'cloak', glow:'#dce9f2'},
    justiciar: {skin:'#e2c7ae', hair:'#b7b0a0', eye:'#7b8f6f', coat:'#6e7a62', trim:'#e8d6a0', style:'short', collar:'high'},
    gatekeeper:{skin:'#e5c8ab', hair:'#7d6b54', eye:'#5c8f8c', coat:'#597d78', trim:'#f0d89b', style:'bob', collar:'cloak'},
    scribe:    {skin:'#e4c6ab', hair:'#63606e', eye:'#7a72a8', coat:'#5d5a74', trim:'#e9deb8', style:'long', collar:'high'},
    oracle:    {skin:'#d9d3cb', hair:'#a8c3c8', eye:'#74b5c4', coat:'#4b7280', trim:'#e0e9e6', style:'veil', collar:'cloak', glow:'#b4dde8'},
    tide:      {skin:'#c9d6d2', hair:'#7ba9b0', eye:'#5fb3c6', coat:'#3f6f7d', trim:'#d6ecee', style:'long', collar:'cloak', glow:'#a8d8e2'},
    ember:     {skin:'#d7b7a0', hair:'#6f5a4d', eye:'#d98b4e', coat:'#6b4d42', trim:'#f0c782', style:'short', collar:'cloak', glow:'#e8a45f'},
    choir:     {skin:'#ded9d0', hair:'#9b95a8', eye:'#a992c4', coat:'#615b74', trim:'#e3d6f0', style:'veil', collar:'cloak', glow:'#cbbce0'},
    ledger:    {skin:'#ded3c3', hair:'#7b7a86', eye:'#6f9dad', coat:'#4e6673', trim:'#ecd7a0', style:'long', collar:'high', glow:'#d8e6e8'},
    witness:   {skin:'#d7d4cb', hair:'#89aab0', eye:'#5ca2b8', coat:'#4b7a89', trim:'#e8e2c8', style:'long', collar:'cloak', glow:'#bcdde6'},
    ink:       {skin:'#e3ddd2', hair:'#52596e', eye:'#7e8db8', coat:'#5b647e', trim:'#e8dfc8', style:'bob', collar:'cloak'},
    relics:    {skin:'#e6c9ac', hair:'#d4bd8a', eye:'#c7a463', coat:'#7a6a4e', trim:'#f2dd9f', style:'veil', collar:'cloak', glow:'#f0d89b'},
    rebecca:   {skin:'#ebc5a4', hair:'#7c4f3a', eye:'#5a8fa8', coat:'#4d6d80', trim:'#e8d6ae', style:'bob', collar:'high', accessory:'book'},
    vivian:    {skin:'#e9c39f', hair:'#2d2c3a', eye:'#9a6d88', coat:'#8b4f68', trim:'#f0d79a', style:'long', collar:'high', accessory:'rose'},
    darkmagician girl: {skin:'#f2d5c0', hair:'#62bfb4', eye:'#4f9fb5', coat:'#c56a8f', trim:'#f2d68e', style:'long', collar:'wing', pendant:'puzzle', glow:'#9de2d6'}
  };
  const ALIASES = [
    ['ultima','ultima'], ['yugi','yugi'], ['mira','mira'], ['ivy','ivy'], ['rowan','rowan'],
    ['jax','jax'], ['sol','sol'], ['mai','mai'], ['tea','tea'], ['joey','joey'],
    ['tristan','tristan'], ['whimsy','whimsy'], ['necrova','necrova'], ['pegasus','pegasus'],
    ['steward','steward'], ['bram','bram'], ['sienna','sienna'], ['kestrel','kestrel'],
    ['maren','maren'], ['orlo','orlo'], ['vesper','vesper'], ['orin','orin'], ['voss','voss'],
    ['grandpa','grandpa'], ['pharaoh','pharaoh'], ['serpent','serpent'], ['thief','thief'],
    ['watching eye','eye'], ['justiciar','justiciar'], ['gatekeeper','gatekeeper'],
    ['scribe','scribe'], ['oracle','oracle'], ['unlit tide','tide'], ['drowned witness','witness'],
    ['keeper of embers','ember'], ['hollow choir','choir'], ['ledger-keeper','ledger'],
    ['ink that forgot','ink'], ['first watchman','orin'], ['arcana','special'],
    ['hunter','hunter'], ['seven relics','relics'], ['seven voices','relics'],
    ['rebecca','rebecca'], ['vivian','vivian'], ['dark magician girl','darkmagician girl']
  ];
  const EYE_COLORS = ['#4f8f9b', '#6d7fb8', '#5f9468', '#a8795b', '#8f70b4', '#c08a55'];
  const HAIR_COLORS = ['#3a2c26', '#634733', '#8f5f42', '#4a392f', '#6c5742', '#59535f', '#4d3b31'];
  const COAT_COLORS = ['#225f68', '#5c4c9a', '#6d8f80', '#8a6382', '#a99063', '#6b7b84'];
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    return h;
  }
  function styleFor(name) {
    const lower = String(name || 'Ultima').toLowerCase();
    for (const [needle, key] of ALIASES) if (lower.includes(needle)) return STYLES[key];
    const h = hash(lower), eye = EYE_COLORS[h % EYE_COLORS.length];
    const hair = HAIR_COLORS[(h >> 4) % HAIR_COLORS.length];
    const coat = COAT_COLORS[(h >> 8) % COAT_COLORS.length];
    const styles = ['short', 'bob', 'long', 'spiky', 'ponytail', 'hood'];
    return { skin:'#e8c29f', hair, eye, coat, trim:'#e8d6ae', style:styles[(h >> 12) % styles.length], collar:'jacket', phase:(h % 100) * .08 };
  }
  function expressionFromLine(line) {
    const s = String(line || '');
    if (!s) return 'neutral';
    if (/[!]{2,}|never|no one|cage|freedom|choice|decide|promise|always|must|stand/i.test(s)) return 'determined';
    if (/\?/.test(s) && /what|why|how|who|where|when|really|did|are|is|can/i.test(s)) return 'surprised';
    if (/sorry|gone|lost|grief|afraid|pain|miss|cry|tears|alone|died|drowning|disappointed/i.test(s)) return 'emotional';
    if (/thank|glad|laugh|smile|good|wonderful|yes|happy|home|beautiful|bravo/i.test(s)) return 'smiling';
    if (/danger|shadow|hunter|watch|careful|reasonable|order|lock|voss|dark/i.test(s)) return 'serious';
    if (/[!]/.test(s)) return 'determined';
    if (/[?]/.test(s)) return 'surprised';
    if (/[…]/.test(s)) return 'emotional';
    return 'neutral';
  }
  function rounded(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  }
  function drawHairLock(ctx, x, y, w, h, color, angle = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, h);
    grad.addColorStop(0, color); grad.addColorStop(1, shade(color, -22));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w * .6, h * .55, 0, h); ctx.quadraticCurveTo(w * .6, h * .55, w / 2, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }
  function drawEye(ctx, cx, cy, st, expr, blink, side) {
    const w = 16, h = expr === 'surprised' ? 11 : expr === 'determined' ? 7.5 : 9.5;
    ctx.save(); ctx.translate(cx, cy);
    if (blink > 0) {
      ctx.strokeStyle = '#2b2220'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, 4 * blink, w, 0); ctx.stroke();
      ctx.restore(); return;
    }
    // Sclera
    ctx.fillStyle = '#fbf7ef';
    ctx.beginPath(); ctx.moveTo(-w, 1); ctx.quadraticCurveTo(0, -h * 1.4, w, 1); ctx.quadraticCurveTo(0, h * 1.2, -w, 1); ctx.fill();
    // Iris + pupil + catchlights
    const irisR = expr === 'surprised' ? 8.6 : 7.6;
    const ig = ctx.createRadialGradient(-2, -2, 1, 0, 1, irisR);
    ig.addColorStop(0, '#ffffff'); ig.addColorStop(.25, st.eye); ig.addColorStop(1, shade(st.eye, -58));
    ctx.save(); ctx.beginPath(); ctx.rect(-w, -h * 1.4, w * 2, h * 2.6); ctx.clip();
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 1, irisR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#151a22'; ctx.beginPath(); ctx.arc(0, 1, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-3, -3, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3.5, 4, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Upper lash and wing
    ctx.strokeStyle = '#241d1d'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w - 2, 1); ctx.quadraticCurveTo(0, -h * 1.55, w + 2, expr === 'determined' ? -1 : 1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * (w + 1), 0); ctx.lineTo(side * (w + 5), -3); ctx.stroke();
    ctx.strokeStyle = 'rgba(68,48,42,.5)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-w + 3, 3); ctx.quadraticCurveTo(0, h * 1.1, w - 3, 3); ctx.stroke();
    ctx.restore();
  }
  function drawPortrait(ctx, name, expr, t, phase) {
    const st = styleFor(name), W = 240, H = 300;
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(120, 100, 12, 120, 130, 190);
    bg.addColorStop(0, st.glow ? shade(st.glow, 20) : '#2b4a52');
    bg.addColorStop(.55, '#14252b'); bg.addColorStop(1, '#0a1519');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = .35; ctx.strokeStyle = st.trim; ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const sx = 20 + (i * 47 + phase * 30) % 200, sy = 20 + (i * 71 + Math.sin(t + i) * 8) % 260;
      ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy); ctx.moveTo(sx, sy - 3); ctx.lineTo(sx, sy + 3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const breath = Math.sin(t * 1.7 + phase) * 1.8;
    ctx.translate(0, breath);
    // Back hair silhouette
    ctx.fillStyle = shade(st.hair, -18);
    ctx.beginPath(); ctx.ellipse(120, 128, st.style === 'long' || st.style === 'veil' ? 66 : 56, st.style === 'long' ? 94 : 72, 0, 0, Math.PI * 2); ctx.fill();
    if (st.style === 'ponytail' || st.style === 'ribbon') {
      drawHairLock(ctx, 172, 108, 28, 110, st.hair, -.25);
      if (st.style === 'ribbon') { ctx.fillStyle = st.trim; ctx.beginPath(); ctx.arc(174, 108, 8, 0, Math.PI * 2); ctx.fill(); }
    }
    // Shoulders and coat
    const cg = ctx.createLinearGradient(50, 210, 190, 300);
    cg.addColorStop(0, st.coat); cg.addColorStop(1, shade(st.coat, -34));
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(28, 300); ctx.quadraticCurveTo(42, 224, 88, 214); ctx.lineTo(152, 214); ctx.quadraticCurveTo(198, 224, 212, 300); ctx.closePath(); ctx.fill();
    // Collar and lapels
    ctx.fillStyle = shade(st.coat, 18);
    if (st.collar === 'high') {
      ctx.beginPath(); ctx.moveTo(80, 220); ctx.lineTo(88, 178); ctx.lineTo(106, 214); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(160, 220); ctx.lineTo(152, 178); ctx.lineTo(134, 214); ctx.closePath(); ctx.fill();
    } else if (st.collar === 'cloak') {
      ctx.beginPath(); ctx.moveTo(40, 300); ctx.quadraticCurveTo(62, 220, 96, 212); ctx.lineTo(120, 246); ctx.lineTo(144, 212); ctx.quadraticCurveTo(178, 220, 200, 300); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = st.trim; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(86, 216); ctx.lineTo(108, 252); ctx.lineTo(120, 238); ctx.lineTo(132, 252); ctx.lineTo(154, 216); ctx.stroke();
    ctx.fillStyle = st.trim;
    ctx.beginPath(); ctx.moveTo(108, 252); ctx.lineTo(120, 296); ctx.lineTo(132, 252); ctx.lineTo(120, 240); ctx.closePath(); ctx.fill();
    // Neck and shading
    ctx.fillStyle = shade(st.skin, -18); rounded(ctx, 106, 186, 28, 38, 10); ctx.fill();
    ctx.fillStyle = st.skin; rounded(ctx, 109, 186, 22, 34, 9); ctx.fill();
    // Ears
    ctx.fillStyle = shade(st.skin, -10);
    ctx.beginPath(); ctx.ellipse(71, 136, 8, 13, -.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(169, 136, 8, 13, .15, 0, Math.PI * 2); ctx.fill();
    // Face with shaded skin gradient
    const fg = ctx.createRadialGradient(104, 105, 10, 120, 140, 74);
    fg.addColorStop(0, shade(st.skin, 24)); fg.addColorStop(.65, st.skin); fg.addColorStop(1, shade(st.skin, -32));
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(76, 112); ctx.quadraticCurveTo(76, 66, 120, 64); ctx.quadraticCurveTo(164, 66, 164, 112);
    ctx.quadraticCurveTo(164, 166, 134, 190); ctx.quadraticCurveTo(120, 197, 106, 190); ctx.quadraticCurveTo(76, 166, 76, 112); ctx.fill();
    // Cheek warmth and chin shading
    for (const cx of [92, 148]) {
      const blush = ctx.createRadialGradient(cx, 152, 2, cx, 152, 18);
      blush.addColorStop(0, expr === 'emotional' ? 'rgba(216,120,120,.34)' : 'rgba(216,128,116,.2)');
      blush.addColorStop(1, 'rgba(216,128,116,0)');
      ctx.fillStyle = blush; ctx.beginPath(); ctx.arc(cx, 152, 18, 0, Math.PI * 2); ctx.fill();
    }
    // Eyebrows shaped by expression
    ctx.strokeStyle = shade(st.hair, -14); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const bx = 120 + s * 25;
      let inner = expr === 'determined' ? -5 : expr === 'emotional' ? 5 : expr === 'serious' ? 0 : -2;
      ctx.beginPath(); ctx.moveTo(bx - s * 13, 110 + inner); ctx.quadraticCurveTo(bx, 104 + inner * .4, bx + s * 13, 109 - inner * .4); ctx.stroke();
    }
    // Blink timing
    const cycle = (t + phase) % 4.3;
    const blink = cycle < .14 ? Math.sin(cycle / .14 * Math.PI) : 0;
    drawEye(ctx, 99, 130, st, expr, blink, -1);
    drawEye(ctx, 141, 130, st, expr, blink, 1);
    // Nose shading and mouth
    const ns = ctx.createLinearGradient(120, 130, 128, 158);
    ns.addColorStop(0, 'rgba(255,248,232,.32)'); ns.addColorStop(1, 'rgba(120,74,56,.34)');
    ctx.fillStyle = ns; ctx.beginPath(); ctx.moveTo(120, 132); ctx.lineTo(127, 156); ctx.lineTo(114, 156); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(108,64,50,.42)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(115, 157); ctx.quadraticCurveTo(120, 160, 126, 157); ctx.stroke();
    ctx.strokeStyle = '#7c4440'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
    if (expr === 'smiling') { ctx.moveTo(106, 172); ctx.quadraticCurveTo(120, 184, 134, 172); }
    else if (expr === 'surprised') { ctx.ellipse(120, 174, 5, 7, 0, 0, Math.PI * 2); ctx.fillStyle = '#8a4b47'; ctx.fill(); }
    else if (expr === 'determined') { ctx.moveTo(108, 175); ctx.quadraticCurveTo(120, 179, 132, 172); }
    else if (expr === 'emotional') { ctx.moveTo(109, 178); ctx.quadraticCurveTo(120, 171, 131, 178); }
    else if (expr === 'serious') { ctx.moveTo(109, 175); ctx.lineTo(131, 175); }
    else { ctx.moveTo(110, 174); ctx.quadraticCurveTo(120, 178, 130, 174); }
    ctx.stroke();
    if (expr === 'emotional') {
      ctx.fillStyle = 'rgba(170,220,240,.7)'; ctx.beginPath(); ctx.ellipse(133, 143, 2.2, 4.2, .2, 0, Math.PI * 2); ctx.fill();
    }
    // Front hair: crown, bangs, side locks
    ctx.fillStyle = st.hair;
    ctx.beginPath(); ctx.moveTo(72, 112); ctx.quadraticCurveTo(72, 58, 120, 56); ctx.quadraticCurveTo(168, 58, 168, 112);
    ctx.quadraticCurveTo(154, 86, 138, 88); ctx.quadraticCurveTo(120, 100, 102, 88); ctx.quadraticCurveTo(86, 86, 72, 112); ctx.fill();
    const bangs = st.style === 'spiky' ? [-34, -14, 4, 24] : [-30, -10, 10, 30];
    bangs.forEach((bx, i) => drawHairLock(ctx, 120 + bx, 78 + Math.abs(bx) * .12, st.style === 'spiky' ? 19 : 16, st.style === 'spiky' ? 44 - i * 3 : 40, i % 2 ? shade(st.hair, 14) : st.hair, bx * .008));
    for (const s of [-1, 1]) {
      drawHairLock(ctx, 120 + s * 48, 104, 17, st.style === 'long' || st.style === 'veil' ? 108 : 62, st.hair, s * .08);
      ctx.strokeStyle = 'rgba(255,245,220,.12)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(120 + s * 36, 72); ctx.quadraticCurveTo(120 + s * 45, 100, 120 + s * 48, 130); ctx.stroke();
    }
    if (st.style === 'hood') {
      ctx.strokeStyle = shade(st.coat, 8); ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(120, 126, 60, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    }
    if (st.style === 'veil') {
      ctx.fillStyle = 'rgba(220,232,224,.24)';
      ctx.beginPath(); ctx.moveTo(72, 96); ctx.quadraticCurveTo(64, 170, 76, 212); ctx.lineTo(164, 212); ctx.quadraticCurveTo(176, 170, 168, 96); ctx.quadraticCurveTo(120, 64, 72, 96); ctx.fill();
    }
    // Accessories
    if (st.pendant === 'puzzle') {
      ctx.strokeStyle = st.trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(108, 220); ctx.lineTo(120, 248); ctx.lineTo(132, 220); ctx.stroke();
      ctx.fillStyle = '#e8c86f'; ctx.beginPath(); ctx.arc(120, 250, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5d2e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(116, 247); ctx.lineTo(124, 253); ctx.moveTo(124, 247); ctx.lineTo(116, 253); ctx.stroke();
    } else if (st.accessory === 'compass') {
      ctx.fillStyle = st.trim; ctx.beginPath(); ctx.arc(96, 262, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5e4a36'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(96, 256); ctx.lineTo(99, 262); ctx.lineTo(96, 268); ctx.lineTo(93, 262); ctx.closePath(); ctx.stroke();
    } else if (st.accessory === 'lantern') {
      ctx.fillStyle = '#ffd68a'; rounded(ctx, 164, 226, 18, 24, 4); ctx.fill();
      ctx.strokeStyle = '#4a392b'; ctx.lineWidth = 2; ctx.strokeRect(164, 226, 18, 24);
    } else if (st.accessory === 'rose') {
      ctx.fillStyle = '#c85b78'; ctx.beginPath(); ctx.arc(150, 244, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8c3c53'; ctx.beginPath(); ctx.arc(150, 244, 3, 0, Math.PI * 2); ctx.fill();
    } else if (st.accessory === 'book') {
      ctx.fillStyle = st.trim; rounded(ctx, 158, 242, 26, 32, 3); ctx.fill();
      ctx.strokeStyle = '#5a4633'; ctx.lineWidth = 2; ctx.strokeRect(158, 242, 26, 32);
    }
    ctx.restore();
    // Frame vignette
    const vig = ctx.createLinearGradient(0, 210, 0, 300);
    vig.addColorStop(0, 'rgba(7,16,18,0)'); vig.addColorStop(1, 'rgba(7,16,18,.6)');
    ctx.fillStyle = vig; ctx.fillRect(0, 210, W, 90);
  }

  let activeHost = null, raf = 0, frames = [], cycle = null;
  function unmount() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; activeHost = null; frames = []; cycle = null;
  }
  function setActive(name, expr) {
    for (const f of frames) {
      const on = f.name.toLowerCase() === String(name || '').toLowerCase();
      f.el.classList.toggle('active', on);
      f.expr = on ? (expr || f.expr) : 'neutral';
    }
  }
  function mount(host) {
    unmount();
    const panel = host.querySelector('[data-portraits]');
    if (!panel) return;
    const speakers = (panel.getAttribute('data-speakers') || '').split('|').filter(Boolean).slice(0, 3);
    if (!speakers.length) return;
    let lines = null;
    try { lines = JSON.parse(panel.getAttribute('data-lines') || 'null'); } catch {}
    const start = performance.now() / 1000;
    frames = speakers.map((name, i) => {
      const frame = document.createElement('div');
      frame.className = 'portrait-frame';
      const canvas = document.createElement('canvas');
      canvas.width = 240; canvas.height = 300;
      canvas.setAttribute('aria-label', `${name} portrait`);
      const label = document.createElement('span'); label.className = 'portrait-name'; label.textContent = name;
      frame.append(canvas, label); panel.appendChild(frame);
      const st = styleFor(name);
      return { name, el: frame, ctx: canvas.getContext('2d'), phase: (st.phase || i * 1.7) + i * .6, expr: 'neutral' };
    });
    activeHost = host;
    const initialActive = panel.getAttribute('data-active') || speakers[0];
    if (lines && lines.length) {
      let idx = 0;
      const applyLine = () => {
        const [who, text] = lines[idx % lines.length];
        const match = frames.find(f => f.name.toLowerCase() === String(who).toLowerCase());
        setActive(match ? match.name : initialActive, expressionFromLine(text));
        idx++;
      };
      applyLine();
      cycle = setInterval(applyLine, 3200);
    } else {
      const note = panel.getAttribute('data-note') || '';
      setActive(initialActive, expressionFromLine(note));
    }
    const tick = () => {
      if (!activeHost || !activeHost.isConnected) { unmount(); return; }
      const t = performance.now() / 1000 - start;
      for (const f of frames) drawPortrait(f.ctx, f.name, f.expr, t, f.phase);
      raf = requestAnimationFrame(tick);
    };
    tick();
  }
  window.StarfallPortraits = { mount, unmount, expressionFromLine, styleFor };
})();
