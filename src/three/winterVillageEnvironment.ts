import * as THREE from 'three';
import {
  createCabinSignTexture,
  createCobbleRoadTexture,
  createIceRinkTexture,
  createRealisticSnowTextures,
  createShimmerRiverTexture,
  createWarmCafeWindowTexture,
  createWoodPlankTexture,
} from './winterTextures';

export function riverCenterX(z: number): number {
  return 6.8 + Math.sin(z * 0.2 + 0.5) * 1.9;
}

export function terrainHeightAt(x: number, z: number): number {
  const distFromCenter = Math.hypot(x * 0.55, z - 1.2);
  const clearingMask = THREE.MathUtils.smoothstep(distFromCenter, 5.8, 15.5);
  const hillRise = Math.max(0, -z - 6.5) * 0.25;
  const sideRise = Math.max(0, Math.abs(x) - 13.0) * 0.12;
  const gentleDrift =
    Math.sin(x * 0.28 + 0.5) * Math.cos(z * 0.24) * 0.24 +
    Math.sin(x * 0.72 - z * 0.45) * 0.08;

  // Shallow smooth dip along the pastel alpine river channel
  const distToRiver = Math.abs(x - riverCenterX(z));
  const riverCarve = distToRiver < 2.2 ? -0.28 * Math.cos((distToRiver / 2.2) * (Math.PI / 2)) : 0;

  return clearingMask * (gentleDrift + hillRise + sideRise) + riverCarve;
}

export interface SwayingPineTree {
  group: THREE.Group;
  swayPivot: THREE.Group;
  phase: number;
  snowDropMesh: THREE.Mesh;
  snowDropTimer: number;
  snowDropProgress: number;
  snowDropStartPos: THREE.Vector3;
}

export interface WinterCabinRig {
  group: THREE.Group;
  windowMaterials: THREE.MeshStandardMaterial[];
  warmPointLight: THREE.PointLight;
  chimneySmokeOrigin: THREE.Object3D;
  baristaSteamOrigin: THREE.Object3D;
  baristaAnchor: THREE.Object3D;
}

export interface HeroCoffeeMugRig {
  tableGroup: THREE.Group;
  mugGroup: THREE.Group;
  swirlSurface: THREE.Mesh;
  warmGlowLight: THREE.PointLight;
  steamOrigin: THREE.Object3D;
  swirlVelocity: number;
}

export interface DecoratedTreeRig {
  group: THREE.Group;
  starMesh: THREE.Mesh;
  lightMeshes: THREE.Mesh[];
}

export interface VillageRiverRig {
  group: THREE.Group;
  waterTexture: THREE.CanvasTexture;
}

export function createSnowTerrain(anisotropy: number): THREE.Mesh {
  const { map, bumpMap } = createRealisticSnowTextures(anisotropy);
  map.repeat.set(22, 22);
  bumpMap.repeat.set(22, 22);

  const geo = new THREE.PlaneGeometry(96, 88, 120, 108);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, terrainHeightAt(x, z));
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#f6faff',
    map,
    bumpMap,
    bumpScale: 0.032,
    roughness: 0.84,
    metalness: 0.0,
    sheen: 0.52,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color('#d2c5f0'),
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

// Soft pastel twilight alpine peaks (lavender-slate & snow-white — ZERO yellow)
export function createDistantMountains(): THREE.Group {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: '#536285', roughness: 0.9 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: '#f3f7ff', roughness: 0.84 });

  const peaks = [
    { x: -32, z: -34, r: 14.5, h: 14.5 },
    { x: -16, z: -37, r: 16.0, h: 16.8 },
    { x: -1.5, z: -38, r: 15.2, h: 15.8 },
    { x: 14, z: -36, r: 15.5, h: 16.2 },
    { x: 29, z: -33, r: 13.8, h: 13.8 },
  ];

  peaks.forEach((p) => {
    const mGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 9), rockMat);
    base.position.y = p.h * 0.5 - 1.0;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(p.r * 0.54, p.h * 0.5, 9), snowCapMat);
    cap.position.y = p.h * 0.77 - 0.95;
    mGroup.add(base, cap);
    mGroup.position.set(p.x, 0, p.z);
    group.add(mGroup);
  });

  return group;
}

export function createWinterMoonAndClouds(puffTex: THREE.CanvasTexture): {
  group: THREE.Group;
  clouds: THREE.Group[];
} {
  const group = new THREE.Group();

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#faf6ff' }),
  );
  moon.position.set(-14, 13.5, -26.0);
  group.add(moon);

  const haloMat = new THREE.SpriteMaterial({
    map: puffTex,
    color: '#e6d8fb',
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(11.5, 11.5, 1);
  halo.position.copy(moon.position);
  group.add(halo);

  const clouds: THREE.Group[] = [];
  const cloudMat = new THREE.MeshBasicMaterial({
    color: '#e8e2f8',
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  [-18, -6, 6, 18].forEach((cx, idx) => {
    const cGroup = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(1.35 + (k === 1 ? 0.45 : 0), 12, 10),
        cloudMat,
      );
      puff.scale.set(2.3, 0.52, 0.72);
      puff.position.set((k - 1) * 1.6, k === 1 ? 0.22 : 0, 0);
      cGroup.add(puff);
    }
    cGroup.position.set(cx, 10.6 + (idx % 2) * 1.5, -23.5 - idx * 0.9);
    group.add(cGroup);
    clouds.push(cGroup);
  });

  return { group, clouds };
}

// Shimmering Pastel-Blue Alpine River winding past the cottages!
export function createVillageRiver(anisotropy: number): VillageRiverRig {
  const group = new THREE.Group();
  const waterTexture = createShimmerRiverTexture(anisotropy);
  const segZ = 72;
  const segX = 6;
  const width = 2.7;
  const zStart = 18;
  const zEnd = -24;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const z = THREE.MathUtils.lerp(zStart, zEnd, tz);
    const cx = riverCenterX(z);
    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX;
      const x = cx + (tx - 0.5) * width;
      const y = Math.max(-0.08, terrainHeightAt(cx, z) + 0.14);
      positions.push(x, y, z);
      uvs.push(tx, tz);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#d8f0ff',
    map: waterTexture,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.94,
  });

  const water = new THREE.Mesh(geo, mat);
  water.receiveShadow = true;
  group.add(water);

  // Cute snow-frosted pebbles lining the riverbanks
  const pebbleMat = new THREE.MeshStandardMaterial({ color: '#9ab4cf', roughness: 0.78 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.85 });
  for (let i = 0; i < 28; i++) {
    const pz = -16 + i * 1.1;
    const side = i % 2 === 0 ? -1 : 1;
    const px = riverCenterX(pz) + side * (1.42 + (i % 3) * 0.12);
    const py = terrainHeightAt(px, pz) + 0.04;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.05, 0), pebbleMat);
    rock.scale.set(1.2, 0.58, 1.0);
    rock.position.set(px, py, pz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), snowCapMat);
    cap.scale.set(1.2, 0.4, 1.0);
    cap.position.set(px, py + 0.08, pz);
    group.add(rock, cap);
  }

  return { group, waterTexture };
}

