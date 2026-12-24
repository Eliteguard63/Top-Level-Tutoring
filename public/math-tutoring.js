// Enhance the static examples independently of React and the deferred lab.
(() => {
  const byId = id => document.getElementById(id);

  function wave() {
    const svg = byId("wave");
    const toggle = byId("run");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let playing = !motion.matches;
    let visible = !window.IntersectionObserver;
    let phase = .72;
    let frame, previous;
    const sx = 57.3, sy = 108;
    const y = x => 195 - sy * Math.sin(x);
    byId("sinus").setAttribute("d", Array.from({ length: 601 }, (_, px) =>
      (px ? "L" : "M") + px + " " + y((px - 300) / sx)).join(" "));

    function draw() {
      const x = 2.95 * Math.sin(phase);
      const slope = Math.cos(x);
      // SVG y increases downwards and the two axes use different scales.
      const screenSlope = -sy / sx * slope;
      const dx = 130 / Math.hypot(1, screenSlope);
      const dy = dx * screenSlope;
      byId("marker").setAttribute("transform", `translate(${300 + sx * x} ${y(x)})`);
      byId("tan").setAttribute("d", `M${-dx} ${-dy}L${dx} ${dy}`);
      byId("slope").textContent = "Slope " + slope.toFixed(2);
    }
    function tick(now) {
      if (previous === undefined) previous = now;
      if (now - previous > 32) {
        phase += Math.min(now - previous, 60) * .00034;
        previous = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = undefined;
      toggle.textContent = playing ? "Ⅱ Pause" : "▷ Play";
      toggle.setAttribute("aria-label", toggle.textContent + " sine wave");
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    toggle.hidden = false;
    toggle.onclick = () => { playing = !playing; sync(); };
    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(svg);
    }
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", () => {
      if (motion.matches) playing = false;
      sync();
    });
    draw();
    sync();
  }

  wave();
  const pieces = byId("pieces");
  pieces.disabled = false;
  pieces.oninput = () => {
    const count = pieces.valueAsNumber;
    [...byId("parts").children].forEach((piece, i) => piece.classList.toggle("filled", i < count));
    const comparison = count === 4 ? "= 1/2 · Exactly!" : count < 4 ? "< 1/2 · Add pieces" : "> 1/2 · Remove pieces";
    byId("result").textContent = count + "/8 " + comparison;
    pieces.setAttribute("aria-valuetext", count + " eighths");
  };
  pieces.oninput();
})();
