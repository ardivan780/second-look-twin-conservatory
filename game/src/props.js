// Flat-vector storybook art, all drawn in code: thick outlines, big
// silhouettes, a limited palette per wing. No images, no fonts, no CDN.
import { ANCHORS, PALETTE } from './scene.js';

const INK = '#3a2a1c';
const COUNT_KINDS = new Set(['flower', 'orchid', 'mushroom', 'candle', 'star', 'shell', 'sprout', 'lily', 'moonflower']);
const PATTERN_KINDS = new Set(['pot', 'book', 'umbrella', 'basket', 'flower', 'orchid', 'cactus', 'rock']);

function shape(ctx, fill, path) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
}
function leaf(ctx, x, y, len, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shape(ctx, fill, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0);
  });
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.lineTo(len - 4, 0);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(58,42,28,0.55)';
  ctx.stroke();
  ctx.restore();
}
function stem(ctx, x, y, h) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h / 2, x, y - h);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2e7d32';
  ctx.stroke();
}
function potBody(ctx, c, w = 34, h = 26, y = 8) {
  shape(ctx, c.main, () => {
    ctx.moveTo(-w / 2, y);
    ctx.lineTo(w / 2, y);
    ctx.lineTo(w / 2 - 6, y + h);
    ctx.lineTo(-w / 2 + 6, y + h);
    ctx.closePath();
  });
  shape(ctx, c.dark, () => ctx.rect(-w / 2 - 3, y - 7, w + 6, 9));
}
function patternOverlay(ctx, item) {
  if (!PATTERN_KINDS.has(item.kind) || item.pattern === 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 2, 19, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  if (item.pattern === 1) {
    for (const [x, y] of [[-11, -6], [0, 4], [11, -6], [-6, 13], [7, 13]]) {
      ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.lineWidth = 4.5;
    for (const y of [-9, 1, 11]) {
      ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y - 5); ctx.stroke();
    }
  }
  ctx.restore();
}
function eyes(ctx, x, y, gap, open, r = 2.6) {
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    if (open) {
      ctx.beginPath(); ctx.arc(x + s * gap, y, r, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(x + s * gap, y - 1, r + 1.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }
}

function drawKind(ctx, item, wing) {
  const c = PALETTE[item.color];
  const open = item.detail === 1;
  switch (item.kind) {
    case 'fern': {
      potBody(ctx, { main: '#b5651d', dark: '#8a4a12' }, 32, 24, 10);
      for (let i = 0; i < 7; i++) leaf(ctx, 0, 8, 34, -Math.PI / 2 + (i - 3) * 0.42, i % 2 ? '#43a047' : c.main === '#2e7d32' ? '#2e7d32' : '#388e3c');
      break;
    }
    case 'sprout': {
      ellipse(ctx, 0, 22, 20, 8, '#6d4c2f');
      stem(ctx, 0, 20, 26);
      leaf(ctx, 0, -4, 24, -0.7, c.main);
      leaf(ctx, 0, -4, 24, Math.PI + 0.7, '#66bb6a');
      break;
    }
    case 'flower': case 'orchid': case 'moonflower': case 'lily': {
      if (item.kind === 'lily') ellipse(ctx, 0, 20, 26, 9, '#43a047');
      else { stem(ctx, 0, 24, 30); leaf(ctx, 0, 14, 22, -0.5, '#43a047'); leaf(ctx, 0, 18, 20, Math.PI + 0.6, '#2e7d32'); }
      const cy = item.kind === 'lily' ? 8 : -12;
      if (!open) {
        ellipse(ctx, 0, cy, 11, 17, c.main);
        ctx.beginPath(); ctx.moveTo(0, cy - 16); ctx.quadraticCurveTo(7, cy, 0, cy + 15);
        ctx.lineWidth = 2.4; ctx.strokeStyle = c.dark; ctx.stroke();
      } else {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ellipse(ctx, Math.cos(a) * 13, cy + Math.sin(a) * 13, 11, 7, i % 2 ? c.light : c.main, a);
        }
        circle(ctx, 0, cy, 8, '#ffd54f');
        if (item.kind === 'moonflower') {
          ctx.save(); ctx.globalAlpha = 0.35; circle(ctx, 0, cy, 30, '#fff9c4'); ctx.restore();
        }
      }
      break;
    }
    case 'cactus': {
      potBody(ctx, { main: '#c96f2e', dark: '#9c5218' }, 32, 22, 12);
      shape(ctx, c.main, () => ctx.roundRect(-11, -30, 22, 46, 11));
      shape(ctx, c.main, () => ctx.roundRect(-24, -16, 12, 24, 6));
      shape(ctx, c.main, () => ctx.roundRect(12, -22, 12, 28, 6));
      ctx.fillStyle = '#fff';
      for (const [x, y] of [[-4, -18], [5, -6], [-3, 4], [4, -26]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
      circle(ctx, 0, -33, 7, '#ec407a');
      break;
    }
    case 'pine': {
      shape(ctx, '#6d4c2f', () => ctx.rect(-4, 14, 8, 16));
      for (let i = 0; i < 3; i++) {
        const w = 38 - i * 9; const y = 18 - i * 17;
        shape(ctx, i % 2 ? '#2e7d32' : c.main, () => {
          ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.lineTo(0, y - 24); ctx.closePath();
        });
      }
      circle(ctx, 0, -38, 5, '#ffd54f');
      break;
    }
    case 'mushroom': {
      shape(ctx, '#fff3e0', () => ctx.roundRect(-8, 2, 16, 24, 6));
      shape(ctx, c.main, () => ctx.arc(0, 4, 24, Math.PI, 0));
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const [x, y, r] of [[-11, -8, 4], [3, -15, 5], [13, -5, 3.4]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      break;
    }
    case 'pot': {
      potBody(ctx, c, 40, 34, -6);
      leaf(ctx, 0, -8, 24, -1.9, '#43a047');
      leaf(ctx, 0, -8, 26, -1.2, '#66bb6a');
      leaf(ctx, 0, -8, 22, -0.5, '#2e7d32');
      break;
    }
    case 'lantern': {
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -22); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      if (open) { ctx.save(); ctx.globalAlpha = 0.4; circle(ctx, 0, 2, 34, '#ffe082'); ctx.restore(); }
      shape(ctx, open ? '#ffecb3' : '#b0bec5', () => ctx.roundRect(-16, -20, 32, 42, 9));
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3;
      for (const x of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x, -19); ctx.lineTo(x, 21); ctx.stroke(); }
      shape(ctx, c.main, () => ctx.rect(-18, -26, 36, 8));
      shape(ctx, c.main, () => ctx.rect(-18, 20, 36, 8));
      if (open) ellipse(ctx, 0, 2, 6, 10, '#ffb300');
      break;
    }
    case 'candle': {
      if (open) { ctx.save(); ctx.globalAlpha = 0.4; circle(ctx, 0, -18, 28, '#ffe082'); ctx.restore(); }
      shape(ctx, c.main, () => ctx.roundRect(-10, -8, 20, 36, 4));
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -14); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      if (open) { ellipse(ctx, 0, -22, 6, 11, '#ffb300'); ellipse(ctx, 0, -20, 3, 6, '#fff8e1'); }
      ellipse(ctx, 0, 30, 18, 5, '#8d6e63');
      break;
    }
    case 'cat': {
      ellipse(ctx, 0, 14, 24, 15, c.main);
      shape(ctx, c.main, () => { ctx.moveTo(-16, -8); ctx.lineTo(-19, -26); ctx.lineTo(-4, -17); ctx.closePath(); });
      shape(ctx, c.main, () => { ctx.moveTo(16, -8); ctx.lineTo(19, -26); ctx.lineTo(4, -17); ctx.closePath(); });
      circle(ctx, 0, -6, 17, c.main);
      ctx.beginPath(); ctx.arc(26, 16, 13, -0.4, 1.7); ctx.lineWidth = 7; ctx.strokeStyle = c.dark; ctx.stroke();
      eyes(ctx, 0, -8, 6.5, open);
      ctx.beginPath(); ctx.arc(0, 0, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      if (!open) { ctx.fillStyle = wing.accent; ctx.font = 'bold 17px Georgia, serif'; ctx.fillText('z', 20, -24); ctx.font = 'bold 12px Georgia, serif'; ctx.fillText('z', 29, -33); }
      break;
    }
    case 'bird': {
      ellipse(ctx, 0, 8, 20, 15, c.main, -0.25);
      circle(ctx, 15, -8, 12, c.light);
      shape(ctx, '#ffb300', () => { ctx.moveTo(25, -10); ctx.lineTo(38, -5); ctx.lineTo(25, -1); ctx.closePath(); });
      ellipse(ctx, -3, open ? -2 : 8, 14, 8, c.dark, open ? -0.8 : -0.2);
      shape(ctx, c.dark, () => { ctx.moveTo(-17, 12); ctx.lineTo(-34, 22); ctx.lineTo(-15, 22); ctx.closePath(); });
      eyes(ctx, 17, -10, 0.1, true, 2.8);
      ctx.beginPath(); ctx.moveTo(-2, 22); ctx.lineTo(-2, 30); ctx.moveTo(7, 22); ctx.lineTo(7, 30);
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      break;
    }
    case 'frog': {
      ellipse(ctx, 0, 12, 25, 16, c.main);
      circle(ctx, -12, -4, 9, c.main); circle(ctx, 12, -4, 9, c.main);
      eyes(ctx, 0, -5, 12, open, 3.2);
      ctx.beginPath();
      if (open) ctx.arc(0, 8, 11, 0.1 * Math.PI, 0.9 * Math.PI);
      else { ctx.moveTo(-10, 14); ctx.lineTo(10, 14); }
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      ellipse(ctx, 0, 18, 13, 8, c.light);
      break;
    }
    case 'butterfly': {
      ellipse(ctx, -16, -8, 17, 11, c.main, -0.6);
      ellipse(ctx, 16, -8, 17, 11, c.main, 0.6);
      ellipse(ctx, -13, 10, 13, 9, c.light, 0.5);
      ellipse(ctx, 13, 10, 13, 9, c.light, -0.5);
      ellipse(ctx, 0, 0, 5, 18, INK);
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(-12, -28, -17, -26);
      ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, -28, 17, -26);
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      circle(ctx, -17, -26, 3, c.dark); circle(ctx, 17, -26, 3, c.dark);
      break;
    }
    case 'snail': {
      ellipse(ctx, 2, 18, 26, 10, '#a7e8bd');
      circle(ctx, -8, 2, 19, c.main);
      ctx.beginPath(); ctx.arc(-8, 2, 11, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = c.dark; ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, 2, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(27, -8); ctx.moveTo(13, 10); ctx.lineTo(16, -10);
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      circle(ctx, 27, -10, 4, '#a7e8bd'); circle(ctx, 16, -12, 4, '#a7e8bd');
      break;
    }
    case 'can': {
      shape(ctx, c.main, () => ctx.roundRect(-18, -6, 36, 34, 6));
      shape(ctx, c.dark, () => { ctx.moveTo(-16, 2); ctx.lineTo(-38, -16); ctx.lineTo(-31, -22); ctx.lineTo(-12, -6); ctx.closePath(); });
      ellipse(ctx, -36, -20, 8, 5, c.light, -0.6);
      ctx.beginPath(); ctx.arc(24, 8, 13, -1.2, 1.2); ctx.lineWidth = 6; ctx.strokeStyle = c.dark; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -8, 14, Math.PI, 0); ctx.lineWidth = 5; ctx.stroke();
      circle(ctx, 0, 11, 7, c.light);
      break;
    }
    case 'teapot': {
      ellipse(ctx, 0, 10, 25, 19, c.main);
      shape(ctx, c.dark, () => { ctx.moveTo(-22, 4); ctx.lineTo(-40, -8); ctx.lineTo(-34, -15); ctx.lineTo(-16, -4); ctx.closePath(); });
      ctx.beginPath(); ctx.arc(28, 8, 12, -1.1, 1.1); ctx.lineWidth = 6; ctx.strokeStyle = c.dark; ctx.stroke();
      ellipse(ctx, 0, -9, 13, 6, c.dark);
      circle(ctx, 0, -15, 5, '#ffd54f');
      if (open) {
        ctx.beginPath(); ctx.moveTo(-38, -20); ctx.quadraticCurveTo(-32, -30, -38, -38);
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,120,140,0.8)'; ctx.stroke();
      }
      break;
    }
    case 'book': {
      if (open) {
        shape(ctx, '#fff8e1', () => { ctx.moveTo(0, -16); ctx.quadraticCurveTo(-16, -24, -28, -18); ctx.lineTo(-28, 18); ctx.quadraticCurveTo(-14, 12, 0, 20); ctx.closePath(); });
        shape(ctx, '#fff3d6', () => { ctx.moveTo(0, -16); ctx.quadraticCurveTo(16, -24, 28, -18); ctx.lineTo(28, 18); ctx.quadraticCurveTo(14, 12, 0, 20); ctx.closePath(); });
        ctx.strokeStyle = '#b09a72'; ctx.lineWidth = 2.2;
        for (const y of [-8, 0, 8]) {
          ctx.beginPath(); ctx.moveTo(-23, y); ctx.lineTo(-6, y + 3); ctx.moveTo(6, y + 3); ctx.lineTo(23, y); ctx.stroke();
        }
        leaf(ctx, -14, 2, 13, -0.9, c.main);
      } else {
        shape(ctx, c.main, () => ctx.roundRect(-20, -26, 40, 52, 5));
        shape(ctx, c.dark, () => ctx.rect(-20, -26, 9, 52));
        leaf(ctx, -4, 6, 20, -0.8, '#fff8e1');
        ctx.fillStyle = '#fff8e1'; ctx.fillRect(-2, -19, 16, 4);
      }
      break;
    }
    case 'key': {
      ctx.save(); ctx.rotate(-0.5);
      circle(ctx, -16, 0, 13, '#ffd54f');
      circle(ctx, -16, 0, 6, wing.glass);
      shape(ctx, '#f2b705', () => ctx.rect(-4, -4, 34, 8));
      shape(ctx, '#f2b705', () => ctx.rect(18, 4, 7, 12));
      shape(ctx, '#f2b705', () => ctx.rect(28, 4, 7, 9));
      ctx.restore();
      break;
    }
    case 'clock': {
      circle(ctx, 0, 0, 26, '#fff8e1');
      circle(ctx, 0, 0, 26, 'rgba(0,0,0,0)');
      ctx.strokeStyle = c.dark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = INK;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 2.4, 0, 7); ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      const hourA = open ? -Math.PI / 2 : Math.PI / 3;
      const minA = open ? Math.PI / 5 : -Math.PI * 0.85;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hourA) * 12, Math.sin(hourA) * 12);
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * 18, Math.sin(minA) * 18); ctx.stroke();
      circle(ctx, 0, 0, 3.4, c.main);
      break;
    }
    case 'umbrella': {
      if (open) {
        shape(ctx, c.main, () => ctx.arc(0, 2, 34, Math.PI, 0));
        ctx.strokeStyle = c.dark; ctx.lineWidth = 3;
        for (const x of [-17, 0, 17]) { ctx.beginPath(); ctx.moveTo(x, -30 + Math.abs(x) * 0.55); ctx.quadraticCurveTo(x * 0.7, -8, x, 2); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 26); ctx.arc(6, 26, 6, Math.PI, 0, true);
        ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      } else {
        shape(ctx, c.main, () => { ctx.moveTo(0, -34); ctx.quadraticCurveTo(13, -6, 8, 22); ctx.lineTo(-8, 22); ctx.quadraticCurveTo(-13, -6, 0, -34); });
        ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, 30); ctx.arc(6, 30, 6, Math.PI, 0, true);
        ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      }
      break;
    }
    case 'basket': {
      shape(ctx, c.main, () => { ctx.moveTo(-26, -2); ctx.lineTo(26, -2); ctx.lineTo(19, 28); ctx.lineTo(-19, 28); ctx.closePath(); });
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3;
      for (const y of [7, 16]) { ctx.beginPath(); ctx.moveTo(-24 + (y - 7) * 0.2, y); ctx.lineTo(24 - (y - 7) * 0.2, y); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, -2, 22, Math.PI, 0); ctx.lineWidth = 5; ctx.stroke();
      circle(ctx, -11, -8, 9, '#ef5350'); circle(ctx, 2, -12, 10, '#ffb300'); circle(ctx, 14, -7, 8, '#66bb6a');
      break;
    }
    case 'bottle': {
      shape(ctx, c.main, () => {
        ctx.moveTo(-7, -30); ctx.lineTo(7, -30); ctx.lineTo(7, -14);
        ctx.quadraticCurveTo(18, -6, 18, 8); ctx.lineTo(18, 26);
        ctx.quadraticCurveTo(18, 30, 13, 30); ctx.lineTo(-13, 30);
        ctx.quadraticCurveTo(-18, 30, -18, 26); ctx.lineTo(-18, 8);
        ctx.quadraticCurveTo(-18, -6, -7, -14); ctx.closePath();
      });
      shape(ctx, '#fff8e1', () => ctx.roundRect(-11, 2, 22, 16, 3));
      leaf(ctx, -6, 12, 13, -0.8, c.dark);
      if (open) shape(ctx, '#c9a86a', () => ctx.roundRect(-8, -40, 16, 11, 3));
      else shape(ctx, '#c9a86a', () => ctx.roundRect(-8, -34, 16, 6, 3));
      break;
    }
    case 'star': {
      shape(ctx, c.main, () => {
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5;
          const r = i % 2 ? 12 : 27;
          const x = Math.cos(a) * r; const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
      });
      eyes(ctx, 0, -2, 5.5, true, 2.4);
      ctx.beginPath(); ctx.arc(0, 4, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      break;
    }
    case 'shell': {
      shape(ctx, c.main, () => ctx.arc(0, 14, 26, Math.PI, 0));
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3;
      for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) {
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(Math.sin(a) * 25, 14 - Math.cos(a) * 25); ctx.stroke();
      }
      shape(ctx, c.light, () => ctx.roundRect(-27, 12, 54, 9, 4));
      break;
    }
    case 'rock': {
      shape(ctx, c.main, () => {
        ctx.moveTo(-28, 22); ctx.lineTo(-20, -6); ctx.lineTo(-2, -20);
        ctx.lineTo(18, -12); ctx.lineTo(28, 10); ctx.lineTo(22, 22); ctx.closePath();
      });
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(2, 4); ctx.lineTo(18, -12); ctx.stroke();
      leaf(ctx, 8, -14, 16, -0.7, '#66bb6a');
      break;
    }
    default: {
      circle(ctx, 0, 0, 20, c.main);
    }
  }
  patternOverlay(ctx, item);
}

