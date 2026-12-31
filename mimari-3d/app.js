import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { BLOCKS } from "./blocks-data.js";

// ============================================================
// 1. PROCEDURAL ARCHITECTURAL TEXTURES (Zero external assets)
// ============================================================
function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const texConcrete = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#d5d2ca";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) {
    const v = 195 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
  }
  ctx.strokeStyle = "rgba(110,105,98,0.14)";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
}, 2, 2);

const texWallExt = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#e8e4dc";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) {
    const v = 212 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 8},0.25)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  // Subtle prefab panel joints
  ctx.strokeStyle = "rgba(120,115,108,0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
  ctx.stroke();
}, 4, 2);

const texFloor = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#bfc3c7";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const v = 175 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.22)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
  }
  // Helicopter-troweled expansion joint grid
  ctx.strokeStyle = "rgba(85,90,98,0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}, 14, 8);

const texSectionalDoor = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#343b43";
  ctx.fillRect(0, 0, w, h);
  const slats = 16;
  const sh = h / slats;
  for (let i = 0; i < slats; i++) {
    const y = i * sh;
    const grad = ctx.createLinearGradient(0, y, 0, y + sh);
    grad.addColorStop(0, "#414952");
    grad.addColorStop(0.55, "#323941");
    grad.addColorStop(0.92, "#23282e");
    grad.addColorStop(1, "#4c5560");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, w, sh);
  }
}, 1, 1);

const texRoof = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#b4bcc4";
  ctx.fillRect(0, 0, w, h);
  const ribs = 16;
  const rw = w / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = ctx.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, "#9aa3ad");
    grad.addColorStop(0.35, "#ced5dc");
    grad.addColorStop(0.7, "#aeb7c0");
    grad.addColorStop(1, "#8c96a0");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, rw, h);
  }
}, 4, 2);

const texAsphalt = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#3d4248";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) {
    const v = 45 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
}, 16, 12);

const texTile = makeCanvasTex(128, 128, (ctx, w, h) => {
  ctx.fillStyle = "#e6ecef";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#bcc7ce";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * 32, 0); ctx.lineTo(i * 32, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * 32); ctx.lineTo(w, i * 32); ctx.stroke();
  }
}, 2, 2);

// ============================================================
// 2. SHARED PBR MATERIALS
// ============================================================
const MAT = {
  concrete: new THREE.MeshStandardMaterial({ map: texConcrete, roughness: 0.82, metalness: 0.04 }),
  concreteDark: new THREE.MeshStandardMaterial({ color: 0xb4b1a9, roughness: 0.85, metalness: 0.05 }),
  wallExt: new THREE.MeshStandardMaterial({ map: texWallExt, roughness: 0.88, metalness: 0.02 }),
  wallInt: new THREE.MeshStandardMaterial({ color: 0xefece5, roughness: 0.9, metalness: 0.01 }),
  floor: new THREE.MeshStandardMaterial({ map: texFloor, roughness: 0.65, metalness: 0.05 }),
  mezzSlab: new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.72, metalness: 0.04 }),
  door: new THREE.MeshStandardMaterial({ map: texSectionalDoor, roughness: 0.44, metalness: 0.52 }),
  pedDoor: new THREE.MeshStandardMaterial({ color: 0x262c33, roughness: 0.4, metalness: 0.55 }),
  aluFrame: new THREE.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.35, metalness: 0.72 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x7cb5d9, roughness: 0.12, metalness: 0.25,
    transparent: true, opacity: 0.55, side: THREE.DoubleSide
  }),
  roof: new THREE.MeshStandardMaterial({ map: texRoof, roughness: 0.42, metalness: 0.48, side: THREE.DoubleSide }),
  metalDark: new THREE.MeshStandardMaterial({ color: 0x2d343d, roughness: 0.42, metalness: 0.68 }),
  stairTread: new THREE.MeshStandardMaterial({ color: 0xe0a15b, roughness: 0.72, metalness: 0.0 }),
  stairRiser: new THREE.MeshStandardMaterial({ color: 0xa95f32, roughness: 0.82, metalness: 0.0 }),
  stairLanding: new THREE.MeshStandardMaterial({ color: 0xf0c48c, roughness: 0.76, metalness: 0.0 }),
  stairFrame: new THREE.MeshStandardMaterial({ color: 0x20384f, roughness: 0.48, metalness: 0.25 }),
  wcWall: new THREE.MeshStandardMaterial({ map: texTile, roughness: 0.45, metalness: 0.05 }),
  wcDoor: new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.5, metalness: 0.1 }),
  waterTank: new THREE.MeshStandardMaterial({ color: 0x1d70b8, roughness: 0.35, metalness: 0.1 }),
  asphalt: new THREE.MeshStandardMaterial({ map: texAsphalt, roughness: 0.92, metalness: 0.02 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0xcbc8c0, roughness: 0.85, metalness: 0.02 }),
  paintWhite: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
  grass: new THREE.MeshStandardMaterial({ color: 0x7c9a63, roughness: 0.95, metalness: 0.0 }),
  gravel: new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.96, metalness: 0.0 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.92 }),
  foliage: new THREE.MeshStandardMaterial({ color: 0x4c7a44, roughness: 0.86 }),
  highlight: new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.22, depthWrite: false
  }),
  highlightEdge: new THREE.LineBasicMaterial({ color: 0x38bdf8 }),
};

// ============================================================
// 3. RENDERER, SCENE, SKY & SINGLE SHADOW LIGHT (60 FPS Tuned)
// ============================================================
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
const wrap = document.getElementById("canvas-wrap");

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbad7f0);
scene.fog = new THREE.FogExp2(0xc9dff2, 0.0028);

