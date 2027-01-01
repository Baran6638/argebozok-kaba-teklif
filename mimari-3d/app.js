import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { BLOCKS } from "./blocks-data.js?v=7";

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

// Deterministic pseudo-random helper so procedural textures look consistent across devices
function seededRand(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const texConcrete = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(101);
  ctx.fillStyle = "#d5d1c8";
  ctx.fillRect(0, 0, w, h);
  // Subtle tonal mottling (precast architectural concrete)
  for (let i = 0; i < 45; i++) {
    const r = 18 + rnd() * 34;
    const v = 198 + Math.floor(rnd() * 26);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 8},0.08)`;
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 1800; i++) {
    const v = 188 + Math.floor(rnd() * 36);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 7},0.20)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  // Precast panel joints (shadow + highlight bevel)
  ctx.strokeStyle = "rgba(95,90,82,0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.75, 0.75, w - 1.5, h - 1.5);
  ctx.strokeStyle = "rgba(255,252,245,0.20)";
  ctx.lineWidth = 1;
  ctx.strokeRect(2.2, 2.2, w - 4.4, h - 4.4);
}, 2, 2);

const texWallExt = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(202);
  ctx.fillStyle = "#e6e1d7";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 55; i++) {
    const r = 16 + rnd() * 36;
    const v = 212 + Math.floor(rnd() * 24);
    ctx.fillStyle = `rgba(${v},${v - 4},${v - 9},0.09)`;
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 2000; i++) {
    const v = 205 + Math.floor(rnd() * 30);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 8},0.22)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  // Horizontal & vertical precast wall panel joints + subtle tie-hole accents
  for (const y of [0, h * 0.5]) {
    ctx.fillStyle = "rgba(102,96,88,0.26)";
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = "rgba(255,253,248,0.28)";
    ctx.fillRect(0, y + 2, w, 1.2);
  }
  ctx.fillStyle = "rgba(102,96,88,0.16)";
  ctx.fillRect(w * 0.5, 0, 1.5, h);
  ctx.fillStyle = "rgba(115,109,100,0.22)";
  for (const px of [w * 0.16, w * 0.84]) {
    for (const py of [h * 0.25, h * 0.75]) {
      ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}, 4, 2);

const texFloor = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(303);
  ctx.fillStyle = "#bcc1c6";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const v = 172 + Math.floor(rnd() * 30);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.22)`;
    ctx.fillRect(rnd() * w, rnd() * h, 3, 3);
  }
  ctx.strokeStyle = "rgba(80,86,94,0.24)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}, 12, 8);

const texSectionalDoor = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(404);
  ctx.fillStyle = "#2f363e";
  ctx.fillRect(0, 0, w, h);
  const panels = 12, ph = h / panels;
  for (let i = 0; i < panels; i++) {
    const y = i * ph;
    // Insulated steel panel with subtle micro-rib and crisp joint bevel
    const grad = ctx.createLinearGradient(0, y, 0, y + ph);
    grad.addColorStop(0.00, "#505a65");
    grad.addColorStop(0.07, "#3a424b");
    grad.addColorStop(0.45, "#323941");
    grad.addColorStop(0.50, "#292f36");
    grad.addColorStop(0.54, "#3b434c");
    grad.addColorStop(0.90, "#2d333b");
    grad.addColorStop(0.96, "#1b2026");
    grad.addColorStop(1.00, "#4a535e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, w, ph);
  }
  // Subtle vertical steel stile lines at edges & center
  ctx.fillStyle = "rgba(18,22,27,0.35)";
  ctx.fillRect(0, 0, 5, h);
  ctx.fillRect(w - 5, 0, 5, h);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(w * 0.5 - 1, 0, 2, h);
  // Bottom rubber weather seal
  ctx.fillStyle = "#171b20";
  ctx.fillRect(0, h - 7, w, 7);
  // Micro metallic grain
  for (let i = 0; i < 600; i++) {
    const v = 50 + Math.floor(rnd() * 30);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 8},0.10)`;
    ctx.fillRect(rnd() * w, rnd() * h, 4, 1);
  }
}, 1, 1);

const texRoof = makeCanvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = "#b4bcc4";
  ctx.fillRect(0, 0, w, h);
  const ribs = 16, rw = w / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = ctx.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, "#97a1ab");
    grad.addColorStop(0.32, "#d2d9e0");
    grad.addColorStop(0.68, "#aeb7c0");
    grad.addColorStop(1, "#87919b");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, rw, h);
  }
}, 4, 2);

const texAsphalt = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(505);
  ctx.fillStyle = "#3a3f45";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    const v = 46 + Math.floor(rnd() * 24);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.14)`;
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, 14 + rnd() * 28, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 3000; i++) {
    const v = 42 + Math.floor(rnd() * 44);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.34)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
}, 28, 22);

const texSidewalk = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(606);
  ctx.fillStyle = "#cecac2";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1200; i++) {
    const v = 186 + Math.floor(rnd() * 30);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.22)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  ctx.strokeStyle = "rgba(115,110,102,0.22)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(w, i * 64); ctx.stroke();
  }
}, 14, 6);

