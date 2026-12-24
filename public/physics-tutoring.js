import { atTime, circularSpeed, escapeSpeed, launchRadius, orbitFor } from "./orbit.js";

const byId = id => document.getElementById(id);

// Bake the prototype's ocean, procedural land, clouds and terminator once.
// Changing the orbit only changes where this illuminated disk is drawn.
function earthTexture() {
  const image = document.createElement("canvas");
  image.width = image.height = 600;
  const g = image.getContext("2d");
  g.translate(300, 300);
  g.scale(300, 300);
  g.beginPath();
  g.arc(0, 0, 1, 0, 2 * Math.PI);
  g.fillStyle = "#117dd1";
  g.fill();
  g.clip();
  for (let i = -100; i < 100; i++) {
    for (let j = -100; j < 100; j++) {
      const x = i / 100, y = j / 100;
      if (x * x + y * y >= 1) continue;
      const l = Math.atan2(x, Math.sqrt(1 - x * x - y * y)), h = Math.asin(y);
      const q = Math.sin(8*l+3*h) + Math.cos(9*h-2*l) + .4*Math.sin(19*l+18*h)
        + .25*Math.sin(36*h-33*l) + .18*Math.cos(i*j);
      if (q > .44) {
        g.fillStyle = q > 1.3 ? "#40c8a9" : "#258990";
        g.fillRect(x, y, .014, .014);
      }
      if (Math.sin(34*h+4*Math.sin(4*l)+2*Math.sin(8*h+l*6)) + .5*Math.sin(15*l+8*h) + .35*Math.cos(i*j) > 1.06) {
        g.fillStyle = "#daffff99";
        g.fillRect(x, y, .014, .013);
      }
    }
  }
  const shade = g.createRadialGradient(-.55, -.52, .05, -.55, -.52, 1.53);
  ["#caffff77", "#339dff22", "#021b4ae0", "#02081d"].forEach((color, i) => shade.addColorStop(i / 3, color));
  g.fillStyle = shade;
  g.fill();
  return image;
}

function background(canvas, earth, orbit) {
  const g = canvas.getContext("2d");
  g.setTransform(canvas.width / 660, 0, 0, canvas.height / 400, 0, 0);
  g.clearRect(0, 0, 660, 400);
  for (let i = 1; i < 360; i++) {
    g.fillStyle = `rgba(177,230,255,${.15 + i % 7 * .08})`;
    g.fillRect(i * 137.19 % 660, (Math.sin(i * 73) + 1) * 192 + 8, i % 8 ? 1 : 2, 1.4);
  }
  g.translate(330 + orbit.offset, 200);
  const radius = Math.max(18, orbit.scale / 2);
  const glow = g.createRadialGradient(0, 0, radius * .85, 0, 0, radius * 2.15);
  glow.addColorStop(0, "#00adff99");
  glow.addColorStop(1, "#0464ff00");
  g.fillStyle = glow;
  g.fillRect(-radius * 2.15, -radius * 2.15, radius * 4.3, radius * 4.3);
  g.drawImage(earth, -radius, -radius, 2 * radius, 2 * radius);
  g.beginPath();
  g.arc(0, 0, radius, 0, 2 * Math.PI);
  g.strokeStyle = "#76eaff";
  g.lineWidth = 1.6;
  g.setLineDash([]);
  g.stroke();
  g.setLineDash([3, 6]);
  g.strokeStyle = "#95eee4aa";
  g.lineWidth = 1.7;
  g.beginPath();
  for (const p of orbit.samples) g.lineTo(p.x * orbit.scale / launchRadius, -p.y * orbit.scale / launchRadius);
  g.stroke();
}

function satellite(g) {
  g.fillStyle = "#ffcf71";
  g.shadowColor = "#ffc659";
  g.fillRect(-5, -6, 10, 12);
  for (const k of [-19, 8]) {
    g.fillStyle = "#71d5ff";
    g.fillRect(-6, k, 12, 11);
    g.fillStyle = "#164590";
    g.fillRect(-5, k + 1, 10, 9);
  }
}

