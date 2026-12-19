import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSoftPuffTexture } from '../three/winterTextures';
import {
  BirdPalette,
  BirdRig,
  createArticulatedPenguin,
  createSculptedDeer,
  createSculptedSnowman,
  createWinterBird,
  DeerRig,
  PenguinRig,
  RealisticSnowmanRig,
  updateSnowmanExpressiveMotion,
} from '../three/winterCharacters';
import {
  cobbleRoadCenterX,
  createDecoratedVillageTree,
  createDistantMountains,
  createFloatingAtmosphereParticles,
  createForegroundCoffeeTable,
  createIceSkatingRink,
  createPineTrees,
  createRiverBridge,
  createSnowTerrain,
  createStreetLamp,
  createVillageCottages,
  createVillageRiver,
  createWindingCobbleRoad,
  createWinterMoonAndClouds,
  createWoodenBench,
  createWoodenCabin,
  terrainHeightAt,
} from '../three/winterVillageEnvironment';

export type VillageCameraFocus = 'aerial' | 'ground' | 'skating' | 'barista' | 'river' | 'table';

interface HeroWinterSceneProps {
  cameraFocus?: VillageCameraFocus;
  onCameraFocusChange?: (focus: VillageCameraFocus) => void;
  onSnowmanInteract?: (message: string) => void;
}

interface PuffParticle {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  baseScale: number;
  maxOpacity: number;
}

const CAMERA_PRESETS: Record<
  VillageCameraFocus,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  aerial: { pos: [0.8, 12.6, 20.8], look: [0.4, 0.8, -2.6] },
  ground: { pos: [0.6, 2.45, 9.8], look: [-0.2, 1.45, -1.6] },
  skating: { pos: [-1.1, 2.25, 7.2], look: [-2.95, 0.9, 2.15] },
  // Positioned directly outside the pastel café front window looking straight inside at the red "Barista" apron snowman!
  barista: { pos: [-0.92, 1.72, -0.35], look: [-1.08, 1.25, -4.65] },
  river: { pos: [5.4, 3.2, 9.6], look: [7.0, 0.9, 1.4] },
  table: { pos: [1.65, 1.78, 7.25], look: [1.95, 1.1, 4.75] },
};

const KEY_TO_FOCUS: Record<string, VillageCameraFocus> = {
  '1': 'aerial',
  '2': 'ground',
  '3': 'skating',
  '4': 'barista',
  '5': 'river',
  '6': 'table',
};

function afterDraw(cb: (now: number) => void) {
  requestAnimationFrame(() => requestAnimationFrame(cb));
}

