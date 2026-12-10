// Paper-cut black cats, drawn after the reference sheet:
// one tall cone body that flows into the head, pointed ears, big cream eyes,
// a tiny pink nose, thin whiskers and a curling tail.
// Everything is canvas art, so it stays sharp and needs no image files.
export const FACE_RECT = [0.17, 0.14, 0.50, 0.32];

const W = 512, H = 360;
const CX = 0.42;                 // body centre (room for the tail on the right)
const INK = '#141317';
const CREAM = '#f8f0dd', PUP = '#0d0c10';
const NOSE = '#e2977f', MOUTH = '#b8705e';
const cx = (x) => x * W;
const cy = (y) => y * H;

const R = 0.062;                 // eye radius, in W units
const EYE_Y = 0.286;             // eye line, in H units
const EYE_DX = 0.077;            // half distance between the eyes, in W units

// Nine designs copied from the sheet: wide / half-lidded / narrow eyes,
// four tail shapes, two ear sets and a little body-weight variation.
const DESIGNS = [
  { eye: 'wide', tail: 0, ear: 0, chub: 0.000, whisk: 1.00 },
  { eye: 'half', tail: 1, ear: 0, chub: 0.015, whisk: 1.00 },
  { eye: 'slit', tail: 1, ear: 1, chub: 0.000, whisk: 0.95 },
  { eye: 'wide', tail: 0, ear: 1, chub: -0.010, whisk: 1.06 },
  { eye: 'half', tail: 1, ear: 0, chub: 0.022, whisk: 0.98 },
  { eye: 'slit', tail: 1, ear: 0, chub: 0.006, whisk: 0.95 },
  { eye: 'half', tail: 2, ear: 1, chub: -0.016, whisk: 1.02 },
  { eye: 'wide', tail: 3, ear: 0, chub: 0.008, whisk: 1.08 },
  { eye: 'wide', tail: 1, ear: 0, chub: 0.014, whisk: 1.02 },
];

const VAR = {};
export function variant(id) {
  if (VAR[id]) return VAR[id];
  let s = 2166136261;
  for (const ch of id) s = ((s ^ ch.charCodeAt(0)) * 16777619) >>> 0;
  const d = DESIGNS[s % DESIGNS.length];
  const v = {
    eye: d.eye, tail: d.tail, ear: d.ear, chub: d.chub, whisk: d.whisk,
    tilt: (((s >> 5) % 7) - 3) * 0.004,
    eyeS: 0.97 + ((s >> 9) % 5) * 0.012,
    lean: (((s >> 13) % 5) - 2) * 0.003,
  };
  VAR[id] = v;
  return v;
}

/* deterministic paper speckle, clipped to whatever is already drawn */
function grain(ctx, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 1400; i++) {
    const x = (i * 733 + (i * i * 37) % 511) % W;
    const y = (i * 317 + (i * i * 53) % 359) % H;
    const a = ((i * 97) % 13) / 13;
    ctx.fillStyle = `rgba(255,246,226,${(0.02 + a * 0.045) * alpha})`;
    ctx.fillRect(x, y, 1.5, 1.5);
    if (i % 4 === 0) {
      ctx.fillStyle = `rgba(0,0,0,${(0.05 + a * 0.05) * alpha})`;
      ctx.fillRect((x + 173) % W, (y + 251) % H, 2, 2);
    }
  }
  ctx.restore();
}

/* outline of body + head as one paper cone */
function bodyPath(ctx, v) {
  const hw = 0.235 * (1 + v.chub);
  const lx = CX - hw, rx = CX + hw, lean = v.lean;
  ctx.beginPath();
  ctx.moveTo(cx(lx + 0.014), cy(0.985));
  // left side: base up to the shoulder, a long soft taper
  ctx.bezierCurveTo(cx(lx - 0.002 + lean), cy(0.880), cx(lx + 0.016), cy(0.690), cx(CX - 0.196), cy(0.500));
  ctx.bezierCurveTo(cx(CX - 0.184), cy(0.370), cx(CX - 0.166), cy(0.250), cx(CX - 0.162), cy(0.182));
  // broad dome that flows from the left corner to the right corner
  ctx.bezierCurveTo(cx(CX - 0.150), cy(0.132), cx(CX - 0.090), cy(0.112), cx(CX), cy(0.112));
  ctx.bezierCurveTo(cx(CX + 0.090), cy(0.112), cx(CX + 0.150), cy(0.132), cx(CX + 0.162), cy(0.182));
  ctx.bezierCurveTo(cx(CX + 0.166), cy(0.250), cx(CX + 0.184), cy(0.370), cx(CX + 0.196), cy(0.500));
  ctx.bezierCurveTo(cx(rx - 0.016), cy(0.690), cx(rx + 0.002 - lean), cy(0.880), cx(rx - 0.014), cy(0.985));
  // soft base
  ctx.bezierCurveTo(cx(rx - 0.075), cy(0.998), cx(lx + 0.075), cy(0.998), cx(lx + 0.014), cy(0.985));
  ctx.closePath();
}

