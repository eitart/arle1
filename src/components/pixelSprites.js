export const SPRITE_PALETTE = {
  // Cabello negro con brillo azulado sutil
  H: '#0a0910',
  h: '#1a1926',
  u: '#3b3f5e',
  // Tono de piel claro (rostro, cuello)
  S: '#fde8d5',
  s: '#f4c8ab',
  d: '#d99b7b',
  p: '#f48fa4',
  // Lentes (marco oscuro, cristal celeste claro, reflejo blanco) y ojos color miel
  G: '#161426',
  g: '#bff4ff',
  W: '#ffffff',
  E: '#c9851f',
  e: '#f2b84b',
  P: '#2a1606',
  // Chaqueta universitaria (negro/blanco) y detalles de moto
  K: '#161522',
  k: '#2c2b40',
  L: '#4c4b69',
  V: '#f4f1e6',
  v: '#c8c2b4',
  Z: '#dae4f5',
  r: '#e6356b',
  R: '#ff699b',
  D: '#8f143b',
  // Jeans y botas motoqueras
  J: '#243052',
  j: '#3b4e80',
  B: '#12111c',
  b: '#2e2d40',
  // Moto: metal, cromo, luces
  C: '#9da9c4',
  c: '#55607a',
  M: '#7582a1',
  Y: '#fff4b3',
  y: '#ffca57',
  T: '#ff2949',
};

// Base 52x39 (las ruedas se dibujan rotando sobre el chasis para giro fluido)
// Cols 0..51
const BASE_GRID = [
  '....................................................', // 00
  '.....................HHhhhhH........................', // 01
  '....................HhhhuuuhH.......................', // 02
  '...................HhhuhhhuuhH......................', // 03
  '..................HhhuhhhhSSssH.....................', // 04
  '..................HhhuhhsGGGGGGG....................', // 05
  '..................HhuhssGGGWeEGgG...................', // 06
  '..................HhuhssGGGeEPGEG...................', // 07
  '..................HhuhssspsGGGGs....................', // 08
  '...................HhuhssssSSSd.....................', // 09
  '....................Hhh..dSSSss.....................', // 10
  '....................KVkVVVkKK.......................', // 11
  '...................KkkVVkVVkK.......................', // 12
  '..................KkkVVkkkVKk.........GG............', // 13
  '..................KkkVVkkVkkKV.......Ggg............', // 14
  '..................KkkVVkkVkvVVV......CGC............', // 15
  '..................KkkkKkkVkkvVVkV..KKZCC............', // 16
  '...................KkkKkkkkkkkvVVkVbKcDD............', // 17
  '...................KJJjjjKJJJkkkkkkkRRrDD...........', // 18
  '..........TT......KKJJjjjjJJJRRrRRrRRrrDYW..........', // 19
  '........TTrrrKKKKKKkJJJjjjjJJrrrrRRrrrDDYW..........', // 20
  '........DDrrrrrrrrrkkJJJjjjjJDDDDrrrrDDCCY..........', // 21
  '.........DDDDDDDDDDkkkJJJjjjJCCCcccccCCCc...........', // 22
  '............KKKKK..cckJJJjjjJCCZZZCCcCCc............', // 23
  '....................ccKBBjjjJCCCcCCCCc..............', // 24
  '....................ccKBBBbjJCCccCCCc...............', // 25
  '.....................cKBBBBbZCCcCCcc................', // 26
  '.........ZZZZZZZZ....cKBBBBbCCCCcc..................', // 27
  '.......ZZCCCCCCCCZZZZcKBBBBbCcc.....................', // 28
  '.......ccCCCCCCCCCCCCc..............................', // 29
  '....................................................', // 30
  '....................................................', // 31
  '....................................................', // 32
  '....................................................', // 33
  '....................................................', // 34
  '....................................................', // 35
  '....................................................', // 36
  '....................................................', // 37
  '....................................................', // 38
];

// 4 frames de cabello largo ondeando al viento detras de la cabeza (cols 2..19, rows 3..14)
const HAIR_WIND_FRAMES = [
  [
    { y: 3, x: 13, row: 'HHHHh' },
    { y: 4, x: 9, row: 'HHhhhhuuh' },
    { y: 5, x: 6, row: 'HHhhhhuuhhhh' },
    { y: 6, x: 4, row: 'Hhhhuuhhhhhhhh' },
    { y: 7, x: 3, row: 'Hhhuhhhhhhhhhhh' },
    { y: 8, x: 5, row: 'HHhhuhhhhhhhh' },
    { y: 9, x: 8, row: 'HHhhhhhhhhh' },
    { y: 10, x: 12, row: 'HHhhhhhh' },
    { y: 11, x: 15, row: 'Hhhhh' },
  ],
  [
    { y: 2, x: 14, row: 'HHHHh' },
    { y: 3, x: 10, row: 'HHhhhhuuh' },
    { y: 4, x: 6, row: 'HHhhhhuuhhhh' },
    { y: 5, x: 4, row: 'Hhhhuuhhhhhhhh' },
    { y: 6, x: 3, row: 'Hhhuhhhhhhhhhhh' },
    { y: 7, x: 5, row: 'HHhhuhhhhhhhh' },
    { y: 8, x: 8, row: 'HHhhhhhhhhh' },
    { y: 9, x: 11, row: 'HHhhhhhhh' },
    { y: 10, x: 14, row: 'Hhhhhh' },
  ],
  [
    { y: 3, x: 12, row: 'HHHHhh' },
    { y: 4, x: 8, row: 'HHhhhhuuhh' },
    { y: 5, x: 5, row: 'HHhhhhuuhhhhh' },
    { y: 6, x: 3, row: 'Hhhhuuhhhhhhhhh' },
    { y: 7, x: 4, row: 'Hhhuhhhhhhhhhh' },
    { y: 8, x: 6, row: 'HHhhuhhhhhhh' },
    { y: 9, x: 9, row: 'HHhhhhhhhh' },
    { y: 10, x: 13, row: 'HHhhhhh' },
  ],
  [
    { y: 4, x: 10, row: 'HHHHhhhu' },
    { y: 5, x: 7, row: 'HHhhhhuuhhh' },
    { y: 6, x: 4, row: 'Hhhhuuhhhhhhhh' },
    { y: 7, x: 3, row: 'Hhhuhhhhhhhhhhh' },
    { y: 8, x: 4, row: 'HHhhuhhhhhhhhh' },
    { y: 9, x: 7, row: 'HHhhhhhhhhhh' },
    { y: 10, x: 10, row: 'HHhhhhhhhh' },
    { y: 11, x: 14, row: 'Hhhhhh' },
  ],
];

