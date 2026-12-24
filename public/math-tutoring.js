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

  function exercises() {
    const levels = byId("levels");
    const buttons = [...levels.querySelectorAll("button")];
    const panels = buttons.map(button => byId(button.getAttribute("aria-controls")));
    let choice;
    function show(index) {
      buttons.forEach((button, i) => {
        button.setAttribute("aria-pressed", i === index);
        panels[i].hidden = i !== index;
      });
    }
    buttons.forEach((button, i) => {
      button.onclick = () => {
        choice = panels[i].id;
        show(i);
      };
    });
    show(0);
    levels.hidden = false;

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

    for (const sheet of document.querySelectorAll(".sheet[role=group]")) {
      const answers = sheet.querySelectorAll("button");
      const solution = sheet.querySelector("[data-solution]");
      solution.hidden = true;
      for (const answer of answers) {
        answer.onclick = () => {
          for (const other of answers) other.setAttribute("aria-pressed", other === answer);
          sheet.querySelector("[role=status]").textContent = answer.hasAttribute("data-correct")
            ? "Correct! " + solution.textContent
            : "Try again. " + sheet.querySelector("[data-hint]").textContent;
        };
      }
    }

    // Only an explicit choice goes to the next form. Keep school level out of URLs.
    document.querySelector("#request a").addEventListener("click", () => {
      try {
        sessionStorage.removeItem("math-level");
        if (choice) sessionStorage.setItem("math-level", JSON.stringify({ choice, time: Date.now() }));
      } catch { /* The scheduler is still usable with storage blocked. */ }
    });
  }

  function calculus() {
    const root = byId("calculus-root");
    root.classList.add("pending");
    function load() {
      const script = document.createElement("script");
      script.src = root.dataset.bundle;
      script.onerror = () => { root.textContent = "The graph couldn’t load. Refresh to try again."; };
      document.head.append(script);
    }
    if (!window.IntersectionObserver) return load();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load();
    }, { rootMargin: "240px" });
    observer.observe(root);
  }

  exercises();
  wave();
  calculus();
})();
