import * as THREE from 'three';
import {
  createBaristaApronTexture,
  createKnittedWoolTexture,
  createRealisticSnowTextures,
} from './winterTextures';

export interface RealisticSnowmanRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  scarfTail: THREE.Group;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  nose: THREE.Mesh;
  trayGroup: THREE.Group;
  traySteamOrigin: THREE.Object3D;
  shovelGroup: THREE.Group;
  mixer: THREE.AnimationMixer;
  idleAction: THREE.AnimationAction;
  walkAction: THREE.AnimationAction;
  waveAction: THREE.AnimationAction;
  presentAction: THREE.AnimationAction;
  skateAction: THREE.AnimationAction;
  brewAction: THREE.AnimationAction;
  shovelAction: THREE.AnimationAction;
  blinkTimer: number;
  interactTimer: number;
  phase: number;
}

// Plump classic rounded snowball matching image_cbeb9223.png
function createChubbySnowballGeometry(radius: number, squashY = 0.9): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 28, 22);
  geo.scale(1.04, squashY, 1.0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const wobble = 1 + Math.sin(vx * 7.5 + vy * 5.2) * 0.015 + Math.cos(vz * 6.8 - vy * 4.5) * 0.012;
    pos.setXYZ(i, vx * wobble, vy, vz * wobble);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface SnowmanBuildOptions {
  anisotropy: number;
  scarfColor?: string;
  scarfStripe?: string;
  hatStyle?: 'tophat' | 'beanie';
  scale?: number;
  isSitting?: boolean;
  withTray?: boolean;
  withHandMug?: boolean;
  withSkates?: boolean;
  withShovelTool?: boolean;
  withBaristaApron?: boolean;
  cupLiquidColor?: string;
  cupFoamColor?: string;
  hasMarshmallows?: boolean;
}

// Classic charming 3-snowball snowman matching image_cbeb9223.png:
// black top hat with bright red band, red knitted fringed scarf, orange carrot nose,
// 7-dot curved coal smile, 4 coal buttons (chest + belly), branching brown twig arms!
export function createSculptedSnowman(opts: SnowmanBuildOptions): RealisticSnowmanRig {
  const {
    anisotropy,
    scarfColor = '#c42b2b',
    scarfStripe = '#8f1a1a',
    hatStyle = 'tophat',
    scale = 1,
    isSitting = false,
    withTray = false,
    withHandMug = false,
    withSkates = false,
    withShovelTool = false,
    withBaristaApron = false,
    cupLiquidColor = '#4a2f22',
    cupFoamColor = '#ffffff',
    hasMarshmallows = false,
  } = opts;

  const { map: snowMap, bumpMap: snowBump } = createRealisticSnowTextures(anisotropy);
  const woolTex = createKnittedWoolTexture(scarfColor, scarfStripe, anisotropy);

  const snowMat = new THREE.MeshPhysicalMaterial({
    color: '#f7fbff',
    map: snowMap,
    bumpMap: snowBump,
    bumpScale: 0.016,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#c8ddf0'),
  });

  const scarfMat = new THREE.MeshStandardMaterial({
    map: woolTex,
    bumpMap: woolTex,
    bumpScale: 0.018,
    roughness: 0.88,
  });

  const redBandMat = new THREE.MeshStandardMaterial({ color: '#c82b2b', roughness: 0.65 });
  const coalMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.38 });
  const hatBlackMat = new THREE.MeshStandardMaterial({ color: '#1a1f26', roughness: 0.58 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: '#ee7522', roughness: 0.55 });
  const twigMat = new THREE.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.84 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#edf3f8', roughness: 0.2, metalness: 0.86 });
  const apronStrapMat = new THREE.MeshStandardMaterial({ color: '#b52222', roughness: 0.72 });

  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  group.add(bodyGroup);

  // Articulated Boots / Ice Skates
  const leftLegPivot = new THREE.Group();
  leftLegPivot.name = 'leftLegPivot';
  leftLegPivot.position.set(-0.22, 0.14, isSitting ? 0.25 : 0);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.name = 'rightLegPivot';
  rightLegPivot.position.set(0.22, 0.14, isSitting ? 0.25 : 0);

  const bootGeo = new THREE.SphereGeometry(0.13, 14, 12);
  bootGeo.scale(1.0, 0.62, 1.32);

  const buildBoot = (pivot: THREE.Group) => {
    const boot = new THREE.Mesh(bootGeo, coalMat);
    boot.position.set(0, -0.05, isSitting ? 0.14 : 0.03);
    boot.castShadow = true;
    boot.visible = withSkates || isSitting;
    pivot.add(boot);

    if (withSkates) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.048, 0.46), steelMat);
      blade.position.set(0, -0.14, 0.05);
      const runnerCurve = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.038, 0.08), steelMat);
      runnerCurve.position.set(0, -0.125, 0.27);
      runnerCurve.rotation.x = -0.5;
      pivot.add(blade, runnerCurve);
    }
  };
  buildBoot(leftLegPivot);
  buildBoot(rightLegPivot);
  bodyGroup.add(leftLegPivot, rightLegPivot);

  const liftY = withSkates ? 0.08 : 0.0;

  // Classic 3-Snowball Plump Proportions matching image_cbeb9223.png
  const baseBall = new THREE.Mesh(createChubbySnowballGeometry(0.5, 0.86), snowMat);
  baseBall.position.y = 0.41 + liftY;
  baseBall.castShadow = true;
  baseBall.receiveShadow = true;
  bodyGroup.add(baseBall);

  const torsoBall = new THREE.Mesh(createChubbySnowballGeometry(0.36, 0.88), snowMat);
  torsoBall.position.y = 0.94 + liftY;
  torsoBall.castShadow = true;
  torsoBall.receiveShadow = true;
  bodyGroup.add(torsoBall);

  // 4 Glossy Round Black Coal Buttons (tucked behind apron when barista wears full red bib)
  if (!withBaristaApron) {
    [
      { y: 1.04 + liftY, z: 0.34, r: 0.042 },
      { y: 0.88 + liftY, z: 0.355, r: 0.042 },
      { y: 0.61 + liftY, z: 0.455, r: 0.046 },
      { y: 0.42 + liftY, z: 0.495, r: 0.048 },
    ].forEach((b) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(b.r, 14, 12), coalMat);
      btn.position.set(0, b.y, b.z);
      btn.scale.set(1, 1, 0.68);
      btn.castShadow = true;
      bodyGroup.add(btn);
    });
  }

  // Prominent RED Full-Bib Barista Apron with crisp WHITE "Barista" lettering facing +Z
  if (withBaristaApron) {
    const apronTex = createBaristaApronTexture(anisotropy);
    const apronBibMat = new THREE.MeshStandardMaterial({
      map: apronTex,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    // Curved front chest-to-belly bib placed slightly forward so snowballs never clip through
    const bibGeo = new THREE.CylinderGeometry(0.41, 0.515, 0.68, 32, 1, true, -0.78, 1.56);
    const apronBib = new THREE.Mesh(bibGeo, apronBibMat);
    apronBib.position.set(0, 0.8 + liftY, 0.03);
    apronBib.castShadow = true;
    bodyGroup.add(apronBib);

    // Waistband wrapping snugly around torso
    const waistTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.405, 0.026, 8, 28),
      apronStrapMat,
    );
    waistTie.rotation.x = Math.PI / 2;
    waistTie.position.set(0, 0.88 + liftY, 0.02);
    bodyGroup.add(waistTie);

    // Two shoulder/neck straps connecting bib top into the collar area
    [-0.18, 0.18].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.24, 0.032), apronStrapMat);
      strap.position.set(sx, 1.18 + liftY, 0.24);
      strap.rotation.x = 0.52;
      bodyGroup.add(strap);
    });
  }

  // Thick Knitted Red Scarf Collar & Fringed Tail
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.082, 14, 28), scarfMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 1.23 + liftY;
  scarfCollar.castShadow = true;
  bodyGroup.add(scarfCollar);

  const scarfTail = new THREE.Group();
  scarfTail.position.set(-0.22, 1.18 + liftY, 0.18);
  const tailBody = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.42, 0.048), scarfMat);
  tailBody.position.set(-0.04, -0.18, 0.04);
  tailBody.rotation.z = -0.22;
  tailBody.rotation.x = -0.12;
  tailBody.castShadow = true;
  scarfTail.add(tailBody);

  // Cute Scarf Fringes along bottom edge
  for (let f = 0; f < 4; f++) {
    const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.1, 6), scarfMat);
    fringe.position.set(-0.125 + f * 0.038, -0.42, 0.075);
    fringe.rotation.z = -0.22;
    scarfTail.add(fringe);
  }
  bodyGroup.add(scarfTail);

  // Articulated Round Head Pivot
  const headPivot = new THREE.Group();
  headPivot.name = 'headPivot';
  headPivot.position.set(0, 1.44 + liftY, 0);
  bodyGroup.add(headPivot);

  const headMesh = new THREE.Mesh(createChubbySnowballGeometry(0.26, 0.94), snowMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Glossy Round Coal Eyes + Subtle Cute Highlight
  const eyeGeo = new THREE.SphereGeometry(0.031, 12, 10);
  const eyeL = new THREE.Mesh(eyeGeo, coalMat);
  eyeL.position.set(-0.088, 0.055, 0.232);
  const eyeR = new THREE.Mesh(eyeGeo, coalMat);
  eyeR.position.set(0.088, 0.055, 0.232);
  headPivot.add(eyeL, eyeR);

  // 7-dot Curved Coal Smile matching image_cbeb9223.png
  for (let s = 0; s < 7; s++) {
    const t = (s - 3) / 3;
    const angle = t * 0.56;
    const smilePebble = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), coalMat);
    smilePebble.position.set(Math.sin(angle) * 0.145, -0.072 + t * t * 0.052, 0.236 - Math.abs(t) * 0.032);
    headPivot.add(smilePebble);
  }

  // Bright Orange Carrot Nose!
  const noseGeo = new THREE.ConeGeometry(0.042, 0.21, 14);
  noseGeo.rotateX(Math.PI / 2);
  noseGeo.translate(0, 0, 0.1);
  const nose = new THREE.Mesh(noseGeo, carrotMat);
  nose.position.set(0, -0.005, 0.238);
  nose.rotation.y = 0.08;
  nose.castShadow = true;
  headPivot.add(nose);

  // Classic Shiny Black Top Hat with Vibrant Red Band & White Snow Rim Dusting
  if (hatStyle === 'tophat') {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.02, 0.19, -0.01);
    hatGroup.rotation.z = -0.1;

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.038, 28), hatBlackMat);
    brim.castShadow = true;
    const brimSnow = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 8, 24), snowMat);
    brimSnow.rotation.x = Math.PI / 2;
    brimSnow.position.y = 0.024;

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.195, 0.27, 26), hatBlackMat);
    crown.position.y = 0.145;
    crown.castShadow = true;

    const redBand = new THREE.Mesh(new THREE.CylinderGeometry(0.203, 0.2, 0.068, 26), redBandMat);
    redBand.position.y = 0.058;

    const crownSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.218, 0.032, 24), snowMat);
    crownSnow.position.y = 0.285;

    hatGroup.add(brim, brimSnow, crown, redBand, crownSnow);
    headPivot.add(hatGroup);
  } else {
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 22), scarfMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.16;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.225, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), scarfMat);
    dome.position.y = 0.16;
    const pom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 1), snowMat);
    pom.position.y = 0.4;
    headPivot.add(cuff, dome, pom);
  }

  // Cheerful Outstretched Forked Brown Twig Arms matching image_cbeb9223.png
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.name = side === -1 ? 'leftArmPivot' : 'rightArmPivot';
    pivot.position.set(side * 0.33, 1.02 + liftY, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.42, 8), twigMat);
    upper.rotation.z = side * -1.1;
    upper.position.set(side * 0.18, 0.08, 0.02);
    upper.castShadow = true;

    const twigA = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.015, 0.15, 6), twigMat);
    twigA.position.set(side * 0.39, 0.2, 0.02);
    twigA.rotation.z = side * -0.5;

    const twigB = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.13, 6), twigMat);
    twigB.position.set(side * 0.42, 0.14, 0.05);
    twigB.rotation.z = side * -1.45;

    const twigC = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.013, 0.11, 6), twigMat);
    twigC.position.set(side * 0.34, 0.19, -0.02);
    twigC.rotation.z = side * -0.15;

    pivot.add(upper, twigA, twigB, twigC);
    bodyGroup.add(pivot);
    return pivot;
  };

  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const createCup = (cupScale: number) => {
    const cup = new THREE.Group();
    const cerMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, clearcoat: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * cupScale, 0.065 * cupScale, 0.15 * cupScale, 18), cerMat);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.042 * cupScale, 0.011 * cupScale, 8, 14), cerMat);
    handle.position.set(0.075 * cupScale, 0, 0);
    const liq = new THREE.Mesh(
      new THREE.CircleGeometry(0.072 * cupScale, 16),
      new THREE.MeshStandardMaterial({ color: cupLiquidColor, roughness: 0.22 }),
    );
    liq.rotation.x = -Math.PI / 2;
    liq.position.y = 0.068 * cupScale;
    cup.add(body, handle, liq);

    const foam = new THREE.Mesh(
      new THREE.SphereGeometry(0.062 * cupScale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: cupFoamColor, roughness: 0.65 }),
    );
    foam.position.y = 0.065 * cupScale;
    cup.add(foam);

    if (hasMarshmallows) {
      for (let m = 0; m < 3; m++) {
        const marsh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016 * cupScale, 0.016 * cupScale, 0.02 * cupScale, 10),
          new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }),
        );
        marsh.position.set((m - 1) * 0.026 * cupScale, 0.095 * cupScale, (m % 2 === 0 ? 1 : -1) * 0.018 * cupScale);
        cup.add(marsh);
      }
    }
    return cup;
  };

  if (withHandMug) {
    const handMug = createCup(1.12);
    handMug.position.set(0.4, 0.12, 0.08);
    rightArmPivot.add(handMug);
  }

  if (withBaristaApron) {
    const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.14, 14), steelMat);
    pitcher.position.set(0.38, 0.14, 0.1);
    rightArmPivot.add(pitcher);
  }

  const trayGroup = new THREE.Group();
  trayGroup.name = 'trayGroup';
  trayGroup.position.set(0, 1.0, 0.46);
  trayGroup.visible = withTray;

  const trayMat = new THREE.MeshStandardMaterial({ color: '#5c3b28', roughness: 0.66 });
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.036, 0.36), trayMat);
  trayBase.castShadow = true;
  const trayCup = createCup(1.45);
  trayCup.position.set(0, 0.125, 0);
  const traySteamOrigin = new THREE.Object3D();
  traySteamOrigin.position.set(0, 0.25, 0);
  trayGroup.add(trayBase, trayCup, traySteamOrigin);
  bodyGroup.add(trayGroup);

  // Wooden Snow Shovel / Ice-Clearing Tool with Red Scoop
  const shovelGroup = new THREE.Group();
  shovelGroup.name = 'shovelGroup';
  shovelGroup.visible = withShovelTool;
  const shovelHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.95, 8), twigMat);
  shovelHandle.rotation.x = Math.PI / 3.2;
  shovelHandle.position.set(0.16, 0.72, 0.44);
  const shovelGrip = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.04), coalMat);
  shovelGrip.position.set(0.16, 1.01, 0.06);
  const shovelScoop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.042, 0.29), redBandMat);
  shovelScoop.position.set(0.16, 0.4, 0.88);
  shovelScoop.rotation.x = 0.22;
  shovelGroup.add(shovelHandle, shovelGrip, shovelScoop);
  bodyGroup.add(shovelGroup);

  group.scale.setScalar(scale);

  const mixer = new THREE.AnimationMixer(group);

  const idleClip = new THREE.AnimationClip('Idle', 3.4, [
    new THREE.NumberKeyframeTrack('bodyGroup.position[y]', [0, 1.7, 3.4], [0, 0.028, 0]),
    new THREE.NumberKeyframeTrack('headPivot.rotation[y]', [0, 1.1, 2.3, 3.4], [0, 0.18, -0.16, 0]),
    new THREE.NumberKeyframeTrack('headPivot.rotation[z]', [0, 1.7, 3.4], [0, 0.06, 0]),
  ]);

  const walkClip = new THREE.AnimationClip('Walk', 0.86, [
    new THREE.NumberKeyframeTrack('bodyGroup.position[y]', [0, 0.22, 0.43, 0.65, 0.86], [0, 0.06, 0, 0.06, 0]),
    new THREE.NumberKeyframeTrack('bodyGroup.rotation[z]', [0, 0.22, 0.43, 0.65, 0.86], [0, 0.08, 0, -0.08, 0]),
    new THREE.NumberKeyframeTrack('leftLegPivot.rotation[x]', [0, 0.22, 0.43, 0.65, 0.86], [0, 0.56, 0, -0.56, 0]),
    new THREE.NumberKeyframeTrack('rightLegPivot.rotation[x]', [0, 0.22, 0.43, 0.65, 0.86], [0, -0.56, 0, 0.56, 0]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[x]', [0, 0.22, 0.43, 0.65, 0.86], [0, -0.42, 0, 0.42, 0]),
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[x]', [0, 0.22, 0.43, 0.65, 0.86], [0, 0.42, 0, -0.42, 0]),
  ]);

  const skateClip = new THREE.AnimationClip('Skate', 1.4, [
    new THREE.NumberKeyframeTrack('bodyGroup.rotation[z]', [0, 0.35, 0.7, 1.05, 1.4], [0, 0.14, 0, -0.14, 0]),
    new THREE.NumberKeyframeTrack('bodyGroup.position[y]', [0, 0.35, 0.7, 1.05, 1.4], [0, 0.065, 0.01, 0.065, 0]),
    new THREE.NumberKeyframeTrack('leftLegPivot.rotation[z]', [0, 0.35, 0.7, 1.05, 1.4], [0, -0.44, 0, 0.18, 0]),
    new THREE.NumberKeyframeTrack('rightLegPivot.rotation[z]', [0, 0.35, 0.7, 1.05, 1.4], [0, -0.18, 0, 0.44, 0]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[z]', [0, 0.35, 0.7, 1.05, 1.4], [0.22, 0.58, 0.24, -0.15, 0.22]),
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[z]', [0, 0.35, 0.7, 1.05, 1.4], [-0.22, 0.15, -0.24, -0.58, -0.22]),
  ]);

  const brewClip = new THREE.AnimationClip('Brew', 2.4, [
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[x]', [0, 0.8, 1.6, 2.4], [-0.2, -0.76, -0.32, -0.2]),
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[z]', [0, 0.8, 1.6, 2.4], [0, 0.4, 0.15, 0]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[x]', [0, 1.2, 2.4], [-0.28, -0.48, -0.28]),
    new THREE.NumberKeyframeTrack('headPivot.rotation[x]', [0, 1.2, 2.4], [0.05, 0.18, 0.05]),
  ]);

  const shovelClip = new THREE.AnimationClip('Shovel', 1.32, [
    new THREE.NumberKeyframeTrack('bodyGroup.rotation[x]', [0, 0.44, 0.88, 1.32], [0, 0.22, -0.08, 0]),
    new THREE.NumberKeyframeTrack('shovelGroup.position[z]', [0, 0.44, 0.88, 1.32], [0, 0.26, 0.12, 0]),
    new THREE.NumberKeyframeTrack('shovelGroup.rotation[x]', [0, 0.44, 0.88, 1.32], [0, -0.2, 0.14, 0]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[x]', [0, 0.44, 0.88, 1.32], [-0.3, -0.68, -0.25, -0.3]),
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[x]', [0, 0.44, 0.88, 1.32], [-0.3, -0.68, -0.25, -0.3]),
  ]);

  const waveClip = new THREE.AnimationClip('Wave', 1.5, [
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[z]', [0, 0.35, 0.7, 1.05, 1.5], [0, 0.55, 0.18, 0.55, 0]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[z]', [0, 0.75, 1.5], [0, -0.22, 0]),
    new THREE.NumberKeyframeTrack('headPivot.rotation[z]', [0, 0.75, 1.5], [0, -0.09, 0]),
  ]);

  const presentClip = new THREE.AnimationClip('Present', 2.4, [
    new THREE.NumberKeyframeTrack('trayGroup.position[z]', [0, 1.0, 2.4], [0.46, 0.66, 0.6]),
    new THREE.NumberKeyframeTrack('leftArmPivot.rotation[x]', [0, 1.0, 2.4], [0, -0.5, -0.42]),
    new THREE.NumberKeyframeTrack('rightArmPivot.rotation[x]', [0, 1.0, 2.4], [0, -0.5, -0.42]),
    new THREE.NumberKeyframeTrack('headPivot.rotation[x]', [0, 1.0, 2.4], [0, 0.12, 0.06]),
  ]);

  const idleAction = mixer.clipAction(idleClip);
  const walkAction = mixer.clipAction(walkClip);
  const waveAction = mixer.clipAction(waveClip);
  const presentAction = mixer.clipAction(presentClip);
  const skateAction = mixer.clipAction(skateClip);
  const brewAction = mixer.clipAction(brewClip);
  const shovelAction = mixer.clipAction(shovelClip);
  presentAction.clampWhenFinished = true;
  presentAction.loop = THREE.LoopOnce;

  idleAction.play();

  return {
    group,
    bodyGroup,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    scarfTail,
    eyeL,
    eyeR,
    nose,
    trayGroup,
    traySteamOrigin,
    shovelGroup,
    mixer,
    idleAction,
    walkAction,
    waveAction,
    presentAction,
    skateAction,
    brewAction,
    shovelAction,
    blinkTimer: 1.5 + Math.random() * 2.5,
    interactTimer: 0,
    phase: Math.random() * Math.PI * 2,
  };
}

