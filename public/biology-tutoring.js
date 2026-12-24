import { beads, complement, helix, replication } from "./biology-models.js";

const byId = id => document.getElementById(id);

function dnaViewer() {
  const canvas = byId("ring");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const closedCaption = byId("caption").textContent;
  const sprites = new Map();
  let playing = !motion.matches, visible = !window.IntersectionObserver;
  let angle = .4, opening = 0, target = 0;
  let frame, last, drag;

  // Reuse the small set of shaded beads across all 2,000+ samples per frame.
  function sprite(radius, color) {
    const key = color + radius;
    if (sprites.has(key)) return sprites.get(key);
    const image = document.createElement("canvas");
    image.width = image.height = Math.ceil(4 * radius);
    const g = image.getContext("2d");
    const r = image.width / 2;
    const shade = g.createRadialGradient(r * .68, r * .64, 0, r, r, r);
    shade.addColorStop(0, radius === 12 ? "white" : color);
    shade.addColorStop(.53, color);
    shade.addColorStop(1, "#073558");
    g.fillStyle = shade;
    g.beginPath();
    g.arc(r, r, r, 0, 2 * Math.PI);
    g.fill();
    sprites.set(key, image);
    return image;
  }

  function paint() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    if (!width) return;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width / 1.38);
    }
    const model = helix(angle, opening);
    ctx.setTransform(width / 690, 0, 0, canvas.height / 500, 0, 0);
    ctx.clearRect(0, 0, 690, 500);
    ctx.translate(345, 250);
    ctx.rotate(model.rotation);
    ctx.scale(model.scale, model.scale);
    for (const [x, y, z, radius, color] of beads(model)) {
      ctx.globalAlpha = Math.min(1, .78 + z / 420);
      ctx.drawImage(sprite(radius, color), x - radius, y - radius, 2 * radius, 2 * radius);
    }
    ctx.globalAlpha = 1;
  }

  function draw(time) {
    frame = null;
    if (!visible || document.hidden) return;
    const elapsed = last === undefined ? 0 : time - last;
    if (last === undefined || elapsed >= 31) {
      const dt = Math.min(50, elapsed);
      if (playing) angle += dt * .00055;
      const delta = target - opening;
      opening = motion.matches ? target : opening + Math.sign(delta) * Math.min(Math.abs(delta), dt / 1800);
      last = time;
      paint();
    }
    if (playing || opening !== target) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    last = undefined;
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (frame == null) frame = requestAnimationFrame(draw);
  }
  function sync() {
    byId("play").textContent = playing ? "Pause" : "Play";
    byId("play").setAttribute("aria-label", (playing ? "Pause" : "Play") + " DNA rotation");
    byId("zip").textContent = target ? "Rezip DNA" : "Unzip DNA";
    const message = target
      ? "Hydrogen bonds break at the fork. Each base stays attached to its own sugar-phosphate backbone."
      : closedCaption;
    if (byId("caption").textContent !== message) byId("caption").textContent = message;
    refresh();
  }

  byId("zip").onclick = () => {
    if (opening === 0 || opening === 1) angle = Math.atan2(Math.sin(angle), Math.cos(angle));
    target = 1 - target;
    sync();
  };
  byId("play").onclick = () => { playing = !playing; sync(); };
  byId("reset").onclick = () => {
    angle = .4;
    target = opening = 0;
    playing = !motion.matches;
    sync();
  };
  canvas.onpointerdown = e => {
    if (!e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, angle };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (!drag.started && e.pointerType === "touch" && Math.abs(dx) <= Math.abs(e.clientY - drag.y)) return;
    drag.started = true;
    angle = drag.angle + dx * .015;
    playing = false;
    sync();
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = () => { drag = null; };
  canvas.onkeydown = e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    angle += e.key === "ArrowLeft" ? -.18 : .18;
    playing = false;
    sync();
  };
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  }
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("resize", refresh);
  motion.addEventListener("change", () => { if (motion.matches) playing = false; sync(); });
  document.querySelector(".readout").hidden = false;
  sync();
}

function forkDiagram() {
  const step = byId("step");
  function update() {
    const value = step.valueAsNumber;
    const { fork, edge, leading, fragments } = replication(value);
    const rungs = [], tips = [];
    function arrow([from, to], y) {
      const tip = Math.sign(from - to) * Math.min(8, Math.abs(from - to));
      tips.push(`M${to + tip} ${y - Math.abs(tip) * .875} L${to} ${y} l${tip} ${Math.abs(tip) * .875}`);
      return `M${from} ${y}H${to}`;
    }
    for (let i = 40; i < 490; i += 13) {
      if (i > fork) rungs.push(`M${i} 117v26`);
      if (i < edge) rungs.push(`M${i} 50v26`);
      if (fragments.some(([right, left]) => i >= left && i <= right)) rungs.push(`M${i} 184v26`);
    }
    byId("rungs").setAttribute("d", rungs.join(" "));
    byId("templates").setAttribute("d",
      `M32 50 H${edge} L${fork} 117H490 M32 210 H${edge} L${fork} 143H490`);
    byId("leading").setAttribute("d", arrow(leading, 76));
    byId("lagging").setAttribute("d", fragments.map(pair => arrow(pair, 184)).join(" "));
    byId("tips").setAttribute("d", tips.join(" "));
    byId("percent").textContent = value + "%";
    step.setAttribute("aria-valuetext", value + "%");
  }
  step.disabled = false;
  step.oninput = update;
  update();
}

function pairing() {
  const strand = byId("strand");
  const template = strand.textContent.trim();
  let answer = "";
  const buttons = [...byId("keys").querySelectorAll("button")];
  function show(feedback) {
    const done = answer.length === template.length;
    strand.replaceChildren(...[...template + answer.padEnd(template.length, "·")].map((base, i) => {
      const cell = document.createElement("span");
      cell.textContent = base;
      if (!done && i % template.length === answer.length) cell.className = "current";
      return cell;
    }));
    byId("result").textContent = feedback + (done
      ? `Complete! Your strand reads 5′–${answer}–3′.`
      : `${answer.length + 1} of ${template.length} · Which base pairs with ${template[answer.length]}?`);
    for (const button of buttons) {
      if (button.textContent !== "Reset") button.setAttribute("aria-disabled", done);
    }
  }
  for (const button of buttons) {
    button.onclick = () => {
      const base = button.textContent;
      if (base === "Reset") {
        answer = "";
        show("");
      } else if (answer.length < template.length) {
        const correct = complement[template[answer.length]] === base;
        if (correct) answer += base;
        show(correct ? "Correct. " : "Try again. ");
      }
    };
  }
  byId("keys").hidden = false;
  show("");
}

forkDiagram();
pairing();
dnaViewer();