// Dos frames de rueda 13x13 que alternan rayos (+ y x) y reflejo de neumático
const WHEEL_FRAMES = [
  [
    '....BBBBB....',
    '..BBbbbbbBB..',
    '.BbbMMMMMbbB.',
    '.BbM..Z..MbB.',
    'BbM...Z...MbB',
    'BbM..cZc..MbB',
    'BbMZZZcZZZMbB',
    'BbM..cZc..MbB',
    'BbM...Z...MbB',
    '.BbM..Z..MbB.',
    '.BbbMMMMMbbB.',
    '..BBbbbbbBB..',
    '....BBBBB....',
  ],
  [
    '....BBBBB....',
    '..BBbbBbbBB..',
    '.BbMMMMMMMbB.',
    '.BbMZ...ZMbB.',
    'BbM..Z.Z..MbB',
    'BbM..cZc..MbB',
    'BbM..ZcZ..MbB',
    'BbM..cZc..MbB',
    'BbM..Z.Z..MbB',
    '.BbMZ...ZMbB.',
    '.BbMMMMMMMbB.',
    '..BBbbBbbBB..',
    '....BBBBB....',
  ],
];

export const RIDER_SPRITE_WIDTH = 52;
export const RIDER_SPRITE_HEIGHT = 39;

/**
 * Dibuja una matriz de caracteres ASCII en el canvas virtual con píxeles enteros.
 */
function drawCharRows(ctx, rows, palette, originX, originY) {
  for (let rowIdx = 0; rowIdx < rows.length; rowIdx += 1) {
    const line = rows[rowIdx];
    for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
      const key = line[colIdx];
      if (key === '.') continue;
      const color = palette[key];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(originX + colIdx, originY + rowIdx, 1, 1);
    }
  }
}

/**
 * Dibuja la motoquera con lentes, piel clara, ropa de cuero y su moto animada.
 */
export function drawMotoGirlSprite(ctx, x, y, frameIndex) {
  const safeFrame = ((frameIndex % 4) + 4) % 4;
  // Ligero rebote de suspensión en el chasis y cabello (ruedas pegadas al asfalto)
  const suspensionBob = safeFrame === 1 || safeFrame === 3 ? -1 : 0;

  // 1. Rueda trasera (centro ~13,32 -> top-left 7,26) y rueda delantera (centro ~42,32 -> top-left 36,26)
  const wheelFrame = WHEEL_FRAMES[safeFrame % 2];
  drawCharRows(ctx, wheelFrame, SPRITE_PALETTE, x + 7, y + 26);
  drawCharRows(ctx, wheelFrame, SPRITE_PALETTE, x + 36, y + 26);

  // 2. Cabello ondeando detrás
  const hairStrips = HAIR_WIND_FRAMES[safeFrame];
  for (let i = 0; i < hairStrips.length; i += 1) {
    const strip = hairStrips[i];
    for (let c = 0; c < strip.row.length; c += 1) {
      const color = SPRITE_PALETTE[strip.row[c]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + strip.x + c, y + strip.y + suspensionBob, 1, 1);
    }
  }

  // 3. Chasis de la moto + motoquera
  drawCharRows(ctx, BASE_GRID, SPRITE_PALETTE, x, y + suspensionBob);

  // 4. Horquilla delantera y basculante trasero conectando chasis con ejes (x+13, y+32) y (x+42, y+32)
  ctx.fillStyle = SPRITE_PALETTE.C;
  ctx.fillRect(x + 37, y + 23 + suspensionBob, 2, 3);
  ctx.fillRect(x + 39, y + 26, 2, 3);
  ctx.fillRect(x + 41, y + 29, 2, 4);
  ctx.fillStyle = SPRITE_PALETTE.c;
  ctx.fillRect(x + 14, y + 29, 7, 2);
  ctx.fillStyle = SPRITE_PALETTE.Z;
  ctx.fillRect(x + 12, y + 31, 3, 3);
  ctx.fillRect(x + 41, y + 31, 3, 3);
}
