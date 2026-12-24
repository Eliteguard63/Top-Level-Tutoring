import { bases, elements, sequence, pairAt } from "./models";
const { PI, cos, sin } = Math;

// Each frame collects depth-sorted strokes and the corresponding selectable targets.
function scene(g) {
  const draws = [],
    hits = [];
  function sphere(x, y, r, c) {
    const f = g.createRadialGradient(x - r * .35, y - r * .48, 0, x, y, r);
    for (let [v, k] of [[0, 'white'], [.27, c], [.65, shade(c, .72)], [.91, shade(c, .34)], [1, c]]) f.addColorStop(v, k);
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, PI * 2);
    g.fill();
  }
  function shade(c, k) {
    return 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k)).join(',') + ')';
  }
  function line(a, b, w, c) {
    g.strokeStyle = c;
    g.lineCap = 'round';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
  function mix(a, b, t) {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t
    };
  }
  function rod(a, b, w, c, id, bright = false) {
    draws.push([(a.z + b.z) / 2, () => {
      if (bright) {
        g.shadowBlur = 13;
        g.shadowColor = c;
      }
      line(a, b, w, shade(c, .55));
      g.shadowBlur = 0;
      line(a, b, w * .78, c);
      line({
        ...a,
        y: a.y - w * .18
      }, {
        ...b,
        y: b.y - w * .18
      }, w * .17, '#ffffff66');
    }]);
    if (id != null) hits.push({
      ...mix(a, b, .5),
      id,
      r: Math.max(10, w)
    });
  }
  return { draws, hits, rod, sphere, mix };
}

export function drawHelix(g, W, H, { angle, tilt, zoom }, { opened, index }) {
  const { draws, hits, rod, sphere, mix } = scene(g);
  const rot = W > H ? -.89 : -.45,
    scale = Math.min(W / (7.1 * Math.abs(sin(rot)) + 3.45), (H - 114) / (7.1 * cos(rot) + 2.7)) * zoom;
  function point(t, j) {
    // B-DNA: 10.5 pairs per turn, 0.34 nm rise. Offset the rails to show the grooves.
    const u = angle + t * PI * 2 / 10.5 + j * 2.46,
      y = .34 * (t - 10),
      q = Math.min(1, Math.max(0, (opened - t) * .5)),
      x = cos(u) * (1 - .48 * q) + (j ? 1 : -1) * q * 1.26,
      z = -sin(u) * (1 - .48 * q),
      v = y * cos(tilt) - z * sin(tilt);
    return {
      x: W / 2 + scale * (x * cos(rot) - v * sin(rot)),
      y: H / 2 - 12 - scale * (x * sin(rot) + v * cos(rot)),
      z: y * sin(tilt) + z * cos(tilt)
    };
  }
  const rails = ['#46f5e2', '#418cff'];
  for (let j = 0; j < 2; j++) {
    for (let k = 0; k < (sequence.length - 1) * 6; k++) {
      const a = point(k / 6, j),
        b = point((k + 1) / 6, j);
      rod(a, b, scale * .119, rails[j]);
    }
    for (let i = 0; i < sequence.length; i++) {
      const a = point(i, j);
      draws.push([a.z + .015, () => sphere(a.x, a.y, scale * .104, rails[j])]);
      hits.push({
        ...a,
        id: i,
        r: 12
      });
    }
  }
  for (let i = 0; i < sequence.length; i++) {
    const a = point(i, 0),
      b = point(i, 1),
      { first, second, bonds } = pairAt(i, opened),
      u = .405 - Math.min(.22, Math.max(0, opened - i) * .055),
      selected = i === index;
    for (let j = 0; j < 2; j++) {
      const c = bases[j ? second : first][1],
        s = j ? b : a,
        e = j ? a : b;
      for (let k = 0; k < 6; k++) {
        rod(mix(s, e, k * u / 6), mix(s, e, (k + 1) * u / 6), scale * (selected ? .143 : .091), c, i, selected);
      }
    }
    if (bonds) {
      rod(mix(a, b, .405), mix(a, b, .595), selected ? 3 : 1.6, '#e2f6ff', i);
    }
  }
  draws.sort((a, b) => a[0] - b[0]);
  for (const [z, f] of draws) {
    g.globalAlpha = Math.min(1, Math.max(.42, .84 + .19 * z));
    f();
  }
  g.globalAlpha = 1;
  for (let j = 0; j < 2; j++) for (let i of [0, sequence.length - 1]) {
    const p = point(i, j);
    g.fillStyle = rails[j];
    g.font = 'bold 13px monospace';
    g.textAlign = 'center';
    g.fillText(j === (i ? 1 : 0) ? '5′' : '3′', p.x + (i ? -1 : 1) * sin(rot) * 20, p.y + (i ? -1 : 1) * cos(rot) * 20 + 4);
  }
  const a = mix(point(index, 0), point(index, 1), .5);
  g.strokeStyle = 'white';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(a.x, a.y, 9, 0, 2 * PI);
  g.stroke();
  return hits;
}

export function drawMolecule(g, W, H, { angle, tilt, zoom }, { molecule, selected, space }) {
  const { atoms, bonds } = molecule;
  const { draws, hits, rod, sphere, mix } = scene(g);
  const radii = atoms.map(([e]) => space ? elements[e][2] : e === 'H' ? .245 : .39);
  const scale = Math.min(W - 32, H - 130) * .47 * zoom / Math.max(...atoms.map(([e, ...v], i) => Math.hypot(...v) + radii[i]));
  const projected = atoms.map(([e, x, y, z], id) => {
    const u = x * cos(angle) + z * sin(angle),
      v = z * cos(angle) - x * sin(angle);
    return {
      x: W / 2 + scale * u,
      y: H / 2 - 12 - scale * (y * cos(tilt) - v * sin(tilt)),
      z: v * cos(tilt) + y * sin(tilt),
      id,
      r: radii[id] * scale
    };
  });
  // Short sections let bonds pass behind atoms. Dash one side of aromatic bonds.
  if (!space) for (let [i, j, order] of bonds) {
    const a = projected[i],
      b = projected[j],
      dx = b.x - a.x,
      dy = b.y - a.y,
      m = Math.hypot(dx, dy) || 1;
    for (let side of order === 1 ? [0] : [-1, 1]) {
      const pt = t => {
        const p = mix(a, b, t);
        p.x -= dy / m * scale * .085 * side;
        p.y += dx / m * scale * .085 * side;
        return p;
      };
      for (let k = 0; k < 20; k++) {
        if (order === 1.5 && side > 0 && k % 5 >= 2) continue;
        rod(pt(k / 20), pt((k + 1) / 20), scale * (side ? .077 : .125), '#95c6e4');
      }
    }
  }
  for (let p of projected) {
    hits.push(p);
    draws.push([p.z + p.r / scale * .93, () => {
      sphere(p.x, p.y, p.r, elements[atoms[p.id][0]][1]);
      if (p.id === selected) {
        g.strokeStyle = '#57f3dc';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(p.x, p.y, p.r + 3, 0, 2 * PI);
        g.stroke();
      }
    }]);
  }
  draws.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  return hits;
}