/* paper edge light on the two sides only; the head dome stays clean */
function edgeStroke(ctx, v) {
  const hw = 0.235 * (1 + v.chub);
  const lx = CX - hw, rx = CX + hw, lean = v.lean;
  ctx.beginPath();
  ctx.moveTo(cx(lx + 0.014), cy(0.985));
  ctx.bezierCurveTo(cx(lx - 0.002 + lean), cy(0.880), cx(lx + 0.016), cy(0.690), cx(CX - 0.196), cy(0.500));
  ctx.bezierCurveTo(cx(CX - 0.184), cy(0.370), cx(CX - 0.166), cy(0.250), cx(CX - 0.162), cy(0.182));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx(rx - 0.014), cy(0.985));
  ctx.bezierCurveTo(cx(rx + 0.002 - lean), cy(0.880), cx(rx - 0.016), cy(0.690), cx(CX + 0.196), cy(0.500));
  ctx.bezierCurveTo(cx(CX + 0.184), cy(0.370), cx(CX + 0.166), cy(0.250), cx(CX + 0.162), cy(0.182));
  ctx.stroke();
}

function earPath(ctx, side, v) {
  const tipY = 0.014 + (v.ear ? 0.010 : 0);
  const tx = CX + side * (0.126 - v.tilt);
  const ox = CX + side * 0.188, ix = CX + side * 0.030;
  ctx.beginPath();
  ctx.moveTo(cx(ox), cy(0.210));
  // long outer edge up to a soft point, then a short inner edge back to the head
  ctx.bezierCurveTo(cx(CX + side * 0.178), cy(0.120), cx(CX + side * 0.152), cy(0.052), cx(tx), cy(tipY));
  ctx.bezierCurveTo(cx(CX + side * 0.104), cy(0.062), cx(CX + side * 0.066), cy(0.104), cx(ix), cy(0.150));
  ctx.closePath();
}

/* smooth tapered ribbon, used for the tail */
function ribbon(ctx, pts, w0, w1) {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const S = [];
  const STEPS = 14;
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS, t2 = t * t, t3 = t2 * t;
      S.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  S.push(pts[pts.length - 1]);
  const left = [], right = [];
  for (let i = 0; i < S.length; i++) {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const u = i / (S.length - 1);
    const hw = (w0 + (w1 - w0) * Math.pow(u, 0.7)) / 2;
    left.push([cx(S[i][0] + nx * hw), cy(S[i][1] + ny * hw)]);
    right.push([cx(S[i][0] - nx * hw), cy(S[i][1] - ny * hw)]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (const p of left) ctx.lineTo(p[0], p[1]);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
}

function tailPath(ctx, v) {
  const T = [
    null,
    [[0.540, 0.945], [0.700, 0.960], [0.830, 0.850], [0.862, 0.640], [0.852, 0.380], [0.790, 0.288], [0.724, 0.340]],
    [[0.540, 0.945], [0.690, 0.915], [0.752, 0.760], [0.748, 0.560], [0.712, 0.430], [0.642, 0.442]],
    [[0.540, 0.958], [0.660, 0.962], [0.742, 0.950], [0.782, 0.916], [0.772, 0.878]],
  ][v.tail];
  if (!T) return;
  ctx.save();
  ctx.fillStyle = INK;
  ribbon(ctx, T, 0.042, 0.024);
  ctx.fill();
  ctx.restore();
  grain(ctx, 0.5);
}

function drawBody(ctx, v) {
  tailPath(ctx, v);
  bodyPath(ctx, v);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.strokeStyle = 'rgba(248,240,221,.12)';
  ctx.lineWidth = 2;
  edgeStroke(ctx, v);
  // ears on top of the head, so no seam shows where they meet
  for (const side of [-1, 1]) {
    earPath(ctx, side, v);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  grain(ctx, 1);

  // front legs: two short paper strokes at the base, like the reference
  const hw = 0.235 * (1 + v.chub);
  ctx.save();
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x = cx(CX + s * 0.047);
    ctx.strokeStyle = 'rgba(0,0,0,.60)';
    ctx.lineWidth = cx(0.011);
    ctx.beginPath();
    ctx.moveTo(x, cy(0.930));
    ctx.lineTo(x, cy(0.976));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(248,240,221,.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.009, cy(0.938));
    ctx.lineTo(x + s * 0.009, cy(0.968));
    ctx.stroke();
  }
  // soft rim light down the left paper edge
  ctx.strokeStyle = 'rgba(255,244,222,.09)';
  ctx.lineWidth = cx(0.012);
  ctx.beginPath();
  ctx.moveTo(cx(CX - hw + 0.030), cy(0.560));
  ctx.bezierCurveTo(cx(CX - hw + 0.008), cy(0.720), cx(CX - hw + 0.012), cy(0.880), cx(CX - hw + 0.026), cy(0.960));
  ctx.stroke();
  ctx.restore();
}

/* ---- face: all offsets in pixels, so it composes like the reference ---- */
function eyeWhite(ctx, x, y, r) {
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.04, 0, 0, 7);
  ctx.fill();
}

function lid(ctx, x, y, r, drop) {
  const yR = y - r * 0.10 + drop * r;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.04, 0, 0, 7);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x - r * 1.3, y - r * 1.6);
  ctx.lineTo(x + r * 1.3, y - r * 1.6);
  ctx.lineTo(x + r * 1.3, yR);
  ctx.quadraticCurveTo(x, yR + r * 0.34, x - r * 1.3, yR);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function pupil(ctx, x, y, r, small) {
  const pr = r * (small ? 0.30 : 0.42);
  const py = y + r * 0.10;
  ctx.fillStyle = PUP;
  ctx.beginPath();
  ctx.arc(x, py, pr, 0, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,242,.96)';
  ctx.beginPath();
  ctx.arc(x - pr * 0.34, py - pr * 0.36, pr * 0.30, 0, 7);
  ctx.fill();
}

