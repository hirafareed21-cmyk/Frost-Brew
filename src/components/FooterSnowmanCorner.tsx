import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSculptedSnowman, updateSnowmanExpressiveMotion } from '../three/winterCharacters';
import { createSoftPuffTexture, createWoodPlankTexture } from '../three/winterTextures';
import { createStreetLamp } from '../three/winterVillageEnvironment';

function afterDraw(cb: (now: number) => void) {
  requestAnimationFrame(() => requestAnimationFrame(cb));
}

export const FooterSnowmanCorner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = 184;
    const height = 136;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const gl = renderer.getContext();
    const gpuRenderer = gl ? String(gl.getParameter(gl.RENDERER) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(gpuRenderer);
    const anisotropy = isSoftwareGl ? 1 : 4;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#34485d');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.48;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 20);
    camera.position.set(0.35, 1.38, 3.15);
    camera.lookAt(0.08, 0.88, 0);

    const hemi = new THREE.HemisphereLight('#d4e6f8', '#3c5166', 1.05);
    const key = new THREE.DirectionalLight('#f7fbff', 1.35);
    key.position.set(-2, 4, 3);
    const pastelGlow = new THREE.PointLight('#dceaff', 3.0, 5, 1.5);
    pastelGlow.position.set(0.85, 1.4, 0.6);
    scene.add(hemi, key, pastelGlow);

    const puffTex = createSoftPuffTexture();
    const woodTex = createWoodPlankTexture(anisotropy, '#5b3f2e');
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.84 });

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshStandardMaterial({ color: '#f2f7fc', roughness: 0.86 }),
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const lamp = createStreetLamp(puffTex, -1.05, -1.1, false);
    lamp.scale.setScalar(0.68);
    scene.add(lamp);

    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 0.55), woodMat);
    benchSeat.position.set(0.05, 0.42, 0);
    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.07), woodMat);
    benchBack.position.set(0.05, 0.68, -0.22);
    scene.add(benchSeat, benchBack);

    const sittingSnowman = createSculptedSnowman({
      anisotropy,
      scale: 0.72,
      isSitting: true,
    });
    sittingSnowman.group.position.set(-0.22, 0.36, 0.04);
    sittingSnowman.group.rotation.y = 0.25;
    scene.add(sittingSnowman.group);

    const mugMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.18, clearcoat: 0.8 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.19, 16), mugMat);
    mug.position.set(0.45, 0.56, 0.08);
    const coffeeTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.098, 16),
      new THREE.MeshStandardMaterial({ color: '#3b261d', roughness: 0.25 }),
    );
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0.45, 0.656, 0.08);
    scene.add(mug, coffeeTop);

    let isVisible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isVisible) {
        const step = prefersReduced ? 0 : dt;
        elapsed += step;
        sittingSnowman.mixer.update(step);
        updateSnowmanExpressiveMotion(sittingSnowman, step, elapsed);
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
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => mat && mat.dispose());
        }
      });
      puffTex.dispose();
      woodTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-[184px] h-[136px] rounded-xl overflow-hidden border border-[#C6D7E8]/28 bg-[#34485D] shrink-0 shadow-lg">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="3D classic snowman sitting on wooden bench beside warm coffee mug and street lamp"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[25%] top-[34%] w-3.5 h-7 rounded-full bg-[#FFFFFF]/45 blur-sm animate-steam-1"
      />
      <p className="pointer-events-none absolute bottom-1.5 left-2.5 right-2.5 text-[10px] font-medium text-[#F7FAFD]">
        Village Trail Keeper
      </p>
    </div>
  );
};
