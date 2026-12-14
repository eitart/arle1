import { useEffect, useRef } from 'react';
import {
  drawMotoGirlSprite,
  RIDER_SPRITE_HEIGHT,
  RIDER_SPRITE_WIDTH,
} from './pixelSprites.js';

function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const SKY_BANDS = [
  '#0b0820',
  '#120d31',
  '#1b1345',
  '#291859',
  '#411f66',
  '#63276e',
  '#8c3370',
  '#ba4872',
  '#e36b70',
  '#ff9a76',
];

const WINDOW_COLORS = ['#ffe38f', '#72ecff', '#ff9ec4', '#ffd0a6', '#b8b5ff'];
const NEON_COLORS = ['#ff4d8d', '#4deeea', '#ffe066', '#ff70a6'];

function buildLayerBuildings(seed, targetSpan, cfg) {
  const rng = createRng(seed);
  const items = [];
  let cursor = 0;

  while (cursor < targetSpan) {
    const width =
      cfg.minW + Math.floor(rng() * (cfg.maxW - cfg.minW + 1));
    const height =
      cfg.minH + Math.floor(rng() * (cfg.maxH - cfg.minH + 1));
    const gap = rng() < cfg.gapChance ? 2 + Math.floor(rng() * 4) : 0;
    const roofType = Math.floor(rng() * 4); // 0: plano, 1: escalonado, 2: antena, 3: tanque/ac
    const bodyColor = cfg.colors[Math.floor(rng() * cfg.colors.length)];
    const trimColor = cfg.trims[Math.floor(rng() * cfg.trims.length)];
    const winStepX = cfg.winStepX;
    const winStepY = cfg.winStepY;
    const winCols = Math.max(1, Math.floor((width - 4) / winStepX));
    const winRows = Math.max(1, Math.floor((height - 10) / winStepY));
    const windows = [];

    for (let r = 0; r < winRows; r += 1) {
      for (let c = 0; c < winCols; c += 1) {
        if (rng() < cfg.litChance) {
          windows.push({
            rx: 3 + c * winStepX,
            ry: 6 + r * winStepY,
            color: WINDOW_COLORS[Math.floor(rng() * WINDOW_COLORS.length)],
          });
        }
      }
    }

    const hasNeon = cfg.neonChance > 0 && rng() < cfg.neonChance && width >= 20;
    const neonColor = NEON_COLORS[Math.floor(rng() * NEON_COLORS.length)];
    const neonY = 10 + Math.floor(rng() * Math.max(8, height - 26));
    const hasShop = cfg.shopChance > 0 && rng() < cfg.shopChance;
    const shopColor = NEON_COLORS[Math.floor(rng() * NEON_COLORS.length)];

    items.push({
      x: cursor,
      width,
      height,
      roofType,
      bodyColor,
      trimColor,
      windows,
      hasNeon,
      neonColor,
      neonY,
      hasShop,
      shopColor,
      beaconOffset: rng() * 4,
    });

    cursor += width + gap;
  }

  return { items, span: cursor };
}

function buildStars(seed, count) {
  const rng = createRng(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: rng(),
      y: rng() * 0.44,
      phase: rng() * Math.PI * 2,
      bright: rng() > 0.65,
    });
  }
  return stars;
}

function buildClouds(seed, count) {
  const rng = createRng(seed);
  const clouds = [];
  for (let i = 0; i < count; i += 1) {
    clouds.push({
      x: rng() * 640,
      y: 14 + Math.floor(rng() * 48),
      w: 22 + Math.floor(rng() * 24),
      speed: 3 + rng() * 4,
    });
  }
  return clouds;
}

function drawSteppedSky(ctx, vw, horizonY) {
  const bands = SKY_BANDS.length;
  const bandHeight = horizonY / bands;

  for (let i = 0; i < bands; i += 1) {
    const y0 = Math.floor(i * bandHeight);
    const y1 = Math.ceil((i + 1) * bandHeight);
    ctx.fillStyle = SKY_BANDS[i];
    ctx.fillRect(0, y0, vw, y1 - y0);

    // Dithering ajedrezado pixelado entre bandas
    if (i < bands - 1) {
      ctx.fillStyle = SKY_BANDS[i + 1];
      const ditherY = y1 - 1;
      for (let x = i % 2; x < vw; x += 2) {
        ctx.fillRect(x, ditherY, 1, 1);
      }
      if (ditherY - 1 >= y0) {
        for (let x = (i + 1) % 2; x < vw; x += 4) {
          ctx.fillRect(x, ditherY - 1, 1, 1);
        }
      }
    }
  }
}