function drawEye(ctx, x, y, r, mode) {
  if (mode === 'blink') {
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.92, y + r * 0.10);
    ctx.quadraticCurveTo(x, y - r * 0.48, x + r * 0.92, y + r * 0.10);
    ctx.stroke();
    return;
  }
  if (mode === 'happy') {
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.86, y + r * 0.34);
    ctx.quadraticCurveTo(x, y - r * 0.72, x + r * 0.86, y + r * 0.34);
    ctx.stroke();
    return;
  }
  eyeWhite(ctx, x, y, r);
  if (mode === 'scared') { pupil(ctx, x, y, r, true); return; }
  if (mode === 'half') {
    lid(ctx, x, y, r, 0.30);
    pupil(ctx, x, y + r * 0.20, r, false);
    return;
  }
  if (mode === 'slit') {
    lid(ctx, x, y, r, 0.12);
    ctx.fillStyle = PUP;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.30, r * 0.40, r * 0.22, 0, 0, 7);
    ctx.fill();
    return;
  }
  pupil(ctx, x, y, r, false);
}

function drawFace(ctx, mode, v) {
  const r = R * v.eyeS * W;
  const eyeY = cy(EYE_Y);
  const lx = cx(CX - EYE_DX), rx = cx(CX + EYE_DX);
  const m = mode === 'oof' ? 'half' : mode === 'base' ? v.eye : mode;

  drawEye(ctx, lx, eyeY, r, m);
  drawEye(ctx, rx, eyeY, r, m);

  // whiskers
  const L = v.whisk;
  ctx.strokeStyle = 'rgba(248,240,221,.88)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  const rows = [[0.344, -0.008], [0.372, 0.014]];
  for (const [yy, dy] of rows) {
    ctx.beginPath();
    ctx.moveTo(cx(CX - 0.150), cy(yy));
    ctx.quadraticCurveTo(cx(CX - 0.184), cy(yy + dy * 0.4), cx(CX - 0.212 * L), cy(yy + dy));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx(CX + 0.150), cy(yy));
    ctx.quadraticCurveTo(cx(CX + 0.184), cy(yy + dy * 0.4), cx(CX + 0.212 * L), cy(yy + dy));
    ctx.stroke();
  }

  // nose: small pink triangle right under the eyes
  const ny = cy(EYE_Y) + r + H * 0.006;
  ctx.fillStyle = NOSE;
  ctx.beginPath();
  ctx.moveTo(cx(CX) - 9, ny - 4);
  ctx.lineTo(cx(CX) + 9, ny - 4);
  ctx.quadraticCurveTo(cx(CX) + 1, ny + 7, cx(CX), ny + 8);
  ctx.quadraticCurveTo(cx(CX) - 1, ny + 7, cx(CX) - 9, ny - 4);
  ctx.fill();

  // mouth
  ctx.strokeStyle = MOUTH;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const my = ny + 13;
  if (m === 'happy') {
    ctx.fillStyle = '#2a1316';
    ctx.beginPath();
    ctx.ellipse(cx(CX), my + 6, 13, 10, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#d9848a';
    ctx.beginPath();
    ctx.ellipse(cx(CX), my + 10, 7, 4, 0, 0, 7);
    ctx.fill();
  } else if (m === 'scared') {
    ctx.beginPath();
    ctx.ellipse(cx(CX), my + 4, 5, 7, 0, 0, 7);
    ctx.stroke();
  } else if (mode === 'oof') {
    ctx.beginPath();
    ctx.moveTo(cx(CX) - 9, my + 3);
    ctx.lineTo(cx(CX) + 9, my + 3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx(CX) - 11, my);
    ctx.quadraticCurveTo(cx(CX) - 5.5, my + 7, cx(CX), my);
    ctx.quadraticCurveTo(cx(CX) + 5.5, my + 7, cx(CX) + 11, my);
    ctx.stroke();
    if (m === 'slit' || m === 'half') {
      ctx.strokeStyle = 'rgba(248,240,221,.50)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx(CX), my - 1);
      ctx.lineTo(cx(CX), my - 7);
      ctx.stroke();
    }
  }
}

