import { useEffect, useRef, useState } from "react";
import { draw, models } from "./molecules";

const motionQuery = "(prefers-reduced-motion: reduce)";
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export default function MoleculeViewer() {
  const canvas = useRef(null);
  const view = useRef({ angle: .36, pitch: .28 });
  const pointer = useRef(null);
  const invalidate = useRef(null);
  const [model, setModel] = useState(models[0]);
  const [running, setRunning] = useState(() => !window.matchMedia(motionQuery).matches);

  useEffect(() => {
    const preference = window.matchMedia(motionQuery);
    const changed = () => setRunning(!preference.matches);
    preference.addEventListener("change", changed);
    return () => preference.removeEventListener("change", changed);
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!window.CanvasRenderingContext2D) return;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    let visible = !window.IntersectionObserver;
    let last = 0, frame = 0, dirty = true;
    const active = () => visible && !document.hidden;
    function tick(time) {
      frame = 0;
      if (!active()) return;
      const spinning = running && !pointer.current;
      if (spinning && time - last > 32) {
        if (last) view.current.angle += Math.min(64, time - last) * .00045;
        last = time;
        dirty = true;
      }
      if (dirty) {
        draw(ctx, model, view.current.angle, view.current.pitch);
        dirty = false;
      }
      if (spinning) frame = requestAnimationFrame(tick);
    }
    function refresh() {
      dirty = true;
      if (!active()) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      } else if (!frame) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const width = Math.round(node.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (width && width !== node.width) {
        node.width = width;
        node.height = Math.floor(width / 1.4);
      }
      refresh();
    }
    invalidate.current = refresh;
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer?.observe(node);
    const size = window.ResizeObserver && new ResizeObserver(resize);
    size?.observe(node);
    // Switching displays or emulated devices can change DPR without a CSS resize.
    let density;
    function watchDensity() {
      density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      density.addEventListener("change", watchDensity, { once: true });
      resize();
    }
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", refresh);
    watchDensity();
    return () => {
      invalidate.current = null;
      observer?.disconnect();
      size?.disconnect();
      density.removeEventListener("change", watchDensity);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", refresh);
      cancelAnimationFrame(frame);
    };
  }, [model, running]);

  function rotate(dx, dy) {
    view.current.angle += dx;
    view.current.pitch += dy;
    invalidate.current?.();
  }
  function release(event) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    invalidate.current?.();
  }
  return (
    <figure className="viewer">
      <div className="tag">Explore in 3D &nbsp; / &nbsp; Drag to rotate</div>
      <canvas ref={canvas} tabIndex={0} id="mol" aria-label={model.name + " model. Drag or use arrow keys to rotate."}
        aria-describedby="caption"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={event => {
          const p = pointer.current;
          if (p?.id !== event.pointerId) return;
          rotate((event.clientX - p.x) * .013, (event.clientY - p.y) * .013);
          p.x = event.clientX;
          p.y = event.clientY;
        }}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onKeyDown={event => {
          const delta = directions[event.key];
          if (!delta) return;
          event.preventDefault();
          setRunning(false);
          rotate(delta[0] * .12, delta[1] * .12);
        }} />
      <figcaption id="caption" aria-live="polite">{model.caption}</figcaption>
      <div id="models">
        {models.map(item => <button key={item.name} aria-pressed={item === model}
          onClick={() => setModel(item)}>{item.name}</button>)}
        <button id="pause" onClick={() => setRunning(value => !value)}>{running ? "Pause" : "Play"}</button>
      </div>
    </figure>
  );
}
