import { useEffect, useRef, useState } from "react";

const motion = "(prefers-reduced-motion: reduce)";
const initialView = () => ({ angle: 0, tilt: 0, zoom: 1 });
const arrows = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] };

export default function Viewer({ label, model, draw, onSelect, onReset }) {
  const canvas = useRef(null);
  const hits = useRef([]);
  const view = useRef(initialView());
  const drag = useRef(null);
  const refresh = useRef(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia(motion).matches);
  const current = useRef({ draw, model, playing });

  useEffect(() => {
    view.current = initialView();
    drag.current = null;
  }, [label]);

  useEffect(() => {
    current.current = { draw, model, playing };
    refresh.current?.();
  }, [draw, model, playing]);

  useEffect(() => {
    const node = canvas.current;
    const ctx = window.CanvasRenderingContext2D && node.getContext("2d");
    if (!ctx) return;
    let visible = !window.IntersectionObserver;
    let width, height, density;
    let frame = null, last = 0, dirty = true;
    const active = () => visible && !document.hidden && width > 32 && height > 130;

    function tick(time) {
      frame = null;
      if (!active()) return;
      const state = current.current;
      if (dirty || (state.playing && time - last >= 31)) {
        if (last && state.playing) view.current.angle += Math.min(80, time - last) * .00036;
        last = time;
        dirty = false;
        ctx.clearRect(0, 0, width, height);
        hits.current = state.draw(ctx, width, height, view.current, state.model);
      }
      if (state.playing) frame = requestAnimationFrame(tick);
    }

    function invalidate() {
      dirty = true;
      last = 0;
      if (!active()) {
        cancelAnimationFrame(frame);
        frame = null;
      } else if (frame === null) frame = requestAnimationFrame(tick);
    }
    refresh.current = invalidate;

    function resize() {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = node.clientWidth;
      height = node.clientHeight;
      node.width = Math.round(width * ratio);
      node.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      invalidate();
    }
    function watchDensity() {
      density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      density.addEventListener("change", watchDensity, { once: true });
      resize();
    }
    const preference = window.matchMedia(motion);
    const changed = () => setPlaying(!preference.matches);
    preference.addEventListener("change", changed);
    const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      invalidate();
    });
    observer?.observe(node);
    const size = window.ResizeObserver && new ResizeObserver(resize);
    size?.observe(node);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", invalidate);
    watchDensity();
    return () => {
      visible = false;
      refresh.current = null;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      size?.disconnect();
      preference.removeEventListener("change", changed);
      density.removeEventListener("change", watchDensity);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", invalidate);
    };
  }, []);

  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ...view.current };
  }
  function move(e) {
    const p = drag.current;
    if (p?.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) <= 4) return;
    if (!p.moved && e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) return;
    p.moved = true;
    setPlaying(false);
    view.current.angle = p.angle + dx * .012;
    view.current.tilt = p.tilt + dy * .012;
    refresh.current?.();
  }
  function cancel(e) {
    if (drag.current?.id === e.pointerId) drag.current = null;
  }
  function release(e) {
    const p = drag.current;
    cancel(e);
    if (p?.id !== e.pointerId || p.moved) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const distance = hit => Math.hypot(hit.x - e.clientX + rect.left, hit.y - e.clientY + rect.top);
    const hit = hits.current.filter(h => distance(h) <= Math.max(11, h.r))
      .sort((a, b) => model.molecule ? b.z - a.z : distance(a) - distance(b))[0];
    if (hit) onSelect(hit.id);
  }
  function keyboard(e) {
    const delta = arrows[e.key];
    if (!delta) return;
    e.preventDefault();
    setPlaying(false);
    view.current.angle += delta[0];
    view.current.tilt += delta[1];
    refresh.current?.();
  }
  function zoom(by) {
    view.current.zoom = Math.min(2, Math.max(.6, view.current.zoom + by));
    refresh.current?.();
  }
  function reset() {
    view.current = initialView();
    onReset();
    setPlaying(!window.matchMedia(motion).matches);
    refresh.current?.();
  }
  return <figure>
    <canvas ref={canvas} tabIndex={0}
      aria-label={label + ". Drag or use arrow keys to rotate. Select with a tap or use the inspector."}
      onPointerDown={start} onPointerMove={move} onPointerUp={release}
      onPointerCancel={cancel} onLostPointerCapture={cancel} onKeyDown={keyboard} />
    <figcaption className="row top"><b>{label}</b><span>Drag to rotate</span></figcaption>
    <div className="controls">
      <button onClick={() => setPlaying(v => !v)}>{playing ? "Ⅱ Pause" : "▷ Play"}</button>
      <button aria-label="Zoom out" onClick={() => zoom(-.2)}>−</button>
      <button aria-label="Zoom in" onClick={() => zoom(.2)}>+</button>
      <button onClick={reset}>↺ Reset</button>
    </div>
  </figure>;
}