export function updateSnowmanExpressiveMotion(rig: RealisticSnowmanRig, dt: number, elapsed: number) {
  rig.blinkTimer -= dt;
  if (rig.blinkTimer <= 0) {
    rig.blinkTimer = 2.6 + Math.random() * 3.0;
  }
  const blinking = rig.blinkTimer < 0.16;
  const targetScaleY = blinking ? 0.12 : 1.0;
  rig.eyeL.scale.y = THREE.MathUtils.damp(rig.eyeL.scale.y, targetScaleY, 26, dt);
  rig.eyeR.scale.y = THREE.MathUtils.damp(rig.eyeR.scale.y, targetScaleY, 26, dt);

  rig.scarfTail.rotation.z = Math.sin(elapsed * 2.8 + rig.phase) * 0.14;
  rig.nose.rotation.x = Math.sin(elapsed * 1.9 + rig.phase) * 0.04;
}

export interface PenguinRig {
  group: THREE.Group;
  body: THREE.Group;
  flipperL: THREE.Mesh;
  flipperR: THREE.Mesh;
  head: THREE.Group;
  basePos: THREE.Vector3;
  phase: number;
  mode: 'walk' | 'slide' | 'coffee' | 'skate';
}

export function createArticulatedPenguin(mode: PenguinRig['mode']): PenguinRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const blackMat = new THREE.MeshStandardMaterial({ color: '#1e2733', roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.62 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: '#eb7a25', roughness: 0.5 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#c42b2b', roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#edf3f8', roughness: 0.2, metalness: 0.85 });

  const torso = new THREE.Mesh(createChubbySnowballGeometry(0.165, 1.25), blackMat);
  torso.position.y = 0.22;
  torso.castShadow = true;
  body.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), whiteMat);
  belly.scale.set(0.88, 1.18, 0.6);
  belly.position.set(0, 0.22, 0.08);
  body.add(belly);

  // Cute tiny red scarf matching the snowmen!
  const pScarf = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16), redMat);
  pScarf.rotation.x = Math.PI / 2;
  pScarf.position.y = 0.36;
  body.add(pScarf);

  const head = new THREE.Group();
  head.position.set(0, 0.44, 0);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), blackMat);
  head.add(headMesh);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 10), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.01, 0.13);
  head.add(beak);

  [-0.048, 0.048].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteMat);
    eye.position.set(ex, 0.03, 0.105);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), blackMat);
    pupil.position.set(ex, 0.03, 0.118);
    head.add(eye, pupil);
  });
  body.add(head);

  const flipperGeo = new THREE.CapsuleGeometry(0.025, 0.16, 4, 8);
  const flipperL = new THREE.Mesh(flipperGeo, blackMat);
  flipperL.position.set(-0.15, 0.26, 0);
  flipperL.rotation.z = 0.3;
  const flipperR = new THREE.Mesh(flipperGeo, blackMat);
  flipperR.position.set(0.15, 0.26, 0);
  flipperR.rotation.z = -0.3;
  body.add(flipperL, flipperR);

  [-0.06, 0.06].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.11), orangeMat);
    foot.position.set(fx, 0.015, 0.04);
    body.add(foot);
    if (mode === 'skate') {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.025, 0.16), steelMat);
      blade.position.set(fx, 0.0, 0.04);
      body.add(blade);
    }
  });

  if (mode === 'coffee') {
    const mugMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.22, clearcoat: 0.8 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.09, 12), mugMat);
    mug.position.set(0.18, 0.22, 0.08);
    const coffeeTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.042, 12),
      new THREE.MeshStandardMaterial({ color: '#4a2f22', roughness: 0.3 }),
    );
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0.18, 0.266, 0.08);
    body.add(mug, coffeeTop);
  }

  if (mode === 'slide') {
    body.rotation.x = Math.PI / 2.25;
    body.position.y = 0.14;
  }

  return {
    group,
    body,
    flipperL,
    flipperR,
    head,
    basePos: new THREE.Vector3(),
    phase: Math.random() * Math.PI * 2,
    mode,
  };
}