export function catCanvas(id) {
  const v = variant(id);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  drawBody(ctx, v);
  return cv;
}

export function faceCanvas(id, mode) {
  const v = variant(id);
  const w = Math.round(FACE_RECT[2] * W), h = Math.round(FACE_RECT[3] * H);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.translate(-Math.round(FACE_RECT[0] * W), -Math.round(FACE_RECT[1] * H));
  drawFace(ctx, mode, v);
  return cv;
}

/* ---- neck accessories, drawn on canvas: nothing goes on the head ---- */
const AW = 192, AH = 128;

export function accCanvas(id) {
  const cv = document.createElement('canvas');
  cv.width = AW;
  cv.height = AH;
  const g = cv.getContext('2d');
  g.lineJoin = 'round';
  g.lineCap = 'round';

  if (id === 'bowtie') {
    const bx = AW / 2, by = AH / 2;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(bx + s * 12, by);
      g.quadraticCurveTo(bx + s * 52, by - 44, bx + s * 80, by - 22);
      g.quadraticCurveTo(bx + s * 90, by, bx + s * 80, by + 22);
      g.quadraticCurveTo(bx + s * 52, by + 44, bx + s * 12, by);
      g.closePath();
      g.fillStyle = '#d95f38';
      g.fill();
      g.strokeStyle = 'rgba(112,40,22,.45)';
      g.lineWidth = 3;
      g.stroke();
      g.strokeStyle = 'rgba(255,214,180,.50)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(bx + s * 24, by - 5);
      g.quadraticCurveTo(bx + s * 48, by - 22, bx + s * 66, by - 13);
      g.stroke();
    }
    g.fillStyle = '#ea7550';
    g.beginPath();
    g.ellipse(bx, by, 15, 21, 0, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(112,40,22,.45)';
    g.lineWidth = 3;
    g.stroke();
    return cv;
  }

  if (id === 'bell') {
    // collar band that hangs from the neck
    const band = () => {
      g.beginPath();
      g.moveTo(16, 26);
      g.quadraticCurveTo(AW / 2, 104, AW - 16, 26);
    };
    band();
    g.strokeStyle = '#2e7c84';
    g.lineWidth = 22;
    g.stroke();
    band();
    g.strokeStyle = 'rgba(255,246,226,.22)';
    g.lineWidth = 7;
    g.stroke();
    band();
    g.setLineDash([7, 9]);
    g.strokeStyle = 'rgba(255,246,226,.55)';
    g.lineWidth = 2.5;
    g.stroke();
    g.setLineDash([]);
    // golden bell at the lowest point
    const bx = AW / 2, by = 88, r = 21;
    const gr = g.createRadialGradient(bx - r * 0.4, by - r * 0.5, r * 0.2, bx, by, r);
    gr.addColorStop(0, '#ffdf95');
    gr.addColorStop(1, '#c88b2d');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(bx, by, r, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(96,58,12,.55)';
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = 'rgba(96,58,12,.75)';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(bx, by + 2);
    g.lineTo(bx, by + r - 3);
    g.stroke();
    g.fillStyle = 'rgba(255,246,226,.85)';
    g.beginPath();
    g.arc(bx - 6, by - 8, 4.5, 0, 7);
    g.fill();
    return cv;
  }

  return cv;
}