// Subtle gradient sky dome (1 draw call)
const skyGeo = new THREE.SphereGeometry(280, 24, 16);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    topColor: { value: new THREE.Color(0x4f8ec9) },
    midColor: { value: new THREE.Color(0xb6d6f0) },
    botColor: { value: new THREE.Color(0xe6edf4) },
  },
  vertexShader: `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 midColor;
    uniform vec3 botColor;
    varying vec3 vPos;
    void main() {
      float h = normalize(vPos).y;
      vec3 col = h > 0.0
        ? mix(midColor, topColor, pow(clamp(h, 0.0, 1.0), 0.65))
        : mix(midColor, botColor, clamp(-h * 4.0, 0.0, 1.0));
      gl_FragColor = vec4(col, 1.0);
    }
  `
});
scene.add(new THREE.Mesh(skyGeo, skyMat));

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.2, 450);
camera.position.set(50, 28, -50);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minDistance = 4;
controls.maxDistance = 165;
controls.target.set(0, 3.2, 0);

// Lights: 1 Hemisphere + 1 Shadow-Casting Sun + 1 Soft Fill (no shadow)
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x8d8578, 0.85);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff6e8, 1.65);
sun.position.set(48, 62, -42);
sun.castShadow = true;
const shadowRes = isMobile ? 1024 : 2048;
sun.shadow.mapSize.set(shadowRes, shadowRes);
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 190;
sun.shadow.camera.left = -56;
sun.shadow.camera.right = 56;
sun.shadow.camera.top = 42;
sun.shadow.camera.bottom = -42;
sun.shadow.bias = -0.0005;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xc2dcf7, 0.45);
fillLight.position.set(-45, 25, 45);
scene.add(fillLight);

// ============================================================
// 4. INSTANCED GEOMETRY HELPER (Keeps Draw Calls Ultra-Low)
// ============================================================
const _dummy = new THREE.Object3D();
function buildInstanced(geo, mat, transforms, castShadow = true, receiveShadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, transforms.length);
  im.castShadow = castShadow;
  im.receiveShadow = receiveShadow;
  for (let i = 0; i < transforms.length; i++) {
    const t = transforms[i];
    _dummy.position.set(t.x, t.y, t.z);
    _dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
    _dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
    _dummy.updateMatrix();
    im.setMatrixAt(i, _dummy.matrix);
  }
  im.instanceMatrix.needsUpdate = true;
  return im;
}

// ============================================================
// 5. DATA-DRIVEN BLOCK BUILDER (Supports A..F Blocks)
// ============================================================
const shopRegistry = new Map(); // bbNo -> runtime object
const hitBoxes = [];
const allRoofCladding = [];
const allTrussGroups = [];
const allMezzGroups = [];

