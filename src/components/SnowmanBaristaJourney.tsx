import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSculptedSnowman, updateSnowmanExpressiveMotion } from '../three/winterCharacters';
import { createSoftPuffTexture } from '../three/winterTextures';
import { createDecoratedCafeKitchen } from '../three/winterVillageEnvironment';

interface JourneyChapter {
  index: number;
  title: string;
  caption: string;
}

const CHAPTERS: JourneyChapter[] = [
  {
    index: 0,
    title: '01. Welcome to Our Cozy Coffee Corner',
    caption:
      'Take a peek through the beautiful café window into a dreamy pastel coffee kitchen. Discover a warm, inviting coffee corner filled with coffee beans, elegant mugs, brewing equipment, and charming café details.',
  },
  {
    index: 1,
    title: '02. Freshly Ground Coffee & Espresso',
    caption:
      'Watch our little barista grind freshly roasted coffee beans and prepare a rich, aromatic espresso using the beautiful pastel-blue coffee machine. Experience the satisfying art of fresh coffee brewing.',
  },
  {
    index: 2,
    title: '03. Steamed Milk & Beautiful Latte Art',
    caption:
      'The coffee magic continues as silky milk is steamed and gently poured into freshly brewed espresso. Watch beautiful latte art take shape, creating the perfect cup of coffee.',
  },
  {
    index: 3,
    title: '04. Your Perfect Cup Is Ready!',
    caption:
      'A freshly prepared, steaming cup of coffee is ready at the café window counter. Enjoy the beautiful coffee presentation with the dreamy pastel winter village glowing in the background.',
  },
];

function afterDraw(cb: (now: number) => void) {
  requestAnimationFrame(() => requestAnimationFrame(cb));
}