function init() {
  const canvas = byId("orbit"), ctx = canvas.getContext("2d");
  if (!ctx) return;
  const slider = byId("v"), play = byId("go"), report = byId("report");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const backdrop = document.createElement("canvas");
  const point = {};
  let earth, orbit, frame, previous, elapsed = 0, dirty = true;
  let playing = !motion.matches, visible = !window.IntersectionObserver;

  function draw() {
    const width = Math.max(660, Math.round(canvas.clientWidth * Math.min(3, window.devicePixelRatio || 1)));
    if (width !== canvas.width || !earth) {
      canvas.width = backdrop.width = width;
      canvas.height = backdrop.height = Math.round(width / 1.65);
      dirty = true;
    }
    if (dirty) {
      if (!earth) earth = earthTexture();
      background(backdrop, earth, orbit);
      dirty = false;
    }
    atTime(orbit, elapsed, point);
    const scale = orbit.scale / launchRadius;
    ctx.setTransform(width / 660, 0, 0, canvas.height / 400, 0, 0);
    ctx.clearRect(0, 0, 660, 400);
    ctx.drawImage(backdrop, 0, 0, 660, 400);
    ctx.save();
    ctx.translate(330 + orbit.offset, 200);
    ctx.beginPath();
    for (let i = 0; i <= point.index; i++) {
      const sample = orbit.samples[i];
      ctx.lineTo(sample.x * scale, -sample.y * scale);
    }
    ctx.lineTo(point.x * scale, -point.y * scale);
    ctx.strokeStyle = "#56ffe1";
    ctx.lineWidth = 2.8;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#33ffcf";
    ctx.stroke();
    ctx.translate(point.x * scale, -point.y * scale);
    ctx.rotate(Math.atan2(-point.vy, point.vx));
    satellite(ctx);
    ctx.restore();
  }

  function buttonLabel() {
    play.textContent = playing ? "Pause" : elapsed >= orbit.duration ? "Replay" : "Play";
  }
  function tick(now) {
    frame = null;
    if (!visible || document.hidden) return;
    if (playing && previous !== undefined) {
      elapsed += Math.min(50, now - previous) * orbit.rate / 1000;
      if (elapsed >= orbit.duration) {
        if (orbit.closed) elapsed %= orbit.duration;
        else {
          elapsed = orbit.duration;
          playing = false;
          buttonLabel();
        }
      }
    }
    previous = now;
    draw();
    if (playing) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    previous = undefined;
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (frame == null) frame = requestAnimationFrame(tick);
  }
  function launch(speed) {
    orbit = orbitFor(speed);
    elapsed = 0;
    dirty = true;
    slider.value = speed;
    const exact = speed === circularSpeed || speed === escapeSpeed;
    const label = speed.toFixed(exact ? 5 : 2) + " km/s";
    byId("val").textContent = label;
    slider.setAttribute("aria-valuetext", label);
    const title = document.createElement("b");
    title.textContent = orbit.escape ? "Escape" : orbit.kind;
    const explanation = {
      Impact: "Too slow to clear Earth. The path meets the surface.",
      Circular: "Gravity bends the path just enough to keep the altitude constant.",
      Elliptical: speed > circularSpeed
        ? "The satellite slows as it climbs and speeds up as it falls back."
        : "The satellite starts at its highest point and speeds up as it falls.",
      Parabolic: "At escape speed, the parabolic path continues beyond the frame.",
      Hyperbolic: "Above escape speed, the hyperbolic path continues beyond the frame.",
    };
    report.replaceChildren(title, " · " + explanation[orbit.kind]);
    buttonLabel();
    refresh();
  }

  slider.disabled = false;
  slider.oninput = () => launch(slider.valueAsNumber);
  play.onclick = () => {
    if (elapsed >= orbit.duration) elapsed = 0;
    playing = !playing;
    buttonLabel();
    refresh();
  };
  for (const [id, speed] of [["fall", 3.8], ["circ", circularSpeed], ["esc", escapeSpeed]]) {
    byId(id).onclick = () => { playing = !motion.matches; launch(speed); };
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  }
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(canvas);
  window.addEventListener("resize", refresh);
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", () => {
    if (motion.matches) playing = false;
    buttonLabel();
    refresh();
  });
  document.querySelector(".readout").hidden = false;
  launch(slider.valueAsNumber);
}

init();
