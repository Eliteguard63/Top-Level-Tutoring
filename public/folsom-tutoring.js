(() => {
  const depth = document.getElementById("depth");
  const sensor = document.getElementById("sensor");
  function update() {
    const meters = depth.valueAsNumber;
    const pressure = (9.81 * meters).toFixed(1) + " kPa";
    sensor.setAttribute("transform", `translate(0 ${140 + 4 * meters})`);
    document.getElementById("meter").textContent = meters + " m";
    document.getElementById("depthValue").textContent = meters + " m";
    document.getElementById("pressure").value = pressure;
    depth.setAttribute("aria-valuetext", meters + " meters");
  }
  depth.addEventListener("input", update);
  update();
  depth.disabled = false;
})();
