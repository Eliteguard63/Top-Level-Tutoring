(() => {
  const byId = id => document.getElementById(id);
  const modes = ["water", "carbon"];
  function polarity(selected) {
    for (const id of modes) {
      byId(id).setAttribute("aria-pressed", id === selected);
      byId(id + "-reason").hidden = id !== selected;
      byId(id + "-diagram").toggleAttribute("hidden", id !== selected);
    }
  }
  for (const id of modes) byId(id).onclick = () => polarity(id);
  polarity("water");
  document.querySelector(".modes").hidden = false;

  const canvas = byId("ring");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { sin, cos, PI } = Math;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const caption = byId("caption").textContent;
  let yaw = .27, pitch = .77, cloud = true, playing = !motion.matches;
  let visible = !window.IntersectionObserver;
  let drag, frame, last;

  // All 384 samples use the same falloff. Rasterize it once and retain the
  // individual depth order so atoms still pass in front of the far layer.
  const halo = document.createElement("canvas");
  halo.width = halo.height = 108;
  const brush = halo.getContext("2d");
  const glow = brush.createRadialGradient(54, 54, 0, 54, 54, 54);
  glow.addColorStop(0, "#43ffe52e");
  glow.addColorStop(.48, "#2fbde912");
  glow.addColorStop(1, "#2fbde900");
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 108, 108);

  // Project the planar hexagon and its two schematic π layers into the
  // prototype's 690 × 500 coordinate system. Sort all strokes by depth.
  function paint() {
    ctx.clearRect(0, 0, 690, 500);
    const parts = [];
    function project(angle, radius, height = 0) {
      const x = radius * cos(angle + yaw);
      const y = radius * sin(angle + yaw);
      return [345 + x, 250 + y * cos(pitch) - height * sin(pitch),
        y * sin(pitch) + height * cos(pitch)];
    }
    function add(point, draw) { parts.push([point[2], draw]); }
    function stroke(a, b, width, color) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    function bond(a, b) {
      const mix = t => a.map((v, j) => v + (b[j] - v) * t);
      for (let i = 0; i < 20; i++) {
        const start = mix(i / 20), end = mix((i + 1) / 20);
        add(start, () => {
          stroke(start, end, 12, "#227e93");
          stroke(start, end, 6, "#b3faf4");
        });
      }
    }
    function atom(point, radius, color) {
      add(point, () => {
        const [x, y] = point;
        const sphere = ctx.createRadialGradient(x - radius * .3, y - radius * .45, 0, x, y, radius);
        ["white", color, "#0c3e60", "#071932", color].forEach((c, i) =>
          sphere.addColorStop([0, .29, .73, .92, 1][i], c));
        ctx.fillStyle = sphere;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * PI);
        ctx.fill();
      });
    }
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3;
      const carbon = project(a, 126), hydrogen = project(a, 224);
      bond(carbon, project(a + PI / 3, 126));
      bond(carbon, hydrogen);
      atom(carbon, 31, "#39dcd3");
      atom(hydrogen, 18, "#d0efff");
    }
    for (let i = 0; i < 192; i++) {
      const a = i * PI / 96, point = project(a, 76);
      add(point, () => stroke(point, project(a + PI / 96, 76), 3, "#78fbee"));
      if (!cloud) continue;
      for (const height of [-53, 53]) {
        const layer = project(a, 117, height);
        add(layer, () => ctx.drawImage(halo, layer[0] - 54, layer[1] - 54));
      }
    }
    parts.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  }

  function tick(time) {
    if (last === undefined) last = time;
    if (time - last > 32) {
      yaw += .00032 * Math.min(time - last, 60);
      last = time;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = undefined;
    byId("rotate").textContent = playing ? "Pause" : "Play";
    byId("rotate").setAttribute("aria-label", (playing ? "Pause" : "Play") + " benzene rotation");
    if (!visible || document.hidden) return;
    paint();
    if (playing) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const width = Math.max(690, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)));
    if (canvas.width === width && last !== undefined) return;
    canvas.width = width;
    canvas.height = Math.round(width / 1.38);
    ctx.setTransform(width / 690, 0, 0, canvas.height / 500, 0, 0);
    sync();
  }
  function setCloud(value) {
    cloud = value;
    byId("cloud").setAttribute("aria-pressed", cloud);
    byId("caption").textContent = cloud ? caption :
      "The inner circle represents delocalized bonding. All six carbon–carbon bonds are equivalent.";
    sync();
  }
  byId("rotate").onclick = () => { playing = !playing; sync(); };
  byId("cloud").onclick = () => setCloud(!cloud);
  byId("home").onclick = () => {
    yaw = .27;
    pitch = .77;
    playing = !motion.matches;
    setCloud(true);
  };
  canvas.onpointerdown = e => {
    if (!e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) && !drag.started) return;
    drag.started = true;
    playing = false;
    yaw = drag.yaw + dx * .013;
    pitch = drag.pitch + dy * .013;
    sync();
  };
  canvas.onpointercancel = canvas.onlostpointercapture = canvas.onpointerup = () => { drag = null; };
  canvas.onkeydown = e => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    playing = false;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") pitch += e.key === "ArrowUp" ? .14 : -.14;
    else yaw += e.key === "ArrowRight" ? .14 : -.14;
    sync();
  };
  document.querySelector(".readout").hidden = false;
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", () => { if (motion.matches) playing = false; sync(); });
  resize();
})();