function buildBlock(cfg) {
  const root = new THREE.Group();
  root.position.set(...cfg.position);
  root.rotation.y = cfg.rotationY;
  scene.add(root);

  const k = cfg.kots;
  const totalLen = cfg.bayWidths.reduce((a, b) => a + b, 0); // 64.15
  const halfLen = totalLen / 2;                              // 32.075
  const halfW = cfg.frontDepth + cfg.mezzDepth;              // 17.25
  const fullW = halfW * 2;                                   // 34.50
  const colS = cfg.colSize;                                  // 0.50

  // Axis X positions (Axes 1..8)
  const axisX = [-halfLen];
  for (const w of cfg.bayWidths) axisX.push(axisX[axisX.length - 1] + w);
  // Axis Z positions (A, A1, B, B1, C)
  const axisZ = [-halfW, -cfg.mezzDepth, 0, cfg.mezzDepth, halfW];

  // --- A. Ground Floor Slab (+0.00 m) ---
  const slabGeo = new THREE.BoxGeometry(totalLen + colS + 0.1, 0.22, fullW + colS + 0.1);
  const slab = new THREE.Mesh(slabGeo, MAT.floor);
  slab.position.set(0, -0.11, 0);
  slab.receiveShadow = true;
  root.add(slab);

  // --- B. Precast Columns (40x) + Corbels (InstancedMesh = 2 draw calls!) ---
  const colTransforms = [];
  const corbelTransforms = [];
  for (const x of axisX) {
    for (let zi = 0; zi < axisZ.length; zi++) {
      const z = axisZ[zi];
      const h = (zi === 0 || zi === 4) ? k.eave + 0.45 : k.eave;
      colTransforms.push({ x, y: h / 2, z, sx: colS, sy: h, sz: colS });
      // Mezzanine corbels on A1, B, B1
      if (zi === 1 || zi === 2 || zi === 3) {
        corbelTransforms.push({ x, y: k.mezz - 0.55, z, sx: colS + 0.28, sy: 0.32, sz: colS + 0.28 });
      }
      // Roof truss corbels on A, B, C
      if (zi === 0 || zi === 2 || zi === 4) {
        corbelTransforms.push({ x, y: k.eave - 0.22, z, sx: colS + 0.16, sy: 0.36, sz: colS + 0.30 });
      }
    }
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  root.add(buildInstanced(unitBox, MAT.concrete, colTransforms, true, true));
  root.add(buildInstanced(unitBox, MAT.concreteDark, corbelTransforms, false, true));

  // --- C. Walls (End walls at Axis 1 & 8, Central Spine at Axis B, Party Walls at Axes 2..7) ---
  const wallTransforms = [];
  // Central spine wall along Axis B (full length, up to eave)
  wallTransforms.push({ x: 0, y: k.eave / 2, z: 0, sx: totalLen, sy: k.eave, sz: 0.22 });
  // Interior party walls between shops (Axes 2..7)
  for (let i = 1; i < axisX.length - 1; i++) {
    wallTransforms.push({ x: axisX[i], y: k.eave / 2, z: 0, sx: 0.20, sy: k.eave, sz: fullW - 0.1 });
  }
  // Exterior end walls (Axes 1 & 8, up to eave)
  wallTransforms.push({ x: axisX[0], y: k.eave / 2, z: 0, sx: 0.26, sy: k.eave, sz: fullW });
  wallTransforms.push({ x: axisX[axisX.length - 1], y: k.eave / 2, z: 0, sx: 0.26, sy: k.eave, sz: fullW });
  root.add(buildInstanced(unitBox, MAT.wallExt, wallTransforms, true, true));

  // Gable triangular end walls on Axes 1 & 8 (2 gables × 2 ends = 4 triangles)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-halfW / 2, 0);
  gableShape.lineTo(halfW / 2, 0);
  gableShape.lineTo(0, k.ridge - k.eave);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  for (const endX of [axisX[0] - 0.12, axisX[axisX.length - 1] - 0.12]) {
    for (const cz of [-halfW / 2, halfW / 2]) {
      const m = new THREE.Mesh(gableGeo, MAT.wallExt);
      m.position.set(endX, k.eave, cz);
      m.castShadow = true; m.receiveShadow = true;
      root.add(m);
    }
  }

  // --- D. Precast Gutter Beams (Oluk Kirişi 45x45) along Axes A, B, C ---
  const gutterTransforms = [
    { x: 0, y: k.eave + 0.22, z: -halfW, sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
    { x: 0, y: k.eave + 0.22, z: 0,      sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
    { x: 0, y: k.eave + 0.22, z: halfW,  sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
  ];
  root.add(buildInstanced(unitBox, MAT.concreteDark, gutterTransforms, true, true));

  // --- E. Precast Roof Trusses (MAKAS, 16x) & Purlins (AŞIK, 20x) ---
  const trussGroup = new THREE.Group();
  root.add(trussGroup);
  allTrussGroups.push(trussGroup);

  const trussShape = new THREE.Shape();
  const span = halfW; // 17.25 m
  const rise = k.ridge - k.eave; // 1.45 m
  trussShape.moveTo(-span / 2, 0);
  trussShape.lineTo(span / 2, 0);
  trussShape.lineTo(span / 2, 0.36);
  trussShape.lineTo(0, rise);
  trussShape.lineTo(-span / 2, 0.36);
  trussShape.closePath();
  const trussGeo = new THREE.ExtrudeGeometry(trussShape, { depth: 0.26, bevelEnabled: false });
  trussGeo.translate(0, 0, -0.13);
  trussGeo.rotateY(Math.PI / 2);

  const trussT = [];
  for (const x of axisX) {
    trussT.push({ x, y: k.eave, z: -halfW / 2 });
    trussT.push({ x, y: k.eave, z: halfW / 2 });
  }
  trussGroup.add(buildInstanced(trussGeo, MAT.concrete, trussT, true, true));

  // Purlins (5 per slope × 4 slopes = 20 continuous purlins)
  const purlinT = [];
  const slopeRise = rise - 0.36; // truss top chord goes from +0.36 at eave to +rise at ridge
  const slopeAngle = Math.atan2(slopeRise, span / 2);
  for (const gableCenterZ of [-halfW / 2, halfW / 2]) {
    for (const side of [-1, 1]) {
      for (let p = 1; p <= 5; p++) {
        const frac = p / 5.5;
        const dz = side * frac * (span / 2);
        const py = k.eave + 0.36 + (1 - frac) * slopeRise + 0.08;
        purlinT.push({
          x: 0, y: py, z: gableCenterZ + dz,
          rx: side * slopeAngle,
          sx: totalLen, sy: 0.16, sz: 0.14
        });
      }
    }
  }
  trussGroup.add(buildInstanced(unitBox, MAT.concreteDark, purlinT, false, true));

  // --- F. Mezzanine Structural Group (1. Kat +3.80 m) ---
  const mezzGroup = new THREE.Group();
  root.add(mezzGroup);
  allMezzGroups.push(mezzGroup);

  // Mezzanine beams along A1, B, B1 + slabs + parapet + metal railing
  const mezzBeamT = [];
  const mezzSlabT = [];
  const parapetT = [];
  const railPostT = [];
  const railBarT = [];

  for (let i = 0; i < cfg.bayWidths.length; i++) {
    const bw = cfg.bayWidths[i];
    const cx = (axisX[i] + axisX[i + 1]) / 2;
    const clearW = bw - 0.24;

    // Front & Back mezzanine slabs & railings
    for (const side of [-1, 1]) { // -1 = front (A), +1 = back (C)
      const mz = side * (cfg.mezzDepth / 2);
      const edgeZ = side * cfg.mezzDepth;
      // Mezzanine slab is created per shop below, with an opening over the stairs.
      // Support beam along A1 / B1
      mezzBeamT.push({ x: cx, y: k.mezz - 0.40, z: edgeZ, sx: clearW, sy: 0.38, sz: 0.34 });
      // 60 cm parapet wall (+3.80 to +4.40)
      parapetT.push({ x: cx, y: k.mezz + 0.30, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.60, sz: 0.15 });
      // 50 cm metal railing (+4.40 to +4.90, total H = 110 cm)
      railBarT.push({ x: cx, y: k.railTop - 0.02, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.045, sz: 0.045 });
      railBarT.push({ x: cx, y: k.parapetTop + 0.25, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.03, sz: 0.03 });
      // Vertical railing posts (6 per bay)
      for (let p = 0; p <= 5; p++) {
        const px = axisX[i] + 0.45 + (p / 5) * (bw - 0.90);
        railPostT.push({ x: px, y: k.parapetTop + 0.25, z: edgeZ - side * 0.08, sx: 0.04, sy: 0.50, sz: 0.04 });
      }
    }
  }
  mezzGroup.add(buildInstanced(unitBox, MAT.concreteDark, mezzBeamT, true, true));
  mezzGroup.add(buildInstanced(unitBox, MAT.wallInt, parapetT, true, true));
  mezzGroup.add(buildInstanced(unitBox, MAT.metalDark, railBarT, false, false));
  mezzGroup.add(buildInstanced(unitBox, MAT.metalDark, railPostT, false, false));

  // --- G. Per-Shop Details (Stairs, WC, Water Tank, Sectional Doors, Upper Windows, Roof Cladding) ---
  const stairTreadT = [];
  const stairRiserT = [];
  const stairLandingT = [];
  const stairStringerT = [];
  const stairRailT = [];
  const wcWallT = [];
  const wcDoorT = [];
  const tankT = [];
  const spandrelT = [];
  const mullionT = [];
  const ventT = [];

  const roofSlopeRise = rise - 0.36;
  const slopeLen = Math.hypot(span / 2, roofSlopeRise) + 0.12;
  const roofAngle = Math.atan2(roofSlopeRise, span / 2);

  for (const shop of cfg.shops) {
    const i = shop.bayIndex;
    const bw = shop.bayWidth;
    const x0 = axisX[i];
    const x1 = axisX[i + 1];
    const cx = (x0 + x1) / 2;
    const side = shop.row === "front" ? -1 : 1; // -1 = A aksı (-Z), +1 = C aksı (+Z)
    const facadeZ = side * halfW;

    // 1. Per-Shop Roof Cladding Segment (can be hidden individually in İç Görünüm!)
    const shopRoofGroup = new THREE.Group();
    const gableCenterZ = side * (halfW / 2);
    for (const rSide of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 0.04, 0.08, slopeLen),
        MAT.roof
      );
      panel.position.set(
        cx,
        k.eave + 0.36 + roofSlopeRise / 2 + 0.21,
        gableCenterZ + rSide * (span / 4)
      );
      panel.rotation.x = rSide * roofAngle;
      panel.castShadow = true;
      panel.receiveShadow = true;
      shopRoofGroup.add(panel);
    }
    const ridgeCap = new THREE.Mesh(
      new THREE.BoxGeometry(bw + 0.04, 0.09, 0.32),
      MAT.concreteDark
    );
    ridgeCap.position.set(cx, k.ridge + 0.23, gableCenterZ);
    shopRoofGroup.add(ridgeCap);
    root.add(shopRoofGroup);
    allRoofCladding.push(shopRoofGroup);

    // 2. Spandrel beam (+4.87 to +5.37) & Facade top fascia (+7.17 to +7.45)
    spandrelT.push({ x: cx, y: (k.doorTop + k.winBot) / 2, z: facadeZ, sx: shop.doorW + 0.06, sy: k.winBot - k.doorTop, sz: 0.30 });
    spandrelT.push({ x: cx, y: k.winTop + 0.14, z: facadeZ, sx: shop.doorW + 0.06, sy: 0.28, sz: 0.30 });

    // 3. Upper Clerestory Window Band (+5.37 to +7.17, 5 panes + 2 MENFEZ vents)
    const winH = k.winTop - k.winBot; // 1.80 m
    const winY = (k.winBot + k.winTop) / 2;
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(shop.doorW, winH), MAT.glass);
    winGlass.position.set(cx, winY, facadeZ);
    root.add(winGlass);

    // Aluminum frame top/bottom + 6 vertical mullions (5 panes)
    mullionT.push({ x: cx, y: k.winBot + 0.04, z: facadeZ, sx: shop.doorW, sy: 0.08, sz: 0.12 });
    mullionT.push({ x: cx, y: k.winTop - 0.04, z: facadeZ, sx: shop.doorW, sy: 0.08, sz: 0.12 });
    for (let m = 0; m <= 5; m++) {
      const mx = cx - shop.doorW / 2 + (m / 5) * shop.doorW;
      mullionT.push({ x: mx, y: winY, z: facadeZ, sx: 0.07, sy: winH, sz: 0.12 });
    }
    // 2 circular MENFEZ vents in left pane
    const paneW = shop.doorW / 5;
    const leftPaneX = cx - shop.doorW / 2 + paneW * 0.5;
    ventT.push({ x: leftPaneX - 0.22, y: k.winTop - 0.36, z: facadeZ + side * 0.04, rx: Math.PI / 2, sx: 0.13, sy: 0.08, sz: 0.13 });
    ventT.push({ x: leftPaneX + 0.22, y: k.winTop - 0.36, z: facadeZ + side * 0.04, rx: Math.PI / 2, sx: 0.13, sy: 0.08, sz: 0.13 });

    // 4. Sectional Industrial Door (Animated per-shop!)
    const doorGroup = new THREE.Group();
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(shop.doorW, shop.doorH, 0.10), MAT.door);
    doorPanel.position.set(0, shop.doorH / 2, 0);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    doorGroup.add(doorPanel);

    // Integrated pedestrian door YK1-100/210 (1.00 x 2.10 m)
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.00, 2.10, 0.13), MAT.pedDoor);
    ped.position.set(0.35, 1.05, 0);
    doorGroup.add(ped);
    const pedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.145), MAT.glass);
    pedGlass.position.set(0.35, 1.62, 0);
    doorGroup.add(pedGlass);

    doorGroup.position.set(cx, 0, facadeZ - side * 0.06);
    root.add(doorGroup);

    // 5. Staircase (M: 22 x 17.27 / 27) & WC (2.97 m², h=2.80 m) + 1 m³ Water Tank
    const dir = shop.stairDir; // +1: rises x0 -> x1, WC at x1; -1: rises x1 -> x0, WC at x0
    const stairZ = side * 0.72; // right against central spine wall (Axis B)
    const wcW = 1.85;
    const wcD = 1.60; // 1.85 * 1.60 = 2.96 m² (~2.97 m²)
    const wcX = dir === 1 ? (x1 - 0.15 - wcW / 2) : (x0 + 0.15 + wcW / 2);
    const wcZ = side * (0.14 + wcD / 2);

    // WC box (2.80 m tall) + door K1-80/210 + 1 m³ blue water tank on top
    wcWallT.push({ x: wcX, y: k.wcTop / 2, z: wcZ, sx: wcW, sy: k.wcTop, sz: wcD });
    wcDoorT.push({ x: wcX, y: 1.05, z: wcZ + side * (wcD / 2 + 0.02), sx: 0.80, sy: 2.10, sz: 0.06 });
    tankT.push({ x: wcX, y: k.wcTop + 0.36, z: wcZ, rz: Math.PI / 2, sx: 0.36, sy: 1.15, sz: 0.36 });

    // Straight staircase: 22 risers (17.27 cm) × 27 cm treads, ending at +3.80 m.
    // 21 separate treads; the 22nd riser reaches the upper landing.
    const steps = 22;
    const run = 0.27;
    const riseStep = k.mezz / steps;
    const startU = 0.85 - (bw < 9 ? 0.30 : 0.0);
    const X = (u) => dir === 1 ? x0 + u : x1 - u;
    const runLen = (steps - 1) * run;       // 5.67 m
    const topU = startU + runLen;
    const endU = bw - 0.12;
    const stairW = 1.10;
    const openD = 1.355;                    // outer edge of stair opening
    const treadThick = 0.055;

    for (let n = 0; n < steps; n++) {
      const u = startU + n * run;
      const top = (n + 1) * riseStep;
      if (n < steps - 1) {
        stairTreadT.push({
          x: X(u + run / 2 - 0.0125), y: top - treadThick / 2, z: stairZ,
          sx: run + 0.025, sy: treadThick, sz: stairW
        });
      }
      const low = n * riseStep;
      const high = top - (n < steps - 1 ? treadThick : 0);
      stairRiserT.push({
        x: X(u + 0.02), y: (low + high) / 2, z: stairZ,
        sx: 0.04, sy: high - low, sz: stairW
      });
    }

    // Upper landing connects the final riser to the mezzanine floor.
    stairLandingT.push({
      x: X((topU + endU) / 2), y: k.mezz - 0.11, z: side * ((0.075 + openD) / 2),
      sx: endU - topU, sy: 0.22, sz: openD - 0.075
    });

    // Mezzanine slab beside the stair opening.
    const slabEndD = cfg.mezzDepth - 0.075;
    mezzSlabT.push({
      x: cx, y: k.mezz - 0.11, z: side * ((openD + slabEndD) / 2),
      sx: bw - 0.24, sy: 0.22, sz: slabEndD - openD
    });

    // Close the small mezzanine gap before the first step.
    mezzSlabT.push({
      x: X((0.12 + startU - 0.10) / 2), y: k.mezz - 0.11, z: side * ((0.075 + openD) / 2),
      sx: startU - 0.10 - 0.12, sy: 0.22, sz: openD - 0.075
    });

    // Two side stringers, outside the treads.
    const pitch = riseStep / run;
    const ang = Math.atan(pitch);
    const noseY = (u) => riseStep + (u - startU) * pitch;
    // Start the stringers where their lower edges clear the ground floor.
    const strStart = startU + 0.30;
    const strEnd = topU;
    const strLen = (strEnd - strStart) / Math.cos(ang);
    for (const d of [0.145, 1.315]) {
      stairStringerT.push({
        x: X((strStart + strEnd) / 2),
        y: noseY((strStart + strEnd) / 2) - 0.17,
        z: side * d, rz: dir * ang,
        sx: strLen, sy: 0.26, sz: 0.065
      });
    }

    // Handrail, intermediate rail and balusters on the open side (110 cm).
    const railZ = side * 1.315;
    const railA = startU + run * 0.5;
    const railB = topU - run * 0.5;
    const railMid = (railA + railB) / 2;
    const railLen = (railB - railA) / Math.cos(ang);
    // Step centre height: first tread centre is at riseStep.
    const stepY = (u) => riseStep + (u - railA) * pitch;
    stairRailT.push({
      x: X(railMid), y: stepY(railMid) + 1.10, z: railZ, rz: dir * ang,
      sx: railLen + 0.05, sy: 0.055, sz: 0.055
    });
    stairRailT.push({
      x: X(railMid), y: stepY(railMid) + 0.55, z: railZ, rz: dir * ang,
      sx: railLen, sy: 0.03, sz: 0.03
    });
    for (let n = 0; n < steps - 1; n += 2) {
      const u = startU + (n + 0.5) * run;
      const y0 = (n + 1) * riseStep - 0.17;
      stairRailT.push({
        x: X(u), y: (y0 + (n + 1) * riseStep + 1.10) / 2, z: railZ,
        sx: 0.032, sy: (n + 1) * riseStep + 1.10 - y0, sz: 0.032
      });
    }
    {
      const y = (steps - 1) * riseStep;
      stairRailT.push({ x: X(railB), y: y - 0.17 + 1.27 / 2, z: railZ, sx: 0.05, sy: 1.27, sz: 0.05 });
    }

    // Guard railing along the mezzanine edge of the stair opening; landing stays open.
    const guardA = 0.30;
    const guardB = topU;
    const guardZ = side * (openD + 0.035);
    for (const h of [0.55, 1.10]) {
      stairRailT.push({
        x: X((guardA + guardB) / 2), y: k.mezz + h, z: guardZ,
        sx: guardB - guardA, sy: h === 1.10 ? 0.05 : 0.03, sz: 0.045,
        guard: true
      });
    }
    const guardCount = 7;
    for (let n = 0; n <= guardCount; n++) {
      stairRailT.push({
        x: X(guardA + (guardB - guardA) * n / guardCount),
        y: k.mezz + 0.55, z: guardZ, sx: 0.04, sy: 1.10, sz: 0.04,
        guard: true
      });
    }

    // 6. Selection Highlight & Raycast HitBox
    const hlGroup = new THREE.Group();
    const hlFloor = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.3, halfW - 0.3), MAT.highlight);
    hlFloor.rotation.x = -Math.PI / 2;
    hlFloor.position.set(cx, 0.04, side * (halfW / 2));
    hlGroup.add(hlFloor);
    const hlBoxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(bw - 0.1, k.eave, halfW - 0.1));
    const hlEdges = new THREE.LineSegments(hlBoxGeo, MAT.highlightEdge);
    hlEdges.position.set(cx, k.eave / 2, side * (halfW / 2));
    hlGroup.add(hlEdges);
    hlGroup.visible = false;
    root.add(hlGroup);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(bw - 0.15, k.eave, halfW - 0.15),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(cx, k.eave / 2, side * (halfW / 2));
    hitBox.userData.bbNo = shop.bbNo;
    root.add(hitBox);
    hitBoxes.push(hitBox);

    shopRegistry.set(shop.bbNo, {
      ...shop,
      cx,
      side,
      facadeZ,
      halfW,
      doorGroup,
      doorOpenRatio: 0,
      targetDoorOpen: 0,
      roofGroup: shopRoofGroup,
      hlGroup,
      labelWorldPos: new THREE.Vector3(cx, k.eave + 1.25, facadeZ + side * 0.2),
    });
  }

  // Commit all instanced meshes for interiors & facades
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
  root.add(buildInstanced(unitBox, MAT.concrete, spandrelT, true, true));
  root.add(buildInstanced(unitBox, MAT.aluFrame, mullionT, false, false));
  root.add(buildInstanced(cylGeo, MAT.concreteDark, ventT, false, false));
  mezzGroup.add(buildInstanced(unitBox, MAT.mezzSlab, mezzSlabT, true, true));
  mezzGroup.add(buildInstanced(unitBox, MAT.stairLanding, stairLandingT, true, true));
  root.add(buildInstanced(unitBox, MAT.stairTread, stairTreadT, true, true));
  root.add(buildInstanced(unitBox, MAT.stairRiser, stairRiserT, false, true));
  root.add(buildInstanced(unitBox, MAT.stairFrame, stairStringerT, true, true));
  root.add(buildInstanced(unitBox, MAT.stairFrame, stairRailT.filter(t => !t.guard), false, false));
  mezzGroup.add(buildInstanced(unitBox, MAT.stairFrame, stairRailT.filter(t => t.guard), false, false));
  root.add(buildInstanced(unitBox, MAT.wcWall, wcWallT, true, true));
  root.add(buildInstanced(unitBox, MAT.wcDoor, wcDoorT, false, false));
  root.add(buildInstanced(cylGeo, MAT.waterTank, tankT, false, false));
}