export const SnowmanBaristaJourney: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const seekStageRef = useRef<number | null>(null);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;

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
    const anisotropy = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Soft pastel winter sky visible outside the back kitchen window (ZERO yellow!)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#b6d0ee');
    scene.fog = new THREE.FogExp2('#c4d9f2', 0.025);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.56;

    // Camera positioned OUTSIDE the café front window looking straight inside at the Barista & pastel village beyond!
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 48);
    camera.position.set(0.08, 1.62, 5.2);
    camera.lookAt(0.0, 1.18, -0.35);

    const hemi = new THREE.HemisphereLight('#f4f8ff', '#a8bede', 1.25);
    const key = new THREE.DirectionalLight('#ffffff', 1.4);
    key.position.set(-4, 7, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(isSoftwareGl ? 512 : 1024, isSoftwareGl ? 512 : 1024);
    const pastelFill = new THREE.PointLight('#f8d8ea', 2.8, 9, 1.4);
    pastelFill.position.set(1.2, 2.3, 1.4);
    const skyFill = new THREE.PointLight('#d8eeff', 2.4, 9, 1.4);
    skyFill.position.set(-1.3, 2.2, 1.2);
    scene.add(hemi, key, pastelFill, skyFill);

    const puffTex = createSoftPuffTexture();

    // Full Decorated Pastel Café Kitchen with Back Picture Window showing colorful pastel cottages & snow pines!
    const kitchen = createDecoratedCafeKitchen(anisotropy, {
      includeExteriorShell: false,
      includeBackVillageBackdrop: true,
    });
    scene.add(kitchen.group);

    // Classic Snowman Barista wearing prominent RED apron with legible WHITE "Barista" lettering!
    const barista = createSculptedSnowman({
      anisotropy,
      scale: 0.98,
      withBaristaApron: true,
      withTray: true,
      hasMarshmallows: false,
    });
    barista.trayGroup.visible = false;
    kitchen.baristaAnchor.add(barista.group);

    // Gentle snowfall drifting outside BOTH the front café sill and back kitchen window!
    const snowCount = 95;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      const outsideBack = i < 65;
      snowPositions[i * 3] = (Math.random() - 0.5) * 9;
      snowPositions[i * 3 + 1] = Math.random() * 4.5;
      snowPositions[i * 3 + 2] = outsideBack ? -2.4 - Math.random() * 5.2 : 2.2 + Math.random() * 2.1;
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
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    scene.add(snowPoints);

    // Steam Sprites rising from espresso mug & barista tray
    const steamSprites: { sprite: THREE.Sprite; vx: number; vy: number; age: number; maxAge: number }[] = [];
    const _steamPos = new THREE.Vector3();

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 },
    );
    observer.observe(container);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let disposed = false;
    let lastTime = performance.now();
    let journeyTime = 0;
    let lastStage = -1;
    let steamAcc = 0;
    let rafId = 0;
    const CYCLE_DURATION = 14.0;

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (seekStageRef.current !== null) {
        journeyTime = seekStageRef.current * 3.5 + 0.05;
        seekStageRef.current = null;
      }

      if (isVisible) {
        const step = prefersReduced ? 0 : dt;
        journeyTime = (journeyTime + step) % CYCLE_DURATION;

        const stage = journeyTime < 3.5 ? 0 : journeyTime < 7.0 ? 1 : journeyTime < 10.5 ? 2 : 3;
        if (stage !== lastStage) {
          lastStage = stage;
          setChapterIdx(stage);
          barista.walkAction.stop();
          barista.brewAction.stop();
          barista.waveAction.stop();
          barista.idleAction.stop();

          if (stage === 0) {
            barista.waveAction.reset().play();
            barista.trayGroup.visible = false;
          } else if (stage === 1 || stage === 2) {
            barista.brewAction.reset().play();
            barista.trayGroup.visible = false;
          } else {
            barista.idleAction.reset().play();
            barista.trayGroup.visible = true;
          }
        }

        // Gentle side-to-side movement inside kitchen so the red "Barista" apron stays clearly readable facing the window!
        if (stage === 0) {
          barista.group.position.set(Math.sin(journeyTime * 1.1) * 0.14, 0, 0);
          barista.group.rotation.y = THREE.MathUtils.damp(barista.group.rotation.y, 0.04, 5, step);
        } else if (stage === 1) {
          barista.group.position.set(-0.62, 0, 0.05);
          barista.group.rotation.y = THREE.MathUtils.damp(barista.group.rotation.y, 0.18, 5, step);
        } else if (stage === 2) {
          barista.group.position.set(0.18, 0, 0.08);
          barista.group.rotation.y = THREE.MathUtils.damp(barista.group.rotation.y, -0.06, 5, step);
        } else {
          barista.group.position.set(0.02, 0, 0.28);
          barista.group.rotation.y = THREE.MathUtils.damp(barista.group.rotation.y, 0.02, 5, step);
        }

        barista.mixer.update(step);
        updateSnowmanExpressiveMotion(barista, step, journeyTime);

        // Animate snowfall outside front & back windows
        const sAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < snowCount; i++) {
          let ny = sAttr.getY(i) - step * 0.62;
          const nx = sAttr.getX(i) + Math.sin(journeyTime + i) * step * 0.12;
          if (ny < 0) ny = 4.5;
          sAttr.setXY(i, nx, ny);
        }
        sAttr.needsUpdate = true;

        if (!prefersReduced) {
          steamAcc += dt;
          if (steamAcc > 0.2 && steamSprites.length < 22) {
            steamAcc = 0;
            const origin = stage === 3 ? barista.traySteamOrigin : kitchen.baristaSteamOrigin;
            origin.getWorldPosition(_steamPos);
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
            sp.scale.setScalar(0.13);
            scene.add(sp);
            steamSprites.push({
              sprite: sp,
              vx: (Math.random() - 0.5) * 0.06,
              vy: 0.36 + Math.random() * 0.1,
              age: 0,
              maxAge: 1.7,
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
          (s.sprite.material as THREE.SpriteMaterial).opacity = Math.min(1, life * 4) * (1 - life) * 0.5;
          s.sprite.scale.setScalar(0.13 + life * 0.22);
        }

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
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [replayCount]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-5">
        <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#f4a6c1]">Through the Café Window</p>
        <h2 className="font-serif-display mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#FFFFFF]">
          A Little Coffee Magic in Every Cup.
        </h2>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#C6D7E8]">
          Step into a charming pastel café where the art of coffee comes to life. Behind the frosted café window, our
          adorable snowman barista, dressed in a bright red apron with &ldquo;Barista&rdquo; written in white, prepares
          freshly brewed coffee in a cozy mint-and-blush kitchen. From freshly ground beans to silky steamed milk and
          beautiful latte art, every cup is made with a little winter magic.
        </p>

        <div className="mt-7 space-y-2.5">
          {CHAPTERS.map((chap) => {
            const active = chap.index === chapterIdx;
            return (
              <button
                key={chap.index}
                type="button"
                onClick={() => {
                  seekStageRef.current = chap.index;
                  setChapterIdx(chap.index);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2C3E52] border-[#f4a6c1] text-[#FFFFFF]'
                    : 'bg-[#22303F]/80 border-[#C6D7E8]/15 text-[#C6D7E8] hover:text-[#FFFFFF] hover:bg-[#29394B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold">{chap.title}</span>
                  {active && <Play className="w-3.5 h-3.5 text-[#f4a6c1] shrink-0" />}
                </div>
                <p className="mt-1 text-xs leading-relaxed opacity-85">{chap.caption}</p>
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-xs sm:text-sm font-semibold text-[#f4f8ff]">
          A cozy little café, freshly brewed coffee, and a touch of winter magic in every sip.
        </p>
      </div>

      <div className="lg:col-span-7">
        <div className="relative rounded-2xl overflow-hidden border border-[#C6D7E8]/28 bg-[#8bb0d6] shadow-2xl">
          <div ref={stageRef} className="w-full h-[380px] sm:h-[460px]" />

          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D2835]/92 border border-[#f4a6c1]/40 text-xs font-medium text-[#F7FAFD] hover:bg-[#c42b2b] hover:border-[#c42b2b] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Scene</span>
          </button>

          <div className="px-5 py-3.5 bg-[#1D2835] border-t border-[#C6D7E8]/15 flex items-center justify-between gap-4">
            <p className="text-xs sm:text-sm font-medium text-[#F7FAFD] truncate">{CHAPTERS[chapterIdx].title}</p>
            <span className="text-xs text-[#9ad1f5] tabular-nums shrink-0">{chapterIdx + 1} / 4</span>
          </div>
        </div>
      </div>
    </div>
  );
};