export interface DeerRig {
  group: THREE.Group;
  headPivot: THREE.Group;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  legs: THREE.Mesh[];
  basePos: THREE.Vector3;
  phase: number;
}

export function createSculptedDeer(): DeerRig {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: '#7a5239', roughness: 0.84 });
  const underMat = new THREE.MeshStandardMaterial({ color: '#e8dcd0', roughness: 0.88 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: '#dfd4c4', roughness: 0.72 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.56, 8, 16), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.68;
  body.castShadow = true;
  group.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.42, 12), coatMat);
  neck.position.set(0, 0.96, 0.32);
  neck.rotation.x = 0.36;
  group.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.15, 0.44);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), coatMat);
  skull.scale.set(0.9, 0.95, 1.35);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.12, 10), underMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.14);
  headPivot.add(skull, snout);

  const earGeo = new THREE.ConeGeometry(0.04, 0.13, 8);
  const earL = new THREE.Mesh(earGeo, coatMat);
  earL.position.set(-0.085, 0.09, -0.02);
  earL.rotation.z = 0.55;
  const earR = new THREE.Mesh(earGeo, coatMat);
  earR.position.set(0.085, 0.09, -0.02);
  earR.rotation.z = -0.55;
  headPivot.add(earL, earR);

  [-0.05, 0.05].forEach((ax) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.28, 6), antlerMat);
    stem.position.set(ax, 0.2, -0.02);
    stem.rotation.z = ax < 0 ? 0.28 : -0.28;
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.15, 6), antlerMat);
    fork.position.set(ax * 1.9, 0.25, 0.03);
    fork.rotation.x = 0.45;
    headPivot.add(stem, fork);
  });
  group.add(headPivot);

  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.CylinderGeometry(0.042, 0.028, 0.58, 10);
  legGeo.translate(0, -0.29, 0);
  [
    [-0.12, 0.62, 0.26],
    [0.12, 0.62, 0.26],
    [-0.12, 0.62, -0.24],
    [0.12, 0.62, -0.24],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, coatMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });

  return { group, headPivot, earL, earR, legs, basePos: new THREE.Vector3(), phase: Math.random() * 6 };
}