const texGrass = makeCanvasTex(256, 256, (ctx, w, h) => {
  const rnd = seededRand(707);
  ctx.fillStyle = "#7a9361";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    const g = 132 + Math.floor(rnd() * 28);
    ctx.fillStyle = `rgba(${g - 22},${g},${g - 48},0.16)`;
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, 14 + rnd() * 34, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 1800; i++) {
    const g = 122 + Math.floor(rnd() * 38);
    ctx.fillStyle = `rgba(${g - 20},${g},${g - 46},0.22)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 3);
  }
}, 32, 26);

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
  door: new THREE.MeshStandardMaterial({ map: texSectionalDoor, roughness: 0.40, metalness: 0.58, envMapIntensity: 0.65 }),
  pedDoor: new THREE.MeshStandardMaterial({ color: 0x262c33, roughness: 0.4, metalness: 0.55 }),
  aluFrame: new THREE.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.35, metalness: 0.72 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x8cc3e4, roughness: 0.08, metalness: 0.35, envMapIntensity: 1.15,
    transparent: true, opacity: 0.58, side: THREE.DoubleSide
  }),
  roof: new THREE.MeshStandardMaterial({ map: texRoof, roughness: 0.38, metalness: 0.52, envMapIntensity: 0.55, side: THREE.DoubleSide }),
  metalDark: new THREE.MeshStandardMaterial({ color: 0x2d343d, roughness: 0.42, metalness: 0.68 }),
  // High-contrast closed stair materials (visible from top, bottom, side & inside!)
  stairTread: new THREE.MeshStandardMaterial({ color: 0xe0a15b, roughness: 0.70, metalness: 0.0 }),
  stairRiser: new THREE.MeshStandardMaterial({ color: 0xa95f32, roughness: 0.80, metalness: 0.0 }),
  stairSoffit: new THREE.MeshStandardMaterial({ color: 0xdad3c6, roughness: 0.78, metalness: 0.02 }),
  stairLanding: new THREE.MeshStandardMaterial({ color: 0xf0c48c, roughness: 0.74, metalness: 0.0 }),
  stairFrame: new THREE.MeshStandardMaterial({ color: 0x20384f, roughness: 0.48, metalness: 0.28 }),
  wcWall: new THREE.MeshStandardMaterial({ map: texTile, roughness: 0.45, metalness: 0.05 }),
  wcDoor: new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.5, metalness: 0.1 }),
  waterTank: new THREE.MeshStandardMaterial({ color: 0x1d70b8, roughness: 0.35, metalness: 0.1 }),
  asphalt: new THREE.MeshStandardMaterial({ map: texAsphalt, roughness: 0.92, metalness: 0.02 }),
  sidewalk: new THREE.MeshStandardMaterial({ map: texSidewalk, roughness: 0.86, metalness: 0.02 }),
  curb: new THREE.MeshStandardMaterial({ color: 0xd9d6ce, roughness: 0.80, metalness: 0.03 }),
  paintWhite: new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
  grass: new THREE.MeshStandardMaterial({ map: texGrass, roughness: 0.96, metalness: 0.0 }),
  gravel: new THREE.MeshStandardMaterial({ color: 0xbeb8ac, roughness: 0.95, metalness: 0.0 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x6a4e39, roughness: 0.92 }),
  foliage: new THREE.MeshStandardMaterial({ color: 0x477440, roughness: 0.85 }),
  foliageLight: new THREE.MeshStandardMaterial({ color: 0x5d8d4f, roughness: 0.84 }),
  lampPole: new THREE.MeshStandardMaterial({ color: 0x5a636e, roughness: 0.36, metalness: 0.72, envMapIntensity: 0.6 }),
  lampHead: new THREE.MeshStandardMaterial({ color: 0xfdf6e3, emissive: 0xfff0c4, emissiveIntensity: 0.35, roughness: 0.3 }),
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
scene.background = new THREE.Color(0xc2dbf0);
scene.fog = new THREE.FogExp2(0xd4e4f2, 0.00125);

// Lightweight procedural sky/ground environment map for subtle glass & metal reflections (0 extra draw calls)
{
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 64; envCanvas.height = 32;
  const ectx = envCanvas.getContext("2d");
  const eg = ectx.createLinearGradient(0, 0, 0, 32);
  eg.addColorStop(0.00, "#4b8bc7");
  eg.addColorStop(0.38, "#b7d7f2");
  eg.addColorStop(0.50, "#e9f0f6");
  eg.addColorStop(0.54, "#9d9a92");
  eg.addColorStop(1.00, "#666c61");
  ectx.fillStyle = eg;
  ectx.fillRect(0, 0, 64, 32);
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  envTex.dispose();
  pmrem.dispose();
}

const skyGeo = new THREE.SphereGeometry(520, 24, 16);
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

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.3, 850);
camera.position.set(isMobile ? 148 : 118, isMobile ? 84 : 68, isMobile ? -148 : -118);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minDistance = 4;
controls.maxDistance = 320;
controls.target.set(0, 3.0, 0);

const hemi = new THREE.HemisphereLight(0xdff0ff, 0x8d8578, 0.88);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff6e8, 1.65);
sun.position.set(95, 110, -85);
sun.castShadow = true;
const shadowRes = isMobile ? 1024 : 2048;
sun.shadow.mapSize.set(shadowRes, shadowRes);
sun.shadow.camera.near = 20;
sun.shadow.camera.far = 360;
sun.shadow.camera.left = -125;
sun.shadow.camera.right = 125;
sun.shadow.camera.top = 90;
sun.shadow.camera.bottom = -90;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.025;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xc2dcf7, 0.45);
fillLight.position.set(-90, 40, 90);
scene.add(fillLight);

// ============================================================
// 4. INSTANCED GEOMETRY HELPER
// ============================================================
const _dummy = new THREE.Object3D();
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);

function buildInstanced(geo, mat, transforms, castShadow = true, receiveShadow = true) {
  if (!transforms.length) return null;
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

function addInst(parent, geo, mat, transforms, castShadow = true, receiveShadow = true) {
  const m = buildInstanced(geo, mat, transforms, castShadow, receiveShadow);
  if (m) parent.add(m);
  return m;
}

// ============================================================
// 5. DATA-DRIVEN BLOCK BUILDER (All 6 Projects + Solid Stairs)
// ============================================================
const shopRegistry = new Map();  // uid -> runtime object
const blockRegistry = new Map(); // blockId -> { cfg, root, bannerWorldPos }
const hitBoxes = [];
const allRoofCladding = [];
const allTrussGroups = [];
const allMezzGroups = [];

function buildBlock(cfg) {
  const root = new THREE.Group();
  root.position.set(...cfg.position);
  root.rotation.y = cfg.rotationY;
  scene.add(root);
  root.updateMatrixWorld(true);

  const k = cfg.kots;
  const totalLen = cfg.bayWidths.reduce((a, b) => a + b, 0);
  const halfLen = totalLen / 2;
  const halfW = cfg.frontDepth + cfg.mezzDepth;
  const fullW = halfW * 2;
  const colS = cfg.colSize;

  const axisX = [-halfLen];
  for (const w of cfg.bayWidths) axisX.push(axisX[axisX.length - 1] + w);
  const axisZ = [-halfW, -cfg.mezzDepth, 0, cfg.mezzDepth, halfW];

  const toWorld = (lx, ly, lz) => root.localToWorld(new THREE.Vector3(lx, ly, lz));

  blockRegistry.set(cfg.id, {
    cfg,
    root,
    bannerWorldPos: toWorld(0, k.ridge + 3.2, 0),
  });

  // --- A. Ground Floor Slab (+0.00 m) ---
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen + colS + 0.1, 0.22, fullW + colS + 0.1),
    MAT.floor
  );
  slab.position.set(0, -0.11, 0);
  slab.receiveShadow = true;
  root.add(slab);

  // --- B. Precast Columns + Corbels ---
  const colT = [];
  const corbelT = [];
  for (let xi = 0; xi < axisX.length; xi++) {
    const x = axisX[xi];
    for (let zi = 0; zi < axisZ.length; zi++) {
      // Inside 778-B open hall (bays 1..3, i.e., interior axes xi=2,3), omit A1/B1 intermediate columns for open floor!
      if (cfg.isSpecialHall && xi >= 2 && xi < axisX.length - 1 && (zi === 1 || zi === 3)) continue;
      const z = axisZ[zi];
      const h = (zi === 0 || zi === 4) ? k.eave + 0.45 : k.eave;
      colT.push({ x, y: h / 2, z, sx: colS, sy: h, sz: colS });
      if ((zi === 1 || zi === 2 || zi === 3) && !(cfg.isSpecialHall && xi >= 2)) {
        corbelT.push({ x, y: k.mezz - 0.55, z, sx: colS + 0.28, sy: 0.32, sz: colS + 0.28 });
      }
      if (zi === 0 || zi === 2 || zi === 4) {
        corbelT.push({ x, y: k.eave - 0.22, z, sx: colS + 0.16, sy: 0.36, sz: colS + 0.30 });
      }
    }
  }
  addInst(root, unitBox, MAT.concrete, colT, true, true);
  addInst(root, unitBox, MAT.concreteDark, corbelT, false, true);

  // --- C. Walls ---
  const wallT = [];
  if (cfg.isSpecialHall) {
    // 778-B: central spine wall ONLY in bay 0 (between 1. B.B. & 3. B.B.)!
    const b0w = cfg.bayWidths[0];
    wallT.push({ x: (axisX[0] + axisX[1]) / 2, y: k.eave / 2, z: 0, sx: b0w, sy: k.eave, sz: 0.22 });
    // Party wall at axisX[1] separating bay 0 (1 & 3 B.B.) from 2. B.B. big hall
    wallT.push({ x: axisX[1], y: k.eave / 2, z: 0, sx: 0.20, sy: k.eave, sz: fullW - 0.1 });
  } else {
    // Standard: full central spine wall along Axis B
    wallT.push({ x: 0, y: k.eave / 2, z: 0, sx: totalLen, sy: k.eave, sz: 0.22 });
    for (let i = 1; i < axisX.length - 1; i++) {
      wallT.push({ x: axisX[i], y: k.eave / 2, z: 0, sx: 0.20, sy: k.eave, sz: fullW - 0.1 });
    }
  }
  // Exterior end walls (left & right ends)
  wallT.push({ x: axisX[0], y: k.eave / 2, z: 0, sx: 0.26, sy: k.eave, sz: fullW });
  wallT.push({ x: axisX[axisX.length - 1], y: k.eave / 2, z: 0, sx: 0.26, sy: k.eave, sz: fullW });
  addInst(root, unitBox, MAT.wallExt, wallT, true, true);

  // Gable triangular end walls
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

  // --- D. Precast Gutter Beams (45x45) ---
  addInst(root, unitBox, MAT.concreteDark, [
    { x: 0, y: k.eave + 0.22, z: -halfW, sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
    { x: 0, y: k.eave + 0.22, z: 0,      sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
    { x: 0, y: k.eave + 0.22, z: halfW,  sx: totalLen + colS + 0.1, sy: 0.45, sz: 0.48 },
  ], true, true);

  // --- E. Precast Roof Trusses (MAKAS) & Purlins (AŞIK) ---
  const trussGroup = new THREE.Group();
  root.add(trussGroup);
  allTrussGroups.push(trussGroup);

  const span = halfW;
  const rise = k.ridge - k.eave;
  const trussShape = new THREE.Shape();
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
  addInst(trussGroup, trussGeo, MAT.concrete, trussT, true, true);

  const purlinT = [];
  const slopeRise = rise - 0.36;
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
  addInst(trussGroup, unitBox, MAT.concreteDark, purlinT, false, true);

  // --- F. Mezzanine, Solid All-Angle Stairs, WCs, Doors, Windows, Roof Cladding ---
  const mezzGroup = new THREE.Group();
  root.add(mezzGroup);
  allMezzGroups.push(mezzGroup);

  const mezzBeamT = [];
  const mezzSlabT = [];
  const parapetT = [];
  const railPostT = [];
  const railBarT = [];
  const stairTreadT = [];
  const stairRiserT = [];
  const stairSoffitT = [];
  const stairLandingT = [];
  const stairStringerT = [];
  const stairRailT = [];
  const stairGuardT = [];
  const wcWallT = [];
  const wcDoorT = [];
  const tankT = [];
  const spandrelT = [];
  const mullionT = [];
  const ventT = [];

  const slopeLen = Math.hypot(span / 2, slopeRise) + 0.12;
  const roofAngle = slopeAngle;

  // Helper to build a single facade bay (door + upper clerestory window + spandrels)
  function addFacadeBay(bayCx, doorW, doorH, side, targetDoorList) {
    const facadeZ = side * halfW;
    spandrelT.push({ x: bayCx, y: (k.doorTop + k.winBot) / 2, z: facadeZ, sx: doorW + 0.06, sy: k.winBot - k.doorTop, sz: 0.30 });
    spandrelT.push({ x: bayCx, y: k.winTop + 0.14, z: facadeZ, sx: doorW + 0.06, sy: 0.28, sz: 0.30 });

    const winH = k.winTop - k.winBot;
    const winY = (k.winBot + k.winTop) / 2;
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(doorW, winH), MAT.glass);
    winGlass.position.set(bayCx, winY, facadeZ);
    root.add(winGlass);

    mullionT.push({ x: bayCx, y: k.winBot + 0.04, z: facadeZ, sx: doorW, sy: 0.08, sz: 0.12 });
    mullionT.push({ x: bayCx, y: k.winTop - 0.04, z: facadeZ, sx: doorW, sy: 0.08, sz: 0.12 });
    for (let m = 0; m <= 5; m++) {
      const mx = bayCx - doorW / 2 + (m / 5) * doorW;
      mullionT.push({ x: mx, y: winY, z: facadeZ, sx: 0.07, sy: winH, sz: 0.12 });
    }
    const paneW = doorW / 5;
    const leftPaneX = bayCx - doorW / 2 + paneW * 0.5;
    ventT.push({ x: leftPaneX - 0.22, y: k.winTop - 0.36, z: facadeZ + side * 0.04, rx: Math.PI / 2, sx: 0.13, sy: 0.08, sz: 0.13 });
    ventT.push({ x: leftPaneX + 0.22, y: k.winTop - 0.36, z: facadeZ + side * 0.04, rx: Math.PI / 2, sx: 0.13, sy: 0.08, sz: 0.13 });

    const doorGroup = new THREE.Group();
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.10), MAT.door);
    doorPanel.position.set(0, doorH / 2, 0);
    doorPanel.castShadow = true; doorPanel.receiveShadow = true;
    doorGroup.add(doorPanel);

    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.00, 2.10, 0.13), MAT.pedDoor);
    ped.position.set(0.35, 1.05, 0);
    doorGroup.add(ped);
    const pedGlass = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.145), MAT.glass);
    pedGlass.position.set(0.35, 1.62, 0);
    doorGroup.add(pedGlass);

    doorGroup.position.set(bayCx, 0, facadeZ - side * 0.06);
    root.add(doorGroup);
    targetDoorList.push({ group: doorGroup, doorH });
  }

  // Helper to build a solid, all-angle 22-step staircase + mezzanine opening + WC + water tank
  function addStandardMezzAndStair(x0, x1, bw, side, dir) {
    const cx = (x0 + x1) / 2;
    const clearW = bw - 0.24;
    const edgeZ = side * cfg.mezzDepth;

    // Mezzanine beam, 60cm parapet & 50cm metal railing (H=110cm) along gallery edge
    mezzBeamT.push({ x: cx, y: k.mezz - 0.40, z: edgeZ, sx: clearW, sy: 0.38, sz: 0.34 });
    parapetT.push({ x: cx, y: k.mezz + 0.30, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.60, sz: 0.15 });
    railBarT.push({ x: cx, y: k.railTop - 0.02, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.045, sz: 0.045 });
    railBarT.push({ x: cx, y: k.parapetTop + 0.25, z: edgeZ - side * 0.08, sx: clearW - 0.25, sy: 0.03, sz: 0.03 });
    for (let p = 0; p <= 5; p++) {
      const px = x0 + 0.45 + (p / 5) * (bw - 0.90);
      railPostT.push({ x: px, y: k.parapetTop + 0.25, z: edgeZ - side * 0.08, sx: 0.04, sy: 0.50, sz: 0.04 });
    }

    // WC (2.97 m², h=2.80 m) + K1-80/210 door + 1 m³ blue water tank on top
    const wcW = 1.85, wcD = 1.60;
    const wcX = dir === 1 ? (x1 - 0.15 - wcW / 2) : (x0 + 0.15 + wcW / 2);
    const wcZ = side * (0.14 + wcD / 2);
    wcWallT.push({ x: wcX, y: k.wcTop / 2, z: wcZ, sx: wcW, sy: k.wcTop, sz: wcD });
    wcDoorT.push({ x: wcX, y: 1.05, z: wcZ + side * (wcD / 2 + 0.02), sx: 0.80, sy: 2.10, sz: 0.06 });
    tankT.push({ x: wcX, y: k.wcTop + 0.36, z: wcZ, rz: Math.PI / 2, sx: 0.36, sy: 1.15, sz: 0.36 });

    // SOLID ALL-ANGLE 22-STEP STAIRCASE (M: 22 x 17.27 / 27)
    const steps = 22;
    const run = 0.27;
    const riseStep = k.mezz / steps;
    const startU = 0.85 - (bw < 9 ? 0.30 : 0.0);
    const X = (u) => dir === 1 ? x0 + u : x1 - u;
    const runLen = (steps - 1) * run; // 5.67 m
    const topU = startU + runLen;
    const endU = bw - 0.12;
    const stairW = 1.10;
    const stairZ = side * 0.73;
    const openD = 1.355;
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
        sx: 0.045, sy: high - low, sz: stairW
      });
    }

    // SOLID INCLINED WAIST / SOFFIT SLAB underneath steps so it reads 100% solid from BELOW & EVERY ANGLE!
    const pitch = riseStep / run;
    const ang = Math.atan(pitch);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const waistThick = 0.16;
    // Inner step corner line passes through (startU + run, riseStep) with slope pitch.
    // Offset perpendicular downward by waistThick/2 so top face of waist sits right against step inner corners!
    const wStart = startU + 0.22;
    const wEnd = topU + 0.05;
    const wMidU = (wStart + wEnd) / 2;
    const wLen = (wEnd - wStart) / cosA;
    const innerCornerY = (wMidU - startU) * pitch;
    stairSoffitT.push({
      x: X(wMidU) + dir * (waistThick / 2) * sinA,
      y: innerCornerY - (waistThick / 2) * cosA - 0.01,
      z: stairZ,
      rz: dir * ang,
      sx: wLen,
      sy: waistThick,
      sz: stairW + 0.01
    });

    // Upper landing connecting final riser to mezzanine
    stairLandingT.push({
      x: X((topU + endU) / 2), y: k.mezz - 0.11, z: side * ((0.075 + openD) / 2),
      sx: endU - topU, sy: 0.22, sz: openD - 0.075
    });

    // Mezzanine slab beside stair opening + small closure before first step
    const slabEndD = cfg.mezzDepth - 0.075;
    mezzSlabT.push({
      x: cx, y: k.mezz - 0.11, z: side * ((openD + slabEndD) / 2),
      sx: clearW, sy: 0.22, sz: slabEndD - openD
    });
    if (startU - 0.22 > 0.10) {
      mezzSlabT.push({
        x: X((0.12 + startU - 0.10) / 2), y: k.mezz - 0.11, z: side * ((0.075 + openD) / 2),
        sx: startU - 0.22, sy: 0.22, sz: openD - 0.075
      });
    }

    // Two closed steel side stringers flanking the treads & waist
    const noseY = (u) => riseStep + (u - startU) * pitch;
    const strStart = startU + 0.25;
    const strEnd = topU;
    const strLen = (strEnd - strStart) / cosA;
    for (const d of [0.145, 1.315]) {
      stairStringerT.push({
        x: X((strStart + strEnd) / 2),
        y: noseY((strStart + strEnd) / 2) - 0.17,
        z: side * d, rz: dir * ang,
        sx: strLen, sy: 0.28, sz: 0.065
      });
    }

    // 110 cm handrail, mid-rail & vertical balusters on open side
    const railZ = side * 1.315;
    const railA = startU + run * 0.5;
    const railB = topU - run * 0.5;
    const railMid = (railA + railB) / 2;
    const railLen = (railB - railA) / cosA;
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
    const yLast = (steps - 1) * riseStep;
    stairRailT.push({ x: X(railB), y: yLast - 0.17 + 1.27 / 2, z: railZ, sx: 0.05, sy: 1.27, sz: 0.05 });

    // Guard railing along mezzanine stair opening edge
    const guardA = 0.30, guardB = topU, guardZ = side * (openD + 0.035);
    for (const h of [0.55, 1.10]) {
      stairGuardT.push({
        x: X((guardA + guardB) / 2), y: k.mezz + h, z: guardZ,
        sx: guardB - guardA, sy: h === 1.10 ? 0.05 : 0.03, sz: 0.045
      });
    }
    for (let n = 0; n <= 7; n++) {
      stairGuardT.push({
        x: X(guardA + (guardB - guardA) * n / 7),
        y: k.mezz + 0.55, z: guardZ, sx: 0.04, sy: 1.10, sz: 0.04
      });
    }
  }

  for (const shop of cfg.shops) {
    const i = shop.bayIndex;
    const baySpan = shop.baySpan || 1;
    const x0 = axisX[i];
    const x1 = axisX[i + baySpan];
    const bw = x1 - x0;
    const cx = (x0 + x1) / 2;
    const isHall = shop.row === "hall";
    const side = shop.row === "front" ? -1 : 1; // for hall, side=+1 default for camera front/south
    const doors = [];

    // 1. Per-Shop Roof Cladding Segment
    const shopRoofGroup = new THREE.Group();
    const roofSides = isHall ? [-1, 1] : [side];
    for (const gs of roofSides) {
      const gableCenterZ = gs * (halfW / 2);
      for (const rSide of [-1, 1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.08, slopeLen), MAT.roof);
        panel.position.set(
          cx,
          k.eave + 0.36 + slopeRise / 2 + 0.21,
          gableCenterZ + rSide * (span / 4)
        );
        panel.rotation.x = rSide * roofAngle;
        panel.castShadow = true; panel.receiveShadow = true;
        shopRoofGroup.add(panel);
      }
      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.09, 0.32), MAT.concreteDark);
      ridgeCap.position.set(cx, k.ridge + 0.23, gableCenterZ);
      shopRoofGroup.add(ridgeCap);
    }
    root.add(shopRoofGroup);
    allRoofCladding.push(shopRoofGroup);

    // 2. Facade bays (doors + windows) & Interior
    if (isHall) {
      // 778-B 2. NOLU B.B. (921.95 m² hall): 3 bays on north (-1) + 3 bays on south (+1)
      for (let b = 0; b < baySpan; b++) {
        const bcx = (axisX[i + b] + axisX[i + b + 1]) / 2;
        addFacadeBay(bcx, shop.doorW, shop.doorH, -1, doors);
        addFacadeBay(bcx, shop.doorW, shop.doorH,  1, doors);
      }
      // Corner office mezzanine (56.50 m²) + solid stair + WC on the west edge of the hall (against axisX[1])
      const hmW = 9.0, hmD = 6.2;
      const hmCx = x0 + hmW / 2 + 0.15;
      mezzSlabT.push({ x: hmCx, y: k.mezz - 0.11, z: 0, sx: hmW, sy: 0.22, sz: hmD });
      mezzBeamT.push({ x: hmCx, y: k.mezz - 0.40, z: hmD / 2, sx: hmW, sy: 0.38, sz: 0.34 });
      mezzBeamT.push({ x: hmCx, y: k.mezz - 0.40, z: -hmD / 2, sx: hmW, sy: 0.38, sz: 0.34 });
      parapetT.push({ x: x0 + hmW + 0.15, y: k.mezz + 0.30, z: 0, sx: 0.15, sy: 0.60, sz: hmD });
      railBarT.push({ x: x0 + hmW + 0.15, y: k.railTop - 0.02, z: 0, sx: 0.045, sy: 0.045, sz: hmD });
      wcWallT.push({ x: x0 + 1.15, y: k.wcTop / 2, z: 0, sx: 1.85, sy: k.wcTop, sz: 1.60 });
      wcDoorT.push({ x: x0 + 2.09, y: 1.05, z: 0, sx: 0.06, sy: 2.10, sz: 0.80 });
      tankT.push({ x: x0 + 1.15, y: k.wcTop + 0.36, z: 0, rz: Math.PI / 2, sx: 0.36, sy: 1.15, sz: 0.36 });
    } else {
      addFacadeBay(cx, shop.doorW, shop.doorH, side, doors);
      addStandardMezzAndStair(x0, x1, bw, side, shop.stairDir);
    }

    // 3. Highlight & HitBox
    const hlD = isHall ? fullW - 0.3 : halfW - 0.3;
    const hlZ = isHall ? 0 : side * (halfW / 2);
    const hlGroup = new THREE.Group();
    const hlFloor = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.3, hlD), MAT.highlight);
    hlFloor.rotation.x = -Math.PI / 2;
    hlFloor.position.set(cx, 0.04, hlZ);
    hlGroup.add(hlFloor);
    const hlEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(bw - 0.1, k.eave, hlD + 0.2)),
      MAT.highlightEdge
    );
    hlEdges.position.set(cx, k.eave / 2, hlZ);
    hlGroup.add(hlEdges);
    hlGroup.visible = false;
    root.add(hlGroup);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(bw - 0.15, k.eave, hlD + 0.15),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(cx, k.eave / 2, hlZ);
    hitBox.userData.uid = shop.uid;
    root.add(hitBox);
    hitBoxes.push(hitBox);

    const facadeZ = (isHall ? 1 : side) * halfW;
    shopRegistry.set(shop.uid, {
      ...shop,
      root,
      toWorld,
      cx,
      bw,
      side: isHall ? 1 : side,
      isHall,
      facadeZ,
      halfW,
      doors,
      doorOpenRatio: 0,
      targetDoorOpen: 0,
      roofGroup: shopRoofGroup,
      hlGroup,
      labelWorldPos: toWorld(cx, k.eave + 1.3, isHall ? 0 : facadeZ + side * 0.2),
    });
  }

  // Commit instanced meshes for this block
  addInst(mezzGroup, unitBox, MAT.mezzSlab, mezzSlabT, true, true);
  addInst(mezzGroup, unitBox, MAT.stairLanding, stairLandingT, true, true);
  addInst(mezzGroup, unitBox, MAT.concreteDark, mezzBeamT, true, true);
  addInst(mezzGroup, unitBox, MAT.wallInt, parapetT, true, true);
  addInst(mezzGroup, unitBox, MAT.metalDark, railBarT, false, false);
  addInst(mezzGroup, unitBox, MAT.metalDark, railPostT, false, false);
  addInst(mezzGroup, unitBox, MAT.stairFrame, stairGuardT, false, false);

  addInst(root, unitBox, MAT.concrete, spandrelT, true, true);
  addInst(root, unitBox, MAT.aluFrame, mullionT, false, false);
  addInst(root, cylGeo, MAT.concreteDark, ventT, false, false);
  addInst(root, unitBox, MAT.stairTread, stairTreadT, true, true);
  addInst(root, unitBox, MAT.stairRiser, stairRiserT, false, true);
  addInst(root, unitBox, MAT.stairSoffit, stairSoffitT, true, true);
  addInst(root, unitBox, MAT.stairFrame, stairStringerT, true, true);
  addInst(root, unitBox, MAT.stairFrame, stairRailT, false, false);
  addInst(root, unitBox, MAT.wcWall, wcWallT, true, true);
  addInst(root, unitBox, MAT.wcDoor, wcDoorT, false, false);
  addInst(root, cylGeo, MAT.waterTank, tankT, false, false);
}

// ============================================================
// 6. FULL SITE CONTEXT (3 Parcels: 777/1, 778/1, 792/1 + Roads + Parking)
// ============================================================
const siteGroup = new THREE.Group();
scene.add(siteGroup);

function buildSite() {
  const groundY = -0.15;
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(650, 520), MAT.grass);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = groundY - 0.10;
  terrain.receiveShadow = true;
  siteGroup.add(terrain);

  // Gravel/concrete parcel bases — PDF vaziyet: 792 batıda, 777 kuzeydoğuda, 778 güneydoğuda
  const parcelBoxes = [
    { x:  27.2, y: groundY - 0.04, z: -29.75, sx: 128.4, sy: 0.06, sz: 48.9 }, // Ada 777
    { x:  26.5, y: groundY - 0.04, z:  31.75, sx: 127.0, sy: 0.06, sz: 44.9 }, // Ada 778
    { x: -70.95, y: groundY - 0.04, z:   0.0, sx:  40.9, sy: 0.06, sz: 108.4 }, // Ada 792
  ];
  addInst(siteGroup, unitBox, MAT.gravel, parcelBoxes, false, true);

  // Concrete aprons around the 3 physical blocks
  const aprons = [
    { x:  26.85, y: groundY + 0.01, z: -27.80, sx: 123.7, sy: 0.10, sz: 38.5 }, // 777 A+B
    { x:  16.38, y: groundY + 0.01, z:  31.81, sx: 104.1, sy: 0.10, sz: 38.5 }, // 778 A+B
    { x: -70.57, y: groundY + 0.01, z:  -3.01, sx:  36.2, sy: 0.10, sz: 96.1 }, // 792 A+B
  ];
  addInst(siteGroup, unitBox, MAT.sidewalk, aprons, false, true);

  // Asphalt road network around the PDF layout
  const roads = [
    { x:  -0.5, y: groundY - 0.01, z: -61.0, sx: 208, sy: 0.06, sz: 13.0 }, // North road
    { x:  -0.5, y: groundY - 0.01, z:   2.0, sx: 208, sy: 0.06, sz: 14.0 }, // Middle road (777-778)
    { x:  -0.5, y: groundY - 0.01, z:  61.0, sx: 208, sy: 0.06, sz: 13.0 }, // South road
    { x: -98.2, y: groundY - 0.01, z:   0.0, sx:  13, sy: 0.06, sz: 135.0 }, // West of 792
    { x: -43.75, y: groundY - 0.01, z:  0.0, sx:  13, sy: 0.06, sz: 135.0 }, // Between 792 and 777/778
    { x:  97.7, y: groundY - 0.01, z:   0.0, sx:  12, sy: 0.06, sz: 135.0 }, // East of 777/778
  ];
  addInst(siteGroup, unitBox, MAT.asphalt, roads, false, true);

  // Angled parking stripes along all 3 physical blocks
  const stripeT = [];
  // Ada 777 North & South
  for (const z of [-48.6, -7.4]) {
    for (let x = -28; x <= 82; x += 4.2) {
      stripeT.push({ x, y: groundY + 0.03, z, ry: z < -27.8 ? -0.45 : 0.45, sx: 0.12, sy: 0.01, sz: 4.5 });
    }
  }
  // Ada 778 North & South
  for (const z of [11.4, 52.2]) {
    for (let x = -28; x <= 62; x += 4.2) {
      stripeT.push({ x, y: groundY + 0.03, z, ry: z < 31.8 ? -0.45 : 0.45, sx: 0.12, sy: 0.01, sz: 4.5 });
    }
  }
  // Ada 792 West & East
  for (const x of [-89.6, -51.4]) {
    for (let z = -45; z <= 40; z += 4.4) {
      stripeT.push({ x, y: groundY + 0.03, z, ry: x < -70.57 ? 1.12 : -1.12, sx: 0.12, sy: 0.01, sz: 4.2 });
    }
  }
  // Dashed road center lines
  for (let x = -96; x <= 96; x += 8.0) {
    stripeT.push({ x, y: groundY + 0.03, z: -61.0, sx: 3.6, sy: 0.01, sz: 0.15 });
    stripeT.push({ x, y: groundY + 0.03, z:  61.0, sx: 3.6, sy: 0.01, sz: 0.15 });
    stripeT.push({ x, y: groundY + 0.03, z:   2.0, sx: 3.6, sy: 0.01, sz: 0.15 });
  }
  for (let z = -54; z <= 54; z += 8.0) {
    stripeT.push({ x: -98.2, y: groundY + 0.03, z, sx: 0.15, sy: 0.01, sz: 3.6 });
    stripeT.push({ x: -43.75, y: groundY + 0.03, z, sx: 0.15, sy: 0.01, sz: 3.6 });
    stripeT.push({ x:  97.7, y: groundY + 0.03, z, sx: 0.15, sy: 0.01, sz: 3.6 });
  }
  // Pedestrian crosswalks at the junction between 792 and 777/778, on the 777-778 road
  for (let k = -3; k <= 3; k++) {
    stripeT.push({ x: -51.4, y: groundY + 0.03, z: 2.0 + k * 1.15, sx: 2.8, sy: 0.01, sz: 0.50 });
    stripeT.push({ x: -43.75 + k * 1.15, y: groundY + 0.03, z: -5.6, sx: 0.50, sy: 0.01, sz: 2.6 });
    stripeT.push({ x: -43.75 + k * 1.15, y: groundY + 0.03, z:  9.6, sx: 0.50, sy: 0.01, sz: 2.6 });
  }
  addInst(siteGroup, unitBox, MAT.paintWhite, stripeT, false, false);

  // Raised concrete curbs framing all 3 parcels
  const curbT = [];
  const addCurbRect = (cx, cz, sx, sz) => {
    const h = 0.16, t = 0.24, y = groundY + h / 2;
    curbT.push({ x: cx, y, z: cz - sz / 2, sx: sx + t, sy: h, sz: t });
    curbT.push({ x: cx, y, z: cz + sz / 2, sx: sx + t, sy: h, sz: t });
    curbT.push({ x: cx - sx / 2, y, z: cz, sx: t, sy: h, sz: sz });
    curbT.push({ x: cx + sx / 2, y, z: cz, sx: t, sy: h, sz: sz });
  };
  addCurbRect( 27.2, -29.75, 128.4, 48.9);
  addCurbRect( 26.5,  31.75, 127.0, 44.9);
  addCurbRect(-70.95,  0.0,  40.9, 108.4);
  addInst(siteGroup, unitBox, MAT.curb, curbT, true, true);

  // Street lamp posts
  const poleT = [], armT = [], headT = [];
  const lamps = [
    // Middle avenue between Ada 777 & 778
    [-24, -4.2,  1], [  8, -4.2,  1], [ 40, -4.2,  1], [ 68, -4.2,  1],
    [-10,  8.2, -1], [ 22,  8.2, -1], [ 54,  8.2, -1],
    // North & South avenues, building side
    [-60, -54.2, -1], [-10, -54.2, -1], [ 40, -54.2, -1],
    [-60,  54.2,  1], [-10,  54.2,  1], [ 40,  54.2,  1],
    // Avenue between Ada 792 and Ada 777/778
    [-38.6, -32, 0, -1], [-38.6,  2, 0, -1], [-38.6, 34, 0, -1],
    [-49.1, -22, 0,  1], [-49.1, 22, 0,  1],
  ];
  for (const L of lamps) {
    const [lx, lz, dirZ = 0, dirX = 0] = L;
    poleT.push({ x: lx, y: groundY + 3.75, z: lz, sx: 0.13, sy: 7.5, sz: 0.13 });
    if (dirZ !== 0) {
      armT.push({ x: lx, y: groundY + 7.45, z: lz + dirZ * 0.75, sx: 0.08, sy: 0.08, sz: 1.5 });
      headT.push({ x: lx, y: groundY + 7.36, z: lz + dirZ * 1.45, sx: 0.24, sy: 0.09, sz: 0.50 });
    } else {
      armT.push({ x: lx + dirX * 0.75, y: groundY + 7.45, z: lz, sx: 1.5, sy: 0.08, sz: 0.08 });
      headT.push({ x: lx + dirX * 1.45, y: groundY + 7.36, z: lz, sx: 0.50, sy: 0.09, sz: 0.24 });
    }
  }
  addInst(siteGroup, cylGeo, MAT.lampPole, poleT, true, false);
  addInst(siteGroup, unitBox, MAT.lampPole, armT, false, false);
  addInst(siteGroup, unitBox, MAT.lampHead, headT, false, false);

  // Trees along outer parcel edges
  const trunkT = [], crownDarkT = [], crownLightT = [];
  const trees = [
    [-108.5, -42, 1.05], [-108.5, -22, 0.92], [-108.5, 0, 1.10], [-108.5, 22, 0.95], [-108.5, 42, 1.08],
    [ 90.5, -42, 1.00], [ 90.5, -20, 1.12], [ 90.5, 22, 0.94], [ 90.5, 42, 1.04],
    [-86, -71.5, 1.02], [-70, -71.5, 1.14], [-54, -71.5, 0.96],
    [ 20,  71.5, 0.95], [ 46,  71.5, 1.08], [ 72,  71.5, 1.00],
  ];
  for (const [tx, tz, sc] of trees) {
    trunkT.push({ x: tx, y: groundY + 1.15 * sc, z: tz, sx: 0.22 * sc, sy: 2.3 * sc, sz: 0.22 * sc });
    crownDarkT.push({ x: tx, y: groundY + 3.05 * sc, z: tz, sx: 1.65 * sc, sy: 1.65 * sc, sz: 1.65 * sc });
    crownLightT.push({ x: tx + 0.35 * sc, y: groundY + 3.95 * sc, z: tz - 0.25 * sc, sx: 1.15 * sc, sy: 1.15 * sc, sz: 1.15 * sc });
  }
  const treeGeo = new THREE.IcosahedronGeometry(1, 1);
  addInst(siteGroup, new THREE.CylinderGeometry(0.65, 1, 1, 7), MAT.trunk, trunkT, true, false);
  addInst(siteGroup, treeGeo, MAT.foliage, crownDarkT, true, true);
  addInst(siteGroup, treeGeo, MAT.foliageLight, crownLightT, true, true);
}

for (const b of BLOCKS) buildBlock(b);
buildSite();

// ============================================================
// 7. STATE, CAMERA FLY-TO & ON-DEMAND 60 FPS RENDER LOOP
// ============================================================
const state = {
  activeBlockId: "ALL",
  selectedUid: null,
  interiorMode: false,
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
  perspektif: { pos: isMobile ? [148, 84, -148] : [118, 68, -118], target: [0, 3.0, 0] },
  on:         { pos: [0, 28, -138],   target: [0, 3.5, 0] },
  arka:       { pos: [0, 28, 138],    target: [0, 3.5, 0] },
  sag:        { pos: [165, 32, 0],    target: [0, 3.5, 0] },
  sol:        { pos: [-165, 32, 0],   target: [0, 3.5, 0] },
  plan:       { pos: [0, 195, -0.5],  target: [0, 0, 0] },
};

// ============================================================
// 8. 3D PROJECTED LABELS (Block Banners + Shop Numbers)
// ============================================================
const labelsLayer = document.getElementById("labels-layer");
const labelEls = new Map();
const bannerEls = new Map();
const _proj = new THREE.Vector3();

for (const [bid, binfo] of blockRegistry.entries()) {
  const el = document.createElement("div");
  el.className = "block-banner";
  el.textContent = `${binfo.cfg.name} (${binfo.cfg.shops.length} B.B.)`;
  el.addEventListener("click", (e) => { e.stopPropagation(); focusBlock(bid); });
  labelsLayer.appendChild(el);
  bannerEls.set(bid, el);
}

for (const [uid, shop] of shopRegistry.entries()) {
  const el = document.createElement("div");
  el.className = "shop-label";
  el.textContent = `${shop.bbNo}`;
  el.title = `${shop.blockName} – ${shop.bbNo}. NOLU B.B.`;
  el.addEventListener("click", (e) => { e.stopPropagation(); selectShop(uid); });
  labelsLayer.appendChild(el);
  labelEls.set(uid, el);
}

function updateLabels() {
  const w = window.innerWidth, h = window.innerHeight;
  const camDist = camera.position.distanceTo(controls.target);
  const showBanners = state.showLabels && !state.walkinMode && !state.selectedUid;
  const showShopNums = state.showLabels && !state.walkinMode && (state.activeBlockId !== "ALL" || camDist < 115);

  for (const [bid, binfo] of blockRegistry.entries()) {
    const el = bannerEls.get(bid);
    if (!showBanners) { el.style.display = "none"; continue; }
    _proj.copy(binfo.bannerWorldPos).project(camera);
    if (_proj.z > 1) { el.style.display = "none"; continue; }
    const sx = (_proj.x * 0.5 + 0.5) * w, sy = (-_proj.y * 0.5 + 0.5) * h;
    if (sx < -60 || sx > w + 60 || sy < -40 || sy > h + 40) { el.style.display = "none"; continue; }
    el.style.display = "block";
    el.style.left = `${sx.toFixed(1)}px`;
    el.style.top = `${sy.toFixed(1)}px`;
  }

  for (const [uid, shop] of shopRegistry.entries()) {
    const el = labelEls.get(uid);
    const inActiveBlock = state.activeBlockId === "ALL" || state.activeBlockId === shop.blockId;
    if (!showShopNums || !inActiveBlock) { el.style.display = "none"; continue; }
    _proj.copy(shop.labelWorldPos).project(camera);
    if (_proj.z > 1) { el.style.display = "none"; continue; }
    const sx = (_proj.x * 0.5 + 0.5) * w, sy = (-_proj.y * 0.5 + 0.5) * h;
    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) { el.style.display = "none"; continue; }
    el.style.display = "block";
    el.style.left = `${sx.toFixed(1)}px`;
    el.style.top = `${sy.toFixed(1)}px`;
    el.classList.toggle("selected", state.selectedUid === uid);
  }
}

// ============================================================
// 9. BLOCK SELECTOR, SHOP SELECTION & VISIBILITY SYNC
// ============================================================
const shopCard = document.getElementById("shop-card");
const hintPill = document.getElementById("hint-pill");
const btnInterior = document.getElementById("sc-interior");
const btnWalkin = document.getElementById("sc-walkin");
const frontGrid = document.getElementById("shop-grid-front");
const backGrid = document.getElementById("shop-grid-back");

function renderShopChipsForBlock(blockId) {
  const bid = blockId === "ALL" ? "777-A" : blockId;
  const binfo = blockRegistry.get(bid);
  if (!binfo) return;
  const cfg = binfo.cfg;
  document.getElementById("shop-sec-label").textContent = `Dükkan Seç (${cfg.name})`;
  frontGrid.innerHTML = "";
  backGrid.innerHTML = "";

  const fronts = cfg.shops.filter((s) => s.row === "front" || s.row === "hall");
  const backs  = cfg.shops.filter((s) => s.row === "back");

  document.getElementById("cap-front").textContent = cfg.isSpecialHall ? "Kuzey & Büyük Hol" : (cfg.rotationY ? "Batı Cephe" : "Ön Sıra (A Aksı)");
  document.getElementById("cap-back").textContent = cfg.isSpecialHall ? "Güney" : (cfg.rotationY ? "Doğu Cephe" : "Arka Sıra (C Aksı)");

  for (const s of fronts) {
    const b = document.createElement("button");
    b.className = "shop-chip"; b.dataset.uid = s.uid; b.textContent = String(s.bbNo);
    b.addEventListener("click", () => selectShop(s.uid));
    frontGrid.appendChild(b);
  }
  for (const s of backs) {
    const b = document.createElement("button");
    b.className = "shop-chip"; b.dataset.uid = s.uid; b.textContent = String(s.bbNo);
    b.addEventListener("click", () => selectShop(s.uid));
    backGrid.appendChild(b);
  }
}

function focusBlock(blockId) {
  state.activeBlockId = blockId;
  document.querySelectorAll("[data-block]").forEach((b) =>
    b.classList.toggle("active", b.dataset.block === blockId)
  );
  renderShopChipsForBlock(blockId);
  if (blockId === "ALL") {
    clearSelection(true);
    return;
  }
  state.selectedUid = null;
  state.interiorMode = false;
  state.walkinMode = false;
  shopCard.classList.remove("visible");
  hintPill.classList.remove("hidden");
  const binfo = blockRegistry.get(blockId);
  if (binfo) {
    const ov = binfo.cfg.cameraOverview;
    flyTo(ov.pos, ov.target);
  }
  syncVisibility();
}

function syncVisibility() {
  for (const tg of allTrussGroups) tg.visible = !state.hideTruss;
  for (const mg of allMezzGroups) mg.visible = state.showMezz;
  siteGroup.visible = state.showSite;

  for (const [uid, shop] of shopRegistry.entries()) {
    const isSel = state.selectedUid === uid;
    shop.hlGroup.visible = isSel && !state.walkinMode;
    shop.roofGroup.visible = !state.hideAllRoof && !(isSel && state.interiorMode && !state.walkinMode);
    shop.targetDoorOpen = (state.openAllDoors || (isSel && (state.interiorMode || state.walkinMode))) ? 1 : 0;
  }

  if (window.salesDraftReady === true) {
    if (state.selectedUid !== sales.uid) salesResetSelection();
    syncSalesVisuals();
  }
  document.querySelectorAll(".shop-chip").forEach((c) => {
    c.classList.toggle("selected", c.dataset.uid === state.selectedUid);
  });

  btnInterior.textContent = state.interiorMode ? "Dış Görünüm" : "İç Görünüm";
  btnWalkin.classList.toggle("active", state.walkinMode);
  requestRender();
}

function selectShop(uid, enterInterior = false) {
  const shop = shopRegistry.get(uid);
  if (!shop) return;
  if (state.activeBlockId !== shop.blockId) {
    state.activeBlockId = shop.blockId;
    document.querySelectorAll("[data-block]").forEach((b) =>
      b.classList.toggle("active", b.dataset.block === shop.blockId)
    );
    renderShopChipsForBlock(shop.blockId);
  }
  state.selectedUid = uid;
  state.interiorMode = enterInterior;
  state.walkinMode = false;

  document.getElementById("sc-title").textContent = `${shop.bbNo}. NOLU B.B. (${shop.isHall ? "Büyük Hol" : "Dükkan"})`;
  document.getElementById("sc-side").textContent = shop.rowLabel;
  document.getElementById("sc-ground").textContent = `${shop.groundArea.toFixed(2).replace(".", ",")} m²`;
  document.getElementById("sc-mezz").textContent = `${shop.mezzArea.toFixed(2).replace(".", ",")} m²`;
  document.getElementById("sc-wc").textContent = `${shop.wcArea.toFixed(2).replace(".", ",")} m²`;
  const totalNet = (shop.groundArea + shop.mezzArea + shop.wcArea).toFixed(2).replace(".", ",");
  document.getElementById("sc-meta").innerHTML =
    `<strong>Toplam Net:</strong> ${totalNet} m² · <strong>Kapı:</strong> ${shop.doorW.toFixed(2).replace(".", ",")}×4,87 m (YK1 100/210)<br/>` +
    `<strong>Pencere:</strong> ${shop.winCode} (+5,37/+7,17) · <strong>Kotlar:</strong> +0,00 / +3,80 / +7,00 / +8,45 m`;

  shopCard.classList.add("visible");
  if (window.salesDraftReady === true) salesResetSelection();
  hintPill.classList.add("hidden");

  if (enterInterior) flyToShopInterior(shop);
  else flyToShopExterior(shop);
  syncVisibility();
}

function flyToShopExterior(shop) {
  const s = shop.side;
  const dist = shop.isHall ? 24 : 16.5;
  const p = shop.toWorld(shop.cx + 7.5, shop.isHall ? 11.5 : 8.2, shop.facadeZ + s * dist);
  const t = shop.toWorld(shop.cx, 3.6, shop.isHall ? 0 : s * 8.5);
  flyTo([p.x, p.y, p.z], [t.x, t.y, t.z]);
}

function flyToShopInterior(shop) {
  const s = shop.side;
  const p = shop.toWorld(shop.cx - shop.stairDir * 2.4, shop.isHall ? 20.0 : 14.2, shop.facadeZ + s * (shop.isHall ? 12.0 : 7.5));
  const t = shop.toWorld(shop.cx, 2.2, shop.isHall ? 0 : s * 5.2);
  flyTo([p.x, p.y, p.z], [t.x, t.y, t.z]);
}

function flyToShopWalkin(shop) {
  const s = shop.side;
  const p = shop.toWorld(shop.cx - shop.stairDir * 1.9, 2.35, s * (shop.halfW - 2.25));
  const t = shop.toWorld(shop.cx + shop.stairDir * 0.6, 2.55, shop.isHall ? 0 : s * 2.6);
  flyTo([p.x, p.y, p.z], [t.x, t.y, t.z]);
}

function clearSelection(flyOverview = true) {
  state.selectedUid = null;
  state.interiorMode = false;
  state.walkinMode = false;
  shopCard.classList.remove("visible");
  hintPill.classList.remove("hidden");
  if (flyOverview) {
    state.activeBlockId = "ALL";
    document.querySelectorAll("[data-block]").forEach((b) =>
      b.classList.toggle("active", b.dataset.block === "ALL")
    );
    const p = PRESETS.perspektif;
    flyTo(p.pos, p.target);
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.classList.toggle("active", b.dataset.view === "perspektif")
    );
  }
  syncVisibility();
}

// ============================================================
// 10. UI WIRING & RAYCAST CLICK/TAP
// ============================================================
const blockGrid = document.getElementById("block-grid");
for (const b of BLOCKS) {
  const btn = document.createElement("button");
  btn.className = "ctrl-btn";
  btn.dataset.block = b.id;
  btn.textContent = b.shortLabel;
  btn.addEventListener("click", () => focusBlock(b.id));
  blockGrid.appendChild(btn);
}
blockGrid.querySelector('[data-block="ALL"]').addEventListener("click", () => focusBlock("ALL"));
renderShopChipsForBlock("777-A");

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
    const p = PRESETS[btn.dataset.view];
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
  if (!state.selectedUid) return;
  const shop = shopRegistry.get(state.selectedUid);
  state.interiorMode = !state.interiorMode;
  state.walkinMode = false;
  if (state.interiorMode) flyToShopInterior(shop);
  else flyToShopExterior(shop);
  syncVisibility();
});
btnWalkin.addEventListener("click", () => {
  if (!state.selectedUid) return;
  const shop = shopRegistry.get(state.selectedUid);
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
    const uid = hits[0].object.userData.uid;
    if (uid) selectShop(uid);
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
  focusBlock,
  selectShop,
  clearSelection,
  flyTo,
  setState(patch) { Object.assign(state, patch); syncVisibility(); },
  getShop(uid) {
    const s = shopRegistry.get(uid);
    if (!s) return null;
    const p = s.toWorld(s.cx, 0, s.isHall ? 0 : s.side * (s.halfW / 2));
    return { uid: s.uid, worldCenter: [p.x, p.y, p.z], toWorld: (x, y, z) => { const v = s.toWorld(x, y, z); return [v.x, v.y, v.z]; } };
  },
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
      for (const d of shop.doors) {
        d.group.scale.y = Math.max(0.08, 1 - open * 0.92);
        d.group.position.y = open * d.doorH * 0.92;
      }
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


// ============================================================
// 12. SHOP SALES TRACKING
// ============================================================
const sales = {
  ready: false, sold: new Set(), filter: "all", uid: null,
  revealed: null, timer: null, version: 0
};
const soldRoof = MAT.roof.clone();
soldRoof.color.set(0xe0a18a);
soldRoof.metalness = 0.15;
const remainingRoof = MAT.roof.clone();
remainingRoof.color.set(0x9bd4b5);
remainingRoof.metalness = 0.15;

const salesSoldFloorMat = new THREE.MeshBasicMaterial({
  color: 0xc47d66, transparent: true, opacity: 0.48, depthWrite: false
});
const salesRemainingFloorMat = new THREE.MeshBasicMaterial({
  color: 0x34d399, transparent: true, opacity: 0.38, depthWrite: false
});
const salesFloor = new Map();
for (const [uid, shop] of shopRegistry) {
  const src = shop.hlGroup.children[0];
  const m = new THREE.Mesh(src.geometry, salesSoldFloorMat);
  m.position.copy(src.position);
  m.position.y = 0.06;
  m.rotation.copy(src.rotation);
  m.visible = false;
  m.raycast = () => {};
  shop.root.add(m);
  salesFloor.set(uid, m);
}

function sEl(tag, cls = "", text = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function sBtn(text, cls, fn) {
  const b = sEl("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

const salesCard = sEl("div", "sales-card");
document.querySelector("#shop-card .shop-actions").before(salesCard);

const salesDialog = sEl("div", "modal-backdrop sales-dialog");
const salesDialogBox = sEl("div", "modal sales-dialog-box");
salesDialogBox.setAttribute("role", "dialog");
salesDialogBox.setAttribute("aria-modal", "true");
salesDialog.appendChild(salesDialogBox);
document.body.appendChild(salesDialog);

const SALES_API = "https://bozok-satis.apps.grok.bot";
let salesToken = null;
let salesTokenExpires = 0;
let salesSessionExpired = false;
let salesCancelPin = null;
let salesBusyVersion = null;

function salesClearAuth() {
  salesToken = null;
  salesTokenExpires = 0;
}
function salesHasAuth() {
  if (salesToken && Date.now() >= salesTokenExpires) {
    salesClearAuth();
    salesSessionExpired = true;
  }
  return !!salesToken;
}
function salesCancelled() {
  const e = new Error("İşlem iptal edildi.");
  e.cancelled = true;
  return e;
}
function salesDropPinPrompt() {
  if (salesCancelPin) {
    const cancel = salesCancelPin;
    salesCancelPin = null;
    cancel();
  }
}

async function salesApi(path, body, authenticated = false) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const usedToken = authenticated ? salesToken : null;
  if (authenticated) headers["Authorization"] = "Bearer " + usedToken;
  let r;
  try {
    r = await fetch(SALES_API + path, body ? {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store"
    } : { cache: "no-store" });
  } catch {
    throw new Error("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
  }
  let data = null;
  try { data = await r.json(); } catch { /* yanıt JSON olmayabilir */ }
  if (!r.ok) {
    let message = "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
    if (r.status === 429) {
      message = "Çok fazla hatalı PIN denemesi yapıldı. Lütfen 15 dakika sonra tekrar deneyin.";
    } else if (path === "/api/unlock" && (r.status === 403 || r.status === 401)) {
      message = "PIN kodu hatalı. Lütfen tekrar deneyin.";
    } else if (authenticated && (r.status === 403 || r.status === 401)) {
      message = "Oturumunuzun süresi doldu. Lütfen yönetici PIN kodunu tekrar girin.";
      if (salesToken === usedToken) {
        salesClearAuth();
        salesSessionExpired = true;
      }
    } else if (r.status < 500 && data && typeof data.error === "string") {
      message = data.error;
    }
    const error = new Error(message);
    error.status = r.status;
    throw error;
  }
  if (data === null) throw new Error("Sunucudan geçersiz yanıt alındı. Lütfen tekrar deneyin.");
  return data;
}

function salesClearTimer() {
  if (sales.timer) clearTimeout(sales.timer);
  sales.timer = null;
}
function salesCloseDialog() {
  sales.version++;
  salesDropPinPrompt();
  salesDialog.classList.remove("open");
  salesDialogBox.replaceChildren();
}
function salesMask() {
  salesClearTimer();
  sales.revealed = null;
  sales.version++;
  renderSalesCard();
}
function salesResetSelection() {
  salesClearTimer();
  sales.revealed = null;
  sales.uid = state.selectedUid;
  salesCloseDialog();
  renderSalesCard();
}

function salesDialogHead(title, uid) {
  sales.version++;
  salesDropPinPrompt();
  salesDialogBox.replaceChildren();
  const head = sEl("div", "sales-dialog-head");
  const wrapTitle = sEl("div");
  wrapTitle.appendChild(sEl("h2", "", title));
  const sh = shopRegistry.get(uid);
  wrapTitle.appendChild(sEl("div", "sales-dialog-sub", sh.blockName + " · " + sh.bbNo + ". NOLU B.B."));
  head.appendChild(wrapTitle);
  const close = sBtn("×", "shop-close", salesCloseDialog);
  close.setAttribute("aria-label", "Kapat");
  head.appendChild(close);
  salesDialogBox.appendChild(head);
  salesDialog.classList.add("open");
}

function salesFormActions(form, saveText) {
  const actions = sEl("div", "sales-form-actions");
  const save = sEl("button", "btn-primary", saveText);
  save.type = "submit";
  actions.append(sBtn("Vazgeç", "btn-secondary", salesCloseDialog), save);
  form.appendChild(actions);
  return save;
}

function salesAskPin(uid, purpose) {
  return new Promise((resolve, reject) => {
    salesDialogHead(purpose === "reveal" ? "Sahibini Göster" : "Yönetici Doğrulaması", uid);
    let done = false;
    salesCancelPin = () => {
      if (done) return;
      done = true;
      reject(salesCancelled());
    };
    const form = sEl("form");
    form.appendChild(sEl("p", "sales-description", salesSessionExpired
      ? "Oturumunuzun süresi doldu. Devam etmek için yönetici PIN kodunu tekrar girin."
      : purpose === "reveal" ? "Dükkan sahibinin adını görmek için yönetici PIN kodunu girin." :
      "Satış bilgisini kaydetmek veya düzenlemek için yönetici PIN kodunu girin."));
    const label = sEl("label", "sales-field-label", "Yönetici PIN");
    label.htmlFor = "sales-pin";
    const input = sEl("input", "sales-input");
    input.type = "password";
    input.id = "sales-pin";
    input.autocomplete = "off";
    input.inputMode = "numeric";
    input.required = true;
    input.placeholder = "PIN kodu";
    const err = sEl("div", "sales-error");
    err.setAttribute("role", "alert");
    form.append(label, input, err);
    const save = salesFormActions(form, purpose === "reveal" ? "Göster" : "Devam Et");
    salesDialogBox.appendChild(form);
    input.focus();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (save.disabled || done) return;
      save.disabled = true;
      err.textContent = "";
      const pin = input.value;
      try {
        const data = await salesApi("/api/unlock", { pin });
        if (done) return;
        if (!data || data.ok !== true || typeof data.token !== "string" || !data.token) {
          throw new Error("Yönetici doğrulaması tamamlanamadı. Lütfen tekrar deneyin.");
        }
        const ttl = Number(data.expiresIn);
        salesToken = data.token;
        salesTokenExpires = Date.now() + (Number.isFinite(ttl) && ttl > 0 ? ttl : 900) * 1000;
        salesSessionExpired = false;
        input.value = "";
        done = true;
        salesCancelPin = null;
        resolve();
      } catch (ex) {
        if (done) return;
        err.textContent = ex.message;
        save.disabled = false;
        input.select();
      }
    });
  });
}

async function salesAuthRequest(uid, purpose, path, body, tracker) {
  while (true) {
    if (tracker.v !== sales.version) throw salesCancelled();
    if (!salesHasAuth()) {
      await salesAskPin(uid, purpose);
      tracker.v = sales.version;
      if (tracker.restore) {
        salesDialogHead(tracker.restore.data.sold ? "Satış Bilgisini Düzenle" : "Satıldı olarak işaretle", uid);
        tracker.v = sales.version;
        salesDialogBox.appendChild(tracker.restore.form);
      }
    }
    try {
      const result = await salesApi(path, body, true);
      if (path !== "/api/save" && tracker.v !== sales.version) throw salesCancelled();
      return result;
    } catch (ex) {
      if (tracker.v !== sales.version) throw salesCancelled();
      if (ex.status === 403 || ex.status === 401) {
        salesSessionExpired = true;
        continue;
      }
      throw ex;
    }
  }
}

async function salesStart(uid, purpose) {
  if (salesBusyVersion !== null && salesBusyVersion.v === sales.version) return;
  const tracker = { v: sales.version, restore: null };
  salesBusyVersion = tracker;
  try {
    const data = await salesAuthRequest(uid, purpose, "/api/private", { shopId: uid }, tracker);
    if (tracker.v !== sales.version) return;
    if (purpose === "reveal") {
      salesCloseDialog();
      sales.revealed = { uid, buyer: data.buyer };
      renderSalesCard();
      salesClearTimer();
      sales.timer = setTimeout(salesMask, 30000);
    } else {
      salesOpenForm(uid, data);
    }
  } catch (ex) {
    if (ex.cancelled || tracker.v !== sales.version) return;
    salesDialogHead(purpose === "reveal" ? "Sahibini Göster" : "Yönetici Doğrulaması", uid);
    const err = sEl("div", "sales-error", ex.message);
    err.setAttribute("role", "alert");
    salesDialogBox.append(err, sBtn("Kapat", "btn-secondary", salesCloseDialog));
  } finally {
    if (salesBusyVersion === tracker) salesBusyVersion = null;
  }
}

function salesOpenForm(uid, data) {
  salesDialogHead(data.sold ? "Satış Bilgisini Düzenle" : "Satıldı olarak işaretle", uid);
  const form = sEl("form");
  let isSold = true;

  const row = sEl("div", "sales-toggle-row");
  row.appendChild(sEl("span", "", "Satıldı"));
  const toggle = sBtn("", "sales-switch", () => { isSold = !isSold; update(); });
  toggle.setAttribute("role", "switch");
  toggle.setAttribute("aria-label", "Satıldı");
  toggle.id = "sales-toggle";
  row.appendChild(toggle);

  const label = sEl("label", "sales-field-label", "Alıcı adı");
  label.htmlFor = "sales-buyer";
  const buyer = sEl("input", "sales-input");
  buyer.id = "sales-buyer";
  buyer.type = "text";
  buyer.maxLength = 100;
  buyer.autocomplete = "off";
  buyer.placeholder = "Ad soyad veya firma adı";
  buyer.value = data.buyer || "";

  const note = sEl("p", "sales-description sales-form-note");
  const err = sEl("div", "sales-error");
  err.setAttribute("role", "alert");
  form.append(row, label, buyer, note, err);
  const save = salesFormActions(form, "Kaydet");

  function update() {
    toggle.setAttribute("aria-checked", String(isSold));
    toggle.classList.toggle("on", isSold);
    buyer.disabled = !isSold;
    buyer.required = isSold;
    note.textContent = isSold
      ? "Kaydettikten sonra alıcının adı **** olarak gizlenir. Bu bilgiyi daha sonra düzenleyebilirsiniz."
      : "Kaydederseniz dükkan tekrar satılık olarak görünür ve alıcı kaydı silinir.";
  }
  update();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = buyer.value.trim();
    if (isSold && !name) {
      err.textContent = "Alıcı adını girin.";
      buyer.focus();
      return;
    }
    if (save.disabled) return;
    save.disabled = true;
    err.textContent = "";
    const tracker = { v: sales.version, restore: { uid, data, form } };
    try {
      const body = isSold ? { shopId: uid, sold: true, buyer: name } : { shopId: uid, sold: false };
      const result = await salesAuthRequest(uid, "edit", "/api/save", body, tracker);
      applySales(result);
      if (tracker.v === sales.version) {
        salesCloseDialog();
        salesMask();
      }
    } catch (ex) {
      save.disabled = false;
      if (ex.cancelled || tracker.v !== sales.version) return;
      err.textContent = ex.message;
    }
  });
  salesDialogBox.appendChild(form);
  buyer.focus();
}

function renderSalesCard() {
  salesCard.replaceChildren();
  const uid = state.selectedUid;
  if (!uid || !sales.ready) return;
  const row = sEl("div", "sales-line");
  if (!sales.sold.has(uid)) {
    row.appendChild(sEl("span", "sales-badge available", "Satılık"));
    const b = sBtn("Satıldı olarak işaretle", "sales-action", () => salesStart(uid, "edit"));
    b.id = "sales-mark";
    row.appendChild(b);
    salesCard.appendChild(row);
    return;
  }

  row.appendChild(sEl("span", "sales-badge sold", "Satıldı"));
  const edit = sBtn("Düzenle", "sales-action", () => {
    salesMask();
    salesStart(uid, "edit");
  });
  edit.id = "sales-edit";
  row.appendChild(edit);

  const owner = sEl("div", "sales-line sales-owner");
  const revealed = sales.revealed && sales.revealed.uid === uid;
  const nameWrap = sEl("div", "sales-owner-name");
  nameWrap.appendChild(sEl("span", "sales-owner-key", "Sahibi: "));
  const name = sEl("strong", "", revealed ? sales.revealed.buyer : "****");
  name.id = "sales-owner-name";
  nameWrap.appendChild(name);
  const reveal = sBtn(revealed ? "Gizle" : "Göster", "sales-link", () => {
    if (revealed) salesMask();
    else salesStart(uid, "reveal");
  });
  reveal.id = "sales-reveal";
  owner.append(nameWrap, reveal);
  salesCard.append(row, owner);
}

const infoBox = document.querySelector("#info-modal .modal");
infoBox.classList.add("sales-info");
const salesInfo = sEl("div", "sales-info-section");
const salesFilterBar = sEl("div", "sales-filters");
const salesList = sEl("div", "sales-list");
salesInfo.appendChild(sEl("h3", "sales-info-title", "Dükkan Satış Durumu"));
salesInfo.appendChild(salesFilterBar);
salesInfo.appendChild(sEl("div", "sales-legend", "Yeşil: satılık · Kahverengi: satıldı. Ayrıntılar için bir dükkana tıklayın."));
salesInfo.appendChild(salesList);
const salesShow3d = sBtn("Filtreyi 3D modelde göster", "btn-primary sales-show3d", () => {
  modal.classList.remove("open");
  requestRender();
});
salesInfo.appendChild(salesShow3d);

const salesSummary = sEl("details", "sales-summary");
salesSummary.appendChild(sEl("summary", "", "Site ölçüleri ve teknik bilgiler"));
const spec = infoBox.querySelector(".spec-table");
spec.before(salesInfo);
salesSummary.appendChild(spec);
salesInfo.after(salesSummary);

const salesFilterPill = sEl("div", "sales-filter-pill");
document.body.appendChild(salesFilterPill);

function salesMatches(uid) {
  return sales.filter === "all" || (sales.filter === "sold" ? sales.sold.has(uid) : !sales.sold.has(uid));
}

function renderSalesInfo() {
  salesFilterBar.replaceChildren();
  salesList.replaceChildren();
  const total = shopRegistry.size;
  const sold = sales.sold.size;
  const filters = [
    ["all", "Tümü", total], ["sold", "Satılanlar", sold], ["remaining", "Kalanlar", total - sold]
  ];
  for (const [key, title, count] of filters) {
    const b = sBtn("", "sales-filter" + (sales.filter === key ? " active" : ""), () => {
      sales.filter = key;
      renderSalesInfo();
      syncSalesVisuals();
    });
    b.dataset.salesFilter = key;
    b.setAttribute("aria-pressed", String(sales.filter === key));
    b.append(sEl("span", "", title), sEl("strong", "", String(count)));
    salesFilterBar.appendChild(b);
  }

  for (const b of BLOCKS) {
    const shops = [...b.shops].filter(s => salesMatches(s.uid)).sort((a, c) => a.bbNo - c.bbNo);
    if (!shops.length) continue;
    const group = sEl("div", "sales-group");
    const head = sEl("div", "sales-group-head");
    const nSold = b.shops.filter(s => sales.sold.has(s.uid)).length;
    head.append(sEl("span", "", b.name), sEl("small", "", nSold + " satıldı · " + (b.shops.length - nSold) + " kalan"));
    const grid = sEl("div", "sales-grid");
    for (const sh of shops) {
      const isSold = sales.sold.has(sh.uid);
      const chip = sBtn("", "sales-grid-item " + (isSold ? "sold" : "available"), () => {
        modal.classList.remove("open");
        selectShop(sh.uid);
      });
      chip.dataset.uid = sh.uid;
      chip.title = b.name + " – " + sh.bbNo + ". NOLU B.B. – " + (isSold ? "Satıldı" : "Satılık");
      chip.append(sEl("strong", "", String(sh.bbNo)), sEl("small", "", isSold ? "Satıldı" : "Satılık"));
      grid.appendChild(chip);
    }
    group.append(head, grid);
    salesList.appendChild(group);
  }
  if (!salesList.children.length) salesList.appendChild(sEl("p", "sales-description", "Bu filtreye uygun dükkan yok."));
}

function syncSalesVisuals() {
  if (!sales.ready) return;
  for (const [uid, shop] of shopRegistry) {
    const isSold = sales.sold.has(uid);
    let mat = MAT.roof;
    if (isSold) mat = soldRoof;
    else if (sales.filter === "remaining") mat = remainingRoof;
    for (const mesh of shop.roofGroup.children) {
      if (mesh.material === MAT.roof || mesh.material === soldRoof || mesh.material === remainingRoof) {
        mesh.material = mat;
      }
    }
    const floor = salesFloor.get(uid);
    floor.visible = !shop.roofGroup.visible && (isSold || sales.filter === "remaining");
    floor.material = isSold ? salesSoldFloorMat : salesRemainingFloorMat;

    const label = labelEls.get(uid);
    const text = String(shop.bbNo);
    if (label.textContent !== text) label.textContent = text;
    label.classList.toggle("sales-sold-label", isSold);
    label.title = shop.blockName + " – " + shop.bbNo + ". NOLU B.B. – " + (isSold ? "SATILDI" : "Satılık");
    label.classList.toggle("sales-dimmed", !salesMatches(uid));
  }
  document.querySelectorAll(".shop-chip").forEach(c => {
    c.classList.toggle("sales-sold-chip", sales.sold.has(c.dataset.uid));
  });

  salesFilterPill.replaceChildren();
  salesFilterPill.style.display = sales.filter === "all" ? "none" : "flex";
  if (sales.filter !== "all") {
    const count = sales.filter === "sold" ? sales.sold.size : shopRegistry.size - sales.sold.size;
    const open = sBtn((sales.filter === "sold" ? "Satılanlar" : "Kalanlar") + " (" + count + ")", "sales-pill-open", () => document.getElementById("btn-info").click());
    const reset = sBtn("Tümünü göster", "sales-pill-reset", () => {
      sales.filter = "all";
      renderSalesInfo();
      syncSalesVisuals();
    });
    salesFilterPill.append(open, reset);
  }
  requestRender();
}

function applySales(data) {
  if (!Array.isArray(data)) throw new Error("Satış bilgileri okunamadı.");
  sales.sold = new Set(data.filter(s => s.sold).map(s => s.shopId));
  sales.ready = true; window.salesDraftReady = true;
  renderSalesCard();
  renderSalesInfo();
  syncSalesVisuals();
}

document.getElementById("btn-info").addEventListener("click", () => {
  salesMask();
  salesApi("/api/sales").then(applySales).catch(console.error);
});
salesDialog.addEventListener("click", e => {
  if (e.target === salesDialog) salesCloseDialog();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") salesCloseDialog();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    salesCloseDialog();
    salesMask();
  }
});
window.addEventListener("pagehide", () => {
  salesCloseDialog();
  salesMask();
  salesClearAuth();
  salesSessionExpired = false;
});

salesApi("/api/sales").then(applySales).catch(ex => {
  salesCard.textContent = "Satış bilgileri yüklenemedi.";
  console.error(ex);
});