// Charming Arched Pastel-White & Red Wooden Footbridge spanning the river
export function createRiverBridge(anisotropy: number, zPos = 2.6): THREE.Group {
  const bridge = new THREE.Group();
  const whiteWood = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture(anisotropy, '#e8eef7'),
    roughness: 0.65,
  });
  const blushTrim = new THREE.MeshStandardMaterial({ color: '#f2adc6', roughness: 0.58 });
  const redAccent = new THREE.MeshStandardMaterial({ color: '#c42b2b', roughness: 0.6 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f9fcff', roughness: 0.82 });

  const span = 3.8;
  const deckSegs = 12;
  for (let i = 0; i <= deckSegs; i++) {
    const t = i / deckSegs;
    const bx = (t - 0.5) * span;
    const archY = Math.sin(t * Math.PI) * 0.62;
    const slope = Math.cos(t * Math.PI) * 0.34;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 1.55), whiteWood);
    plank.position.set(bx, archY, 0);
    plank.rotation.z = slope;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridge.add(plank);

    if (i % 2 === 0) {
      [-0.72, 0.72].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.68, 8), whiteWood);
        post.position.set(bx, archY + 0.34, rz);
        post.castShadow = true;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), i === deckSegs / 2 ? redAccent : blushTrim);
        finial.position.set(bx, archY + 0.72, rz);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), snowMat);
        cap.scale.set(1.2, 0.5, 1.2);
        cap.position.set(bx, archY + 0.78, rz);
        bridge.add(post, finial, cap);
      });
    }
  }

  // Smooth curved handrails along both edges
  [-0.72, 0.72].forEach((rz) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push(new THREE.Vector3((t - 0.5) * span, Math.sin(t * Math.PI) * 0.62 + 0.62, rz));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.042, 8, false), blushTrim);
    rail.castShadow = true;
    bridge.add(rail);
  });

  const cx = riverCenterX(zPos);
  bridge.position.set(cx, terrainHeightAt(cx, zPos) + 0.16, zPos);
  return bridge;
}

export function cobbleRoadCenterX(z: number): number {
  return Math.sin(z * 0.24 + 0.45) * 2.1 + 0.8;
}

export function createWindingCobbleRoad(anisotropy: number): THREE.Mesh {
  const cobbleTex = createCobbleRoadTexture(anisotropy);
  const segZ = 68;
  const segX = 6;
  const width = 2.2;
  const zStart = 12.5;
  const zEnd = -18.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const z = THREE.MathUtils.lerp(zStart, zEnd, tz);
    const cx = cobbleRoadCenterX(z);
    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX;
      const x = cx + (tx - 0.5) * width;
      const y = terrainHeightAt(x, z) + 0.036;
      positions.push(x, y, z);
      uvs.push(tx, tz);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: cobbleTex,
    roughness: 0.86,
    metalness: 0.04,
  });

  const road = new THREE.Mesh(geo, mat);
  road.receiveShadow = true;
  return road;
}

// Decorated village tree with pastel pink/sky-blue/lavender/mint/white lights & rose-white star (ZERO yellow!)
export function createDecoratedVillageTree(
  anisotropy: number,
  x: number,
  z: number,
  scale = 1.0,
): DecoratedTreeRig {
  const { map: snowMap } = createRealisticSnowTextures(anisotropy);
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4138', roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#2b6b64', roughness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', map: snowMap, roughness: 0.82 });

  const ornamentColors = ['#c82b2b', '#f4a6c1', '#9ad1f5', '#c9b6f2'];
  const ornamentMats = ornamentColors.map(
    (col) =>
      new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.16,
        metalness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
  );

  const starMat = new THREE.MeshStandardMaterial({
    color: '#ffeef6',
    emissive: '#f4a6c1',
    emissiveIntensity: 1.45,
    roughness: 0.22,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.9, 10), trunkMat);
  trunk.position.y = 0.45;
  trunk.castShadow = true;
  group.add(trunk);

  const tiers = [
    { y: 1.25, r: 1.5, h: 1.52 },
    { y: 2.15, r: 1.22, h: 1.42 },
    { y: 2.98, r: 0.94, h: 1.25 },
    { y: 3.74, r: 0.64, h: 1.05 },
  ];

  const lightMeshes: THREE.Mesh[] = [];
  const bulbPalette = ['#f4a6c1', '#a9dcff', '#d4c2fb', '#a6eed8', '#ffffff'];

  tiers.forEach((tier, tIdx) => {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 14), pineMat);
    foliage.position.y = tier.y;
    foliage.castShadow = true;
    foliage.receiveShadow = true;

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(tier.r * 0.88, tier.h * 0.42, 14), snowMat);
    snowCap.position.y = tier.y + tier.h * 0.3;
    group.add(foliage, snowCap);

    const ornCount = Math.max(4, 7 - tIdx);
    for (let o = 0; o < ornCount; o++) {
      const ang = (o / ornCount) * Math.PI * 2 + tIdx * 0.55;
      const rad = tier.r * 0.78;
      const oy = tier.y - tier.h * 0.26 + (o % 2) * 0.16;
      const ornament = new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 14, 12),
        ornamentMats[(o + tIdx) % ornamentMats.length],
      );
      ornament.position.set(Math.cos(ang) * rad, oy, Math.sin(ang) * rad);
      group.add(ornament);
    }

    const bulbCount = Math.max(5, 9 - tIdx);
    for (let b = 0; b < bulbCount; b++) {
      const ang = (b / bulbCount) * Math.PI * 2 + tIdx * 0.9 + 0.3;
      const rad = tier.r * 0.83;
      const by = tier.y - tier.h * 0.14 + (b % 3) * 0.12;
      const bulbMat = new THREE.MeshBasicMaterial({
        color: bulbPalette[(b + tIdx) % bulbPalette.length],
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), bulbMat);
      bulb.position.set(Math.cos(ang) * rad, by, Math.sin(ang) * rad);
      group.add(bulb);
      lightMeshes.push(bulb);
    }
  });

  // Glowing pastel rose-white 5-point Star Topper
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.35 : 0.145;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(px, py);
    else starShape.lineTo(px, py);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starMesh.position.set(0, 4.44, 0);
  group.add(starMesh);

  const treePastelGlow = new THREE.PointLight('#f4b6d2', 2.4, 6.2, 1.5);
  treePastelGlow.position.set(0.3, 2.5, 0.9);
  group.add(treePastelGlow);

  group.scale.setScalar(scale);
  group.position.set(x, terrainHeightAt(x, z) - 0.06, z);

  return { group, starMesh, lightMeshes };
}