// ============================================================
// 6. SITE CONTEXT (Vaziyet Planı: Roads, 24+ Angled Parking, Trees)
// ============================================================
const siteGroup = new THREE.Group();
scene.add(siteGroup);

function buildSite() {
  const groundY = -0.15;
  // Base surrounding ground
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(340, 280), MAT.grass);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = groundY - 0.08;
  terrain.receiveShadow = true;
  siteGroup.add(terrain);

  // Parcel 777/1 + adjacent 777/2 open gravel/concrete yard to the east
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(118, 0.06, 56), MAT.gravel);
  parcel.position.set(16, groundY - 0.04, 0);
  parcel.receiveShadow = true;
  siteGroup.add(parcel);

  // Asphalt roads along North (front), South (back), and West (left)
  const asphaltNorth = new THREE.Mesh(new THREE.BoxGeometry(132, 0.06, 13.5), MAT.asphalt);
  asphaltNorth.position.set(14, groundY - 0.01, -24.5);
  asphaltNorth.receiveShadow = true;
  siteGroup.add(asphaltNorth);

  const asphaltSouth = new THREE.Mesh(new THREE.BoxGeometry(132, 0.06, 13.5), MAT.asphalt);
  asphaltSouth.position.set(14, groundY - 0.01, 24.5);
  asphaltSouth.receiveShadow = true;
  siteGroup.add(asphaltSouth);

  const asphaltWest = new THREE.Mesh(new THREE.BoxGeometry(12, 0.06, 62.5), MAT.asphalt);
  asphaltWest.position.set(-41.5, groundY - 0.01, 0);
  asphaltWest.receiveShadow = true;
  siteGroup.add(asphaltWest);

  // Concrete apron / sidewalk perimeter around A Blok
  const apron = new THREE.Mesh(new THREE.BoxGeometry(68.2, 0.10, 38.6), MAT.sidewalk);
  apron.position.set(0, groundY + 0.01, 0);
  apron.receiveShadow = true;
  siteGroup.add(apron);

  // Angled parking stripes (16 stalls north + 16 stalls south = 32 stalls, matching Vaziyet Planı)
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const stripeT = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 15; i++) {
      const px = -30.5 + i * 4.05;
      stripeT.push({
        x: px, y: groundY + 0.03, z: side * 21.8,
        ry: side * 0.48,
        sx: 0.12, sy: 0.01, sz: 4.8
      });
    }
    // Road center dashed lines
    for (let i = 0; i < 16; i++) {
      stripeT.push({
        x: -36 + i * 7.2, y: groundY + 0.03, z: side * 28.0,
        sx: 3.2, sy: 0.01, sz: 0.14
      });
    }
  }
  siteGroup.add(buildInstanced(unitBox, MAT.paintWhite, stripeT, false, false));

  // Stylized low-poly trees along parcel border (InstancedMesh = 2 draw calls!)
  const trunkT = [];
  const crownT = [];
  const treeCoords = [
    [-36, -18], [-36, 0], [-36, 18],
    [38, -16], [46, -16], [54, -16], [62, -16],
    [38, 16], [46, 16], [54, 16], [62, 16],
  ];
  for (const [tx, tz] of treeCoords) {
    trunkT.push({ x: tx, y: groundY + 1.1, z: tz, sx: 0.24, sy: 2.2, sz: 0.24 });
    crownT.push({ x: tx, y: groundY + 3.1, z: tz, sx: 1.55, sy: 1.85, sz: 1.55 });
  }
  siteGroup.add(buildInstanced(new THREE.CylinderGeometry(0.7, 1, 1, 7), MAT.trunk, trunkT, true, false));
  siteGroup.add(buildInstanced(new THREE.DodecahedronGeometry(1, 0), MAT.foliage, crownT, true, true));
}

