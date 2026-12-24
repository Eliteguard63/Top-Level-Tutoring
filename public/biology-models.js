// V2's repeating color pattern is A, C, G, T on the first rail.
export const complement = { A: "T", T: "A", G: "C", C: "G" };
const colors = { A: "#ffba62", T: "#b18aff", G: "#66f7d1", C: "#6abfff" };

export function helix(angle, opening) {
  const fork = 25 - 17 * opening;
  const phase = (1 - opening) * angle + opening * .42 * Math.sin(angle);
  function point(index) {
    // Screen y increases downwards. Positive depth is toward the viewer,
    // so negate sin to keep a right-handed twist along the positive x axis.
    const t = (Math.min(index, fork) - fork) * 2 * Math.PI / 10.5 + phase;
    const gap = Math.max(0, Math.min(1, (index - fork) / 12));
    return { x: (index - 12) * 21, y: Math.cos(t), z: -Math.sin(t), radius: 87 + 78 * gap };
  }
  function pair(index) {
    const first = "ACGT"[index % 4];
    const bonds = first === "A" || first === "T" ? 2 : 3;
    return { first, second: complement[first], bonds: index <= fork ? bonds : 0 };
  }
  return { point, pair, rotation: -.49 + .16 * opening, scale: 1 - .055 * opening };
}

// All beads are in the original 690 × 500 frame. Each rail has 20 samples
// per step. The base extends a fixed 70 units inward from the same rail point.
export function beads(model) {
  const dots = [];
  for (let j = 0; j <= 480; j++) {
    const i = j / 20;
    const { x, y, z, radius } = model.point(i);
    const pair = j % 20 === 0 ? model.pair(i) : null;
    for (const side of [-1, 1]) {
      const r = side * radius;
      dots.push([x, r * y, r * z, pair ? 12 : 8, side < 0 ? "#54ffe0" : "#50b5ff"]);
      if (!pair) continue;
      const color = colors[side < 0 ? pair.first : pair.second];
      for (let h = 1; h <= 17; h++) {
        const distance = r - side * 70 * h / 17;
        dots.push([x, y * distance, z * distance, 5, color]);
      }
    }
    if (!pair) continue;
    for (let b = 0; b < pair.bonds; b++) {
      const offset = (b - (pair.bonds - 1) / 2) * 5;
      for (let h = -12; h <= 12; h += 6) {
        dots.push([x + offset, y * h, z * h, 1.85, "#ebfdff"]);
      }
    }
  }
  return dots.sort((a, b) => a[2] - b[2]);
}

// In the diagram x increases toward the fork. All arrows run 5′ → 3′.
// A new fragment's right end stays fixed while its left end advances.
export function replication(percent) {
  const fork = 145 + percent * 2.85;
  const edge = fork - 60;
  const fragments = [];
  for (let start = 81; start < edge; start += 66) {
    const length = Math.min(49, (edge - start) * 2);
    fragments.push([start, start - length]);
  }
  return { fork, edge, leading: [32, edge], fragments };
}
