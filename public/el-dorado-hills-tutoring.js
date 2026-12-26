(() => {
  const byId = id => document.getElementById(id);
  const rise = byId("rise");
  function update() {
    const meters = rise.valueAsNumber;
    const slope = meters / 100;
    const degrees = Math.atan(slope) * 180 / Math.PI;
    // The 100 m horizontal run spans 400 SVG units. Use the same scale vertically.
    const top = 276 - 4 * meters;
    byId("ground").setAttribute("d", `M0 276H56L456 ${top}H600V338H0Z`);
    byId("mesh").setAttribute("d", `M56 276L456 ${top}V276Z`);
    byId("riseLine").setAttribute("d", `M456 276V${top}`);
    byId("trail").setAttribute("d", `M56 276L456 ${top}`);
    byId("summit").setAttribute("transform", `translate(456 ${top})`);
    byId("heightLabel").setAttribute("transform", `translate(522 ${(276 + top) / 2})`);
    byId("heightText").textContent = byId("riseValue").textContent = meters + " m";
    byId("grade").textContent = (100 * slope).toFixed(0) + "%";
    byId("angle").textContent = degrees.toFixed(1) + "°";
    rise.setAttribute("aria-valuetext", meters + " meters");
  }
  rise.addEventListener("input", update);
  update();
  rise.disabled = false;
})();
