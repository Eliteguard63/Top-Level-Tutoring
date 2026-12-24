// Model coordinates and projection from the approved STEM prototype.
const methane = [["C", 0, 0, 0]];
for (const x of [-1, 1]) {
  for (const y of [-1, 1]) methane.push(["H", x, y, x * y]);
}

const water = [["O", 0, -.43, 0], ["H", -1.37, .631, 0], ["H", 1.37, .631, 0]];
const ethane = [["C", -.83, 0, 0], ["C", .83, 0, 0]];
for (const side of [-1, 1]) {
  for (let j = 0; j < 3; j++) {
    const a = j * 2 * Math.PI / 3 + (side > 0 ? Math.PI / 3 : 0);
    ethane.push(["H", side * 1.22, 1.1 * Math.cos(a), 1.1 * Math.sin(a)]);
  }
}

export const models = [
  { name: "Methane", caption: "CH₄ · Tetrahedral · 109.5°", atoms: methane,
    bonds: [[0,1], [0,2], [0,3], [0,4]] },
  { name: "Water", caption: "H₂O · Bent · 104.5°", atoms: water, bonds: [[0,1], [0,2]] },
  { name: "Ethane", caption: "C₂H₆ · Staggered conformation", atoms: ethane,
    bonds: [[0,1], [0,2], [0,3], [0,4], [1,5], [1,6], [1,7]] },
];

const colors = {
  H: ["white", "#e6fdff", "#6aabcb", "#244773", "#88e7ff"],
  C: ["#eefbff", "#439aff", "#075ace", "#032454", "#56fffa"],
  O: ["white", "#ff9d88", "#ef473a", "#730b27", "#ffae97"],
};

export function draw(ctx, model, angle, pitch) {
  const { width, height } = ctx.canvas;
  const k = width * .146;
  ctx.clearRect(0, 0, width, height);
  const points = model.atoms.map(([element, x, y, z]) => {
    const u = x * Math.cos(angle) - z * Math.sin(angle);
    const v = x * Math.sin(angle) + z * Math.cos(angle);
    const depth = v * Math.cos(pitch) + y * Math.sin(pitch);
    const scale = k * (1 + depth * .07);
    return {
      x: width / 2 + u * scale,
      y: height / 2 + (y * Math.cos(pitch) - v * Math.sin(pitch)) * scale,
      z: depth, r: scale * (element === "H" ? .30 : .50), element,
    };
  });

  // Sort short bond segments together with the spheres for correct occlusion.
  const shapes = [...points];
  for (const [i, j] of model.bonds) {
    const a = points[i], b = points[j];
    const dx = (b.x - a.x) / 30, dy = (b.y - a.y) / 30;
    for (let n = 0; n < 30; n++) {
      shapes.push({ x: a.x + n * dx, y: a.y + n * dy, dx, dy,
        z: a.z + (b.z - a.z) * (n / 30 + .016) });
    }
  }
  ctx.lineCap = "round";
  for (const { x, y, r, element, dx, dy } of shapes.sort((a, b) => a.z - b.z)) {
    ctx.beginPath();
    if (element) {
      const gradient = ctx.createRadialGradient(x - r * .38, y - r * .51, r * .02, x, y, r);
      [0, .18, .52, .88, 1].forEach((v, i) => gradient.addColorStop(v, colors[element][i]));
      ctx.fillStyle = gradient;
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.lineWidth = k * .13;
      ctx.strokeStyle = "#3b97b7";
      ctx.stroke();
      ctx.lineWidth = k * .062;
      ctx.strokeStyle = "#adfffa";
      ctx.stroke();
    }
  }
}