export interface BirdRig {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  center: THREE.Vector3;
  radius: number;
  speed: number;
  phase: number;
  perched: boolean;
}

export type BirdPalette = 'cardinal' | 'bluejay' | 'blush';

// Soft, natural, layered-feather winter bird (zero flat boxes, zero yellow!)
export function createWinterBird(perched = false, palette: BirdPalette = 'cardinal'): BirdRig {
  const group = new THREE.Group();

  const colors =
    palette === 'bluejay'
      ? { primary: '#6baee0', secondary: '#c9e6fc', breast: '#f6fbff', tip: '#2d4e73', beak: '#28323e' }
      : palette === 'blush'
        ? { primary: '#e392b4', secondary: '#f8d2e2', breast: '#fff6fa', tip: '#9e5372', beak: '#3e3038' }
        : { primary: '#c43238', secondary: '#e47b80', breast: '#f7f4f6', tip: '#6f181c', beak: '#2b2528' };

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: colors.primary,
    roughness: 0.78,
    sheen: 0.65,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(colors.secondary),
  });
  const breastMat = new THREE.MeshPhysicalMaterial({
    color: colors.breast,
    roughness: 0.86,
    sheen: 0.72,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const tipMat = new THREE.MeshStandardMaterial({ color: colors.tip, roughness: 0.72 });
  const beakMat = new THREE.MeshStandardMaterial({ color: colors.beak, roughness: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#11151a', roughness: 0.2 });

  // Soft plump torso with downy breast plumage
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), primaryMat);
  body.scale.set(0.84, 0.86, 1.42);
  body.castShadow = true;
  group.add(body);

  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), breastMat);
  breast.scale.set(0.85, 0.92, 1.1);
  breast.position.set(0, -0.014, 0.042);
  group.add(breast);

  // Soft layered head + delicate feathered crest tufts
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), primaryMat);
  head.position.set(0, 0.058, 0.088);
  group.add(head);

  [
    { y: 0.112, z: 0.072, rx: -0.42, s: 0.022 },
    { y: 0.104, z: 0.052, rx: -0.68, s: 0.018 },
    { y: 0.095, z: 0.036, rx: -0.92, s: 0.015 },
  ].forEach((c) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(c.s, 0.058, 7), primaryMat);
    tuft.position.set(0, c.y, c.z);
    tuft.rotation.x = c.rx;
    group.add(tuft);
  });

  // Tapered beak + glossy eyes
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.052, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.054, 0.15);
  group.add(beak);

  [-0.036, 0.036].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), eyeMat);
    eye.position.set(ex, 0.072, 0.125);
    group.add(eye);
  });

  // Overlapping curved feather plume geometry (tapered teardrop plume)
  const makeFeatherPlumeGeo = (w: number, len: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(w, len * 0.42, w * 0.35, len);
    shape.quadraticCurveTo(0, len * 1.08, -w * 0.35, len);
    shape.quadraticCurveTo(-w, len * 0.42, 0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
    geo.rotateX(Math.PI / 2);
    return geo;
  };

  const primaryPlumeGeo = makeFeatherPlumeGeo(0.024, 0.14);
  const covertPlumeGeo = makeFeatherPlumeGeo(0.022, 0.085);
  const tailPlumeGeo = makeFeatherPlumeGeo(0.022, 0.15);

  // Layered multi-feather wings (shoulder covert feathers + fanned primary flight feathers)
  const buildLayeredWing = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.06, 0.022, 0.015);

    // 5 fanned primary flight feathers
    for (let i = 0; i < 5; i++) {
      const mat = i >= 3 ? tipMat : primaryMat;
      const feather = new THREE.Mesh(primaryPlumeGeo, mat);
      const fanAngle = 0.25 + i * 0.22;
      feather.rotation.y = side * (Math.PI * 0.52 - fanAngle);
      feather.rotation.z = side * (i * 0.04 - 0.06);
      feather.position.set(side * (0.015 + i * 0.004), -i * 0.003, 0.015 - i * 0.016);
      feather.scale.set(1, 1, 1.08 - i * 0.07);
      pivot.add(feather);
    }

    // 4 soft upper covert feathers overlapping the base of the primaries
    for (let i = 0; i < 4; i++) {
      const covert = new THREE.Mesh(covertPlumeGeo, i % 2 === 0 ? primaryMat : breastMat);
      const fanAngle = 0.3 + i * 0.2;
      covert.rotation.y = side * (Math.PI * 0.5 - fanAngle);
      covert.position.set(side * 0.01, 0.009 - i * 0.002, 0.018 - i * 0.013);
      pivot.add(covert);
    }

    return pivot;
  };

  const wingL = buildLayeredWing(-1);
  const wingR = buildLayeredWing(1);
  group.add(wingL, wingR);

  // Graceful fanned tail feathers (5 overlapping plumes)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.004, -0.095);
  for (let t = -2; t <= 2; t++) {
    const tFeather = new THREE.Mesh(tailPlumeGeo, Math.abs(t) === 2 ? tipMat : primaryMat);
    tFeather.rotation.y = Math.PI + t * 0.16;
    tFeather.rotation.x = 0.12;
    tFeather.position.set(t * 0.012, -Math.abs(t) * 0.003, 0);
    tailGroup.add(tFeather);
  }
  group.add(tailGroup);

  return {
    group,
    wingL,
    wingR,
    center: new THREE.Vector3(),
    radius: 6.5,
    speed: 0.48,
    phase: Math.random() * Math.PI * 2,
    perched,
  };
}