// Vintage slate-iron street lamp with icy-lavender / blush-white pastel lantern glow (ZERO yellow!)
export function createStreetLamp(
  puffTex: THREE.CanvasTexture,
  x: number,
  z: number,
  withPointLight = false,
): THREE.Group {
  const lamp = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2b364a', roughness: 0.44, metalness: 0.58 });
  const glassMat = new THREE.MeshBasicMaterial({ color: '#f3e8ff' });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 10), ironMat);
  base.position.y = 0.14;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 2.35, 10), ironMat);
  pole.position.y = 1.42;
  pole.castShadow = true;

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.12, 6), ironMat);
  collar.position.y = 2.56;
  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.34, 6), glassMat);
  lanternGlass.position.y = 2.78;
  const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 6), ironMat);
  roofCap.position.y = 3.04;
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.11, 6), snowMat);
  snowCap.position.y = 3.12;

  const haloMat = new THREE.SpriteMaterial({
    map: puffTex,
    color: '#e6c8f8',
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(2.0, 2.0, 1);
  halo.position.set(0, 2.78, 0);

  const poolMat = new THREE.MeshBasicMaterial({
    map: puffTex,
    color: '#d8e6ff',
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const groundPool = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), poolMat);
  groundPool.rotation.x = -Math.PI / 2;
  groundPool.position.y = 0.045;

  lamp.add(base, pole, collar, lanternGlass, roofCap, snowCap, halo, groundPool);

  if (withPointLight) {
    const pt = new THREE.PointLight('#dceaff', 2.8, 7.5, 1.5);
    pt.position.set(0, 2.6, 0);
    lamp.add(pt);
  }

  lamp.position.set(x, terrainHeightAt(x, z) - 0.03, z);
  return lamp;
}

// Sparkling sky-blue Village Ice Skating Rink with pastel timber posts & snow caps
export function createIceSkatingRink(anisotropy: number): THREE.Group {
  const rinkGroup = new THREE.Group();
  const iceTex = createIceRinkTexture(anisotropy);
  const woodTex = createWoodPlankTexture(anisotropy, '#8eaed4');

  const iceGeo = new THREE.CircleGeometry(3.15, 48);
  iceGeo.rotateX(-Math.PI / 2);
  iceGeo.scale(1.36, 1, 0.85);

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: '#eaf5ff',
    map: iceTex,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.96,
  });

  const iceSurface = new THREE.Mesh(iceGeo, iceMat);
  iceSurface.position.y = 0.028;
  iceSurface.receiveShadow = true;
  rinkGroup.add(iceSurface);

  const snowBankMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.84 });
  const snowRim = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.17, 10, 48), snowBankMat);
  snowRim.rotation.x = Math.PI / 2;
  snowRim.scale.set(1.36, 0.85, 0.45);
  snowRim.position.y = 0.04;
  rinkGroup.add(snowRim);

  const postMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
  const postCount = 14;
  for (let i = 0; i < postCount; i++) {
    const a = (i / postCount) * Math.PI * 2;
    const px = Math.cos(a) * 4.25;
    const pz = Math.sin(a) * 2.68;
    if (pz > 2.1 && Math.abs(px) < 1.8) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.58, 10), postMat);
    post.position.set(px, 0.29, pz);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), snowBankMat);
    cap.position.set(px, 0.59, pz);
    rinkGroup.add(post, cap);
  }

  rinkGroup.position.set(-2.95, terrainHeightAt(-2.95, 2.15), 2.15);
  return rinkGroup;
}

// Reusable FULLY DECORATED PASTEL CAFÉ KITCHEN (mint & blush cabinets, white counters, shelves,
// coffee bean jars, stacked & hanging mugs, espresso machine, grinder, plants, front + back windows!)
export interface CafeKitchenRig {
  group: THREE.Group;
  baristaSteamOrigin: THREE.Object3D;
  baristaAnchor: THREE.Object3D;
  grinderHopperOrigin: THREE.Object3D;
}

