import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MenuCoffeeItem } from '../data/frostBrewData';
import { createSculptedSnowman, updateSnowmanExpressiveMotion } from '../three/winterCharacters';
import { createRealisticSnowTextures, createSoftPuffTexture } from '../three/winterTextures';
import { createDecoratedVillageTree, createStreetLamp } from '../three/winterVillageEnvironment';

interface SnowmanDeliveryModalProps {
  open: boolean;
  onClose: () => void;
  customerName: string;
  deliveredItem: MenuCoffeeItem | null;
  orderNumber: string;
  fulfillmentMode: 'delivery' | 'pickup';
}

function getDrinkVisualProfile(drinkId: string): {
  liquid: string;
  foam: string;
  marshmallows: boolean;
} {
  switch (drinkId) {
    case 'classic-hot-chocolate':
      return { liquid: '#382118', foam: '#ffffff', marshmallows: true };
    case 'winter-mocha':
      return { liquid: '#432a20', foam: '#faf7f2', marshmallows: false };
    case 'caramel-snow-brew':
      return { liquid: '#6b452e', foam: '#eae3d9', marshmallows: false };
    case 'vanilla-cold-brew':
      return { liquid: '#281b15', foam: '#ffffff', marshmallows: false };
    case 'cinnamon-cappuccino':
      return { liquid: '#5a3f31', foam: '#ffffff', marshmallows: false };
    default:
      return { liquid: '#6e4d3a', foam: '#ffffff', marshmallows: false };
  }
}

function afterDraw(cb: (now: number) => void) {
  requestAnimationFrame(() => requestAnimationFrame(cb));
}