// Build all blocks + site
for (const b of BLOCKS) buildBlock(b);
buildSite();

// ============================================================
// 7. STATE, CAMERA FLY-TO & ON-DEMAND 60 FPS RENDER LOOP
// ============================================================
const state = {
  selectedBb: null,
  interiorMode: false, // true => selected shop roof hidden, door open, cutaway/interior
  walkinMode: false,
  hideAllRoof: false,
  hideTruss: false,
  showMezz: true,
  openAllDoors: false,
  showLabels: true,
  showSite: true,
};

let needsRender = true;
let animActive = false;
let lastTime = performance.now();

const camAnim = {
  active: false,
  t: 0,
  dur: 0.72,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTarget: new THREE.Vector3(),
  toTarget: new THREE.Vector3(),
};

function requestRender() {
  needsRender = true;
  if (!animActive) {
    animActive = true;
    lastTime = performance.now();
    requestAnimationFrame(tick);
  }
}

function flyTo(pos, target, dur = 0.72) {
  camAnim.active = true;
  camAnim.t = 0;
  camAnim.dur = dur;
  camAnim.fromPos.copy(camera.position);
  camAnim.toPos.set(pos[0], pos[1], pos[2]);
  camAnim.fromTarget.copy(controls.target);
  camAnim.toTarget.set(target[0], target[1], target[2]);
  requestRender();
}