export function createDecoratedCafeKitchen(
  anisotropy: number,
  options?: { includeExteriorShell?: boolean; includeBackVillageBackdrop?: boolean },
): CafeKitchenRig {
  const { includeExteriorShell = true, includeBackVillageBackdrop = false } = options ?? {};
  const group = new THREE.Group();

  const mintCabMat = new THREE.MeshStandardMaterial({ color: '#9cd9c8', roughness: 0.52 });
  const blushCabMat = new THREE.MeshStandardMaterial({ color: '#f4b2ca', roughness: 0.54 });
  const whiteCounterMat = new THREE.MeshPhysicalMaterial({ color: '#fafcff', roughness: 0.22, clearcoat: 0.55 });
  const wallCreamMat = new THREE.MeshStandardMaterial({ color: '#f4eff8', roughness: 0.85 });
  const floorTex = createWoodPlankTexture(anisotropy, '#c4b8cb');
  floorTex.repeat.set(3, 2);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 });
  const shelfWoodMat = new THREE.MeshStandardMaterial({ color: '#d5a8b8', roughness: 0.65 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e6eff8', roughness: 0.14, metalness: 0.88 });
  const pastelBlueMetal = new THREE.MeshStandardMaterial({ color: '#8ac5ef', roughness: 0.26, metalness: 0.35 });
  const beanMat = new THREE.MeshStandardMaterial({ color: '#4d3226', roughness: 0.82 });
  const glassJarMat = new THREE.MeshPhysicalMaterial({
    color: '#eef8ff',
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const potMat = new THREE.MeshStandardMaterial({ color: '#e698b4', roughness: 0.62 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#58b38c', roughness: 0.68 });
  const mugColors = ['#ffffff', '#f4a6c1', '#9ad1f5', '#c9b6f2', '#a2e0ce'];

  // Interior floor & side walls (kitchen space: width 5.2, depth 3.8, height 3.1)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 3.8), floorMat);
  floor.position.set(0, 0.04, 0);
  floor.receiveShadow = true;
  group.add(floor);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 3.8), wallCreamMat);
  leftWall.position.set(-2.55, 1.55, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 3.8), wallCreamMat);
  rightWall.position.set(2.55, 1.55, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 3.8), whiteCounterMat);
  ceiling.position.set(0, 3.06, 0);
  group.add(leftWall, rightWall, ceiling);

  // Back wall split cleanly around a LARGE PICTURE WINDOW looking out onto the pastel village!
  const backLower = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.08, 0.18), wallCreamMat);
  backLower.position.set(0, 0.54, -1.85);
  const backUpper = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.55, 0.18), wallCreamMat);
  backUpper.position.set(0, 2.78, -1.85);
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 0.18), wallCreamMat);
  backLeft.position.set(-2.0, 1.82, -1.85);
  const backRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 0.18), wallCreamMat);
  backRight.position.set(2.0, 1.82, -1.85);
  group.add(backLower, backUpper, backLeft, backRight);

  // Back window mullions (delicate pastel white crossbars framing the snowy village outside)
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.055, 0.08), whiteCounterMat);
  mullionH.position.set(0, 1.84, -1.82);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.48, 0.08), whiteCounterMat);
  mullionV.position.set(0, 1.82, -1.82);
  group.add(mullionH, mullionV);

  // Mint-sage lower cabinets + blush-pink trim + crisp white countertop (along back wall)
  const backCabinet = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.92, 0.78), mintCabMat);
  backCabinet.position.set(0, 0.52, -1.38);
  backCabinet.receiveShadow = true;
  const backCounter = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.09, 0.88), whiteCounterMat);
  backCounter.position.set(0, 1.0, -1.35);
  backCounter.receiveShadow = true;
  group.add(backCabinet, backCounter);

  // Front service bar counter (between café window and barista snowman so his red "Barista" apron shows clearly!)
  const frontBar = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.68, 0.64), blushCabMat);
  frontBar.position.set(0, 0.36, 1.05);
  frontBar.receiveShadow = true;
  const frontBarTop = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.08, 0.76), whiteCounterMat);
  frontBarTop.position.set(0, 0.72, 1.05);
  group.add(frontBar, frontBarTop);

  // Upper cabinets flanking the back picture window + pastel wall shelves
  [-1.95, 1.95].forEach((cx, i) => {
    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.44), i === 0 ? blushCabMat : mintCabMat);
    upperCab.position.set(cx, 2.24, -1.55);
    group.add(upperCab);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.64, 0.04), whiteCounterMat);
    doorFrame.position.set(cx, 2.24, -1.32);
    group.add(doorFrame);
  });

  // Floating decorative pastel shelves flanking window with glass coffee jars & stacked mugs
  [-1.92, 1.92].forEach((sx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.34), shelfWoodMat);
    shelf.position.set(sx, 1.56, -1.58);
    group.add(shelf);

    // 2 Glass coffee bean jars with pastel lids per shelf
    [-0.24, 0.2].forEach((jx, jIdx) => {
      const beans = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), beanMat);
      beans.position.set(sx + jx, 1.67, -1.55);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.26, 14), glassJarMat);
      jar.position.set(sx + jx, 1.72, -1.55);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.045, 14),
        jIdx === 0 ? mintCabMat : blushCabMat,
      );
      lid.position.set(sx + jx, 1.86, -1.55);
      group.add(beans, jar, lid);
    });
  });

  // Hanging coffee cups on a chrome rail right beneath the upper cabinets!
  [-1.92, 1.92].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.88, 8), chromeMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(rx, 1.44, -1.46);
    group.add(rail);

    for (let m = 0; m < 3; m++) {
      const mugMat = new THREE.MeshPhysicalMaterial({
        color: mugColors[(m + (rx > 0 ? 2 : 0)) % mugColors.length],
        roughness: 0.18,
        clearcoat: 0.8,
      });
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 10), chromeMat);
      hook.position.set(rx - 0.26 + m * 0.26, 1.4, -1.46);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.105, 12), mugMat);
      mug.position.set(rx - 0.26 + m * 0.26, 1.32, -1.46);
      group.add(hook, mug);
    }
  });

  // Stacked pastel mugs on the counter
  for (let s = 0; s < 3; s++) {
    const mMat = new THREE.MeshPhysicalMaterial({
      color: mugColors[s % mugColors.length],
      roughness: 0.18,
      clearcoat: 0.85,
    });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.12, 14), mMat);
    m.position.set(1.52, 0.82 + s * 0.125, 1.05);
    group.add(m);
  }

  // Professional Double-Group Espresso Machine (pastel sky-blue + mirror chrome) on left front counter
  const espGroup = new THREE.Group();
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.46), pastelBlueMetal);
  espBody.position.set(0, 0.26, 0);
  const espChromeFront = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.08), chromeMat);
  espChromeFront.position.set(0, 0.34, 0.22);
  const espDrip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.56), chromeMat);
  espDrip.position.set(0, 0.03, 0.06);
  // Two portafilter group heads + steam wand
  [-0.18, 0.18].forEach((gx) => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.08, 14), chromeMat);
    head.position.set(gx, 0.24, 0.24);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 8), blushCabMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(gx, 0.22, 0.36);
    espGroup.add(head, handle);
  });
  const steamWand = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), chromeMat);
  steamWand.position.set(0.32, 0.2, 0.22);
  steamWand.rotation.z = -0.25;
  espGroup.add(espBody, espChromeFront, espDrip, steamWand);
  espGroup.position.set(-1.35, 0.76, 0.96);
  espGroup.rotation.y = 0.22;
  group.add(espGroup);

  // Coffee Grinder with Glass Bean Hopper beside espresso machine
  const grinderGroup = new THREE.Group();
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.28), whiteCounterMat);
  gBase.position.y = 0.16;
  const gBeans = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.18, 12), beanMat);
  gBeans.position.y = 0.42;
  const gHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.07, 0.26, 14), glassJarMat);
  gHopper.position.y = 0.45;
  const gLid = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.035, 14), pastelBlueMetal);
  gLid.position.y = 0.59;
  const grinderHopperOrigin = new THREE.Object3D();
  grinderHopperOrigin.position.set(0, 0.48, 0);
  grinderGroup.add(gBase, gBeans, gHopper, gLid, grinderHopperOrigin);
  grinderGroup.position.set(-0.78, 0.76, 0.92);
  group.add(grinderGroup);

  // Fresh steaming serving mug in front of barista
  const serveMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.072, 0.15, 16),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 0.9 }),
  );
  serveMug.position.set(0.74, 0.84, 1.06);
  const baristaSteamOrigin = new THREE.Object3D();
  baristaSteamOrigin.position.set(0.74, 0.96, 1.06);
  group.add(serveMug, baristaSteamOrigin);

  // Cute small potted plants on counters/shelves
  const addPlant = (px: number, py: number, pz: number, s = 1) => {
    const p = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.15, 12), potMat);
    pot.position.y = 0.075;
    p.add(pot);
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), leafMat);
      leaf.scale.set(0.75, 1.25, 0.55);
      leaf.position.set(Math.cos(a) * 0.055, 0.2 + (l % 2) * 0.04, Math.sin(a) * 0.055);
      leaf.rotation.z = -Math.cos(a) * 0.45;
      p.add(leaf);
    }
    p.scale.setScalar(s);
    p.position.set(px, py, pz);
    group.add(p);
  };
  addPlant(-2.05, 1.05, -1.25, 1.05);
  addPlant(2.05, 1.05, -1.25, 1.1);
  addPlant(1.96, 0.76, 1.04, 0.88);

  // Soft pastel pendant ceiling lights inside kitchen (ZERO yellow!)
  [-1.05, 0.0, 1.05].forEach((lx, idx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.56, 6), whiteCounterMat);
    cord.position.set(lx, 2.75, 0.1);
    const shadeColor = idx === 1 ? '#f4a6c1' : idx === 0 ? '#a2e0ce' : '#c9b6f2';
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.2, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: shadeColor, roughness: 0.45, side: THREE.DoubleSide }),
    );
    shade.position.set(lx, 2.42, 0.1);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    );
    bulb.position.set(lx, 2.38, 0.1);
    group.add(cord, shade, bulb);
  });

  // Barista snowman standing anchor (centered behind front counter, clearly framed through front window!)
  const baristaAnchor = new THREE.Object3D();
  baristaAnchor.position.set(0.02, 0.06, 0.08);
  group.add(baristaAnchor);

  // Large pastel-framed front CAFÉ WINDOW (visitors look IN cleanly through the clear glass pane!)
  const frameWhite = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.42 });
  const roofPink = new THREE.MeshStandardMaterial({ color: '#f09ebb', roughness: 0.62 });
  const sillLeft = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 0.22), frameWhite);
  sillLeft.position.set(0, 0.14, 1.88);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.36, 0.24), frameWhite);
  topTrim.position.set(0, 2.86, 1.88);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.9, 0.22), frameWhite);
  sideL.position.set(-2.4, 1.48, 1.88);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.9, 0.22), frameWhite);
  sideR.position.set(2.4, 1.48, 1.88);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.16, 0.68), roofPink);
  awning.position.set(0, 3.0, 2.15);
  awning.rotation.x = 0.24;
  group.add(sillLeft, topTrim, sideL, sideR, awning);

  // Subtle translucent window pane (very low opacity so Barista & "Barista" apron are crystal clear!)
  const frontGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(4.42, 2.48),
    new THREE.MeshPhysicalMaterial({
      color: '#eaf6ff',
      transparent: true,
      opacity: 0.11,
      roughness: 0.05,
      metalness: 0.08,
      depthWrite: false,
    }),
  );
  frontGlass.position.set(0, 1.5, 1.88);
  group.add(frontGlass);

  // Optional crisp frosted exterior cabin shell (used in full village scene)
  if (includeExteriorShell) {
    const extRoofSnow = new THREE.MeshStandardMaterial({ color: '#f9fcff', roughness: 0.82 });
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.18, 4.5), roofPink);
    roofL.position.set(-1.35, 3.82, 0);
    roofL.rotation.z = 0.52;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.18, 4.5), roofPink);
    roofR.position.set(1.35, 3.82, 0);
    roofR.rotation.z = -0.52;
    const snowL = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.28, 4.58), extRoofSnow);
    snowL.position.set(-1.4, 3.98, 0);
    snowL.rotation.z = 0.52;
    const snowR = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.28, 4.58), extRoofSnow);
    snowR.position.set(1.4, 3.98, 0);
    snowR.rotation.z = -0.52;
    const signTex = createCabinSignTexture(anisotropy);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.58, 0.12),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    sign.position.set(0, 3.45, 2.02);
    group.add(roofL, roofR, snowL, snowR, sign);
  }

  // Optional charming miniature pastel snowy village visible through the BACK KITCHEN WINDOW (used in standalone barista modal/section!)
  if (includeBackVillageBackdrop) {
    const bgSnow = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16),
      new THREE.MeshStandardMaterial({ color: '#edf4ff', roughness: 0.88 }),
    );
    bgSnow.rotation.x = -Math.PI / 2;
    bgSnow.position.set(0, -0.02, -7.2);
    group.add(bgSnow);

    const cottageDefs = [
      { x: -2.2, z: -5.2, col: '#f4a6c1', roof: '#c9b6f2', s: 0.72 },
      { x: 0.1, z: -6.4, col: '#9ad1f5', roof: '#f4a6c1', s: 0.82 },
      { x: 2.3, z: -5.0, col: '#c9b6f2', roof: '#a2e0ce', s: 0.74 },
    ];
    cottageDefs.forEach((cd) => {
      const c = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.8, 1.8),
        new THREE.MeshStandardMaterial({ color: cd.col, roughness: 0.75 }),
      );
      body.position.y = 0.9;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.75, 1.1, 4),
        new THREE.MeshStandardMaterial({ color: cd.roof, roughness: 0.7 }),
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.3;
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(1.3, 0.45, 4),
        new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.82 }),
      );
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 2.68;
      const wTex = createWarmCafeWindowTexture(anisotropy, 'pink');
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.55),
        new THREE.MeshBasicMaterial({ map: wTex }),
      );
      win.position.set(0, 1.0, 0.92);
      c.add(body, roof, cap, win);
      c.scale.setScalar(cd.s);
      c.position.set(cd.x, 0, cd.z);
      group.add(c);
    });

    // Snowy evergreen pines peeking behind the pastel cottages
    const pMat = new THREE.MeshStandardMaterial({ color: '#2b6b64', roughness: 0.82 });
    const sMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.85 });
    [-3.4, -1.2, 1.2, 3.3].forEach((tx, idx) => {
      const tree = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.2, 10), pMat);
      cone.position.y = 1.1;
      const snow = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.9, 10), sMat);
      snow.position.y = 1.85;
      tree.add(cone, snow);
      tree.position.set(tx, 0, -4.4 - (idx % 2) * 1.4);
      group.add(tree);
    });
  }

  return { group, baristaSteamOrigin, baristaAnchor, grinderHopperOrigin };
}

