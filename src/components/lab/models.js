export const sequence = "ATGCGATTCCAGTACGTACGA";
export const bases = {
  A: ["Adenine", "#55e9c5", "T"],
  T: ["Thymine", "#ffc66b", "A"],
  G: ["Guanine", "#bb9aff", "C"],
  C: ["Cytosine", "#65c3ff", "G"],
};

export function pairAt(index, opened) {
  const first = sequence[index];
  const second = bases[first][2];
  const closedBonds = first === "G" || first === "C" ? 3 : 2;
  return { first, second, closedBonds, bonds: index < opened ? 0 : closedBonds };
}

// Name, display color and approximate van der Waals radius in Å.
export const elements = {
  H: ["Hydrogen", "#dbeeff", 1.2],
  C: ["Carbon", "#899ab2", 1.7],
  N: ["Nitrogen", "#428cff", 1.55],
  O: ["Oxygen", "#ff615f", 1.52],
};

export function inspectAtom({ atoms, bonds }, index) {
  const neighbors = bonds.filter(([a, b]) => a === index || b === index)
    .map(([a, b]) => a === index ? b : a);
  const label = i => atoms[i][0] + (i + 1);
  if (neighbors.length === 1) return "Bonded to " + label(neighbors[0]);

  // Match the prototype's choice of the first two neighbors in bond order.
  const vector = i => atoms[i].slice(1).map((x, k) => x - atoms[index][k + 1]);
  const [a, b] = neighbors.map(vector);
  const cosine = a.reduce((sum, x, k) => sum + x * b[k], 0) / (Math.hypot(...a) * Math.hypot(...b));
  const degrees = Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
  return [neighbors[0], index, neighbors[1]].map(label).join("–") + " angle ≈ " + degrees.toFixed(1) + "°";
}