export const SnowmanDeliveryModal: React.FC<SnowmanDeliveryModalProps> = ({
  open,
  onClose,
  customerName,
  deliveredItem,
  orderNumber,
  fulfillmentMode,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [phaseLabel, setPhaseLabel] = useState<'walking' | 'offering' | 'farewell'>('walking');
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    if (!open || !deliveredItem) return;
    const container = stageRef.current;
    if (!container) return;

    setPhaseLabel('walking');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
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

    // Misty twilight slate-blue alpine village atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#42586f');
    scene.fog = new THREE.FogExp2('#4b6278', 0.052);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 42);
    camera.position.set(0.2, 1.55, 4.45);
    camera.lookAt(0, 1.05, 0);

    const hemi = new THREE.HemisphereLight('#d4e6f8', '#44596f', 1.05);
    const moon = new THREE.DirectionalLight('#f7fbff', 1.48);
    moon.position.set(-4, 7, 5);
    moon.castShadow = true;
    moon.shadow.mapSize.set(isSoftwareGl ? 512 : 1024, isSoftwareGl ? 512 : 1024);
    const pastelPorch = new THREE.PointLight('#f4d2e8', 4.4, 9, 1.5);
    pastelPorch.position.set(2.2, 2.2, 1.8);
    scene.add(hemi, moon, pastelPorch);

    const puffTex = createSoftPuffTexture();

    const { map: snowMap, bumpMap: snowBump } = createRealisticSnowTextures(maxAnisotropy);
    snowMap.repeat.set(6, 6);
    snowBump.repeat.set(6, 6);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#f4f9ff',
        map: snowMap,
        bumpMap: snowBump,
        bumpScale: 0.03,
        roughness: 0.84,
        sheen: 0.45,
        sheenColor: new THREE.Color('#b8d0e8'),
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Evergreen pine backdrop + decorated tree + warm street lamp matching reference images
    const decTree = createDecoratedVillageTree(maxAnisotropy, -2.55, -3.15, 0.82);
    const streetLamp = createStreetLamp(puffTex, 2.35, -2.2, true);
    scene.add(decTree.group, streetLamp);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#422c20', roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: '#1b4735', roughness: 0.86 });
    const capMat = new THREE.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.84 });
    [
      { x: -1.1, z: -5.4, s: 1.32 },
      { x: 1.5, z: -4.8, s: 1.2 },
      { x: 3.7, z: -3.4, s: 1.05 },
    ].forEach((cfg) => {
      const p = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.1, 8), trunkMat);
      trunk.position.y = 0.55;
      p.add(trunk);
      [1.3, 2.2, 3.0].forEach((ty, idx) => {
        const r = 1.1 - idx * 0.26;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 1.4, 10), foliageMat);
        cone.position.y = ty;
        const snow = new THREE.Mesh(new THREE.ConeGeometry(r * 0.85, 0.52, 10), capMat);
        snow.position.y = ty + 0.44;
        p.add(cone, snow);
      });
      p.scale.setScalar(cfg.s);
      p.position.set(cfg.x, 0, cfg.z);
      scene.add(p);
    });

    const profile = getDrinkVisualProfile(deliveredItem.id);
    const rig = createSculptedSnowman({
      anisotropy: maxAnisotropy,
      scale: 1.02,
      withTray: true,
      cupLiquidColor: profile.liquid,
      cupFoamColor: profile.foam,
      hasMarshmallows: profile.marshmallows,
    });
    rig.group.position.set(-2.6, 0, -2.1);
    rig.group.rotation.y = 0.58;
    rig.idleAction.stop();
    rig.walkAction.play();
    scene.add(rig.group);

    const steamSprites: { sprite: THREE.Sprite; vx: number; vy: number; age: number; maxAge: number }[] = [];
    const _steamPos = new THREE.Vector3();

    const snowCount = 120;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 11;
      snowPositions[i * 3 + 1] = Math.random() * 5.5;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        map: puffTex,
        color: '#ffffff',
        size: 0.11,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    scene.add(snowPoints);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let steamAcc = 0;
    let currentPhase: 'walking' | 'offering' | 'farewell' = 'walking';
    let rafId = 0;

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += prefersReduced ? 0.016 : dt;

      rig.mixer.update(dt);
      updateSnowmanExpressiveMotion(rig, dt, elapsed);
      decTree.starMesh.rotation.y = elapsed * 0.65;

      if (elapsed < 2.8) {
        const t = THREE.MathUtils.smoothstep(elapsed / 2.8, 0, 1);
        rig.group.position.set(
          THREE.MathUtils.lerp(-2.5, 0.05, t),
          0,
          THREE.MathUtils.lerp(-2.2, 1.05, t),
        );
        rig.group.rotation.y = THREE.MathUtils.lerp(0.62, 0.08, t);
      } else if (elapsed < 6.8) {
        if (currentPhase !== 'offering') {
          currentPhase = 'offering';
          setPhaseLabel('offering');
          rig.walkAction.fadeOut(0.4);
          rig.idleAction.reset().fadeIn(0.4).play();
          rig.presentAction.reset().fadeIn(0.45).play();
        }
        rig.group.position.set(0.05, 0, 1.05);
        rig.group.rotation.y = THREE.MathUtils.damp(rig.group.rotation.y, 0.06, 4, dt);
      } else {
        if (currentPhase !== 'farewell') {
          currentPhase = 'farewell';
          setPhaseLabel('farewell');
          rig.presentAction.fadeOut(0.35);
          rig.waveAction.reset().fadeIn(0.35).play();
          rig.walkAction.reset().fadeIn(0.55).play();
        }
        const departT = Math.min(1, (elapsed - 6.8) / 3.4);
        rig.group.position.set(
          THREE.MathUtils.lerp(0.05, 2.5, departT),
          0,
          THREE.MathUtils.lerp(1.05, -2.0, departT),
        );
        rig.group.rotation.y = THREE.MathUtils.damp(rig.group.rotation.y, 2.35, 3, dt);
      }

      const attr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let ny = attr.getY(i) - dt * 0.72;
        const nx = attr.getX(i) + Math.sin(elapsed + i) * dt * 0.14;
        if (ny < 0) ny = 5.5;
        attr.setXY(i, nx, ny);
      }
      attr.needsUpdate = true;

      if (!prefersReduced) {
        steamAcc += dt;
        if (steamAcc > 0.18 && steamSprites.length < 24) {
          steamAcc = 0;
          rig.traySteamOrigin.getWorldPosition(_steamPos);
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: puffTex,
              color: '#ffffff',
              transparent: true,
              opacity: 0,
              depthWrite: false,
            }),
          );
          sp.position.copy(_steamPos);
          sp.scale.setScalar(0.14);
          scene.add(sp);
          steamSprites.push({
            sprite: sp,
            vx: (Math.random() - 0.5) * 0.08,
            vy: 0.38 + Math.random() * 0.12,
            age: 0,
            maxAge: 1.8,
          });
        }
      }

      for (let i = steamSprites.length - 1; i >= 0; i--) {
        const s = steamSprites[i];
        s.age += dt;
        if (s.age >= s.maxAge) {
          scene.remove(s.sprite);
          (s.sprite.material as THREE.SpriteMaterial).dispose();
          steamSprites.splice(i, 1);
          continue;
        }
        s.sprite.position.x += s.vx * dt;
        s.sprite.position.y += s.vy * dt;
        const life = s.age / s.maxAge;
        (s.sprite.material as THREE.SpriteMaterial).opacity = Math.min(1, life * 4) * (1 - life) * 0.45;
        s.sprite.scale.setScalar(0.14 + life * 0.24);
      }

      renderer.render(scene, camera);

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
      window.removeEventListener('resize', handleResize);
      steamSprites.forEach((s) => (s.sprite.material as THREE.SpriteMaterial).dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => mat && mat.dispose());
        }
      });
      snowGeo.dispose();
      puffTex.dispose();
      snowMap.dispose();
      snowBump.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [open, deliveredItem, replayCount]);

  return (
    <AnimatePresence>
      {open && deliveredItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141D28]/88"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl rounded-xl bg-[#22303F] border border-[#C6D7E8]/30 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#1D2835] border-b border-[#C6D7E8]/15">
              <div>
                <p className="text-xs font-medium text-[#f4a6c1]">
                  Interactive Demo Confirmation · Order {orderNumber}
                </p>
                <h3 className="font-serif-display text-lg font-semibold text-[#FFFFFF]">
                  {phaseLabel === 'walking' && 'Your classic snowman is walking across the village snow...'}
                  {phaseLabel === 'offering' && 'Your winter warmth has arrived!'}
                  {phaseLabel === 'farewell' && 'Enjoy your winter cup — see you soon.'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close delivery scene"
                className="p-2 rounded-lg text-[#C6D7E8] hover:text-[#FFFFFF] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full h-[360px] sm:h-[420px] bg-[#42586F] overflow-hidden">
              <div ref={stageRef} className="w-full h-full" />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-5 left-5 right-5 sm:left-6 sm:right-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 py-3.5 rounded-xl bg-[#1D2835]/94 border border-[#C6D7E8]/28 shadow-xl pointer-events-none"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={deliveredItem.image}
                    alt={deliveredItem.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-[#C6D7E8]/25 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#FFFFFF]">
                      {phaseLabel === 'offering' ? 'Your winter warmth has arrived!' : deliveredItem.name}
                    </p>
                    <p className="text-xs text-[#C6D7E8] mt-0.5">
                      {deliveredItem.name} served for {customerName || 'Guest'} (
                      {fulfillmentMode === 'delivery' ? 'Village Delivery' : 'Cabin Pickup'})
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#9ad1f5] shrink-0">
                  {phaseLabel === 'walking' && 'Walking with wooden tray'}
                  {phaseLabel === 'offering' && 'Fresh & steaming'}
                  {phaseLabel === 'farewell' && 'Waving farewell'}
                </span>
              </motion.div>
            </div>

            <div className="px-6 py-4 bg-[#1D2835] border-t border-[#C6D7E8]/15 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#C6D7E8]">
                Selected brew: <span className="text-[#FFFFFF] font-medium">{deliveredItem.name}</span>
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setReplayCount((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#253445] border border-[#C6D7E8]/25 text-xs font-semibold text-[#FFFFFF] hover:bg-[#31455A] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#D83737] transition-colors cursor-pointer"
                >
                  Return to Café
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