const PRESETS = {
  perspektif: { pos: [50, 28, -50], target: [0, 3.2, 0] },
  on:         { pos: [0, 12, -58],  target: [0, 3.8, 0] },
  arka:       { pos: [0, 12, 58],   target: [0, 3.8, 0] },
  sag:        { pos: [62, 13, 0],   target: [0, 3.8, 0] },
  sol:        { pos: [-62, 13, 0],  target: [0, 3.8, 0] },
  plan:       { pos: [0, 82, -0.5], target: [0, 0, 0] },
};

// ============================================================
// 8. 3D PROJECTED SHOP LABELS (1..14)
// ============================================================
const labelsLayer = document.getElementById("labels-layer");
const labelEls = new Map();
const _proj = new THREE.Vector3();

for (const [bbNo, shop] of shopRegistry.entries()) {
  const el = document.createElement("div");
  el.className = "shop-label";
  el.textContent = `${bbNo}`;
  el.title = `${bbNo}. NOLU B.B. (Dükkan)`;
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    selectShop(bbNo);
  });
  labelsLayer.appendChild(el);
  labelEls.set(bbNo, el);
}

function updateLabels() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (const [bbNo, shop] of shopRegistry.entries()) {
    const el = labelEls.get(bbNo);
    if (!state.showLabels || state.walkinMode) {
      el.style.display = "none";
      continue;
    }
    _proj.copy(shop.labelWorldPos).project(camera);
    if (_proj.z > 1) {
      el.style.display = "none";
      continue;
    }
    const sx = (_proj.x * 0.5 + 0.5) * w;
    const sy = (-_proj.y * 0.5 + 0.5) * h;
    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) {
      el.style.display = "none";
      continue;
    }
    el.style.display = "block";
    el.style.left = `${sx.toFixed(1)}px`;
    el.style.top = `${sy.toFixed(1)}px`;
    el.classList.toggle("selected", state.selectedBb === bbNo);
  }
}