// Main Frost & Brew Pastel Café Cabin wrapping the full decorated kitchen!
export function createWoodenCabin(anisotropy: number): WinterCabinRig {
  const group = new THREE.Group();
  const kitchen = createDecoratedCafeKitchen(anisotropy, {
    includeExteriorShell: true,
    includeBackVillageBackdrop: false,
  });
  group.add(kitchen.group);

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#8ea2bc', roughness: 0.9 });
  const roofSnowMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.82 });
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.3, 0.68), stoneMat);
  chimney.position.set(-1.65, 4.35, -0.7);
  chimney.castShadow = true;
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.84), roofSnowMat);
  chimneyCap.position.set(-1.65, 5.52, -0.7);
  const chimneySmokeOrigin = new THREE.Object3D();
  chimneySmokeOrigin.position.set(-1.65, 5.65, -0.7);
  group.add(chimney, chimneyCap, chimneySmokeOrigin);

  // Interior soft cool daylight illuminating the barista & red "Barista" apron clearly through the front window!
  const warmPointLight = new THREE.PointLight('#eef6ff', 5.2, 11.5, 1.4);
  warmPointLight.position.set(0.0, 2.15, 0.85);
  group.add(warmPointLight);

  group.position.set(-1.1, terrainHeightAt(-1.1, -4.6) - 0.04, -4.6);
  group.rotation.y = 0.06;

  return {
    group,
    windowMaterials: [],
    warmPointLight,
    chimneySmokeOrigin,
    baristaSteamOrigin: kitchen.baristaSteamOrigin,
    baristaAnchor: kitchen.baristaAnchor,
  };
}