function drawMoon(ctx, cx, cy) {
  const r = 7;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (dx * dx + dy * dy <= r * r) {
        const cut = (dx - 3) * (dx - 3) + (dy + 1) * (dy + 1) <= 27;
        if (!cut) {
          ctx.fillStyle = dx + dy < -2 ? '#fff8df' : '#ffe3a3';
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
  }
}

function drawClouds(ctx, clouds, vw, offset) {
  for (let i = 0; i < clouds.length; i += 1) {
    const c = clouds[i];
    const span = vw + 90;
    const x = Math.floor(((c.x - offset * (c.speed / 12)) % span + span) % span) - 45;
    const y = c.y;
    ctx.fillStyle = 'rgba(72, 34, 96, 0.72)';
    ctx.fillRect(x, y + 2, c.w, 4);
    ctx.fillRect(x + 4, y, c.w - 8, 3);
    ctx.fillStyle = 'rgba(255, 166, 158, 0.25)';
    ctx.fillRect(x + 3, y + 5, c.w - 6, 1);
  }
}

const PIXEL_FONT_3X5 = {
  T: ['111', '010', '010', '010', '010'],
  O: ['111', '101', '101', '101', '111'],
  R: ['110', '101', '110', '101', '101'],
  E: ['111', '100', '110', '100', '111'],
  4: ['101', '101', '111', '001', '001'],
  0: ['111', '101', '101', '101', '111'],
  ' ': ['00', '00', '00', '00', '00'],
};

function drawPixelText(ctx, text, x, y, color) {
  ctx.fillStyle = color;
  let cursorX = x;
  for (let i = 0; i < text.length; i += 1) {
    const glyph = PIXEL_FONT_3X5[text[i]];
    if (!glyph) continue;
    const glyphW = glyph[0].length;
    for (let row = 0; row < glyph.length; row += 1) {
      const line = glyph[row];
      for (let col = 0; col < glyphW; col += 1) {
        if (line[col] === '1') {
          ctx.fillRect(cursorX + col, y + row, 1, 1);
        }
      }
    }
    cursorX += glyphW + 1;
  }
}

function drawIllimani(ctx, vw, baseY) {
  const cx = Math.round(vw * 0.66);
  const hw = Math.min(Math.round(vw * 0.42), 150);
  const mh = Math.round(baseY * 0.58);
  const peaks = [
    { px: cx + Math.round(-0.32 * hw), ph: 0.86 * mh },
    { px: cx, ph: mh },
    { px: cx + Math.round(0.30 * hw), ph: 0.92 * mh },
  ];
  const slopeSpan = 0.75 * hw;

  for (let x = cx - hw; x <= cx + hw; x += 1) {
    if (x < 0 || x >= vw) continue;
    let bestH = 0;
    let bestPx = cx;
    for (let p = 0; p < peaks.length; p += 1) {
      const dist = Math.abs(x - peaks[p].px);
      const h = Math.max(0, peaks[p].ph * (1 - dist / slopeSpan));
      if (h > bestH) {
        bestH = h;
        bestPx = peaks[p].px;
      }
    }
    if (bestH <= 0) continue;

    const jitter = ((Math.abs(x) * 37) % 5 === 0 ? 1 : 0);
    const totalH = Math.round(bestH) + jitter;
    const topY = baseY - totalH;
    const isLit = x <= bestPx;

    // Roca base
    ctx.fillStyle = isLit ? '#2e2659' : '#241d4a';
    ctx.fillRect(x, topY, 1, totalH);

    // Nieve en el 45% superior de los picos altos con borde irregular
    if (bestH > mh * 0.36) {
      const dither = x % 2 === 0 ? 1 : -1;
      const snowH = Math.max(2, Math.round(totalH * 0.45) + dither);
      ctx.fillStyle = isLit ? '#eceaff' : '#b7b1e3';
      ctx.fillRect(x, topY, 1, snowH);
      if (isLit && x % 3 === 0) {
        ctx.fillStyle = '#ffc9b8';
        ctx.fillRect(x, topY, 1, 1);
      }
    }
  }
}

function drawTorre4000(ctx, x, groundY, elapsed) {
  const top = groundY - Math.round(groundY * 0.80);
  const shaftH = groundY - top;

  // Antena superior con baliza roja parpadeante
  ctx.fillStyle = '#7366ad';
  ctx.fillRect(x, top - 10, 1, 10);
  if (Math.sin(elapsed * 4) > 0) {
    ctx.fillStyle = '#ff385c';
    ctx.fillRect(x, top - 11, 1, 1);
  }

  // Torre principal (12px de ancho)
  ctx.fillStyle = '#3a3266';
  ctx.fillRect(x - 6, top, 12, shaftH);
  ctx.fillStyle = '#5a4c92';
  ctx.fillRect(x - 6, top, 1, shaftH);

  // Franja vertical de vidrio cian en el eje central
  ctx.fillStyle = 'rgba(79, 214, 224, 0.6)';
  ctx.fillRect(x - 1, top + 13, 2, Math.max(0, shaftH - 13));
  for (let wy = top + 15; wy < groundY - 4; wy += 4) {
    ctx.fillStyle = '#a6fbff';
    ctx.fillRect(x - 1, wy, 1, 1);
  }

  // Cápsula superior del restaurante panorámico (30x9)
  const podX = x - 15;
  const podY = top + 4;
  ctx.fillStyle = '#1c1638';
  ctx.fillRect(podX, podY, 30, 9);
  ctx.fillStyle = '#5a4c92';
  ctx.fillRect(podX, podY, 30, 1);
  ctx.fillRect(podX, podY + 8, 30, 1);

  for (let i = 0; i < 13; i += 1) {
    const shimmer = Math.sin(elapsed * 2 + i) > -0.4;
    ctx.fillStyle = (i % 2 === 0) === shimmer ? '#ffb347' : '#ffd98a';
    ctx.fillRect(podX + 2 + i * 2, podY + 3, 1, 3);
  }

  // Letrero pixelado "TORRE 4000" debajo de la cápsula
  const plateW = 42;
  const plateX = x - Math.floor(plateW / 2);
  const plateY = top + 14;
  ctx.fillStyle = '#120d26';
  ctx.fillRect(plateX, plateY, plateW, 7);
  drawPixelText(ctx, 'TORRE 4000', plateX + 2, plateY + 1, '#ffd166');

  // Tres plataformas mirador voladizas con baranda de vidrio
  const deckOffsets = [22, 30, 38];
  for (let d = 0; d < deckOffsets.length; d += 1) {
    const dy = top + deckOffsets[d];
    ctx.fillStyle = '#8ff3ff';
    ctx.fillRect(x - 13, dy - 1, 26, 1);
    ctx.fillStyle = '#8f86c9';
    ctx.fillRect(x - 13, dy, 26, 2);
  }
}

function drawBuildingLayer(ctx, layer, scrollX, vw, groundY, timeSec, opts) {
  const { items, span } = layer;
  const shift = ((scrollX % span) + span) % span;

  for (let repeat = -1; repeat <= 1; repeat += 1) {
    const baseOffset = repeat * span - shift;
    for (let i = 0; i < items.length; i += 1) {
      const b = items[i];
      const bx = Math.round(baseOffset + b.x);
      if (bx + b.width < -4 || bx > vw + 4) continue;
      const by = groundY - b.height;

      // Cuerpo principal del edificio
      ctx.fillStyle = b.bodyColor;
      ctx.fillRect(bx, by, b.width, b.height);

      // Borde iluminado izquierdo / sombra derecha
      ctx.fillStyle = b.trimColor;
      ctx.fillRect(bx, by, 1, b.height);
      ctx.fillRect(bx, by, b.width, 1);

      // Detalles en azotea
      if (b.roofType === 1 && b.width >= 16) {
        ctx.fillStyle = b.bodyColor;
        ctx.fillRect(bx + 3, by - 5, b.width - 6, 5);
        ctx.fillStyle = b.trimColor;
        ctx.fillRect(bx + 3, by - 5, b.width - 6, 1);
      } else if (b.roofType === 2) {
        const ax = bx + Math.floor(b.width / 2);
        ctx.fillStyle = b.trimColor;
        ctx.fillRect(ax, by - 10, 1, 10);
        if (Math.sin(timeSec * 3.5 + b.beaconOffset) > 0) {
          ctx.fillStyle = '#ff385c';
          ctx.fillRect(ax, by - 11, 1, 1);
        }
      } else if (b.roofType === 3 && b.width >= 18) {
        ctx.fillStyle = b.trimColor;
        ctx.fillRect(bx + 4, by - 4, 5, 4);
        ctx.fillRect(bx + b.width - 8, by - 3, 4, 3);
      }

      // Ventanas encendidas
      for (let w = 0; w < b.windows.length; w += 1) {
        const win = b.windows[w];
        ctx.fillStyle = win.color;
        ctx.fillRect(bx + win.rx, by + win.ry, opts.winW, opts.winH);
      }

      // Letrero neón
      if (b.hasNeon) {
        ctx.fillStyle = '#120d26';
        ctx.fillRect(bx + 3, by + b.neonY - 1, b.width - 6, 5);
        ctx.fillStyle = b.neonColor;
        ctx.fillRect(bx + 4, by + b.neonY, b.width - 8, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + 5, by + b.neonY + 1, Math.max(2, b.width - 14), 1);
      }

      // Vitrinas iluminadas en planta baja (solo capa frontal)
      if (b.hasShop) {
        ctx.fillStyle = '#140f2b';
        ctx.fillRect(bx + 2, groundY - 9, b.width - 4, 9);
        ctx.fillStyle = b.shopColor;
        ctx.fillRect(bx + 2, groundY - 10, b.width - 4, 2);
        ctx.fillStyle = '#ffe79e';
        ctx.fillRect(bx + 4, groundY - 7, Math.max(3, b.width - 8), 5);
      }
    }
  }
}

function drawStreetLamps(ctx, scrollX, vw, curbY) {
  const spacing = 74;
  const shift = ((scrollX % spacing) + spacing) % spacing;

  for (let x = -shift; x < vw + spacing; x += spacing) {
    const lx = Math.round(x);
    // Poste
    ctx.fillStyle = '#2c2947';
    ctx.fillRect(lx, curbY - 30, 2, 30);
    ctx.fillRect(lx, curbY - 30, 6, 2);
    // Foco cálido
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(lx + 4, curbY - 28, 3, 2);

    // Cono de luz pixelado hacia la acera
    ctx.fillStyle = 'rgba(255, 224, 130, 0.14)';
    ctx.fillRect(lx + 1, curbY - 25, 9, 8);
    ctx.fillRect(lx - 2, curbY - 17, 15, 17);
  }
}

export default function PixelCityScene({ isModalOpen = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const farLayer = buildLayerBuildings(101, 640, {
      minW: 16,
      maxW: 28,
      minH: 36,
      maxH: 76,
      gapChance: 0.25,
      colors: ['#1b153b', '#221a47', '#181236'],
      trims: ['#322663', '#3b2c70'],
      winStepX: 4,
      winStepY: 5,
      litChance: 0.28,
      neonChance: 0,
      shopChance: 0,
    });

    const midLayer = buildLayerBuildings(202, 720, {
      minW: 20,
      maxW: 36,
      minH: 38,
      maxH: 84,
      gapChance: 0.3,
      colors: ['#261d4f', '#2f2159', '#1f1842'],
      trims: ['#4a347d', '#5d3e8c'],
      winStepX: 5,
      winStepY: 6,
      litChance: 0.45,
      neonChance: 0.28,
      shopChance: 0,
    });

    const foreLayer = buildLayerBuildings(303, 760, {
      minW: 26,
      maxW: 44,
      minH: 34,
      maxH: 66,
      gapChance: 0.45,
      colors: ['#191436', '#221b45', '#15112e'],
      trims: ['#3d316b', '#4d3b7d'],
      winStepX: 6,
      winStepY: 7,
      litChance: 0.48,
      neonChance: 0.35,
      shopChance: 0.65,
    });

    const stars = buildStars(404, 54);
    const clouds = buildClouds(505, 8);
    const exhaustPuffs = [];
    const turboHearts = [];
    let turboTimer = 0;

    let vw = 320;
    let vh = 180;

    const updateVirtualSize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      vh = h > w ? 220 : 180;
      vw = Math.max(148, Math.min(420, Math.round((vh * w) / h)));
      canvas.width = vw;
      canvas.height = vh;
      ctx.imageSmoothingEnabled = false;
    };

    updateVirtualSize();
    window.addEventListener('resize', updateVirtualSize);

    const handleCanvasClick = () => {
      turboTimer = 1.1;
      for (let i = 0; i < 4; i += 1) {
        turboHearts.push({
          x: Math.round(vw * 0.34) - 22 - i * 4,
          y: Math.round(vh * 0.72) + 8 - i * 3,
          vx: -28 - i * 8,
          vy: -14 - i * 4,
          life: 1.2,
        });
      }
    };
    canvas.addEventListener('click', handleCanvasClick);

    let rafId = 0;
    let lastTime = performance.now();
    let distance = 0;
    let elapsed = 0;
    let puffAcc = 0;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const motionFactor = reduceMotion ? 0.15 : isModalOpen ? 0.45 : 1;
      if (turboTimer > 0) turboTimer = Math.max(0, turboTimer - dt);
      const speedBoost = turboTimer > 0 ? 1.75 : 1;

      elapsed += dt;
      distance += dt * 62 * motionFactor * speedBoost;

      ctx.imageSmoothingEnabled = false;

      const roadTopY = Math.round(vh * 0.74);
      const curbY = roadTopY - 4;
      const horizonY = curbY;

      // 1. Cielo atardecer-nocturno pixelado
      drawSteppedSky(ctx, vw, horizonY);

      // 2. Estrellas titilando
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = Math.sin(elapsed * 2.4 + s.phase);
        if (twinkle < -0.55) continue;
        ctx.fillStyle = s.bright && twinkle > 0.25 ? '#fff7d6' : '#c6c9ff';
        ctx.fillRect(Math.floor(s.x * vw), Math.floor(s.y * horizonY), 1, 1);
      }

      // 3. Luna creciente
      drawMoon(ctx, Math.round(vw * 0.16), Math.round(vh * 0.15));

      // 3.5. Macizo del Illimani al fondo
      drawIllimani(ctx, vw, curbY - 2);

      // 4. Nubes lentas
      drawClouds(ctx, clouds, vw, distance * 0.08);

      // 5. Capas de edificios + Torre 4000
      drawBuildingLayer(ctx, farLayer, distance * 0.18, vw, curbY - 2, elapsed, {
        winW: 1,
        winH: 2,
      });

      const torreSpan = vw + 160;
      const torreX = Math.round(torreSpan - ((distance * 0.22) % torreSpan)) - 60;
      drawTorre4000(ctx, torreX, curbY, elapsed);

      drawBuildingLayer(ctx, midLayer, distance * 0.42, vw, curbY, elapsed, {
        winW: 2,
        winH: 2,
      });
      drawBuildingLayer(ctx, foreLayer, distance * 0.85, vw, curbY, elapsed, {
        winW: 2,
        winH: 3,
      });

      // 6. Farolas de la avenida
      drawStreetLamps(ctx, distance * 1.15, vw, curbY);

      // 7. Acera y asfalto
      ctx.fillStyle = '#383254';
      ctx.fillRect(0, curbY, vw, 3);
      ctx.fillStyle = '#554c7a';
      ctx.fillRect(0, curbY, vw, 1);
      ctx.fillStyle = '#1d1930';
      ctx.fillRect(0, roadTopY - 1, vw, 1);

      // Asfalto
      ctx.fillStyle = '#181629';
      ctx.fillRect(0, roadTopY, vw, vh - roadTopY);

      // Reflejos neón sutiles en el asfalto
      const reflShift = ((distance * 1.4) % 96 + 96) % 96;
      for (let rx = -reflShift; rx < vw + 96; rx += 96) {
        ctx.fillStyle = 'rgba(255, 77, 141, 0.12)';
        ctx.fillRect(Math.round(rx), roadTopY + 5, 16, 2);
        ctx.fillStyle = 'rgba(77, 238, 234, 0.12)';
        ctx.fillRect(Math.round(rx + 42), roadTopY + 14, 18, 2);
      }

      // Líneas discontinuas de la calle
      const dashY = roadTopY + Math.round((vh - roadTopY) * 0.44);
      const dashPeriod = 28;
      const dashShift = ((distance * 2.1) % dashPeriod + dashPeriod) % dashPeriod;
      ctx.fillStyle = '#ffd166';
      for (let dx = -dashShift; dx < vw + dashPeriod; dx += dashPeriod) {
        ctx.fillRect(Math.round(dx), dashY, 14, 2);
      }

      // Líneas horizontales de velocidad ocasionales
      if (!reduceMotion) {
        const streakPeriod = 110;
        const streakShift = ((distance * 3.2) % streakPeriod + streakPeriod) % streakPeriod;
        ctx.fillStyle = 'rgba(220, 240, 255, 0.22)';
        for (let sx = -streakShift; sx < vw + streakPeriod; sx += streakPeriod) {
          ctx.fillRect(Math.round(sx), roadTopY + 3, 12, 1);
          ctx.fillRect(Math.round(sx + 54), vh - 6, 16, 1);
        }
      }

      // 8. Posición de la motoquera + luces
      const bikeX = Math.max(24, Math.round(vw * 0.34 - RIDER_SPRITE_WIDTH * 0.5));
      const tireBottomY = roadTopY + Math.round((vh - roadTopY) * 0.58);
      const bikeY = tireBottomY - RIDER_SPRITE_HEIGHT;

      // Sombra bajo la moto
      ctx.fillStyle = 'rgba(7, 6, 16, 0.65)';
      ctx.fillRect(bikeX + 6, tireBottomY - 1, 44, 3);

      // Haz de luz del faro delantero hacia la derecha
      const beamX = bikeX + 47;
      const beamY = bikeY + 19;
      ctx.fillStyle = 'rgba(255, 244, 179, 0.16)';
      ctx.fillRect(beamX, beamY - 1, 34, 6);
      ctx.fillRect(beamX + 12, beamY - 3, 36, 10);
      ctx.fillStyle = 'rgba(255, 244, 179, 0.08)';
      ctx.fillRect(beamX + 26, beamY - 5, 42, 15);

      // Estela roja del faro trasero
      ctx.fillStyle = 'rgba(255, 41, 73, 0.3)';
      ctx.fillRect(bikeX - 6, bikeY + 19, 12, 3);

      // Humo pixelado del escape
      puffAcc += dt * (turboTimer > 0 ? 18 : 9) * motionFactor;
      while (puffAcc >= 1) {
        puffAcc -= 1;
        exhaustPuffs.push({
          x: bikeX + 6,
          y: bikeY + 28,
          vx: -38 - Math.random() * 16,
          vy: -4 - Math.random() * 6,
          life: 0.55,
          maxLife: 0.55,
          size: Math.random() > 0.5 ? 2 : 1,
        });
      }

      for (let i = exhaustPuffs.length - 1; i >= 0; i -= 1) {
        const puff = exhaustPuffs[i];
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.life -= dt;
        if (puff.life <= 0) {
          exhaustPuffs.splice(i, 1);
          continue;
        }
        const alpha = (puff.life / puff.maxLife) * 0.55;
        ctx.fillStyle = `rgba(215, 224, 245, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(puff.x), Math.round(puff.y), puff.size, puff.size);
      }

      // Dibujar sprite animado (4 frames)
      const animFrame = reduceMotion ? 0 : Math.floor(elapsed * 10 * speedBoost) % 4;
      drawMotoGirlSprite(ctx, bikeX, bikeY, animFrame);

      // Corazoncitos pixelados si hace clic en la escena
      for (let i = turboHearts.length - 1; i >= 0; i -= 1) {
        const heart = turboHearts[i];
        heart.x += heart.vx * dt;
        heart.y += heart.vy * dt;
        heart.life -= dt;
        if (heart.life <= 0) {
          turboHearts.splice(i, 1);
          continue;
        }
        const hx = Math.round(heart.x);
        const hy = Math.round(heart.y);
        ctx.fillStyle = '#ff4d8d';
        ctx.fillRect(hx, hy, 2, 2);
        ctx.fillRect(hx + 3, hy, 2, 2);
        ctx.fillRect(hx + 1, hy + 1, 3, 2);
        ctx.fillRect(hx + 2, hy + 3, 1, 1);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateVirtualSize);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [isModalOpen]);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-scene-canvas"
      aria-label="Escena animada en pixel art de una chica motoquera pelinegra con lentes y chaqueta universitaria conduciendo por una ciudad con la Torre 4000 y el Illimani al fondo"
    />
  );
}
