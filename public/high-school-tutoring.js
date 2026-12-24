(() => {
  const byId = id => document.getElementById(id);
  const presets = [[0, 0], [2, -4], [-3, 2]];
  const buttons = [...byId("presets").children];
  const unit = 24;
  let grid = "";
  for (let i = -8; i <= 8; i++) {
    const x = 210 + i * unit;
    const y = 144 - i * unit;
    grid += `<path d="M${x} 0V288 M18 ${y}H402" stroke="${i ? "#30506a" : "#b2cdde"}" stroke-width="${i ? 1 : 1.6}"/>`;
    if (i && i % 2 === 0) {
      grid += `<text x="${x}" y="161">${i}</text>`;
      if (Math.abs(i) < 6) grid += `<text x="193" y="${y + 5}">${i}</text>`;
    }
  }
  byId("plot").innerHTML = `
    <g fill="#bfd6ed" font-size="14">${grid}<text x="411" y="138">x</text><text x="221" y="15">y</text></g>
    <path id="axis" stroke="#ffcc77" stroke-dasharray="5 6"/>
    <path id="curve" fill="none" stroke="#57f3dc" stroke-width="4"/>
    <circle id="vertex" r="7" stroke="#061326" stroke-width="2" fill="#ffcc77"/>`;

  function draw() {
    const h = byId("h").valueAsNumber;
    const k = byId("k").valueAsNumber;
    byId("horizontal").textContent = h;
    byId("vertical").textContent = k;
    const x = 210 + unit * h;
    const y = 144 - unit * k;
    // An exact quadratic Bézier from h−4 to h+4 covers the full visible curve.
    const rise = 16 * unit;
    byId("curve").setAttribute("d", `M${x - 4 * unit} ${y - rise}Q${x} ${y + rise} ${x + 4 * unit} ${y - rise}`);
    byId("axis").setAttribute("d", `M${x} 0V288`);
    byId("vertex").setAttribute("cx", x);
    byId("vertex").setAttribute("cy", y);
    const base = h ? `(x ${h > 0 ? "−" : "+"} ${Math.abs(h)})` : "x";
    byId("formula").textContent = `y = ${base}²` + (k ? ` ${k > 0 ? "+" : "−"} ${Math.abs(k)}` : "");
    const roots = k < 0 ? "Two x-intercepts" : k === 0 ? "One x-intercept" : "No x-intercepts";
    byId("hint").textContent = `Vertex (${h}, ${k}) · ${roots}`;
    byId("desc").textContent = "Upward-opening parabola. " + byId("hint").textContent;
  }
  byId("h").oninput = byId("k").oninput = draw;
  buttons.forEach((button, i) => {
    button.onclick = () => {
      [byId("h").value, byId("k").value] = presets[i];
      draw();
    };
  });
  draw();
})();
