import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

// Crisp Snow-White with delicate pastel icy-blue & soft lavender crystal shadows (ZERO yellow)
export function createRealisticSnowTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#f5f9ff';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 2.2;
    const bright = Math.random() > 0.42;
    aCtx.fillStyle = bright
      ? 'rgba(255,255,255,0.82)'
      : Math.random() > 0.5
        ? 'rgba(164,198,236,0.2)'
        : 'rgba(210,192,238,0.16)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const v = bright ? Math.floor(155 + Math.random() * 95) : Math.floor(65 + Math.random() * 75);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 6);
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

// Sparkling icy sky-blue frozen skating rink texture with carved skate swirls
export function createIceRinkTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const bg = ctx.createRadialGradient(256, 256, 36, 256, 256, 256);
  bg.addColorStop(0, '#f4fbff');
  bg.addColorStop(0.55, '#cce6fa');
  bg.addColorStop(1, '#92c2ec');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 56; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.78)' : 'rgba(130,175,220,0.22)';
    ctx.lineWidth = 1 + Math.random() * 1.5;
    ctx.beginPath();
    const rx = 80 + Math.random() * 150;
    const ry = 60 + Math.random() * 140;
    const startA = Math.random() * Math.PI * 2;
    ctx.ellipse(
      256 + (Math.random() - 0.5) * 40,
      256 + (Math.random() - 0.5) * 40,
      rx,
      ry,
      Math.random(),
      startA,
      startA + 1.5,
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Shimmering pastel alpine river water texture (sky blue + icy aqua + white foam ripples)
export function createShimmerRiverTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  const bg = ctx.createLinearGradient(0, 0, 256, 0);
  bg.addColorStop(0, '#dff2ff');
  bg.addColorStop(0.18, '#8ec9f0');
  bg.addColorStop(0.5, '#68b0e3');
  bg.addColorStop(0.82, '#8ec9f0');
  bg.addColorStop(1, '#dff2ff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 140; i++) {
    const x = 18 + Math.random() * 220;
    const y = Math.random() * 512;
    const w = 14 + Math.random() * 34;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.62)' : 'rgba(182,226,255,0.34)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 3 + Math.random() * 3, 3);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Knitted winter wool texture (vibrant festive crimson red + darker knit ribbing)
export function createKnittedWoolTexture(
  primaryHex: string,
  stripeHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 8) {
    if (y % 32 === 0) {
      ctx.fillStyle = stripeHex;
      ctx.fillRect(0, y, 128, 6);
    }
    for (let x = 0; x < 128; x += 6) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, y, 3, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(x + 3, y + 2, 3, 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// PROMINENT RED BARISTA APRON WITH CRISP WHITE "Barista" LETTERING!
export function createBaristaApronTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c42b2b';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fabric grain
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Crisp stitched white border trim around apron edges
  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(24, 24, 464, 464);
  ctx.setLineDash([]);

  // Exact word "Barista" in bold, highly legible WHITE lettering centered on front chest bib
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 108px Georgia, "Playfair Display", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(80, 12, 12, 0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillText('Barista', 256, 200);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Decorative white divider line & cute lower pocket outline
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(116, 272, 280, 6);

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 5;
  ctx.strokeRect(136, 326, 240, 126);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Wood plank / pastel siding texture
export function createWoodPlankTexture(anisotropy: number, baseColor = '#9cc6e4'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  for (let p = 0; p < 8; p++) {
    const y = p * 32;
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,30,45,0.06)';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(28, 38, 56, 0.2)';
    ctx.fillRect(0, y + 30, 256, 2);

    for (let g = 0; g < 12; g++) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const gy = y + 4 + Math.random() * 22;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(85, gy + (Math.random() - 0.5) * 4, 170, gy + (Math.random() - 0.5) * 4, 256, gy);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Winding snowy cobblestone village road texture
export function createCobbleRoadTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#6c7f99';
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 12; row++) {
    const y = row * 22;
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + offset;
      const shade = Math.random() > 0.5 ? '#8498b4' : '#5e7089';
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 28, 18, 4);
      ctx.fill();
    }
  }

  const edgeL = ctx.createLinearGradient(0, 0, 56, 0);
  edgeL.addColorStop(0, 'rgba(244,249,255,0.92)');
  edgeL.addColorStop(1, 'rgba(244,249,255,0)');
  ctx.fillStyle = edgeL;
  ctx.fillRect(0, 0, 56, 256);

  const edgeR = ctx.createLinearGradient(256, 0, 200, 0);
  edgeR.addColorStop(0, 'rgba(244,249,255,0.92)');
  edgeR.addColorStop(1, 'rgba(244,249,255,0)');
  ctx.fillStyle = edgeR;
  ctx.fillRect(200, 0, 56, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Soft pastel rose, lavender, and icy-blue glowing cottage window (STRICTLY ZERO YELLOW!)
export function createWarmCafeWindowTexture(
  anisotropy: number,
  variant: 'pink' | 'blue' | 'lavender' = 'pink',
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 192);
  const bg = ctx.createLinearGradient(0, 0, 0, 192);
  if (variant === 'blue') {
    bg.addColorStop(0, '#eef8ff');
    bg.addColorStop(0.5, '#9ad4f7');
    bg.addColorStop(1, '#4b7ca8');
  } else if (variant === 'lavender') {
    bg.addColorStop(0, '#f8f2ff');
    bg.addColorStop(0.5, '#c9b4f2');
    bg.addColorStop(1, '#6f5a99');
  } else {
    bg.addColorStop(0, '#fff2f7');
    bg.addColorStop(0.5, '#f2a7c3');
    bg.addColorStop(1, '#9e5c78');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);

  [64, 192].forEach((lx) => {
    const rad = ctx.createRadialGradient(lx, 56, 6, lx, 56, 66);
    rad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    rad.addColorStop(0.5, 'rgba(240, 226, 255, 0.45)');
    rad.addColorStop(1, 'rgba(240, 226, 255, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(lx - 68, 0, 136, 136);
  });

  // Crisp white cottage mullions
  ctx.fillStyle = '#f5f9ff';
  ctx.fillRect(122, 0, 12, 192);
  ctx.fillRect(0, 90, 256, 12);

  // Fluffy snow resting on sill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillRect(0, 178, 256, 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Frost & Brew Signboard (pastel navy-slate, red trim, snow white & blush pink — ZERO yellow)
export function createCabinSignTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = '#25354c';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#c42b2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FROST & BREW', 256, 50);

  ctx.fillStyle = '#f4b6cc';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('PASTEL WINTER CAFÉ', 256, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Soft radial particle sprite (steam, pastel lantern halo, snowfall bokeh)
export function createSoftPuffTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.45, 'rgba(220, 236, 252, 0.45)');
  grad.addColorStop(1, 'rgba(220, 236, 252, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
