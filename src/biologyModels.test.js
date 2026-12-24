import { helix, beads, replication } from "../public/biology-models";

test("the paired portion is right-handed and repeats after 10.5 steps", () => {
  const { point } = helix(.4, 0);
  const a = point(0), b = point(1), turn = point(10.5);
  // Undo the canvas y inversion before measuring signed rotation about x.
  expect(a.z * b.y - a.y * b.z).toBeGreaterThan(0);
  expect(b.x).toBeGreaterThan(a.x);
  expect(turn.y).toBeCloseTo(a.y, 10);
  expect(turn.z).toBeCloseTo(a.z, 10);
});

test("each pair loses its own dotted bonds at the fork and gets them back on closing", () => {
  const partners = { A: "T", G: "C", C: "G", T: "A" };
  const states = Array.from({ length: 35 }, (_, i) => i / 34);
  let previous = 25;
  for (const opening of [...states, ...states.slice().reverse()]) {
    const model = helix(.4, opening);
    const dots = beads(model).filter(([, , , r]) => r === 1.85);
    let closed = 0;
    for (let i = 0; i < 25; i++) {
      const { first, second, bonds } = model.pair(i);
      expect(second).toBe(partners[first]);
      const { x, radius } = model.point(i);
      const indicators = dots.filter(([dx]) => Math.abs(x - dx) <= 5);
      expect(bonds).toBe(radius > 87 ? 0 : "AT".includes(first) ? 2 : 3);
      expect(new Set(indicators.map(([dx]) => dx)).size).toBe(bonds);
      expect(indicators.length).toBe(5 * bonds);
      if (bonds) closed++;
    }
    expect(Math.abs(previous - closed)).toBeLessThanOrEqual(1);
    if (opening === 1) expect(closed).toBe(9);
    previous = closed;
  }
  expect(previous).toBe(25);
});

test("opening keeps the two rails continuous, each base attached and a visible gap at full opening", () => {
  for (const opening of [0, .25, .5, .75, 1]) {
    const model = helix(1, opening);
    const dots = beads(model);
    const rails = dots.filter(([, , , size]) => size === 12 || size === 8);
    for (const color of ["#54ffe0", "#50b5ff"]) {
      const rail = rails.filter(dot => dot[4] === color).sort((a, b) => a[0] - b[0]);
      expect(rail).toHaveLength(481);
      const gaps = rail.slice(1).map(([x, y, z], i) =>
        Math.hypot(x - rail[i][0], y - rail[i][1], z - rail[i][2]));
      expect(Math.max(...gaps)).toBeLessThan(8);
      for (const [x, y, z] of rail.filter(dot => dot[3] === 12)) {
        const bases = dots.filter(([bx, by, bz, r]) => r === 5 && bx === x && by * y + bz * z > 0);
        const distances = bases.map(([, by, bz]) => Math.hypot(y - by, z - bz)).sort((a, b) => a - b);
        expect(distances).toHaveLength(17);
        expect(distances[0]).toBeLessThan(5);
        expect(distances[16]).toBeCloseTo(70, 8);
      }
    }
    if (opening === 1) {
      const end = model.point(24);
      expect(2 * (end.radius - 70) * Math.abs(end.y)).toBeGreaterThan(170);
    }
  }
});

test("the entire helix fits through the transition at any rotation", () => {
  // Bound both axes by the largest rail radius and bead at each opening.
  let xMax = 0, yMax = 0;
  for (let i = 0; i <= 1000; i++) {
    const { point, rotation, scale } = helix(0, i / 1000);
    const { radius, x } = point(24);
    const c = Math.abs(Math.cos(rotation)), s = Math.abs(Math.sin(rotation));
    xMax = Math.max(xMax, scale * (x * c + radius * s + 12));
    yMax = Math.max(yMax, scale * (x * s + radius * c + 12));
  }
  expect(xMax).toBeLessThan(345);
  expect(yMax).toBeLessThan(250);
});

test("the fork and continuous leading end advance right while fragments grow left from fixed starts", () => {
  let previous = replication(0);
  for (let value = 1; value <= 100; value++) {
    const next = replication(value);
    expect(next.fork).toBeGreaterThan(previous.fork);
    expect(next.leading[0]).toBe(32);
    expect(next.leading[1]).toBeGreaterThan(previous.leading[1]);
    expect(next.leading[1]).toBeLessThan(next.fork);
    for (const [i, [start, end]] of next.fragments.entries()) {
      expect(start).toBeGreaterThan(end);
      expect(start).toBeLessThan(next.edge);
      if (i) expect(end).toBeGreaterThan(next.fragments[i - 1][0]);
      if (previous.fragments[i]) {
        expect(start).toBe(previous.fragments[i][0]);
        expect(end).toBeLessThanOrEqual(previous.fragments[i][1]);
      }
    }
    previous = next;
  }
  expect(previous.fragments.length).toBeGreaterThan(4);
});
