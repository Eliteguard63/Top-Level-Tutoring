import { bases, elements, inspectAtom, pairAt, sequence } from "./models";
import { molecules } from "./molecules";

test("the 21 pairs are complementary and only the opened prefix loses its bonds", () => {
  expect(sequence).toBe("ATGCGATTCCAGTACGTACGA");
  for (let opened = 0; opened <= 21; opened++) {
    [...sequence].forEach((first, index) => {
      const [second, closedBonds] = { A: ["T", 2], T: ["A", 2], G: ["C", 3], C: ["G", 3] }[first];
      expect(bases[second][2]).toBe(first);
      expect(pairAt(index, opened)).toEqual({ first, second, closedBonds, bonds: index < opened ? 0 : closedBonds });
    });
  }
});

test.each([
  ["Water", "H2O", 2, "104.0"],
  ["Methane", "CH4", 4, "109.5"],
  ["Ammonia", "NH3", 3, "106.0"],
  ["Ethane", "C2H6", 7, "110.6"],
  ["CO₂", "CO2", 2, "180.0"],
  ["Benzene", "C6H6", 12, "120.0"],
  ["Caffeine", "C8H10N4O2", 25, "109.0"],
  ["Glucose", "C6H12O6", 24, "114.2"],
])("%s has the expected formula, connectivity and initial coordinate angle", (name, formula, count, angle) => {
  const model = molecules[name];
  const { atoms, bonds, initialAtom } = model;
  expect(model.formula).toBe(formula);
  expect(bonds).toHaveLength(count);
  const labels = atoms.map(([e]) => e).sort();
  const expected = formula.match(/[A-Z]\d*/g).flatMap(s => Array(Number(s.slice(1)) || 1).fill(s[0]));
  expect(labels).toEqual(expected.sort());
  const edges = new Set();
  const connected = new Set([0]);
  for (const [a, b, order] of bonds) {
    expect(atoms[a] && atoms[b]).toBeDefined();
    expect(a).not.toBe(b);
    expect([1, 1.5, 2]).toContain(order);
    edges.add([a, b].sort().join("-"));
  }
  expect(edges.size).toBe(count);
  for (const i of connected) {
    for (const [a, b] of bonds) {
      if (a === i) connected.add(b);
      if (b === i) connected.add(a);
    }
  }
  expect(connected.size).toBe(atoms.length);
  atoms.forEach(([element, ...xyz], i) => {
    expect(elements[element]).toBeDefined();
    expect(xyz).toHaveLength(3);
    expect(xyz.every(Number.isFinite)).toBe(true);
    expect(inspectAtom(model, i)).toMatch(/^(Bonded to [A-Z]\d+|.*angle ≈ \d+\.\d°)$/);
  });
  expect(inspectAtom(model, initialAtom)).toContain(angle + "°");
});

test("preserves aromatic and double bonds", () => {
  expect(molecules.Benzene.bonds.filter(b => b[2] === 1.5)).toHaveLength(6);
  expect(molecules.Caffeine.bonds.filter(b => b[2] === 1.5)).toHaveLength(5);
  expect(molecules.Caffeine.bonds.filter(b => b[2] === 2)).toHaveLength(2);
  expect(molecules["CO₂"].bonds).toEqual([[0, 1, 2], [1, 2, 2]]);
});
