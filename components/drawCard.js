// The rank card with sample numbers, drawn the way Flipsy draws it (commands/levels/cards.py in the bot),
// so staff see a design before it is saved. Change both together.
const WIDTH = 600;
const HEIGHT = 176;
const PANELS = [[0, 0, 418, 176, 18], [426, 0, 174, 84, 18], [426, 92, 174, 84, 18]];
const white = (alpha) => `rgba(255,255,255,${alpha / 255})`;

function rounded(ctx, [x, y, w, h, r]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function line(ctx, points, colour, width) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function dot(ctx, x, y, radius, colour) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

const range = (from, to, step) => Array.from({ length: Math.max(0, Math.ceil((to - from) / step)) }, (_, i) => from + i * step);

const PATTERNS = {
  dots: (ctx) => range(12, WIDTH, 24).forEach((x) => range(12, HEIGHT, 24).forEach((y) => dot(ctx, x, y, 3, white(26)))),
  grid: (ctx) => {
    range(0, WIDTH, 24).forEach((x) => line(ctx, [[x, 0], [x, HEIGHT]], white(22), 1));
    range(0, HEIGHT, 24).forEach((y) => line(ctx, [[0, y], [WIDTH, y]], white(22), 1));
  },
  waves: (ctx) => range(12, HEIGHT + 24, 24).forEach((y) => line(ctx, range(0, WIDTH + 1, 6).map((x) => [x, y + Math.sin(x / 18) * 6]), white(28), 2)),
  noodles: (ctx) => range(0, HEIGHT + 24, 16).forEach((y, row) => line(ctx, range(0, WIDTH + 1, 2).map((x) => [x, y + Math.sin(x / 9 + row * 2) * 5]), 'rgba(255,214,110,.33)', 4)),
  naruto: (ctx) => range(12, HEIGHT + 24, 48).forEach((y, row) => range(24 + (row % 2) * 36, WIDTH + 24, 72).forEach((x) => {
    dot(ctx, x, y, 22, 'rgba(255,246,240,.12)');
    line(ctx, range(0, 34, 1).map((t) => [x + Math.cos(t / 3) * t * 0.55, y + Math.sin(t / 3) * t * 0.55]), 'rgba(255,110,165,.43)', 3);
  })),
  bowls: (ctx) => range(24, HEIGHT + 24, 48).forEach((y, row) => range(24 + (row % 2) * 36, WIDTH + 24, 72).forEach((x) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 18, 16, 0, 0, Math.PI);
    ctx.fillStyle = white(60);
    ctx.fill();
    line(ctx, [[x - 2, y - 3], [x + 17, y - 20]], 'rgba(255,196,140,.43)', 2);
    line(ctx, [[x + 4, y - 3], [x + 22, y - 17]], 'rgba(255,196,140,.43)', 2);
  })),
  stars: (ctx) => range(0, 18, 1).forEach((i) => dot(ctx, (i * 73 + 19) % WIDTH, (i * 41 + 11) % HEIGHT, 2 + (i % 3), white(65))),
};

/** A PNG data URL. picture: a loaded image already cropped to the card's shape, or null. */
export function drawCard({ color1, color2, pattern, picture }) {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH * 2, height: HEIGHT * 2 });
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  // one background across all three panels
  ctx.save();
  ctx.beginPath();
  PANELS.forEach(([x, y, w, h, r]) => ctx.roundRect(x, y, w, h, r));
  ctx.clip();
  if (picture) ctx.drawImage(picture, 0, 0, WIDTH, HEIGHT);
  else {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  ctx.fillStyle = `rgba(18,19,24,${(picture ? 130 : 70) / 255})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  PATTERNS[picture ? 'none' : pattern]?.(ctx);
  ctx.restore();

  const text = (value, x, y, size, fill, { bold = false, align = 'center', baseline = 'middle' } = {}) => {
    ctx.font = `${bold ? 700 : 400} ${size}px "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(value, x, y);
  };
  const accent = 'rgb(86,188,255)';
  const muted = 'rgb(212,214,224)';
  const plain = 'rgb(246,247,252)';

  // the sample member
  ctx.save();
  ctx.beginPath();
  ctx.arc(70, 82, 50, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgb(94,106,210)';
  ctx.fillRect(20, 32, 100, 100);
  ctx.fillStyle = '#fff';
  for (const [x, y, rx, ry] of [[70, 71, 19.5, 19.5], [70, 128.5, 31, 32]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  text('Your name', 144, 54, 32, accent, { bold: true, align: 'left', baseline: 'alphabetic' });
  for (const [x, first, second, value, colour] of [[182, 'SERVER', 'RANK', '#3', 'rgb(230,146,96)'], [272, 'WEEKLY', 'RANK', '#2', 'rgb(200,212,236)'], [362, 'WEEKLY', 'XP', '120', plain]]) {
    text(first, x, 78, 15, muted);
    text(second, x, 96, 15, muted);
    text(value, x, 128, 27, colour);
  }
  for (const [from, to, colour] of [[18, 400, 'rgb(58,60,67)'], [18, 18 + (382 * 160) / 280, accent]]) {
    ctx.fillStyle = colour;
    rounded(ctx, [from, 154, to - from, 8, 4]);
    ctx.fill();
  }
  for (const [top, label] of [[0, 'LEVEL'], [92, 'XP']]) {
    text(label, 513, top + 23, 16, muted, { bold: true });
    ctx.fillStyle = 'rgba(10,12,20,.4)';
    ctx.strokeStyle = white(64);
    ctx.lineWidth = 1;
    rounded(ctx, [440, top + 40, 146, 32, 8]);
    ctx.fill();
    ctx.stroke();
  }
  text('5', 513, 56, 23, accent, { bold: true });
  // current and needed are centred together
  const width = (value, size) => { ctx.font = `700 ${size}px "Segoe UI", Arial, sans-serif`; return ctx.measureText(value).width; };
  const left = 513 - (width('160', 21) + width(' / 280', 16)) / 2;
  text('160', left, 155, 21, plain, { bold: true, align: 'left', baseline: 'alphabetic' });
  text(' / 280', left + width('160', 21), 155, 16, muted, { bold: true, align: 'left', baseline: 'alphabetic' });
  return canvas.toDataURL('image/png');
}