// 16 Adorable Pastel Cottages across the expanded village (blush pink, sky blue, soft lavender, mint frost, white, festive red!)
export function createVillageCottages(anisotropy: number): THREE.Group {
  const villageGroup = new THREE.Group();
  const winTexPink = createWarmCafeWindowTexture(anisotropy, 'pink');
  const winTexBlue = createWarmCafeWindowTexture(anisotropy, 'blue');
  const winTexLav = createWarmCafeWindowTexture(anisotropy, 'lavender');

  const roofSnowMat = new THREE.MeshStandardMaterial({ color: '#f9fcff', roughness: 0.84 });
  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: '#f6f9ff', roughness: 0.6 });
  const trimRedMat = new THREE.MeshStandardMaterial({ color: '#c42b2b', roughness: 0.68 });
  const trimSlateMat = new THREE.MeshStandardMaterial({ color: '#465875', roughness: 0.72 });
  const trimLavenderMat = new THREE.MeshStandardMaterial({ color: '#8e78c2', roughness: 0.68 });

  const winMats = [
    new THREE.MeshStandardMaterial({ map: winTexPink, emissiveMap: winTexPink, emissive: '#f4a6c1', emissiveIntensity: 0.85 }),
    new THREE.MeshStandardMaterial({ map: winTexBlue, emissiveMap: winTexBlue, emissive: '#9ad1f5', emissiveIntensity: 0.85 }),
    new THREE.MeshStandardMaterial({ map: winTexLav, emissiveMap: winTexLav, emissive: '#c9b6f2', emissiveIntensity: 0.85 }),
  ];

  const matPink = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#f2a7c4'), roughness: 0.78 });
  const matSky = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#9ad0f5'), roughness: 0.78 });
  const matLav = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#c8b5f2'), roughness: 0.78 });
  const matMint = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#9fdccc'), roughness: 0.78 });
  const matCream = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#f2eef7'), roughness: 0.8 });
  const matRed = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(anisotropy, '#c43b44'), roughness: 0.78 });

  const cottages = [
    // Left village neighborhood
    { x: -8.8, z: -2.4, rotY: 0.62, scale: 0.96, wall: matPink, trim: trimLavenderMat },
    { x: -11.8, z: -6.8, rotY: 0.48, scale: 0.9, wall: matSky, trim: trimSlateMat },
    { x: -12.6, z: 1.8, rotY: 1.05, scale: 0.88, wall: matLav, trim: trimWhiteMat },
    { x: -14.8, z: -11.2, rotY: 0.35, scale: 0.94, wall: matMint, trim: trimSlateMat },
    { x: -7.2, z: -10.5, rotY: 0.28, scale: 0.88, wall: matRed, trim: trimWhiteMat },
    { x: -3.2, z: -12.8, rotY: 0.14, scale: 0.86, wall: matCream, trim: trimRedMat },
    // Mid-center hillside cabins behind main café
    { x: 1.8, z: -11.2, rotY: -0.18, scale: 0.92, wall: matPink, trim: trimSlateMat },
    { x: -0.8, z: -16.8, rotY: 0.05, scale: 0.84, wall: matSky, trim: trimWhiteMat },
    { x: 5.2, z: -15.4, rotY: -0.22, scale: 0.86, wall: matLav, trim: trimLavenderMat },
    // Right bank overlooking shimmering pastel river & arched bridge!
    { x: 11.4, z: -3.6, rotY: -0.68, scale: 0.95, wall: matMint, trim: trimWhiteMat },
    { x: 12.2, z: 1.8, rotY: -1.12, scale: 0.92, wall: matPink, trim: trimRedMat },
    { x: 13.0, z: 7.0, rotY: -1.3, scale: 0.88, wall: matSky, trim: trimSlateMat },
    { x: 11.8, z: -9.2, rotY: -0.5, scale: 0.9, wall: matRed, trim: trimWhiteMat },
    { x: 15.8, z: -6.4, rotY: -0.78, scale: 0.88, wall: matCream, trim: trimLavenderMat },
    { x: 16.5, z: -0.4, rotY: -0.95, scale: 0.86, wall: matLav, trim: trimWhiteMat },
    { x: -10.8, z: 6.4, rotY: 1.28, scale: 0.84, wall: matMint, trim: trimRedMat },
  ];

  cottages.forEach((cfg, idx) => {
    const c = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 2.45), cfg.wall);
    body.position.y = 1.1;
    body.castShadow = true;
    body.receiveShadow = true;

    const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 2.85), cfg.trim);
    roofL.position.set(-0.78, 2.52, 0);
    roofL.rotation.z = 0.54;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 2.85), cfg.trim);
    roofR.position.set(0.78, 2.52, 0);
    roofR.rotation.z = -0.54;
    const snowL = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 2.92), roofSnowMat);
    snowL.position.set(-0.82, 2.66, 0);
    snowL.rotation.z = 0.54;
    const snowR = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 2.92), roofSnowMat);
    snowR.position.set(0.82, 2.66, 0);
    snowR.rotation.z = -0.54;

    const wMat = winMats[idx % winMats.length];
    const winA = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.72), wMat);
    winA.position.set(-0.55, 1.18, 1.24);
    const winB = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), wMat);
    winB.position.set(0.65, 1.22, 1.24);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.05, 0.08), cfg.trim);
    door.position.set(0.18, 0.52, 1.22);

    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.42), trimSlateMat);
    chim.position.set(-0.8, 2.9, -0.4);
    const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.52), roofSnowMat);
    chimSnow.position.set(-0.8, 3.56, -0.4);

    c.add(body, roofL, roofR, snowL, snowR, winA, winB, door, chim, chimSnow);
    c.scale.setScalar(cfg.scale);
    c.position.set(cfg.x, terrainHeightAt(cfg.x, cfg.z) - 0.08, cfg.z);
    c.rotation.y = cfg.rotY;
    villageGroup.add(c);
  });

  return villageGroup;
}