export const HeroWinterScene: React.FC<HeroWinterSceneProps> = ({
  cameraFocus = 'aerial',
  onCameraFocusChange,
  onSnowmanInteract,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const interactCbRef = useRef(onSnowmanInteract);
  interactCbRef.current = onSnowmanInteract;
  const focusChangeRef = useRef(onCameraFocusChange);
  focusChangeRef.current = onCameraFocusChange;
  const focusRef = useRef<VillageCameraFocus>(cameraFocus);
  focusRef.current = cameraFocus;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const gl = renderer.getContext();
    const gpuRenderer = gl ? String(gl.getParameter(gl.RENDERER) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(gpuRenderer);
    const maxAnisotropy = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Soft pastel winter daylight sky & atmospheric mist (ZERO yellow anywhere!)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#8bb0d6');
    scene.fog = new THREE.FogExp2('#a6c2e2', 0.0175);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.56;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 130);
    const presetInit = CAMERA_PRESETS[focusRef.current];
    const currentCamPos = new THREE.Vector3(...presetInit.pos);
    const currentLookAt = new THREE.Vector3(...presetInit.look);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookAt);

    // Cool sky hemisphere + blush-white soft rim + crisp daylight directional (ZERO yellow!)
    const hemiLight = new THREE.HemisphereLight('#eef4ff', '#8ea4c8', 1.2);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#f8faff', 1.48);
    sunLight.position.set(-10, 18, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(isSoftwareGl ? 512 : 1024, isSoftwareGl ? 512 : 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 56;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const pastelRimLight = new THREE.DirectionalLight('#e6c8f2', 0.62);
    pastelRimLight.position.set(12, 8, -10);
    scene.add(pastelRimLight);

    // Expanded Pastel Winter Village Environment
    const puffTex = createSoftPuffTexture();
    const terrain = createSnowTerrain(maxAnisotropy);
    const mountains = createDistantMountains();
    const { group: skyGroup, clouds } = createWinterMoonAndClouds(puffTex);
    const river = createVillageRiver(maxAnisotropy);
    const bridge = createRiverBridge(maxAnisotropy, 2.6);
    const cobbleRoad = createWindingCobbleRoad(maxAnisotropy);
    const skatingRink = createIceSkatingRink(maxAnisotropy);
    const cabin = createWoodenCabin(maxAnisotropy);
    const cottages = createVillageCottages(maxAnisotropy);
    const bench = createWoodenBench(maxAnisotropy);
    const heroTable = createForegroundCoffeeTable(maxAnisotropy);
    const pineTrees = createPineTrees(maxAnisotropy);
    const atmosphere = createFloatingAtmosphereParticles(puffTex);

    const decoratedTree = createDecoratedVillageTree(maxAnisotropy, 3.85, 3.4, 0.98);

    const streetLamps = [
      createStreetLamp(puffTex, -0.35, 3.45, true),
      createStreetLamp(puffTex, 4.4, -0.4, false),
      createStreetLamp(puffTex, -1.05, -7.8, false),
      createStreetLamp(puffTex, 5.1, -6.2, false),
      createStreetLamp(puffTex, -6.1, -0.8, false),
      createStreetLamp(puffTex, 9.5, 2.6, false),
    ];

    scene.add(
      terrain,
      mountains,
      skyGroup,
      river.group,
      bridge,
      cobbleRoad,
      skatingRink,
      cabin.group,
      cottages,
      bench,
      heroTable.tableGroup,
      decoratedTree.group,
      atmosphere.points,
    );
    pineTrees.forEach((t) => scene.add(t.group));
    streetLamps.forEach((l) => scene.add(l));

    // Raycast Clickables
    const interactables: THREE.Object3D[] = [];
    const tagInteractable = (root: THREE.Object3D, tag: string) => {
      root.traverse((child) => {
        child.userData.interactable = tag;
      });
      interactables.push(root);
    };
    interactables.push(heroTable.mugGroup);

    type SnowmanRole =
      | 'waver'
      | 'walker'
      | 'sitter'
      | 'tray'
      | 'peeker'
      | 'skaterA'
      | 'skaterB'
      | 'barista'
      | 'shoveler';

    const snowmen: {
      rig: RealisticSnowmanRig;
      role: SnowmanRole;
    }[] = [];

    // 1. Hero Classic Snowman waving beside the decorated tree & coffee mug
    const heroWaver = createSculptedSnowman({ anisotropy: maxAnisotropy, scale: 0.92 });
    heroWaver.group.position.set(2.7, terrainHeightAt(2.7, 4.75), 4.75);
    heroWaver.group.rotation.y = -0.35;
    heroWaver.waveAction.play();
    tagInteractable(heroWaver.group, 'snowman-hero');
    scene.add(heroWaver.group);
    snowmen.push({ rig: heroWaver, role: 'waver' });

    // 2. Ice-Skating Snowman A
    const skaterA = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      scale: 0.82,
      withSkates: true,
    });
    skaterA.idleAction.stop();
    skaterA.skateAction.play();
    tagInteractable(skaterA.group, 'snowman-skater');
    scene.add(skaterA.group);
    snowmen.push({ rig: skaterA, role: 'skaterA' });

    // 3. Ice-Skating Snowman B
    const skaterB = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      hatStyle: 'beanie',
      scale: 0.78,
      withSkates: true,
    });
    skaterB.idleAction.stop();
    skaterB.skateAction.play();
    tagInteractable(skaterB.group, 'snowman-skater');
    scene.add(skaterB.group);
    snowmen.push({ rig: skaterB, role: 'skaterB' });

    // 4. Barista Snowman wearing prominent RED "Barista" Apron INSIDE the decorated pastel café kitchen!
    const baristaSnowman = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      scale: 0.92,
      withBaristaApron: true,
    });
    baristaSnowman.group.position.set(0, 0, 0);
    baristaSnowman.group.rotation.y = 0.08;
    baristaSnowman.brewAction.play();
    tagInteractable(baristaSnowman.group, 'snowman-barista');
    cabin.baristaAnchor.add(baristaSnowman.group);
    snowmen.push({ rig: baristaSnowman, role: 'barista' });

    // 5. Walking Snowman along winding cobblestone road
    const walkerSnowman = createSculptedSnowman({ anisotropy: maxAnisotropy, scale: 0.82 });
    walkerSnowman.idleAction.stop();
    walkerSnowman.walkAction.play();
    tagInteractable(walkerSnowman.group, 'snowman-walker');
    scene.add(walkerSnowman.group);
    snowmen.push({ rig: walkerSnowman, role: 'walker' });

    // 6. Tray-Carrying Snowman delivering warm coffee
    const traySnowman = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      hatStyle: 'beanie',
      scale: 0.68,
      withTray: true,
      hasMarshmallows: true,
    });
    traySnowman.idleAction.stop();
    traySnowman.walkAction.play();
    tagInteractable(traySnowman.group, 'snowman-tray');
    scene.add(traySnowman.group);
    snowmen.push({ rig: traySnowman, role: 'tray' });

    // 7. Snow-Clearing Worker Snowman with Red-Scoop Shovel
    const shovelSnowman = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      scale: 0.78,
      withShovelTool: true,
    });
    shovelSnowman.shovelAction.play();
    shovelSnowman.group.position.set(1.3, terrainHeightAt(1.3, 0.8), 0.8);
    shovelSnowman.group.rotation.y = -0.3;
    tagInteractable(shovelSnowman.group, 'snowman-shovel');
    scene.add(shovelSnowman.group);
    snowmen.push({ rig: shovelSnowman, role: 'shoveler' });

    // 8. Sitting Snowman on bench
    const benchSnowman = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      scale: 0.76,
      isSitting: true,
    });
    benchSnowman.group.position.set(2.95, terrainHeightAt(3.05, 1.5) + 0.36, 1.52);
    benchSnowman.group.rotation.y = -0.52;
    tagInteractable(benchSnowman.group, 'snowman-bench');
    scene.add(benchSnowman.group);
    snowmen.push({ rig: benchSnowman, role: 'sitter' });

    // 9. Peeking Snowman behind pine tree
    const peekingSnowman = createSculptedSnowman({ anisotropy: maxAnisotropy, scale: 0.82 });
    peekingSnowman.group.position.set(4.5, terrainHeightAt(4.5, -2.9), -2.9);
    peekingSnowman.group.rotation.y = -0.42;
    peekingSnowman.waveAction.play();
    tagInteractable(peekingSnowman.group, 'snowman-peek');
    scene.add(peekingSnowman.group);
    snowmen.push({ rig: peekingSnowman, role: 'peeker' });

    // Penguins
    const penguins: PenguinRig[] = [];
    const penguinSkateA = createArticulatedPenguin('skate');
    penguinSkateA.phase = 0.2;
    tagInteractable(penguinSkateA.group, 'penguin-skate');

    const penguinSkateB = createArticulatedPenguin('skate');
    penguinSkateB.phase = 3.1;
    tagInteractable(penguinSkateB.group, 'penguin-skate');

    const penguinSlide = createArticulatedPenguin('slide');
    penguinSlide.phase = 1.6;
    tagInteractable(penguinSlide.group, 'penguin-slide');

    const penguinCoffee = createArticulatedPenguin('coffee');
    penguinCoffee.basePos.set(0.4, terrainHeightAt(0.4, 2.95), 2.95);
    penguinCoffee.group.position.copy(penguinCoffee.basePos);
    tagInteractable(penguinCoffee.group, 'penguin-coffee');

    penguins.push(penguinSkateA, penguinSkateB, penguinSlide, penguinCoffee);
    penguins.forEach((p) => scene.add(p.group));

    // Deer Walking in Forest Clearing
    const deerList: DeerRig[] = [];
    const deerA = createSculptedDeer();
    deerA.basePos.set(-6.4, terrainHeightAt(-6.4, -1.2), -1.2);
    deerA.group.position.copy(deerA.basePos);
    deerA.group.scale.setScalar(0.95);
    const deerB = createSculptedDeer();
    deerB.basePos.set(9.8, terrainHeightAt(9.8, -1.0), -1.0);
    deerB.group.position.copy(deerB.basePos);
    deerB.group.scale.setScalar(0.86);
    deerList.push(deerA, deerB);
    deerList.forEach((d) => scene.add(d.group));

    // Soft Layered-Feather Winter Birds (cardinal, sky bluejay, blush rose — ZERO yellow!)
    const birds: BirdRig[] = [];
    const palettes: BirdPalette[] = ['cardinal', 'bluejay', 'blush', 'bluejay'];
    for (let b = 0; b < 4; b++) {
      const bird = createWinterBird(false, palettes[b]);
      bird.center.set(0.2 + b * 1.4, 6.2 + b * 0.55, -2.5 - b * 0.9);
      bird.radius = 6.2 + b * 1.25;
      bird.speed = 0.4 + b * 0.08;
      bird.group.scale.setScalar(1.35);
      scene.add(bird.group);
      birds.push(bird);
    }
    const perchedA = createWinterBird(true, 'cardinal');
    perchedA.group.position.set(-6.25, terrainHeightAt(-6.9, -0.6) + 2.58, -0.05);
    perchedA.group.rotation.y = 0.6;
    perchedA.group.scale.setScalar(1.4);
    scene.add(perchedA.group);
    birds.push(perchedA);

    const perchedB = createWinterBird(true, 'blush');
    perchedB.group.position.set(7.1, terrainHeightAt(6.8, 2.6) + 1.56, 3.3);
    perchedB.group.rotation.y = -0.7;
    perchedB.group.scale.setScalar(1.35);
    scene.add(perchedB.group);
    birds.push(perchedB);

    // Steam & Chimney Smoke Sprites
    const puffParticles: PuffParticle[] = [];
    const _worldOrigin = new THREE.Vector3();
    const spawnPuff = (originObj: THREE.Object3D, isSmoke: boolean, burst = false) => {
      if (puffParticles.length > 64) return;
      originObj.getWorldPosition(_worldOrigin);
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        color: isSmoke ? '#e6eef8' : '#ffffff',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(_worldOrigin);
      sprite.position.x += (Math.random() - 0.5) * (burst ? 0.18 : 0.08);
      sprite.position.z += (Math.random() - 0.5) * (burst ? 0.18 : 0.08);
      const baseScale = isSmoke ? 0.55 + Math.random() * 0.28 : burst ? 0.26 : 0.18 + Math.random() * 0.08;
      sprite.scale.setScalar(baseScale);
      scene.add(sprite);

      puffParticles.push({
        sprite,
        vx: (isSmoke ? 0.28 : (Math.random() - 0.4) * 0.1) + (Math.random() - 0.5) * 0.06,
        vy: isSmoke ? 0.44 + Math.random() * 0.18 : burst ? 0.78 : 0.46 + Math.random() * 0.14,
        vz: (Math.random() - 0.5) * 0.08,
        age: 0,
        maxAge: isSmoke ? 3.2 : burst ? 1.8 : 2.1,
        baseScale,
        maxOpacity: isSmoke ? 0.36 : burst ? 0.56 : 0.46,
      });
    };

    const _raycaster = new THREE.Raycaster();
    const _pointer = new THREE.Vector2();
    const _presetTargetPos = new THREE.Vector3();
    const _presetTargetLook = new THREE.Vector3();
    const pointerParallax = { x: 0, y: 0 };
    const keyPan = { x: 0, y: 0, z: 0 };
    const keysDown = new Set<string>();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerParallax.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerParallax.y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (KEY_TO_FOCUS[key]) {
        const nextFocus = KEY_TO_FOCUS[key];
        keyPan.x = 0;
        keyPan.y = 0;
        keyPan.z = 0;
        focusChangeRef.current?.(nextFocus);
        return;
      }
      if (key === 'v') {
        const toggled: VillageCameraFocus = focusRef.current === 'aerial' ? 'ground' : 'aerial';
        keyPan.x = 0;
        keyPan.y = 0;
        keyPan.z = 0;
        focusChangeRef.current?.(toggled);
        return;
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        if (key.startsWith('arrow')) e.preventDefault();
        keysDown.add(key);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.key.toLowerCase());
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);

      const hits = _raycaster.intersectObjects(interactables, true);
      if (hits.length === 0) return;

      const tag = hits[0].object.userData.interactable as string | undefined;
      if (!tag) return;

      if (tag === 'coffee-mug') {
        heroTable.swirlVelocity = 3.2;
        for (let i = 0; i < 6; i++) spawnPuff(heroTable.steamOrigin, false, true);
        interactCbRef.current?.('Fresh espresso & milk swirls inside your winter mug.');
      } else if (tag.startsWith('snowman')) {
        const msgs: Record<string, string> = {
          'snowman-hero': 'Our top-hat snowman beside the pastel-lit evergreen waves hello!',
          'snowman-skater': 'Our red-scarf snowmen carve smooth curves across the icy rink.',
          'snowman-barista': 'Look inside the café window — our red-apron Barista snowman is brewing fresh espresso!',
          'snowman-walker': 'A snowman strolls cheerfully down the snowy cobblestone village road.',
          'snowman-tray': 'A tray-carrying snowman delivers freshly brewed coffee.',
          'snowman-shovel': 'Our worker snowman sweeps snow off the café walkway with his red shovel.',
          'snowman-bench': 'This bench snowman enjoys watching the skaters on the blue ice rink.',
          'snowman-peek': 'A playful snowman peeks out from behind the snow-covered evergreen.',
        };
        interactCbRef.current?.(msgs[tag] || 'Pastel winter village magic greets you!');
      } else if (tag.startsWith('penguin')) {
        interactCbRef.current?.(
          tag === 'penguin-skate'
            ? 'Our penguins carve figure-8 curves on ice skates across the rink!'
            : tag === 'penguin-slide'
              ? 'A cheerful penguin slides swiftly across the frozen sky-blue ice.'
              : 'Our little red-scarf coffee penguin waddles across the snowy square.',
        );
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let mugSteamTimer = 0;
    let baristaSteamTimer = 0;
    let chimneyTimer = 0;
    let rafId = 0;

    const rinkCenterX = -2.95;
    const rinkCenterZ = 2.15;
    const rinkFloorY = terrainHeightAt(rinkCenterX, rinkCenterZ) + 0.04;

    const tick = (now: number) => {
      if (disposed) return;

      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const dt = prefersReduced ? 0 : rawDt;
      elapsed += dt;

      if (isVisible) {
        // Gentle river shimmer scrolling along the winding alpine river
        river.waterTexture.offset.y -= dt * 0.14;

        clouds.forEach((c, idx) => {
          c.position.x += dt * (0.14 + idx * 0.03);
          if (c.position.x > 26) c.position.x = -26;
        });

        // Subtle cool daylight pulse inside café kitchen + twinkling pastel tree star
        const shimmer = 0.94 + Math.sin(elapsed * 3.6) * 0.04;
        cabin.warmPointLight.intensity = 5.2 * shimmer;
        decoratedTree.starMesh.rotation.y = elapsed * 0.58;
        decoratedTree.lightMeshes.forEach((bulb, i) => {
          const pulse = 0.72 + Math.sin(elapsed * 3.8 + i * 1.1) * 0.28;
          bulb.scale.setScalar(0.85 + pulse * 0.35);
        });

        heroTable.swirlVelocity = THREE.MathUtils.damp(heroTable.swirlVelocity, 0.42, 2.2, dt);
        heroTable.swirlSurface.rotation.z += heroTable.swirlVelocity * dt;
        heroTable.warmGlowLight.intensity = 2.0 + Math.sin(elapsed * 2.2) * 0.22;

        // Swaying evergreen pine forest + falling snow clumps
        pineTrees.forEach((tree) => {
          tree.swayPivot.rotation.z = Math.sin(elapsed * 0.9 + tree.phase) * 0.028;
          tree.swayPivot.rotation.x = Math.cos(elapsed * 0.7 + tree.phase) * 0.015;
          if (!prefersReduced) {
            tree.snowDropTimer -= dt;
            if (tree.snowDropTimer <= 0) {
              tree.snowDropMesh.visible = true;
              tree.snowDropProgress += dt * 0.9;
              tree.snowDropMesh.position.y = tree.snowDropStartPos.y - tree.snowDropProgress * 2.4;
              tree.snowDropMesh.rotation.x += dt * 3;
              if (tree.snowDropProgress >= 1) {
                tree.snowDropMesh.visible = false;
                tree.snowDropProgress = 0;
                tree.snowDropTimer = 4.0 + Math.random() * 6.0;
              }
            }
          }
        });

        // Animate all 9 Classic Snowmen
        snowmen.forEach((item) => {
          item.rig.mixer.update(dt);
          updateSnowmanExpressiveMotion(item.rig, dt, elapsed);

          if (item.role === 'skaterA') {
            const ang = elapsed * 0.78;
            const nx = rinkCenterX + Math.cos(ang) * 2.45;
            const nz = rinkCenterZ + Math.sin(ang) * 1.4;
            const dx = -Math.sin(ang) * 2.45;
            const dz = Math.cos(ang) * 1.4;
            item.rig.group.position.set(nx, rinkFloorY + 0.09, nz);
            item.rig.group.rotation.y = Math.atan2(dx, dz);
          } else if (item.role === 'skaterB') {
            const ang = elapsed * 0.65 + 1.5;
            const nx = rinkCenterX + Math.sin(ang) * 2.0;
            const nz = rinkCenterZ + Math.sin(ang * 2) * 0.8;
            const dx = Math.cos(ang) * 2.0;
            const dz = Math.cos(ang * 2) * 1.6;
            item.rig.group.position.set(nx, rinkFloorY + 0.09, nz);
            item.rig.group.rotation.y = Math.atan2(dx, dz);
          } else if (item.role === 'barista') {
            // Sway gently inside the decorated kitchen behind the front window so "Barista" apron stays clearly readable!
            const swayX = Math.sin(elapsed * 0.75) * 0.28;
            item.rig.group.position.set(swayX, 0, 0);
            item.rig.group.rotation.y = 0.06 + Math.cos(elapsed * 0.75) * 0.14;
          } else if (item.role === 'walker') {
            const roadPhase = (elapsed * 0.14) % 2;
            const goingUp = roadPhase < 1;
            const t = goingUp ? roadPhase : 2 - roadPhase;
            const z = THREE.MathUtils.lerp(6.8, -10.5, t);
            const zAhead = z + (goingUp ? -0.4 : 0.4);
            const x = cobbleRoadCenterX(z);
            const xAhead = cobbleRoadCenterX(zAhead);
            item.rig.group.position.set(x, terrainHeightAt(x, z) + 0.03, z);
            item.rig.group.rotation.y = Math.atan2(xAhead - x, zAhead - z);
          } else if (item.role === 'tray') {
            const patrol = elapsed * 0.42;
            const nx = 0.65 + Math.cos(patrol) * 1.35;
            const nz = 3.15 + Math.sin(patrol) * 0.85;
            const dx = -Math.sin(patrol) * 1.35;
            const dz = Math.cos(patrol) * 0.85;
            item.rig.group.position.set(nx, terrainHeightAt(nx, nz), nz);
            item.rig.group.rotation.y = Math.atan2(dx, dz);
          } else if (item.role === 'shoveler') {
            const sweepX = Math.sin(elapsed * 0.55) * 0.72;
            item.rig.group.position.set(1.3 + sweepX, terrainHeightAt(1.3 + sweepX, 0.8), 0.8);
            item.rig.group.rotation.y = Math.cos(elapsed * 0.55) * 0.45 - 0.15;
          } else if (item.role === 'peeker') {
            const peekCycle = (Math.sin(elapsed * 0.85) + 1) * 0.5;
            item.rig.group.position.x = 4.5 - peekCycle * 0.55;
            item.rig.group.position.z = -2.9 + peekCycle * 0.4;
            item.rig.bodyGroup.rotation.z = peekCycle * 0.14;
          }
        });

        // Penguins
        penguins.forEach((p) => {
          if (p.mode === 'skate') {
            const ang = -elapsed * 0.95 + p.phase;
            const sx = rinkCenterX + Math.cos(ang) * 2.95;
            const sz = rinkCenterZ + Math.sin(ang) * 1.72;
            const dx = Math.sin(ang) * 2.95;
            const dz = -Math.cos(ang) * 1.72;
            p.group.position.set(sx, rinkFloorY, sz);
            p.group.rotation.y = Math.atan2(dx, dz);
            p.body.rotation.z = Math.sin(elapsed * 5.2 + p.phase) * 0.18;
            p.flipperL.rotation.z = 0.45 + Math.sin(elapsed * 7 + p.phase) * 0.25;
            p.flipperR.rotation.z = -0.45 - Math.sin(elapsed * 7 + p.phase) * 0.25;
          } else if (p.mode === 'slide') {
            const orbit = elapsed * 0.88 + p.phase;
            const sx = rinkCenterX + Math.cos(orbit) * 1.35;
            const sz = rinkCenterZ + Math.sin(orbit) * 0.82;
            const dx = -Math.sin(orbit) * 1.35;
            const dz = Math.cos(orbit) * 0.82;
            p.group.position.set(sx, rinkFloorY + 0.02, sz);
            p.group.rotation.y = Math.atan2(dx, dz);
          } else if (p.mode === 'coffee') {
            const walkX = p.basePos.x + Math.sin(elapsed * 0.5) * 0.9;
            const walkZ = p.basePos.z + Math.cos(elapsed * 0.5) * 0.35;
            p.group.position.set(walkX, terrainHeightAt(walkX, walkZ), walkZ);
            p.group.rotation.y = Math.cos(elapsed * 0.5) > 0 ? 1.2 : -1.2;
            p.body.rotation.z = Math.sin(elapsed * 7.5) * 0.09;
          }
        });

        // Forest Deer
        deerList.forEach((d, idx) => {
          const walkCycle = elapsed * 0.22 + idx * 2.5;
          const dx = d.basePos.x + Math.sin(walkCycle) * 1.15;
          const dz = d.basePos.z + Math.cos(walkCycle) * 0.45;
          d.group.position.set(dx, terrainHeightAt(dx, dz), dz);
          d.group.rotation.y = Math.atan2(Math.cos(walkCycle) * 1.15, -Math.sin(walkCycle) * 0.45);
          const stride = Math.sin(elapsed * 3.4 + d.phase) * 0.32;
          d.legs[0].rotation.x = stride;
          d.legs[3].rotation.x = stride;
          d.legs[1].rotation.x = -stride;
          d.legs[2].rotation.x = -stride;
          d.headPivot.rotation.x = 0.12 + Math.sin(elapsed * 1.1 + d.phase) * 0.18;
          d.headPivot.rotation.y = Math.sin(elapsed * 0.7 + d.phase) * 0.24;
          d.earL.rotation.z = 0.55 + Math.sin(elapsed * 4.5 + d.phase) * 0.14;
          d.earR.rotation.z = -0.55 - Math.sin(elapsed * 4.5 + d.phase) * 0.14;
        });

        // Layered-Feather Flying & Perched Winter Birds
        birds.forEach((b) => {
          if (b.perched) {
            b.group.rotation.y += Math.sin(elapsed * 1.8 + b.phase) * 0.008;
            b.wingL.rotation.z = Math.max(0, Math.sin(elapsed * 6 + b.phase) - 0.72) * 0.72;
            b.wingR.rotation.z = -b.wingL.rotation.z;
          } else {
            const ang = elapsed * b.speed + b.phase;
            const bx = b.center.x + Math.cos(ang) * b.radius;
            const bz = b.center.z + Math.sin(ang) * (b.radius * 0.65);
            const by = b.center.y + Math.sin(ang * 2.0) * 0.5;
            b.group.position.set(bx, by, bz);
            b.group.rotation.y = Math.atan2(-Math.sin(ang) * b.radius, Math.cos(ang) * b.radius * 0.65);
            const flap = Math.sin(elapsed * 11.5 + b.phase) * 0.58;
            b.wingL.rotation.z = flap;
            b.wingR.rotation.z = -flap;
          }
        });

        // Floating Snow-White Dust Sparkles
        const attr = atmosphere.points.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          const bx = atmosphere.basePositions[i * 3];
          const by = atmosphere.basePositions[i * 3 + 1];
          const bz = atmosphere.basePositions[i * 3 + 2];
          attr.setXYZ(
            i,
            bx + Math.sin(elapsed * 0.35 + i) * 0.4,
            by + Math.cos(elapsed * 0.45 + i * 0.7) * 0.25,
            bz + Math.sin(elapsed * 0.3 + i * 0.5) * 0.35,
          );
        }
        attr.needsUpdate = true;

        // Steam & Chimney Smoke
        if (!prefersReduced) {
          mugSteamTimer += dt;
          if (mugSteamTimer > 0.22) {
            mugSteamTimer = 0;
            spawnPuff(heroTable.steamOrigin, false, false);
          }
          baristaSteamTimer += dt;
          if (baristaSteamTimer > 0.28) {
            baristaSteamTimer = 0;
            spawnPuff(cabin.baristaSteamOrigin, false, false);
          }
          chimneyTimer += dt;
          if (chimneyTimer > 0.42) {
            chimneyTimer = 0;
            spawnPuff(cabin.chimneySmokeOrigin, true, false);
          }
        }

        for (let i = puffParticles.length - 1; i >= 0; i--) {
          const p = puffParticles[i];
          p.age += dt;
          if (p.age >= p.maxAge) {
            scene.remove(p.sprite);
            (p.sprite.material as THREE.SpriteMaterial).dispose();
            puffParticles.splice(i, 1);
            continue;
          }
          p.sprite.position.x += (p.vx + Math.sin(elapsed * 1.8 + i) * 0.05) * dt;
          p.sprite.position.y += p.vy * dt;
          p.sprite.position.z += p.vz * dt;
          const life = p.age / p.maxAge;
          const mat = p.sprite.material as THREE.SpriteMaterial;
          mat.opacity = Math.min(1, life * 4.5) * (1 - life) * p.maxOpacity;
          p.sprite.scale.setScalar(p.baseScale * (1 + life * 1.65));
        }

        // Keyboard Arrow / WASD smooth panning offset
        const panSpeed = focusRef.current === 'aerial' ? 10.0 : 4.5;
        if (keysDown.has('arrowleft') || keysDown.has('a')) keyPan.x -= panSpeed * rawDt;
        if (keysDown.has('arrowright') || keysDown.has('d')) keyPan.x += panSpeed * rawDt;
        if (keysDown.has('arrowup') || keysDown.has('w')) keyPan.z -= panSpeed * rawDt;
        if (keysDown.has('arrowdown') || keysDown.has('s')) keyPan.z += panSpeed * rawDt;
        keyPan.x = THREE.MathUtils.clamp(keyPan.x, -12, 12);
        keyPan.z = THREE.MathUtils.clamp(keyPan.z, -8, 8);

        const preset = CAMERA_PRESETS[focusRef.current];
        _presetTargetPos.set(
          preset.pos[0] + keyPan.x + pointerParallax.x * 0.42,
          preset.pos[1] - pointerParallax.y * 0.18,
          preset.pos[2] + keyPan.z,
        );
        _presetTargetLook.set(
          preset.look[0] + keyPan.x * 0.72,
          preset.look[1],
          preset.look[2] + keyPan.z * 0.72,
        );
        currentCamPos.x = THREE.MathUtils.damp(currentCamPos.x, _presetTargetPos.x, 3.2, rawDt);
        currentCamPos.y = THREE.MathUtils.damp(currentCamPos.y, _presetTargetPos.y, 3.2, rawDt);
        currentCamPos.z = THREE.MathUtils.damp(currentCamPos.z, _presetTargetPos.z, 3.2, rawDt);
        currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, _presetTargetLook.x, 3.2, rawDt);
        currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, _presetTargetLook.y, 3.2, rawDt);
        currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, _presetTargetLook.z, 3.2, rawDt);

        camera.position.copy(currentCamPos);
        camera.lookAt(currentLookAt);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw((n) => {
          rafId = requestAnimationFrame(() => tick(n));
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);

      puffParticles.forEach((p) => {
        (p.sprite.material as THREE.SpriteMaterial).dispose();
      });

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            if (!mat) return;
            Object.values(mat).forEach((val) => {
              if (val && typeof val === 'object' && 'isTexture' in val) {
                (val as THREE.Texture).dispose();
              }
            });
            mat.dispose();
          });
        }
      });

      puffTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#8bb0d6] cursor-pointer"
      aria-label="Interactive 3D Pastel Winter Coffee Village with aerial and ground perspectives, keyboard navigation, shimmering blue river, arched footbridge, pastel cottages, ice skating rink, classic snowmen, and red-apron Barista snowman inside the café window"
    />
  );
};