function drawItem(ctx, item, wing, wobble) {
  const anchor = ANCHORS[item.anchor];
  ctx.save();
  ctx.translate(anchor.x + item.dx, anchor.y + item.dy);
  if (wobble) ctx.rotate(wobble);
  ctx.scale((item.mirror ? -1 : 1) * item.scale, item.scale);
  if (COUNT_KINDS.has(item.kind) && item.count > 1) {
    const offsets = item.count === 2 ? [-17, 17] : [-24, 0, 24];
    for (const dx of offsets) {
      ctx.save();
      ctx.translate(dx, dx === 0 ? -4 : 4);
      ctx.scale(0.68, 0.68);
      drawKind(ctx, item, wing);
      ctx.restore();
    }
  } else {
    drawKind(ctx, item, wing);
  }
  ctx.restore();
}

function drawBackground(ctx, wing, time, reduceMotion) {
  const grad = ctx.createLinearGradient(0, 0, 0, 440);
  grad.addColorStop(0, wing.sky[0]);
  grad.addColorStop(1, wing.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 560, 440);

  const night = wing.id === 'night';
  // Sun or moon behind the glass.
  ctx.save();
  ctx.globalAlpha = 0.9;
  circle(ctx, 478, 58, night ? 24 : 30, night ? '#f5f0d8' : '#fff3b0');
  if (night) {
    circle(ctx, 468, 50, 20, wing.sky[0]);
    ctx.fillStyle = '#fffde7';
    for (const [x, y] of [[60, 44], [140, 30], [230, 52], [330, 34], [410, 66], [96, 92], [286, 84]]) {
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
  }
  ctx.restore();

  // Distant foliage silhouettes outside the glass.
  ctx.save();
  ctx.globalAlpha = night ? 0.35 : 0.28;
  ctx.fillStyle = night ? '#141a3d' : '#2e7d32';
  for (const [x, y, r] of [[36, 392, 74], [120, 412, 58], [452, 404, 82], [530, 380, 62], [268, 428, 66]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();

  // Glasshouse arches and mullions.
  ctx.strokeStyle = night ? 'rgba(220,228,255,0.75)' : 'rgba(70,90,70,0.55)';
  ctx.lineWidth = 5;
  for (const x of [96, 280, 464]) {
    ctx.beginPath();
    ctx.moveTo(x - 84, 440);
    ctx.lineTo(x - 84, 130);
    ctx.arc(x, 130, 84, Math.PI, 0);
    ctx.lineTo(x + 84, 440);
    ctx.stroke();
  }
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = 0.6;
  for (const y of [130, 250, 356]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(560, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Hanging strings for the top row.
  ctx.strokeStyle = 'rgba(58,42,28,0.65)';
  ctx.lineWidth = 2;
  for (const a of ANCHORS) {
    if (a.zone !== 'hang') continue;
    ctx.beginPath(); ctx.moveTo(a.x, 0); ctx.lineTo(a.x, a.y - 30); ctx.stroke();
  }

  // Shelf, bench and floor boards the props stand on.
  const board = (y, h, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(14, y, 532, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(14, y, 532, h);
  };
  board(192, 12, night ? '#4a3b63' : '#a9743f');
  board(328, 14, night ? '#4a3b63' : '#8a5a33');
  ctx.fillStyle = wing.floor;
  ctx.fillRect(0, 420, 560, 20);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(560, 420); ctx.stroke();
  if (wing.id === 'pond') {
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#7fd4e8';
    ctx.beginPath(); ctx.ellipse(280, 424, 250, 15, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Drifting pollen motes (still when reduce-motion is on).
  if (!reduceMotion) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = night ? '#ffe082' : '#ffffff';
    for (let i = 0; i < 14; i++) {
      const x = (i * 83 + Math.sin(time / 1600 + i) * 14 + 560) % 560;
      const y = 40 + ((i * 61 + time / 90) % 360);
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

// state: {found:Set<anchor>, hintTier, hintAnchor, hintQuadrant,
// focusAnchor, pokeAnchor, pokeT, wrong:[{x,y,t}], lens:{on,x,y},
// time, reduceMotion, highContrast, ringT: Map<anchor, startTime>}
export function drawScene(ctx, wing, items, state, insideLens = false) {
  drawBackground(ctx, wing, state.time, state.reduceMotion);

  if (state.hintTier === 1 && state.hintQuadrant != null && !insideLens) {
    const qx = state.hintQuadrant % 2 ? 280 : 0;
    const qy = state.hintQuadrant >= 2 ? 220 : 0;
    ctx.save();
    ctx.fillStyle = 'rgba(255,213,79,0.30)';
    ctx.fillRect(qx, qy, 280, 220);
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(qx + 4, qy + 4, 272, 212);
    ctx.restore();
  }

  const sorted = items.slice().sort((a, b) => ANCHORS[a.anchor].y - ANCHORS[b.anchor].y);
  for (const item of sorted) {
    let wobble = 0;
    if (state.pokeAnchor === item.anchor && !state.reduceMotion) {
      const age = state.time - state.pokeT;
      if (age < 550) wobble = Math.sin(age / 42) * 0.16 * (1 - age / 550);
    }
    drawItem(ctx, item, wing, wobble);
  }

  // Twin rings on found differences.
  for (const anchorId of state.found) {
    const a = ANCHORS[anchorId];
    const item = items.find((it) => it.anchor === anchorId);
    const x = a.x + (item ? item.dx : 0);
    const y = a.y + (item ? item.dy : 0);
    let r = 40;
    const start = state.ringT.get(anchorId);
    if (start != null && !state.reduceMotion) {
      const age = Math.min(1, (state.time - start) / 380);
      const overshoot = 1 + 2.2 * Math.pow(age - 1, 3) + 1.2 * Math.pow(age - 1, 2);
      r = 40 * Math.max(0.2, overshoot);
    }
    ctx.save();
    ctx.strokeStyle = state.highContrast ? '#000000' : '#e65100';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, r - 5, 0, Math.PI * 2); ctx.stroke();
    // Little leaf tick at the top of the ring.
    leaf(ctx, x + r * 0.62, y - r * 0.78, 17, -0.6, '#43a047');
    ctx.restore();
  }

  if (state.hintTier === 2 && state.hintAnchor != null && !insideLens) {
    const a = ANCHORS[state.hintAnchor];
    const pulse = state.reduceMotion ? 46 : 42 + Math.sin(state.time / 240) * 9;
    ctx.save();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(a.x, a.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  if (state.focusAnchor != null && !insideLens) {
    const a = ANCHORS[state.focusAnchor];
    ctx.save();
    ctx.strokeStyle = state.highContrast ? '#000' : '#1565c0';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(a.x - 38, a.y - 42, 76, 84);
    ctx.restore();
  }

  for (const mark of state.wrong) {
    const age = state.time - mark.t;
    if (age > 700) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 700;
    ctx.strokeStyle = '#c62828';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13); ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13); ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
    ctx.restore();
  }

  // Magnifier lens: the same scene, zoomed, in sync on both panels.
  if (state.lens.on && !insideLens) {
    const { x, y } = state.lens;
    const R = 92;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y);
    ctx.scale(1.85, 1.85);
    ctx.translate(-x, -y);
    drawScene(ctx, wing, items, state, true);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#6d4c2f';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, R - 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + R * 0.72, y + R * 0.72);
    ctx.lineTo(x + R * 1.12, y + R * 1.12);
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6d4c2f';
    ctx.stroke();
    ctx.restore();
  }

  if (state.highContrast && !insideLens) {
    ctx.save();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 554, 434);
    ctx.restore();
  }
}