// ============================================================
// 9. SHOP SELECTION, INTERIOR / EXTERIOR & VISIBILITY SYNC
// ============================================================
const shopCard = document.getElementById("shop-card");
const hintPill = document.getElementById("hint-pill");
const btnInterior = document.getElementById("sc-interior");
const btnWalkin = document.getElementById("sc-walkin");

function syncVisibility() {
  for (const tg of allTrussGroups) tg.visible = !state.hideTruss;
  for (const mg of allMezzGroups) mg.visible = state.showMezz;
  siteGroup.visible = state.showSite;

  for (const [bbNo, shop] of shopRegistry.entries()) {
    const isSel = state.selectedBb === bbNo;
    shop.hlGroup.visible = isSel && !state.walkinMode;
    shop.roofGroup.visible = !state.hideAllRoof && !(isSel && state.interiorMode && !state.walkinMode);
    shop.targetDoorOpen = (state.openAllDoors || (isSel && (state.interiorMode || state.walkinMode))) ? 1 : 0;
  }

  document.querySelectorAll(".shop-chip").forEach((c) => {
    c.classList.toggle("selected", Number(c.dataset.bb) === state.selectedBb);
  });

  btnInterior.textContent = state.interiorMode ? "Dış Görünüm" : "İç Görünüm";
  btnWalkin.classList.toggle("active", state.walkinMode);
  requestRender();
}

function selectShop(bbNo, enterInterior = false) {
  const shop = shopRegistry.get(bbNo);
  if (!shop) return;
  state.selectedBb = bbNo;
  state.interiorMode = enterInterior;
  state.walkinMode = false;

  document.getElementById("sc-title").textContent = `${shop.bbNo}. NOLU B.B. (Dükkan)`;
  document.getElementById("sc-side").textContent = shop.rowLabel;
  document.getElementById("sc-ground").textContent = `${shop.groundArea.toFixed(2).replace(".", ",")} m²`;
  document.getElementById("sc-mezz").textContent = `${shop.mezzArea.toFixed(2).replace(".", ",")} m²`;
  document.getElementById("sc-wc").textContent = `${shop.wcArea.toFixed(2).replace(".", ",")} m²`;
  const totalNet = (shop.groundArea + shop.mezzArea + shop.wcArea).toFixed(2).replace(".", ",");
  document.getElementById("sc-meta").innerHTML =
    `<strong>Toplam Net:</strong> ${totalNet} m² · <strong>Kapı:</strong> ${shop.doorW.toFixed(2).replace(".", ",")}×4,87 m (YK1 100/210)<br/>` +
    `<strong>Pencere:</strong> ${shop.winCode} (+5,37/+7,17) · <strong>Kotlar:</strong> +0,00 / +3,80 / +7,00 / +8,45 m`;

  shopCard.classList.add("visible");
  hintPill.classList.add("hidden");

  if (enterInterior) {
    flyToShopInterior(shop);
  } else {
    flyToShopExterior(shop);
  }
  syncVisibility();
}

function flyToShopExterior(shop) {
  const s = shop.side;
  flyTo(
    [shop.cx + 7.5, 8.2, shop.facadeZ + s * 16.5],
    [shop.cx, 3.6, s * 8.5]
  );
}

function flyToShopInterior(shop) {
  const s = shop.side;
  // Elevated cutaway looking right into the open shop, mezzanine (+3.80), stairs & WC
  flyTo(
    [shop.cx - shop.stairDir * 2.4, 14.2, shop.facadeZ + s * 7.5],
    [shop.cx, 2.2, s * 5.2]
  );
}

