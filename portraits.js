/* Procedural anime/JRPG bust-up portraits for Starfall Isles.
   100% HTML5 Canvas, zero external assets. Pure presentation: reads only speaker
   names, dialogue lines, and wardrobe attributes passed in by game.js; never
   mutates game state. */
(() => {
  const EXPRS = ['neutral', 'serious', 'determined', 'surprised', 'smiling', 'emotional', 'angry'];
  const W = 240, H = 300, SCALE = 400 / 240;
  const INK = '#1a1524';

  // Each entry is a complete visual signature: skin, hair layers, iris, outfit,
  // hair silhouette, collar, and personal accessories.
  const STYLES = {
    ultima:    {skin:'#eac4a0', hair:'#262946', hair2:'#c6d2e4', hair3:'#4a4e7a', eye:'#48a0b4', coat:'#275f68', trim:'#e5c777', style:'ultima', collar:'high', pendant:'puzzle', glow:'#57c7cc'},
    yugi:      {skin:'#ecc6a2', hair:'#25233b', hair2:'#b83a6a', hair3:'#eac363', eye:'#7b64d6', coat:'#3b355e', trim:'#d8e2ec', style:'yugi', collar:'jacket', pendant:'puzzle', glow:'#a58af2'},
    mai:       {skin:'#f0c9a6', hair:'#e3c169', hair2:'#f8e3a8', hair3:'#b78b3e', eye:'#8c56c4', coat:'#c56b7e', trim:'#f0d9a5', style:'swept', collar:'wing', glow:'#f2c96e'},
    tea:       {skin:'#ecc4a0', hair:'#9c543a', hair2:'#c98562', hair3:'#6d3828', eye:'#5f9468', coat:'#7ea88e', trim:'#f2e2c6', style:'bob', collar:'jacket', glow:'#8fc9a1'},
    serenity:  {skin:'#f1d0b3', hair:'#353b56', hair2:'#687397', hair3:'#22263c', eye:'#c48b6a', coat:'#b5c6d8', trim:'#f3e5c8', style:'long', collar:'scarf', glow:'#a8c8e6'},
    ishizu:    {skin:'#e4bd9a', hair:'#292434', hair2:'#554763', hair3:'#1b1825', eye:'#c9a354', coat:'#ece0c4', trim:'#e0b95d', style:'long', collar:'royal', pendant:'necklace', headdress:true, glow:'#e8c779'},
    rebecca:   {skin:'#efc9a9', hair:'#7c4f3a', hair2:'#ab7556', hair3:'#563426', eye:'#5a8fa8', coat:'#4d6d80', trim:'#e8d6ae', style:'bob', collar:'high', accessory:'book', glasses:true, glow:'#8bc1d6'},
    vivian:    {skin:'#ecc6a2', hair:'#2d2c3a', hair2:'#57546e', hair3:'#1d1c27', eye:'#9a6d88', coat:'#8b4f68', trim:'#f0d79a', style:'long', collar:'high', accessory:'rose', glow:'#d99ab6'},
    darkmagician: {skin:'#f5d7c2', hair:'#62bfb4', hair2:'#a8ece1', hair3:'#348a84', eye:'#3cae87', coat:'#c56a8f', trim:'#f2d68e', style:'long', collar:'wing', hat:'wizard', glow:'#9de2d6'},
    mira:      {skin:'#efc9a7', hair:'#8f5f42', hair2:'#bd8b6a', hair3:'#61402c', eye:'#4d93a5', coat:'#d9966b', trim:'#f5e4c4', style:'long', collar:'scarf', accessory:'compass', glow:'#7cc4d1'},
    ivy:       {skin:'#ebc5a0', hair:'#634733', hair2:'#916e50', hair3:'#422f22', eye:'#5f9462', coat:'#c2a35d', trim:'#4c6f68', style:'bob', collar:'high', accessory:'book', glow:'#8fc28c'},
    rowan:     {skin:'#e6bf99', hair:'#4a3b31', hair2:'#6d5849', hair3:'#30251f', eye:'#6b9d86', coat:'#5f8674', trim:'#e3d3a8', style:'bob', collar:'high', glow:'#8dbda8'},
    jax:       {skin:'#eec8a0', hair:'#cf9b4e', hair2:'#f2cc84', hair3:'#9d6f32', eye:'#c2864b', coat:'#c98f51', trim:'#f7e2ad', style:'spiky', collar:'playful', glow:'#f0c078'},
    sol:       {skin:'#e2bb97', hair:'#8a8a84', hair2:'#c4c4bd', hair3:'#5e5e59', eye:'#6b879f', coat:'#6f7c88', trim:'#e4d3aa', style:'short', collar:'cloak', accessory:'lantern', glow:'#a6c4d6'},
    joey:      {skin:'#ebc29c', hair:'#d1a65c', hair2:'#f4d38e', hair3:'#9e7738', eye:'#5c8a4b', coat:'#c98c4e', trim:'#f2e3bd', style:'spiky', collar:'jacket', glow:'#e8b96f'},
    tristan:   {skin:'#e8c09b', hair:'#4a392f', hair2:'#705747', hair3:'#30251e', eye:'#6a533f', coat:'#6d8f80', trim:'#e8d8b6', style:'short', collar:'jacket', glow:'#8eb9a7'},
    whimsy:    {skin:'#f7d9cf', hair:'#f2b0c0', hair2:'#ffd9e2', hair3:'#c88499', eye:'#d47f9c', coat:'#e5a3b4', trim:'#fff0d6', style:'ribbon', collar:'playful', glow:'#f7c4d1'},
    necrova:   {skin:'#e6d5ca', hair:'#9bbdb4', hair2:'#cde4dc', hair3:'#6a8b82', eye:'#79b8a5', coat:'#587a72', trim:'#dce9df', style:'veil', collar:'cloak', glow:'#b4e0d1'},
    pegasus:   {skin:'#efc6aa', hair:'#6e4d5e', hair2:'#9d7488', hair3:'#4a3240', eye:'#8c5a8a', coat:'#8a6382', trim:'#e9d2a4', style:'short', collar:'high', accessory:'rose', glow:'#d8a4d0'},
    hunter:    {skin:'#dbbaa3', hair:'#41384d', hair2:'#6a5c7d', hair3:'#292334', eye:'#9c7bb0', coat:'#494760', trim:'#b8a7c9', style:'hood', collar:'cloak', glow:'#a88ec4'},
    special:   {skin:'#ebc5b0', hair:'#5b3d55', hair2:'#8b6284', hair3:'#3b2737', eye:'#b06080', coat:'#7c4f6f', trim:'#ecd29f', style:'long', collar:'cloak', glow:'#e0a0bc'},
    steward:   {skin:'#e7c09a', hair:'#4c4135', hair2:'#776755', hair3:'#332a22', eye:'#8a7652', coat:'#a99063', trim:'#f2e1b6', style:'short', collar:'high', glow:'#e8cf94'},
    bram:      {skin:'#e2bc99', hair:'#6c5742', hair2:'#967c61', hair3:'#493a2c', eye:'#4e8aa4', coat:'#5e899d', trim:'#e8d6b0', style:'short', collar:'cloak', glow:'#8ebcd0'},
    sienna:    {skin:'#eec8a4', hair:'#a06b49', hair2:'#c99672', hair3:'#724831', eye:'#7f9c66', coat:'#b98a63', trim:'#f4e4c4', style:'long', collar:'scarf', glow:'#dfb184'},
    kestrel:   {skin:'#eac4a0', hair:'#443652', hair2:'#6b5780', hair3:'#2c2336', eye:'#8f70b4', coat:'#84689f', trim:'#e9d4a6', style:'spiky', collar:'jacket', glow:'#b399d4'},
    maren:     {skin:'#e5bd9b', hair:'#5e5544', hair2:'#8a7f68', hair3:'#3e372b', eye:'#6d9d84', coat:'#6f8e7b', trim:'#e5d9b6', style:'long', collar:'cloak', glow:'#9bc4ad'},
    orlo:      {skin:'#e9c4a1', hair:'#59535f', hair2:'#847d8c', hair3:'#3b3640', eye:'#6f7fa8', coat:'#6c6a85', trim:'#e6d6b5', style:'bob', collar:'high', accessory:'book', glow:'#a4aed0'},
    vesper:    {skin:'#eec8a5', hair:'#d9c494', hair2:'#f5e7c2', hair3:'#a89162', eye:'#4f9fb8', coat:'#6c9eb5', trim:'#f2e7c5', style:'long', collar:'cloak', glow:'#a9d9e8'},
    orin:      {skin:'#e2bb97', hair:'#8c8578', hair2:'#bab2a3', hair3:'#5e5950', eye:'#6d8ea4', coat:'#6b7b84', trim:'#e8c779', style:'short', collar:'cloak', accessory:'lantern', glow:'#b0cbcf'},
    voss:      {skin:'#dabca5', hair:'#5c5364', hair2:'#84778c', hair3:'#3b3442', eye:'#a66c82', coat:'#4d435b', trim:'#d8ba7a', style:'short', collar:'high', glow:'#b88fa2'},
    grandpa:   {skin:'#e8c3a0', hair:'#c8c2b6', hair2:'#eae5da', hair3:'#948d82', eye:'#6b8a74', coat:'#6d5b4d', trim:'#e8d6ae', style:'short', collar:'jacket', glow:'#d4c6a6'},
    pharaoh:   {skin:'#e9c39f', hair:'#302b48', hair2:'#b83a6a', hair3:'#eac363', eye:'#8e76e0', coat:'#5b4c9a', trim:'#f1d79b', style:'yugi', collar:'royal', pendant:'puzzle', headdress:true, glow:'#e5d29a'},
    serpent:   {skin:'#dcc5ae', hair:'#6e6350', hair2:'#9b8d74', hair3:'#483f33', eye:'#c29652', coat:'#7d6a4f', trim:'#e8c779', style:'hood', collar:'cloak', glow:'#e8c779'},
    thief:     {skin:'#e6c3a8', hair:'#8a5b4e', hair2:'#b88373', hair3:'#5d3c33', eye:'#b07862', coat:'#7e5b6b', trim:'#eed39a', style:'bob', collar:'cloak', glow:'#d99e92'},
    eye:       {skin:'#e6cfba', hair:'#d8d0c2', hair2:'#f2ece0', hair3:'#a9a094', eye:'#6094a8', coat:'#5c7280', trim:'#eedba8', style:'hood', collar:'cloak', glow:'#dce9f2'},
    justiciar: {skin:'#e5c9b1', hair:'#b7b0a0', hair2:'#dcd6c8', hair3:'#878073', eye:'#7b8f6f', coat:'#6e7a62', trim:'#e8d6a0', style:'short', collar:'high', glow:'#d8d6ae'},
    gatekeeper:{skin:'#e8cbb0', hair:'#7d6b54', hair2:'#a89275', hair3:'#554737', eye:'#5c8f8c', coat:'#597d78', trim:'#f0d89b', style:'bob', collar:'cloak', glow:'#a5cfc7'},
    scribe:    {skin:'#e7c9ae', hair:'#63606e', hair2:'#8d899a', hair3:'#41404b', eye:'#7a72a8', coat:'#5d5a74', trim:'#e9deb8', style:'long', collar:'high', glow:'#b2a9d8'},
    oracle:    {skin:'#dcd6ce', hair:'#a8c3c8', hair2:'#d7e8eb', hair3:'#76949b', eye:'#74b5c4', coat:'#4b7280', trim:'#e0e9e6', style:'veil', collar:'cloak', glow:'#b4dde8'},
    tide:      {skin:'#ccd9d5', hair:'#7ba9b0', hair2:'#b2d5d9', hair3:'#527b84', eye:'#5fb3c6', coat:'#3f6f7d', trim:'#d6ecee', style:'long', collar:'cloak', glow:'#a8d8e2'},
    ember:     {skin:'#dabaa3', hair:'#6f5a4d', hair2:'#a08472', hair3:'#493a31', eye:'#d98b4e', coat:'#6b4d42', trim:'#f0c782', style:'short', collar:'cloak', glow:'#e8a45f'},
    choir:     {skin:'#e1dcd3', hair:'#9b95a8', hair2:'#c7c2d3', hair3:'#6e697c', eye:'#a992c4', coat:'#615b74', trim:'#e3d6f0', style:'veil', collar:'cloak', glow:'#cbbce0'},
    ledger:    {skin:'#e1d6c6', hair:'#7b7a86', hair2:'#aaa9b4', hair3:'#54535e', eye:'#6f9dad', coat:'#4e6673', trim:'#ecd7a0', style:'long', collar:'high', glow:'#d8e6e8'},
    witness:   {skin:'#dad7ce', hair:'#89aab0', hair2:'#bdd6da', hair3:'#5f7f86', eye:'#5ca2b8', coat:'#4b7a89', trim:'#e8e2c8', style:'long', collar:'cloak', glow:'#bcdde6'},
    ink:       {skin:'#e6e0d5', hair:'#52596e', hair2:'#7e869c', hair3:'#363b4d', eye:'#7e8db8', coat:'#5b647e', trim:'#e8dfc8', style:'bob', collar:'cloak', glow:'#b0bcd8'},
    relics:    {skin:'#e9ccaf', hair:'#d4bd8a', hair2:'#f2e0b5', hair3:'#9e8860', eye:'#c7a463', coat:'#7a6a4e', trim:'#f2dd9f', style:'veil', collar:'cloak', glow:'#f0d89b'},
    kaiba:     {skin:'#eec9a8', hair:'#3a4e6b', hair2:'#6e8db4', hair3:'#253347', eye:'#4e9be0', coat:'#eef4f8', trim:'#3c9be0', style:'ultima', collar:'high', glow:'#7cc4ff'},
    mokuba:    {skin:'#f2d0b2', hair:'#4b5f7c', hair2:'#8aa7c9', hair3:'#2c3b52', eye:'#62b3e6', coat:'#d9ecf8', trim:'#4ca8e6', style:'spiky', collar:'jacket', glow:'#90d4f2'}
  };

  // Wardrobe palettes mirror game.js OUTFIT_CATALOG by ID.
  const OUTFITS = {
    crescentInitiate:     {coat:'#275f68', trim:'#e5c777', collar:'high'},
    harborCasual:         {coat:'#35636d', trim:'#e8b965', collar:'open', inner:'#eadbc2'},
    battleCityVest:       {coat:'#21354b', trim:'#b8cbd7', collar:'vest', inner:'#d9c3a5'},
    academyRedBlazer:     {coat:'#8d283c', trim:'#e4c878', collar:'blazer'},
    academyYellowBlazer:  {coat:'#bd9633', trim:'#fff0a0', collar:'blazer'},
    academyBlueCoat:      {coat:'#243d68', trim:'#dce8f1', collar:'high'},
    harborChampionLongcoat:{coat:'#d9e0df', trim:'#b5c3cb', collar:'longcoat'},
    virtualCyberArmor:    {coat:'#182d3c', trim:'#47e7fa', collar:'armor', glow:'#47e7fa'},
    dragonHunterLeather:  {coat:'#592c32', trim:'#de634f', collar:'scaled'},
    shadowAbyssalCloak:   {coat:'#211b2d', trim:'#b65bea', collar:'cloak', glow:'#b65bea'},
    millenniumPriestRobes:{coat:'#eee6d2', trim:'#d3ad56', collar:'robes'},
    pharaohCeremonialRegalia:{coat:'#594078', trim:'#e8c95c', collar:'cape'},
    harborWeddingTuxedo:  {coat:'#20242b', trim:'#e6c775', collar:'tuxedo', rose:true},
    starfallSovereignArmor:{coat:'#c2b675', trim:'#f7eece', collar:'armor', glow:'#ffe68f'}
  };
  const YUGI_STYLES = {
    classic:{coat:'#3b355e', trim:'#d8e2ec', collar:'jacket'},
    pharaoh:{coat:'#594078', trim:'#e8c95c', collar:'royal'},
    casual: {coat:'#35636d', trim:'#e8b965', collar:'open', inner:'#e6d5b8'}
  };
  const WIFE_STYLES = {
    classic:{collar:null},
    evening:{coat:'#8d3c5c', trim:'#f3d8a4', collar:'dress', glow:'#e79bb8'},
    ceremonial:{coat:'#eee5d0', trim:'#dfb95e', collar:'robes', glow:'#f0d89b'}
  };
  const ALIASES = [
    ['dark magician girl','darkmagician'], ['seto kaiba','kaiba'], ['mokuba','mokuba'], ['yugi muto','yugi'], ['mai valentine','mai'],
    ['tea gardner','tea'], ['serenity','serenity'], ['ishizu','ishizu'], ['rebecca','rebecca'],
    ['vivian','vivian'], ['ultima','ultima'], ['pharaoh','pharaoh'], ['joey wheeler','joey'],
    ['tristan','tristan'], ['pegasus','pegasus'], ['mira','mira'], ['ivy','ivy'], ['rowan','rowan'],
    ['jax','jax'], ['sol','sol'], ['joey','joey'], ['whimsy','whimsy'], ['necrova','necrova'],
    ['steward','steward'], ['bram','bram'], ['sienna','sienna'], ['kestrel','kestrel'],
    ['maren','maren'], ['orlo','orlo'], ['vesper','vesper'], ['orin','orin'], ['voss','voss'],
    ['grandpa','grandpa'], ['solomon','grandpa'], ['serpent','serpent'], ['thief','thief'],
    ['watching eye','eye'], ['justiciar','justiciar'], ['gatekeeper','gatekeeper'],
    ['scribe','scribe'], ['oracle','oracle'], ['unlit tide','tide'], ['drowned witness','witness'],
    ['keeper of embers','ember'], ['hollow choir','choir'], ['ledger-keeper','ledger'],
    ['ink that forgot','ink'], ['first watchman','orin'], ['arcana','special'],
    ['hunter','hunter'], ['seven relics','relics'], ['seven voices','relics']
  ];
  const EYE_COLORS = ['#4f8f9b', '#6d7fb8', '#5f9468', '#a8795b', '#8f70b4', '#c08a55'];
  const HAIR_COLORS = ['#3a2c26', '#634733', '#8f5f42', '#4a392f', '#6c5742', '#59535f', '#4d3b31'];
  const COAT_COLORS = ['#225f68', '#5c4c9a', '#6d8f80', '#8a6382', '#a99063', '#6b7b84'];
  const MOOD_GLOW = {
    neutral:'#57c7cc', serious:'#7ea8c4', determined:'#edc976',
    surprised:'#b296ea', smiling:'#f2cf86', emotional:'#e59ab6', angry:'#e0666e'
  };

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
    return {skin:'#eac4a0', hair, hair2:shade(hair, 34), hair3:shade(hair, -34), eye,
      coat, trim:'#e8d6ae', style:styles[(h >> 12) % styles.length], collar:'jacket',
      glow:'#8fc9c8', phase:(h % 100) * .08};
  }
  function expressionFromLine(line) {
    const s = String(line || '');
    if (!s) return 'neutral';
    if (/hate|damn|cruel|shut up|never forgive|liar|furious|angry|disgust/i.test(s)) return 'angry';
    if (/[!]{2,}|never|no one|cage|freedom|choice|decide|promise|always|must|stand/i.test(s)) return 'determined';
    if (/\?/.test(s) && /what|why|how|who|where|when|really|did|are|is|can/i.test(s)) return 'surprised';
    if (/sorry|gone|lost|grief|afraid|pain|miss|cry|tears|alone|died|drowning|disappointed|blush|love you/i.test(s)) return 'emotional';
    if (/thank|glad|laugh|smile|good|wonderful|yes|happy|home|beautiful|bravo/i.test(s)) return 'smiling';
    if (/danger|shadow|hunter|watch|careful|reasonable|order|lock|voss|dark/i.test(s)) return 'serious';
    if (/[!]/.test(s)) return 'determined';
    if (/[?]/.test(s)) return 'surprised';
    if (/[…]/.test(s)) return 'emotional';
    return 'neutral';
  }
  function hexNum(hex) {
    if (hex.startsWith('#')) return parseInt(hex.slice(1), 16);
    const m = hex.match(/\d+/g); return m ? (Number(m[0]) << 16) | (Number(m[1]) << 8) | Number(m[2]) : 0x888888;
  }
  function shade(hex, amt) {
    const n = hexNum(hex);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }
  function mix(a, b, t) {
    const x = hexNum(a), y = hexNum(b);
    const r = Math.round(((x >> 16) & 255) * (1 - t) + ((y >> 16) & 255) * t);
    const g = Math.round(((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t);
    const bl = Math.round((x & 255) * (1 - t) + (y & 255) * t);
    return `rgb(${r},${g},${bl})`;
  }
  function rgba(hex, a) {
    const n = hexNum(hex);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function inkStroke(ctx, width = 2.3, alpha = .92) {
    ctx.strokeStyle = alpha >= 1 ? INK : `rgba(26,21,36,${alpha})`;
    ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  }
  function path(ctx, pts, close = true) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
  }
  function lock(ctx, x, y, w, h, color, edgeColor, angle = 0, curve = .24) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, h);
    g.addColorStop(0, shade(color, 16)); g.addColorStop(.55, color); g.addColorStop(1, shade(color, -28));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0);
    ctx.quadraticCurveTo(-w * (.5 + curve), h * .55, -w * .16, h);
    ctx.lineTo(0, h * .92); ctx.lineTo(w * .06, h);
    ctx.quadraticCurveTo(w * (.5 + curve), h * .45, w / 2, 0);
    ctx.closePath(); ctx.fill();
    inkStroke(ctx, 1.5, .85);
    // Glossy cel highlight streak along the lit edge.
    ctx.strokeStyle = edgeColor; ctx.globalAlpha = .52; ctx.lineWidth = Math.max(1, w * .1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * .22, h * .12); ctx.quadraticCurveTo(-w * .3, h * .45, -w * .12, h * .72); ctx.stroke();
    ctx.restore();
  }
  function eye(ctx, cx, cy, st, expr, blink, side) {
    const w = expr === 'surprised' ? 15 : expr === 'determined' || expr === 'angry' ? 16.5 : 15;
    const h = expr === 'surprised' ? 10.5 : expr === 'determined' || expr === 'angry' ? 7 : expr === 'emotional' ? 8.5 : 9;
    const tilt = (expr === 'determined' || expr === 'angry' ? -2.6 : expr === 'emotional' ? 1.5 : -.6) * side;
    ctx.save(); ctx.translate(cx, cy);
    if (blink > 0) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w, 1); ctx.quadraticCurveTo(0, 5 * blink, w, 1); ctx.stroke();
      ctx.restore(); return;
    }
    // Crisp sclera with upper shadow band.
    ctx.fillStyle = '#fbf8f2';
    ctx.beginPath(); ctx.moveTo(-w, 1 + tilt); ctx.quadraticCurveTo(0, -h * 1.35 - tilt, w, 1 - tilt);
    ctx.quadraticCurveTo(0, h * 1.25, -w, 1 + tilt); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(78,66,92,.18)'; ctx.fillRect(-w, -h * 1.5, w * 2, h * .55);
    // Multi-layer iris gradient: dark rim, rich midtone, luminous lower crescent.
    const r = expr === 'surprised' ? 8.2 : 7.4;
    const ig = ctx.createLinearGradient(0, -r, 0, r);
    ig.addColorStop(0, shade(st.eye, -62)); ig.addColorStop(.38, st.eye);
    ig.addColorStop(.78, mix(st.eye, '#ffffff', .32)); ig.addColorStop(1, shade(st.eye, 34));
    ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(0, 1, r * .82, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(st.eye, -78); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(20,18,34,.55)'; ctx.beginPath(); ctx.ellipse(0, -2.2, r * .62, r * .34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#12131e'; ctx.beginPath(); ctx.ellipse(0, .8, 3.1, 4.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2.8, -3.4, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3.4, 3.8, 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Tapered dark upper lash line with outer wing.
    ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w - 1.5, 1 + tilt); ctx.quadraticCurveTo(0, -h * 1.55 - tilt, w + 1, 1 - tilt); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(side * (w - 1), 1 - tilt); ctx.lineTo(side * (w + 5), -3.5 - tilt); ctx.stroke();
    if (expr === 'determined' || expr === 'angry') {
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-side * (w - 2), 1 + tilt); ctx.lineTo(-side * (w + 3), 3 + tilt); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(64,48,54,.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-w + 3, 3); ctx.quadraticCurveTo(0, h * 1.15, w - 3, 3); ctx.stroke();
    if (expr === 'emotional') {
      ctx.fillStyle = 'rgba(184,228,246,.88)';
      ctx.beginPath(); ctx.ellipse(side * (w - 4), h * .85, 1.9, 3.6, .18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function resolveStyle(name, wardrobe) {
    const st = styleFor(name), key = String(name || '').toLowerCase();
    const out = {...st};
    const outfit = wardrobe?.outfit && OUTFITS[wardrobe.outfit];
    if (key.includes('ultima') && outfit) {
      out.coat = outfit.coat; out.trim = outfit.trim; out.collar = outfit.collar;
      if (outfit.inner) out.inner = outfit.inner;
      if (outfit.glow) out.glow = outfit.glow;
      out.rose = !!outfit.rose; out.armor = outfit.collar === 'armor';
    }
    if (key.includes('yugi')) {
      const ys = YUGI_STYLES[wardrobe?.yugiStyle];
      if (ys) { out.coat = ys.coat; out.trim = ys.trim; out.collar = ys.collar; if (ys.inner) out.inner = ys.inner; }
    }
    const wifeKey = wardrobe?.wifeId ? String(wardrobe.wifeId).toLowerCase() : '';
    const matchesHeroine = wifeKey && (key.includes(wifeKey) || (wifeKey === 'darkmagician girl' && key.includes('darkmagician')));
    if (matchesHeroine && WIFE_STYLES[wardrobe?.wifeStyle]) {
      const ws = WIFE_STYLES[wardrobe.wifeStyle];
      if (ws.coat) { out.coat = ws.coat; out.trim = ws.trim; out.collar = ws.collar; out.glow = ws.glow; }
    }
    return out;
  }

  function drawPortrait(ctx, name, expr, t, phase, wardrobe = {}) {
    const st = resolveStyle(name, wardrobe);
    const mood = EXPRS.includes(expr) ? expr : 'neutral';
    const sway = Math.sin(t * 1.35 + phase) * 2.4;
    const breath = Math.sin(t * 1.7 + phase) * 1.6;
    ctx.save();
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Dark-glass JRPG backdrop with elemental aura.
    const glow = st.glow || MOOD_GLOW[mood];
    const bg = ctx.createRadialGradient(120, 112, 10, 120, 148, 192);
    bg.addColorStop(0, mix(glow, '#ffffff', .16));
    bg.addColorStop(.32, rgba(glow, .28));
    bg.addColorStop(.7, '#111f27'); bg.addColorStop(1, '#081116');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Drifting light motes and diagonal glass sheen.
    ctx.save(); ctx.globalAlpha = .28; ctx.strokeStyle = st.trim; ctx.lineWidth = .8;
    for (let i = 0; i < 10; i++) {
      const sx = 14 + (i * 47 + phase * 26 + t * 3) % 212, sy = 22 + (i * 67 + Math.sin(t + i) * 9) % 250;
      ctx.beginPath(); ctx.moveTo(sx - 2.5, sy); ctx.lineTo(sx + 2.5, sy); ctx.moveTo(sx, sy - 2.5); ctx.lineTo(sx, sy + 2.5); ctx.stroke();
    }
    ctx.restore();
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, 'rgba(255,255,255,.09)'); sheen.addColorStop(.38, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);

    ctx.save(); ctx.translate(0, breath);
    const longHair = ['long', 'veil', 'swept', 'ultima', 'yugi'].includes(st.style);
    const backHairColor = shade(st.hair, -26);

    // Back hair silhouette with layered angular tips and physics sway.
    ctx.fillStyle = backHairColor;
    ctx.beginPath();
    ctx.moveTo(74, 96); ctx.quadraticCurveTo(70, 54, 120, 50); ctx.quadraticCurveTo(170, 54, 166, 96);
    ctx.lineTo(176 + sway * .3, longHair ? 196 : 154);
    ctx.lineTo(156 + sway * .4, longHair ? 236 : 170);
    ctx.lineTo(138 + sway * .2, longHair ? 212 : 160);
    ctx.lineTo(120, longHair ? 244 : 166);
    ctx.lineTo(102 + sway * .2, longHair ? 212 : 160);
    ctx.lineTo(84 + sway * .4, longHair ? 236 : 170);
    ctx.lineTo(64 + sway * .3, longHair ? 196 : 154);
    ctx.closePath(); ctx.fill(); inkStroke(ctx, 2, .85);
    if (st.style === 'ponytail' || st.style === 'ribbon') {
      lock(ctx, 166 + sway, 96, 26, 116, st.hair, st.hair2, -.22 + sway * .004, .18);
      if (st.style === 'ribbon') {
        ctx.fillStyle = st.trim;
        ctx.beginPath(); ctx.moveTo(164, 94); ctx.lineTo(182, 84); ctx.lineTo(178, 104); ctx.closePath(); ctx.fill(); inkStroke(ctx, 1.2);
      }
    }
    if (longHair) {
      for (const s of [-1, 1]) {
        lock(ctx, 120 + s * 44, 124, 21, 104, st.hair3, st.hair2, s * (.06 + sway * .003), .12);
      }
    }

    // Flowing coat tails / cape with delayed sway.
    const tailSway = Math.sin(t * 1.35 + phase - .7) * 3.2;
    if (st.collar === 'cloak' || st.collar === 'royal' || st.collar === 'cape' || st.collar === 'longcoat') {
      ctx.fillStyle = shade(st.coat, -22);
      path(ctx, [[32, 300], [44, 224], [88, 212], [120, 238], [152, 212], [196, 224], [208 + tailSway, 300]]);
      ctx.fill(); inkStroke(ctx, 2);
      ctx.strokeStyle = rgba(st.trim, .55); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(46, 232); ctx.quadraticCurveTo(82, 224, 120, 250); ctx.quadraticCurveTo(158, 224, 194 + tailSway, 232); ctx.stroke();
    }

    // Athletic V-tapered shoulders and upper torso with cel shadow.
    const coatGrad = ctx.createLinearGradient(46, 208, 194, 300);
    coatGrad.addColorStop(0, mix(st.coat, '#ffffff', .12)); coatGrad.addColorStop(.5, st.coat); coatGrad.addColorStop(1, shade(st.coat, -44));
    ctx.fillStyle = coatGrad;
    ctx.beginPath(); ctx.moveTo(20, 300); ctx.quadraticCurveTo(32, 232, 78, 218);
    ctx.lineTo(102, 214); ctx.lineTo(138, 214); ctx.lineTo(162, 218);
    ctx.quadraticCurveTo(208, 232, 220, 300); ctx.closePath(); ctx.fill(); inkStroke(ctx, 2.3);
    // Hard cel shadow on the right shoulder/torso.
    ctx.fillStyle = rgba('#0b121c', .22);
    path(ctx, [[162, 218], [208, 232], [220, 300], [154, 300], [148, 246]]); ctx.fill();
    // Inner shirt / vest if open collar.
    if (st.inner || st.collar === 'open' || st.collar === 'vest' || st.collar === 'tuxedo') {
      ctx.fillStyle = st.inner || '#e7d9c2';
      path(ctx, [[100, 215], [140, 215], [132, 300], [108, 300]]); ctx.fill(); inkStroke(ctx, 1.4);
      ctx.strokeStyle = rgba('#0b121c', .2); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(120, 224); ctx.lineTo(120, 300); ctx.stroke();
    }
    // Structured lapels, shoulder guards, and buckles.
    ctx.fillStyle = mix(st.coat, '#ffffff', .14);
    path(ctx, [[78, 218], [102, 214], [112, 264], [92, 248]]); ctx.fill(); inkStroke(ctx, 1.6);
    path(ctx, [[162, 218], [138, 214], [128, 264], [148, 248]]); ctx.fill(); inkStroke(ctx, 1.6);
    ctx.strokeStyle = st.trim; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(84, 220); ctx.lineTo(112, 264); ctx.moveTo(156, 220); ctx.lineTo(128, 264); ctx.stroke();
    if (st.collar === 'high' || st.collar === 'armor' || st.collar === 'scaled') {
      ctx.fillStyle = shade(st.coat, 10);
      path(ctx, [[76, 220], [84, 176], [106, 212], [96, 236]]); ctx.fill(); inkStroke(ctx, 1.8);
      path(ctx, [[164, 220], [156, 176], [134, 212], [144, 236]]); ctx.fill(); inkStroke(ctx, 1.8);
      ctx.strokeStyle = st.trim; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(85, 180); ctx.lineTo(102, 214); ctx.moveTo(155, 180); ctx.lineTo(138, 214); ctx.stroke();
      if (st.armor) {
        ctx.fillStyle = st.trim;
        path(ctx, [[34, 246], [58, 224], [78, 230], [58, 260]]); ctx.fill(); inkStroke(ctx, 1.4);
        path(ctx, [[206, 246], [182, 224], [162, 230], [182, 260]]); ctx.fill(); inkStroke(ctx, 1.4);
      }
    }
    if (st.collar === 'wing') {
      for (const s of [-1, 1]) {
        ctx.fillStyle = mix(st.coat, st.trim, .25);
        path(ctx, [[120 + s * 32, 228], [120 + s * 58, 210], [120 + s * 86, 234], [120 + s * 48, 250]]);
        ctx.fill(); inkStroke(ctx, 1.7);
      }
    }
    if (st.collar === 'dress') {
      ctx.fillStyle = st.coat;
      path(ctx, [[50, 300], [70, 240], [100, 222], [140, 222], [170, 240], [190, 300]]); ctx.fill(); inkStroke(ctx, 2);
      ctx.strokeStyle = st.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(86, 232); ctx.quadraticCurveTo(120, 248, 154, 232); ctx.stroke();
    }
    if (st.collar === 'robes' || st.collar === 'royal') {
      ctx.fillStyle = st.trim;
      path(ctx, [[100, 216], [120, 244], [140, 216], [152, 228], [120, 272], [88, 228]]); ctx.fill(); inkStroke(ctx, 1.5);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = st.trim; ctx.fillRect(108 + i * 10, 266, 4, 16);
      }
    }
    if (String(name || '').toLowerCase().includes('yugi')) {
      ctx.strokeStyle = '#d8e2ec'; ctx.lineWidth = 2;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(120 + s * 34, 250); ctx.lineTo(120 + s * 44, 258); ctx.lineTo(120 + s * 34, 266); ctx.stroke();
      }
    }
    // Ultima's holographic Duel Disk glare along the lower edge.
    if (String(name || '').toLowerCase().includes('ultima')) {
      const gx = 70 + ((t * 28) % 120);
      const glare = ctx.createLinearGradient(gx - 40, 300, gx + 40, 262);
      glare.addColorStop(0, 'rgba(90,230,240,0)'); glare.addColorStop(.5, 'rgba(126,240,245,.22)'); glare.addColorStop(1, 'rgba(232,199,121,0)');
      ctx.fillStyle = glare; ctx.beginPath(); ctx.moveTo(22, 300); ctx.lineTo(218, 300); ctx.lineTo(196, 270); ctx.lineTo(44, 270); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(120,236,242,.48)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(42, 285); ctx.lineTo(198, 285); ctx.stroke();
    }

    // Slender neck, collarbones, and under-chin cel shadow.
    ctx.fillStyle = shade(st.skin, -34);
    path(ctx, [[106, 182], [134, 182], [136, 226], [104, 226]]); ctx.fill(); inkStroke(ctx, 1.6);
    ctx.fillStyle = st.skin;
    path(ctx, [[109, 182], [131, 182], [132, 220], [108, 220]]); ctx.fill();
    ctx.fillStyle = rgba('#4a2c34', .24);
    path(ctx, [[108, 184], [132, 184], [130, 196], [110, 197]]); ctx.fill();
    ctx.strokeStyle = rgba('#8a5b4c', .45); ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(96, 226); ctx.quadraticCurveTo(108, 232, 117, 228);
    ctx.moveTo(144, 226); ctx.quadraticCurveTo(132, 232, 123, 228); ctx.stroke();

    // Ears with crisp inner line.
    ctx.fillStyle = shade(st.skin, -8);
    ctx.beginPath(); ctx.ellipse(77, 138, 7, 12, -.16, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.5);
    ctx.beginPath(); ctx.ellipse(163, 138, 7, 12, .16, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.5);
    ctx.strokeStyle = rgba('#9c6b58', .55); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(76, 134); ctx.quadraticCurveTo(72, 140, 78, 144); ctx.moveTo(164, 134); ctx.quadraticCurveTo(168, 140, 162, 144); ctx.stroke();

    // Sculpted anime jawline (narrow chin, defined cheekbones).
    const facePath = () => {
      ctx.beginPath();
      ctx.moveTo(78, 110);
      ctx.quadraticCurveTo(78, 62, 120, 60);
      ctx.quadraticCurveTo(162, 62, 162, 110);
      ctx.lineTo(160, 144); ctx.lineTo(150, 170);
      ctx.lineTo(132, 190); ctx.quadraticCurveTo(120, 198, 108, 190);
      ctx.lineTo(90, 170); ctx.lineTo(80, 144); ctx.closePath();
    };
    const fg = ctx.createLinearGradient(84, 78, 158, 190);
    fg.addColorStop(0, shade(st.skin, 18)); fg.addColorStop(.55, st.skin); fg.addColorStop(1, shade(st.skin, -24));
    ctx.fillStyle = fg; facePath(); ctx.fill();
    // Cel-shaded cheek/jaw shadow on the right side.
    ctx.save(); facePath(); ctx.clip();
    ctx.fillStyle = rgba('#764b52', .22);
    path(ctx, [[156, 92], [174, 110], [170, 196], [108, 196], [130, 178], [146, 154], [150, 118]]); ctx.fill();
    // Bang cast shadow across the forehead.
    ctx.fillStyle = rgba('#5a3f4a', .16);
    path(ctx, [[76, 60], [164, 60], [164, 108], [146, 94], [128, 110], [110, 94], [92, 108], [76, 96]]); ctx.fill();
    ctx.restore();
    // Tapered ink outline, slightly heavier along the jaw shadow.
    facePath(); inkStroke(ctx, 2.1, .9);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(160, 142); ctx.lineTo(150, 170); ctx.lineTo(132, 190); ctx.quadraticCurveTo(120, 198, 108, 190); ctx.stroke();

    // Cheek warmth / blush (stronger when vulnerable or smiling).
    const blushA = mood === 'emotional' ? .4 : mood === 'smiling' ? .26 : .12;
    for (const cx of [94, 146]) {
      const blush = ctx.createRadialGradient(cx, 152, 1, cx, 152, 17);
      blush.addColorStop(0, rgba('#d97d8a', blushA)); blush.addColorStop(1, rgba('#d97d8a', 0));
      ctx.fillStyle = blush; ctx.beginPath(); ctx.arc(cx, 152, 17, 0, Math.PI * 2); ctx.fill();
      if (mood === 'emotional') {
        ctx.strokeStyle = 'rgba(205,115,130,.45)'; ctx.lineWidth = .8;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 5, 148); ctx.lineTo(cx + k * 5 - 1, 155); ctx.stroke(); }
      }
    }

    // Angled eyebrows.
    ctx.strokeStyle = shade(st.hair, -18); ctx.lineWidth = mood === 'angry' || mood === 'determined' ? 3.2 : 2.5; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const bx = 120 + s * 24;
      const inner = mood === 'angry' ? 8 : mood === 'determined' ? -4 : mood === 'emotional' ? 4 : mood === 'surprised' ? -7 : -1;
      const outer = mood === 'angry' ? -4 : mood === 'determined' ? 3 : mood === 'emotional' ? -1 : 0;
      ctx.beginPath(); ctx.moveTo(bx - s * 13, 111 + inner);
      ctx.quadraticCurveTo(bx, 104 + (inner + outer) * .3, bx + s * 14, 110 + outer); ctx.stroke();
    }

    // Eyes with natural blink timing.
    const cycle = (t + phase) % 4.3;
    const blink = cycle < .14 ? Math.sin(cycle / .14 * Math.PI) : 0;
    eye(ctx, 99, 130, st, mood, blink, -1);
    eye(ctx, 141, 130, st, mood, blink, 1);

    // Sharp nose bridge shadow + subtle tip.
    ctx.fillStyle = 'rgba(126,76,64,.26)';
    path(ctx, [[121, 131], [127, 156], [116, 157], [119, 145]]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,228,.42)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(118, 134); ctx.lineTo(116, 151); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,66,54,.45)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(116, 158); ctx.quadraticCurveTo(121, 161, 126, 158); ctx.stroke();

    // Mouth positioned lower on the face.
    ctx.strokeStyle = '#854846'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'smiling') { ctx.moveTo(107, 174); ctx.quadraticCurveTo(120, 185, 133, 174); }
    else if (mood === 'surprised') { ctx.fillStyle = '#8a4b47'; ctx.ellipse(120, 177, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (mood === 'determined') { ctx.moveTo(109, 177); ctx.quadraticCurveTo(120, 181, 132, 173); }
    else if (mood === 'angry') { ctx.moveTo(108, 179); ctx.quadraticCurveTo(120, 171, 132, 179); }
    else if (mood === 'emotional') { ctx.moveTo(110, 179); ctx.quadraticCurveTo(120, 173, 130, 179); }
    else if (mood === 'serious') { ctx.moveTo(110, 177); ctx.lineTo(130, 177); }
    else { ctx.moveTo(111, 176); ctx.quadraticCurveTo(120, 180, 129, 176); }
    ctx.stroke();

    // Glasses (Rebecca).
    if (st.glasses) {
      ctx.strokeStyle = '#5c4b3c'; ctx.lineWidth = 1.4;
      for (const cx of [99, 141]) { ctx.beginPath(); ctx.roundRect(cx - 14, 119, 28, 22, 5); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(113, 128); ctx.lineTo(127, 128); ctx.stroke();
      ctx.fillStyle = 'rgba(210,236,245,.14)'; ctx.fillRect(87, 121, 24, 18); ctx.fillRect(129, 121, 24, 18);
    }

    // Front hair: crown, layered bangs, side locks, glossy streaks.
    const crown = ctx.createLinearGradient(80, 52, 160, 118);
    crown.addColorStop(0, shade(st.hair2, 12)); crown.addColorStop(.42, st.hair); crown.addColorStop(1, shade(st.hair, -34));
    ctx.fillStyle = crown;
    ctx.beginPath(); ctx.moveTo(72, 116); ctx.quadraticCurveTo(70, 54, 120, 50);
    ctx.quadraticCurveTo(170, 54, 168, 116); ctx.lineTo(156, 96);
    ctx.quadraticCurveTo(140, 84, 120, 92); ctx.quadraticCurveTo(100, 84, 84, 96); ctx.closePath();
    ctx.fill(); inkStroke(ctx, 2.1);
    // Glossy anime highlight band across the crown.
    ctx.save(); ctx.globalAlpha = .42; ctx.fillStyle = st.hair2;
    ctx.beginPath(); ctx.moveTo(86, 84); ctx.quadraticCurveTo(120, 62, 154, 80);
    ctx.quadraticCurveTo(120, 72, 90, 94); ctx.closePath(); ctx.fill(); ctx.restore();

    if (st.style === 'yugi') {
      // Iconic tri-color spiky hair: black base, magenta and gold bangs.
      const spikes = [[-46, 74, 17, 52, st.hair], [-28, 68, 19, 62, st.hair2], [-10, 66, 18, 54, st.hair3],
        [8, 66, 20, 62, st.hair2], [26, 68, 19, 56, st.hair3], [44, 74, 17, 48, st.hair]];
      spikes.forEach(([dx, y, w, h, col], i) => lock(ctx, 120 + dx, y, w, h, col, shade(col, 46), dx * .008 - .04, .1));
      for (const s of [-1, 1]) lock(ctx, 120 + s * 52, 98, 14, 56, st.hair2, st.hair3, s * .14, .1);
    } else if (st.style === 'ultima') {
      // Sharp dark-indigo layered bangs with silver tips framing an intense gaze.
      const bangs = [[-40, 74, 18, 56, st.hair], [-22, 68, 19, 64, st.hair3], [-4, 66, 20, 58, st.hair],
        [15, 68, 19, 64, st.hair3], [35, 74, 18, 54, st.hair]];
      bangs.forEach(([dx, y, w, h, col]) => {
        lock(ctx, 120 + dx, y, w, h, col, st.hair2, dx * .006 - .04, .08);
        ctx.save(); ctx.fillStyle = rgba(st.hair2, .72);
        ctx.beginPath(); ctx.moveTo(120 + dx - w * .12, y + h * .72); ctx.lineTo(120 + dx, y + h * .95); ctx.lineTo(120 + dx + w * .12, y + h * .7); ctx.closePath(); ctx.fill(); ctx.restore();
      });
      for (const s of [-1, 1]) {
        lock(ctx, 120 + s * 51, 96, 15, 84, st.hair, st.hair2, s * .1, .1);
        lock(ctx, 120 + s * 58, 110, 11, 58, st.hair3, st.hair2, s * .18, .08);
      }
    } else if (st.style === 'swept') {
      // Mai's swept blond hair with one dramatic side fringe.
      lock(ctx, 92, 68, 28, 66, st.hair, st.hair2, .22, .12);
      lock(ctx, 112, 64, 26, 54, st.hair2, '#fff5d2', .1, .12);
      lock(ctx, 134, 68, 24, 46, st.hair, st.hair2, -.08, .1);
      lock(ctx, 152, 76, 18, 40, st.hair3, st.hair2, -.24, .1);
      for (const s of [-1, 1]) lock(ctx, 120 + s * 50, 98, 14, 78, st.hair, st.hair2, s * .1, .08);
    } else if (st.style === 'spiky') {
      [-35, -18, -2, 16, 34].forEach((dx, i) => lock(ctx, 120 + dx, 70 + i % 2 * 4, 18, 44 - i % 2 * 6, i % 2 ? st.hair : st.hair2, st.hair2, dx * .01 - .06, .08));
      for (const s of [-1, 1]) lock(ctx, 120 + s * 49, 102, 14, 54, st.hair, st.hair2, s * .1, .08);
    } else {
      // Soft layered bangs for bob / long / hood / veil styles.
      [-34, -16, 2, 20, 36].forEach((dx, i) => lock(ctx, 120 + dx, 74 + Math.abs(dx) * .12, 16, 40 - (i % 2) * 5, i % 2 ? st.hair2 : st.hair, st.hair2, dx * .006, .22));
      for (const s of [-1, 1]) lock(ctx, 120 + s * 48, 100, 15, st.style === 'bob' ? 64 : 104, st.hair, st.hair2, s * .08, .16);
    }
    // Hair gloss streaks following the flow of bangs.
    ctx.save(); ctx.globalAlpha = .34; ctx.strokeStyle = st.hair2; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(120 + s * 34, 66); ctx.quadraticCurveTo(120 + s * 46, 90, 120 + s * 48, 118); ctx.stroke();
    }
    ctx.restore();

    // Signature headwear and accessories.
    if (st.hat === 'wizard') {
      // Dark Magician Girl's iconic pink-and-blue wizard hat.
      ctx.fillStyle = '#d46b9c';
      path(ctx, [[62, 74], [120, 8], [178, 74], [156, 72], [84, 72]]); ctx.fill(); inkStroke(ctx, 2.2);
      ctx.fillStyle = '#3f8ea8'; ctx.fillRect(64, 64, 112, 14); inkStroke(ctx, 1.8);
      ctx.fillStyle = '#f2d68e'; ctx.beginPath(); ctx.arc(120, 71, 6, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.4);
      ctx.fillStyle = 'rgba(255,255,255,.16)'; path(ctx, [[120, 14], [136, 52], [110, 52]]); ctx.fill();
    }
    if (st.headdress) {
      // Ishizu / Pharaoh golden Egyptian headdress with lapis accents.
      ctx.strokeStyle = st.trim; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(70, 110); ctx.quadraticCurveTo(72, 50, 120, 45); ctx.quadraticCurveTo(168, 50, 170, 110); ctx.stroke();
      ctx.fillStyle = '#2e6392';
      for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(120 + s * 26, 62 - Math.abs(s) * 5, 5.5, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.1); }
      ctx.fillStyle = st.trim; ctx.beginPath(); ctx.moveTo(120, 40); ctx.lineTo(127, 55); ctx.lineTo(120, 64); ctx.lineTo(113, 55); ctx.closePath(); ctx.fill(); inkStroke(ctx, 1.2);
    }
    if (st.style === 'hood') {
      ctx.strokeStyle = shade(st.coat, 12); ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(120, 126, 62, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      inkStroke(ctx, 1.6, .6);
    }
    if (st.style === 'veil') {
      ctx.fillStyle = 'rgba(224,236,230,.24)';
      path(ctx, [[72, 100], [64, 174], [78, 214], [162, 214], [176, 174], [168, 100], [120, 66]]); ctx.fill();
      ctx.strokeStyle = rgba(st.trim, .6); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(72, 100); ctx.quadraticCurveTo(64, 170, 78, 214); ctx.moveTo(168, 100); ctx.quadraticCurveTo(176, 170, 162, 214); ctx.stroke();
    }
    if (st.pendant === 'puzzle' || st.pendant === 'necklace') {
      ctx.strokeStyle = st.trim; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(104, 216); ctx.lineTo(120, 246); ctx.lineTo(136, 216); ctx.stroke();
      if (st.pendant === 'puzzle') {
        ctx.fillStyle = '#e8c86f'; ctx.beginPath(); ctx.arc(120, 250, 9.5, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.4);
        ctx.strokeStyle = '#7a5d2e'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(116, 246); ctx.lineTo(124, 254); ctx.moveTo(124, 246); ctx.lineTo(116, 254); ctx.stroke();
        ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(120, 250, 7, Math.PI * 1.1, Math.PI * 1.65); ctx.stroke();
      } else {
        ctx.fillStyle = '#e4c879'; ctx.beginPath(); ctx.ellipse(120, 250, 8, 11, 0, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.3);
        ctx.fillStyle = '#3b7b9a'; ctx.beginPath(); ctx.arc(120, 250, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (st.accessory === 'compass') {
      ctx.fillStyle = st.trim; ctx.beginPath(); ctx.arc(94, 264, 9, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.3);
      ctx.strokeStyle = '#5e4a36'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(94, 258); ctx.lineTo(97, 264); ctx.lineTo(94, 270); ctx.lineTo(91, 264); ctx.closePath(); ctx.stroke();
    } else if (st.accessory === 'lantern') {
      ctx.fillStyle = '#ffd68a'; ctx.beginPath(); ctx.roundRect(164, 226, 17, 23, 4); ctx.fill(); inkStroke(ctx, 1.6);
      ctx.fillStyle = 'rgba(255,248,210,.55)'; ctx.beginPath(); ctx.arc(172.5, 237, 4, 0, Math.PI * 2); ctx.fill();
    } else if (st.accessory === 'rose') {
      ctx.fillStyle = '#c85b78'; ctx.beginPath(); ctx.arc(150, 244, 7, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.2);
      ctx.fillStyle = '#8c3c53'; ctx.beginPath(); ctx.arc(150, 244, 3, 0, Math.PI * 2); ctx.fill();
    } else if (st.accessory === 'book') {
      ctx.fillStyle = st.trim; ctx.beginPath(); ctx.roundRect(158, 242, 26, 32, 3); ctx.fill(); inkStroke(ctx, 1.5);
      ctx.strokeStyle = '#5a4633'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(164, 242); ctx.lineTo(164, 274); ctx.stroke();
    }
    if (st.rose) {
      ctx.fillStyle = '#d46b82'; ctx.beginPath(); ctx.arc(96, 236, 6, 0, Math.PI * 2); ctx.fill(); inkStroke(ctx, 1.2);
    }
    ctx.restore();

    // Dark-glass vignette and mood-shifting elemental border glow.
    const vig = ctx.createLinearGradient(0, 188, 0, 300);
    vig.addColorStop(0, 'rgba(7,14,18,0)'); vig.addColorStop(1, 'rgba(6,12,16,.72)');
    ctx.fillStyle = vig; ctx.fillRect(0, 188, W, H - 188);
    const frameGlow = rgba(MOOD_GLOW[mood] || glow, .72);
    ctx.strokeStyle = 'rgba(237,201,118,.26)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(3, 3, W - 6, H - 6, 11); ctx.stroke();
    ctx.strokeStyle = frameGlow; ctx.lineWidth = 2;
    for (const [x, y, dx, dy] of [[8, 8, 1, 1], [W - 8, 8, -1, 1], [8, H - 8, 1, -1], [W - 8, H - 8, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(x, y + dy * 14); ctx.lineTo(x, y); ctx.lineTo(x + dx * 14, y); ctx.stroke();
    }
    ctx.restore();
  }

  let activeHost = null, raf = 0, frames = [], cycle = null, lastDraw = 0;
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
    const wardrobe = {
      outfit: panel.getAttribute('data-outfit') || '',
      yugiStyle: panel.getAttribute('data-yugi-style') || '',
      wifeStyle: panel.getAttribute('data-wife-style') || '',
      wifeId: panel.getAttribute('data-wife-id') || ''
    };
    const start = performance.now() / 1000;
    frames = speakers.map((name, i) => {
      const frame = document.createElement('div');
      frame.className = 'portrait-frame';
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(W * SCALE); canvas.height = Math.round(H * SCALE);
      canvas.setAttribute('aria-label', `${name} portrait`);
      const label = document.createElement('span'); label.className = 'portrait-name'; label.textContent = name;
      frame.append(canvas, label); panel.appendChild(frame);
      const st = styleFor(name);
      return { name, el: frame, ctx: canvas.getContext('2d'), phase: (st.phase || i * 1.7) + i * .6, expr: 'neutral', wardrobe };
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
    const tick = now => {
      if (!activeHost || !activeHost.isConnected) { unmount(); return; }
      if (now - lastDraw >= 50) {
        lastDraw = now;
        const t = now / 1000 - start;
        for (const f of frames) drawPortrait(f.ctx, f.name, f.expr, t, f.phase, f.wardrobe);
      }
      raf = requestAnimationFrame(tick);
    };
    tick(performance.now());
  }
  window.StarfallPortraits = { mount, unmount, expressionFromLine, styleFor, drawPortrait };
})();