export function createWoodenBench(anisotropy: number): THREE.Group {
  const woodTex = createWoodPlankTexture(anisotropy, '#c4a8c0');
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.85 });

  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.54), woodMat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  seat.receiveShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.48, 0.08), woodMat);
  back.position.set(0, 0.74, -0.22);
  back.rotation.x = -0.14;
  back.castShadow = true;

  const snowDust = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.16), snowMat);
  snowDust.position.set(0, 0.99, -0.23);

  [-0.62, 0.62].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.46), woodMat);
    leg.position.set(lx, 0.22, 0);
    leg.castShadow = true;
    bench.add(leg);
  });

  bench.add(seat, back, snowDust);
  bench.position.set(3.05, terrainHeightAt(3.05, 1.5), 1.5);
  bench.rotation.y = -0.52;
  return bench;
}

function createSwirlingCoffeeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, '#855c44');
  grad.addColorStop(0.45, '#4e3325');
  grad.addColorStop(1, '#261812');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 252, 255, 0.78)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let a = 0; a < 3; a++) {
    ctx.beginPath();
    ctx.arc(128, 128, 34 + a * 26, a * 1.1, a * 1.1 + 1.8);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createForegroundCoffeeTable(anisotropy: number): HeroCoffeeMugRig {
  const woodTex = createWoodPlankTexture(anisotropy, '#e8d8e8');
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f9fcff', roughness: 0.84 });

  const tableGroup = new THREE.Group();

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.98, 0.11, 28), woodMat);
  tableTop.position.y = 0.68;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;

  const snowRim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 10, 26), snowMat);
  snowRim.rotation.x = Math.PI / 2;
  snowRim.scale.set(1, 1, 0.45);
  snowRim.position.set(0, 0.75, 0);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.68, 16), woodMat);
  post.position.y = 0.34;
  post.castShadow = true;
  tableGroup.add(tableTop, snowRim, post);

  const mugGroup = new THREE.Group();
  mugGroup.name = 'heroCoffeeMug';
  mugGroup.userData.interactable = 'coffee-mug';

  const cerMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.16,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.48, 28), cerMat);
  cupBody.position.y = 0.24;
  cupBody.castShadow = true;
  cupBody.userData.interactable = 'coffee-mug';

  const redAccentBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.268, 0.258, 0.075, 28),
    new THREE.MeshStandardMaterial({ color: '#c42b2b', roughness: 0.45 }),
  );
  redAccentBand.position.y = 0.34;
  redAccentBand.userData.interactable = 'coffee-mug';

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.05, 28), cerMat);
  saucer.position.y = 0.025;
  saucer.receiveShadow = true;

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 12, 22), cerMat);
  handle.position.set(0.26, 0.25, 0);
  handle.userData.interactable = 'coffee-mug';

  const swirlTex = createSwirlingCoffeeTexture();
  const swirlSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.255, 28),
    new THREE.MeshStandardMaterial({ map: swirlTex, roughness: 0.24 }),
  );
  swirlSurface.rotation.x = -Math.PI / 2;
  swirlSurface.position.y = 0.462;
  swirlSurface.userData.interactable = 'coffee-mug';

  const steamOrigin = new THREE.Object3D();
  steamOrigin.position.set(0, 0.5, 0);

  // Soft pastel blush-white steam glow (ZERO yellow!)
  const warmGlowLight = new THREE.PointLight('#f4d2e8', 2.0, 4.0, 1.5);
  warmGlowLight.position.set(0, 0.65, 0);

  mugGroup.add(cupBody, redAccentBand, saucer, handle, swirlSurface, steamOrigin, warmGlowLight);
  mugGroup.position.set(0.12, 0.74, 0.08);
  tableGroup.add(mugGroup);

  tableGroup.position.set(1.45, terrainHeightAt(1.45, 5.15) - 0.04, 5.15);

  return {
    tableGroup,
    mugGroup,
    swirlSurface,
    warmGlowLight,
    steamOrigin,
    swirlVelocity: 0.4,
  };
}