function flyToShopWalkin(shop) {
  const s = shop.side;
  // Standing right inside the open sectional door looking toward mezzanine, 22-step stair & WC
  flyTo(
    [shop.cx - shop.stairDir * 1.9, 2.35, s * 15.0],
    [shop.cx + shop.stairDir * 0.6, 2.55, s * 2.6]
  );
}

function clearSelection(flyOverview = true) {
  state.selectedBb = null;
  state.interiorMode = false;
  state.walkinMode = false;
  shopCard.classList.remove("visible");
  hintPill.classList.remove("hidden");
  syncVisibility();
  if (flyOverview) {
    const p = PRESETS.perspektif;
    flyTo(p.pos, p.target);
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.classList.toggle("active", b.dataset.view === "perspektif")
    );
  }
}

// ============================================================
// 10. UI WIRING & RAYCAST CLICK/TAP
// ============================================================
const frontGrid = document.getElementById("shop-grid-front");
const backGrid = document.getElementById("shop-grid-back");
for (let n = 1; n <= 7; n++) {
  const b = document.createElement("button");
  b.className = "shop-chip"; b.dataset.bb = String(n); b.textContent = String(n);
  b.addEventListener("click", () => selectShop(n));
  frontGrid.appendChild(b);
}
for (let n = 14; n >= 8; n--) {
  const b = document.createElement("button");
  b.className = "shop-chip"; b.dataset.bb = String(n); b.textContent = String(n);
  b.addEventListener("click", () => selectShop(n));
  backGrid.appendChild(b);
}

const panel = document.getElementById("panel");
const btnPanel = document.getElementById("btn-panel");
if (isMobile) {
  panel.classList.add("collapsed");
  btnPanel.classList.remove("active");
}
btnPanel.addEventListener("click", () => {
  const c = panel.classList.toggle("collapsed");
  btnPanel.classList.toggle("active", !c);
});

document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.view;
    const p = PRESETS[key];
    if (!p) return;
    document.querySelectorAll("[data-view]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.walkinMode = false;
    flyTo(p.pos, p.target);
    syncVisibility();
  });
});

function bindToggle(id, prop) {
  const el = document.getElementById(id);
  el.addEventListener("click", () => {
    state[prop] = !state[prop];
    el.classList.toggle("on", state[prop]);
    syncVisibility();
  });
}
bindToggle("tog-roof", "hideAllRoof");
bindToggle("tog-truss", "hideTruss");
bindToggle("tog-mezz", "showMezz");
bindToggle("tog-doors", "openAllDoors");
bindToggle("tog-labels", "showLabels");
bindToggle("tog-site", "showSite");

document.getElementById("sc-close").addEventListener("click", () => clearSelection(false));
document.getElementById("sc-site").addEventListener("click", () => clearSelection(true));
btnInterior.addEventListener("click", () => {
  if (!state.selectedBb) return;
  const shop = shopRegistry.get(state.selectedBb);
  state.interiorMode = !state.interiorMode;
  state.walkinMode = false;
  if (state.interiorMode) flyToShopInterior(shop);
  else flyToShopExterior(shop);
  syncVisibility();
});
btnWalkin.addEventListener("click", () => {
  if (!state.selectedBb) return;
  const shop = shopRegistry.get(state.selectedBb);
  state.walkinMode = !state.walkinMode;
  if (state.walkinMode) {
    state.interiorMode = true;
    flyToShopWalkin(shop);
  } else {
    flyToShopInterior(shop);
  }
  syncVisibility();
});

const modal = document.getElementById("info-modal");
document.getElementById("btn-info").addEventListener("click", () => modal.classList.add("open"));
document.getElementById("modal-close").addEventListener("click", () => modal.classList.remove("open"));
modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener("pointerdown", (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener("pointerup", (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hitBoxes, false);
  if (hits.length > 0) {
    const bbNo = hits[0].object.userData.bbNo;
    if (bbNo) selectShop(bbNo);
  }
});

controls.addEventListener("change", requestRender);
controls.addEventListener("start", () => { camAnim.active = false; requestRender(); });

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  requestRender();
});

window.__BOZOK_3D__ = {
  selectShop,
  clearSelection,
  flyTo,
  setState(patch) { Object.assign(state, patch); syncVisibility(); },
  getStats() {
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    };
  },
};

// ============================================================
// 11. MAIN ANIMATION LOOP (Lazy when idle, silky 60 FPS active)
// ============================================================
function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  let keepGoing = false;

  if (camAnim.active) {
    camAnim.t += dt / camAnim.dur;
    const u = Math.min(camAnim.t, 1);
    const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, ease);
    controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, ease);
    camera.lookAt(controls.target);
    if (u >= 1) {
      camAnim.active = false;
      const wasDamp = controls.enableDamping;
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = wasDamp;
    } else {
      keepGoing = true;
    }
    needsRender = true;
  }

  for (const shop of shopRegistry.values()) {
    const diff = shop.targetDoorOpen - shop.doorOpenRatio;
    if (Math.abs(diff) > 0.002) {
      shop.doorOpenRatio += diff * Math.min(1, dt * 7.5);
      const open = shop.doorOpenRatio;
      shop.doorGroup.scale.y = Math.max(0.08, 1 - open * 0.92);
      shop.doorGroup.position.y = open * shop.doorH * 0.92;
      keepGoing = true;
      needsRender = true;
    }
  }

  if (!camAnim.active) {
    const prevPos = camera.position.clone();
    controls.update();
    if (camera.position.distanceToSquared(prevPos) > 1e-7) {
      keepGoing = true;
      needsRender = true;
    }
  }

  if (needsRender) {
    renderer.render(scene, camera);
    updateLabels();
    needsRender = false;
  }

  if (keepGoing) {
    requestAnimationFrame(tick);
  } else {
    animActive = false;
  }
}

syncVisibility();
requestRender();
