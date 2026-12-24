(() => {
  const byId = id => document.getElementById(id);
  const time = byId("time");
  const end = Number(time.max);
  const halfLife = 2; // minutes
  const k = Math.LN2 / halfLife;
  const concentration = t => 100 * 2 ** (-t / halfLife);
  const x = t => 48 + 356 * t / end;
  const y = c => 233 - 2 * c;

  // The grid and decay curve stay fixed while the tangent moves.
  let grid = "";
  for (let c = 0; c <= 100; c += 25) {
    grid += `<path stroke="#36536e" d="M48 ${y(c)}H404"/>
      <text x="39" y="${y(c) + 5}" text-anchor="end">${c}</text>`;
  }
  for (let t = 0; t <= end; t += halfLife) {
    grid += `<path stroke="#36536e" d="M${x(t)} 25V233"/>
      <text x="${x(t)}" y="252" text-anchor="middle">${t}</text>`;
  }
  byId("grid").insertAdjacentHTML("beforeend", grid);
  const curve = Array.from({ length: 161 }, (_, i) => {
    const t = end * i / 160;
    return `${i ? "L" : "M"}${x(t)} ${y(concentration(t))}`;
  }).join("");
  byId("curve").setAttribute("d", curve);
  byId("area").setAttribute("d", curve + "V233H48Z");

  function draw() {
    const t = time.valueAsNumber;
    const c = concentration(t);
    const loss = k * c;
    // Evaluate the tangent in concentration units before mapping to SVG coordinates.
    const tangent = minute => c - loss * (minute - t);
    byId("tangent").setAttribute("y1", y(tangent(0)));
    byId("tangent").setAttribute("y2", y(tangent(end)));
    byId("point").setAttribute("cx", x(t));
    byId("point").setAttribute("cy", y(c));
    byId("guides").setAttribute("d", `M${x(t)} 233V${y(c)}H48`);
    byId("clock").textContent = `${t} min`;
    byId("conc").textContent = `${c.toFixed(2)} mM`;
    byId("rate").textContent = `${loss.toFixed(2)} mM/min`;
    byId("desc").textContent = `At ${t} min, concentration is ${c.toFixed(2)} millimolar and falling at ${loss.toFixed(2)} millimolar per minute.`;
  }

  time.oninput = draw;
  for (const button of byId("presets").children) {
    button.onclick = () => { time.value = button.value; draw(); };
  }
  draw();
})();
