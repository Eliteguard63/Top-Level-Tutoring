import { flightScale, fmt, functions } from "./calculations";

const mint = "#57f3dc", blue = "#68b3ff", gold = "#ffc36b", white = "#ecf8ff", muted = "#aac6df";
const skies = {
  Earth: [blue, "#174d79"],
  Moon: ["#c9c6ff", "#282e50"],
  Mars: ["#ff9972", "#673745"],
};

function tools(c) {
  function path(points, color, width = 1, dash = [], glow = 0, fill = false) {
    c.save();
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.shadowBlur = glow;
    c.shadowColor = color;
    if (fill) c.fill();
    else c.stroke();
    c.restore();
  }

  function dot(x, y, radius, color, glow = 0) {
    c.save();
    c.fillStyle = c.shadowColor = color;
    c.shadowBlur = glow;
    c.beginPath();
    c.arc(x, y, radius, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }

  function label(text, x, y, color = muted, size = 12, align = "center") {
    c.fillStyle = color;
    c.font = "600 " + size + "px monospace";
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(text, x, y);
  }
  return { path, dot, label };
}

export function drawGraph(c, width, height, { fn, a, x, h, sec }, { f, q, tangent, secant }) {
  const { path, dot, label } = tools(c);
  const { span, origin } = functions[fn];
  const sx = (width - 40) / 6.4;
  const sy = Math.min((height - 155) / span / Math.max(1, a), sx * 1.7);
  const X = t => width / 2 + t * sx;
  const Y = t => 70 + (height - 155) * origin - t * sy;
  const px = X(x), py = Y(f(x)), qx = X(q), qy = Y(f(q));
  const showQ = sec && h > 0;
  const hy = py + (f(q) > f(x) ? 15 : -15);
  // Place Q across the curve from the rising line so the stroke misses its label.
  const qLabelY = f(q + .01) > f(q) && qy < height - 100 ? qy + 15 : Math.max(67, qy - 15);

  // Leave room for moving points, their annotations and the coordinate readout.
  function tick(text, tx, ty, align) {
    const close = (u, v) => Math.abs(tx - u) < 20 && Math.abs(ty - v) < 15;
    if (close(px, py) || close(px - 13, py - 17)) return;
    if (showQ && (close(qx, qy) || close(qx + 11, qLabelY) || close((px + qx) / 2, hy))) return;
    if (ty < 65 || ty > height - 82) return;
    label(text, tx, ty, muted, 11, align);
  }
  c.save();
  c.beginPath();
  c.rect(0, 46, width, height - 122);
  c.clip();
  const grid = k => k === 0 ? "#7997ae" : k % 4 ? "#74bcff12" : "#74bcff32";
  for (let k = -12; k <= 12; k++) {
    path([[X(k / 4), 46], [X(k / 4), height - 76]], grid(k));
  }
  const step = sy < 26 ? 2 : sy > 110 ? .5 : 1;
  for (let k = -40; k <= 40; k++) {
    const y = Y(k * step / 2);
    if (y < 47 || y > height - 77) continue;
    path([[0, y], [width, y]], grid(k * 2));
    if (k && !(k % 2)) tick(k * step / 2, width / 2 - 9, y, "right");
  }
  for (let k = -3; k <= 3; k++) if (k) tick(k, X(k), Y(0) + 14);
  label("x", width - 11, Y(0) - 12);
  label("y", width / 2 + 13, 76);

  path(Array.from({ length: 401 }, (_, k) => {
    const t = k * .018 - 3.6;
    return [X(t), Y(f(t))];
  }), blue, 3, [], 11);
  const ray = (slope, color, dash) =>
    path([-4, 4].map(t => [X(t), Y(f(x) + slope * (t - x))]), color, 2.3, dash, 5);
  ray(tangent, mint, []);
  if (showQ) {
    ray(secant, gold, [8, 6]);
    path([[px, py], [qx, py], [qx, qy]], "#ffc36b99", 1.2, [3, 4]);
    if (h * sx > 34) label("h", X(x + h / 2), hy, gold);
    dot(qx, qy, 6, gold, 12);
    if (h * sx > 16) label("Q", qx + 11, qLabelY, gold, 14);
  }
  dot(px, py, 15, "#57f3dc2e");
  dot(px, py, 8, mint, 18);
  dot(px, py, 4, white);
  label("P", px - 13, py - 17, mint, 15);
  c.restore();
  label("P = (" + fmt(x) + ", " + fmt(f(x)) + ")", width / 2, 51, white, 13);
}

function landscape(c, width, ground, world, { dot, path }) {
  const [horizon, sky] = skies[world];
  const bg = c.createLinearGradient(0, 0, 0, ground);
  bg.addColorStop(0, "#051327");
  bg.addColorStop(1, sky);
  c.fillStyle = bg;
  c.fillRect(0, 0, width, ground);
  for (let i = 1; i < 112; i++) {
    dot((i * 137.43) % width, 40 + (i * i * 1.87) % (ground - 45), i % 5 ? .65 : 1.15, "#dff3ff80");
  }
  for (let j = 0; j < 2; j++) {
    const hills = [[0, ground]];
    for (let i = 0; i <= width + 3; i += 3) {
      const ridge = Math.sin(i * .028 + j) + .55 * Math.sin(i * .047) + .32 * Math.cos(i * .18);
      hills.push([i, ground - (j ? 8 : 24) - (j ? 4 : 12) * ridge]);
    }
    path([...hills, [width, ground]], j ? "#0c213b" : "#071b3466", 1, [], 0, true);
  }
  for (let j = 1; j < 5; j++) path([[width * j / 5, 62], [width * j / 5, ground]], "#b2e5ff16");
  path([[0, ground], [width, ground]], horizon, 1.3);
}

export function drawFlight(c, width, height, { world, speed, g, vectors }, flight) {
  const brush = tools(c);
  const { dot, path, label } = brush;
  const { t, duration, range, peak, vx, vy } = flight;
  const { ground, scale, origin } = flightScale(width, height, flight);
  const X = x => origin + x * scale;
  const Y = y => ground - scale * y;
  const point = r => [X(range * r), Y(4 * peak * r * (1 - r))];
  const arc = fraction => Array.from({ length: 181 }, (_, i) => point(i * fraction / 180));
  landscape(c, width, ground, world, brush);
  path(arc(1), "#daf3ffab", 1.8, [5, 6]);
  path(arc(t / duration), mint, 3, [], 9);
  const py = Y(peak);
  path([[width / 2, py], [width / 2, ground]], "#caebff88", 1, [3, 5]);
  dot(width / 2, py, 3, white);
  label("Peak  " + fmt(peak, 1) + " m", width / 2, py - 38, white);
  for (const x of [X(0), X(range)]) path([[x, ground - 5], [x, ground + 9]], mint, 2);
  // Steep launches put the descending vectors close to the center of the baseline.
  const rangeY = ground + (range * scale < 134 ? 48 : 27);
  label("Range  " + fmt(range, 1) + " m", width / 2, rangeY, mint);

  const [bx, by] = point(t / duration);
  function arrow(dx, dy, color) {
    const angle = Math.atan2(dy, dx), x = bx + dx, y = by + dy;
    path([[bx, by], [x, y]], color, 2.6, [], 6);
    const head = [1, -1].map(s => [x - 10 * Math.cos(angle + s * .45), y - 10 * Math.sin(angle + s * .45)]);
    path([[x, y], ...head], color, 1, [], 0, true);
  }
  if (vectors) {
    arrow(vx * 41 / speed, -vy * 41 / speed, mint);
    arrow(0, 17 + g * .95, gold);
  }
  dot(bx, by, 14, "#57f3dc33");
  dot(bx, by, 8, mint, 17);
  dot(bx - 1, by - 1, 5, white);
}