// 34 Lush snow-laden pine trees framing the huge pastel alpine village!
export function createPineTrees(anisotropy: number): SwayingPineTree[] {
  const { map: snowMap } = createRealisticSnowTextures(anisotropy);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#58413d', roughness: 0.9 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#2b6b64', roughness: 0.84 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: '#f9fcff', map: snowMap, roughness: 0.82 });

  const treeCoords = [
    // Midground framing trees
    { x: -6.9, z: -0.6, s: 1.15 },
    { x: 4.1, z: -2.4, s: 1.25 },
    { x: -9.8, z: 3.4, s: 1.2 },
    { x: 10.6, z: 5.2, s: 1.16 },
    // Left dense snowy grove
    { x: -14.8, z: -2.2, s: 1.55 },
    { x: -16.8, z: -6.5, s: 1.8 },
    { x: -17.4, z: 1.6, s: 1.6 },
    { x: -14.5, z: 6.2, s: 1.5 },
    { x: -11.4, z: -13.5, s: 1.9 },
    { x: -18.5, z: -12.8, s: 2.1 },
    // Upper alpine forest behind cottages
    { x: -9.2, z: -15.8, s: 2.0 },
    { x: -5.4, z: -16.5, s: 2.08 },
    { x: -2.5, z: -19.2, s: 2.2 },
    { x: 1.8, z: -18.8, s: 2.12 },
    { x: 4.6, z: -11.6, s: 1.65 },
    { x: 8.6, z: -13.8, s: 1.92 },
    { x: 12.2, z: -15.8, s: 2.1 },
    { x: 15.8, z: -13.6, s: 2.05 },
    // Right riverside pines
    { x: 15.6, z: -10.2, s: 1.75 },
    { x: 18.8, z: -5.4, s: 1.9 },
    { x: 19.2, z: 2.2, s: 1.7 },
    { x: 16.4, z: 8.8, s: 1.58 },
    { x: 10.2, z: 10.4, s: 1.42 },
    { x: -6.6, z: -7.5, s: 1.48 },
    { x: -4.2, z: -8.8, s: 1.52 },
    { x: 3.4, z: -7.6, s: 1.44 },
    { x: 9.8, z: -6.2, s: 1.55 },
    { x: 13.8, z: -2.0, s: 1.48 },
    { x: -13.4, z: -8.4, s: 1.66 },
    { x: -15.8, z: -16.8, s: 2.2 },
    { x: -7.6, z: -20.5, s: 2.25 },
    { x: 6.4, z: -21.2, s: 2.3 },
    { x: 14.5, z: -19.8, s: 2.2 },
    { x: 20.5, z: -12.0, s: 2.15 },
  ];

  return treeCoords.map((cfg, idx) => {
    const group = new THREE.Group();
    const swayPivot = new THREE.Group();

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.35, 10), trunkMat);
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    swayPivot.add(trunk);

    [
      { y: 1.55, r: 1.24, h: 1.7 },
      { y: 2.5, r: 0.94, h: 1.48 },
      { y: 3.35, r: 0.62, h: 1.28 },
    ].forEach((tier) => {
      const foliage = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 11), foliageMat);
      foliage.position.y = tier.y;
      foliage.castShadow = true;
      foliage.receiveShadow = true;

      const snow = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r * 0.9, tier.h * 0.46, 11),
        snowCapMat,
      );
      snow.position.y = tier.y + tier.h * 0.28;
      swayPivot.add(foliage, snow);
    });

    group.add(swayPivot);
    group.scale.setScalar(cfg.s);
    group.position.set(cfg.x, terrainHeightAt(cfg.x, cfg.z) - 0.1, cfg.z);

    const snowDropMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), snowCapMat);
    const snowDropStartPos = new THREE.Vector3(0.45, 2.5, 0.35);
    snowDropMesh.position.copy(snowDropStartPos);
    snowDropMesh.visible = false;
    group.add(snowDropMesh);

    return {
      group,
      swayPivot,
      phase: idx * 1.15,
      snowDropMesh,
      snowDropTimer: 2.5 + idx * 1.4,
      snowDropProgress: 0,
      snowDropStartPos,
    };
  });
}

export function createFloatingAtmosphereParticles(puffTex: THREE.CanvasTexture): {
  points: THREE.Points;
  basePositions: Float32Array;
} {
  const count = 165;
  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 38;
    const y = 0.6 + Math.random() * 10.5;
    const z = -15 + Math.random() * 24;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    map: puffTex,
    color: '#ffffff',
    size: 0.18,
    transparent: true,
    opacity: 0.64,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { points: new THREE.Points(geo, mat), basePositions };
}
