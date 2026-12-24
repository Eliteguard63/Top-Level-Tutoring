import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Both experiments are still until the visitor explicitly starts playback.
export default function usePlot(draw, state, values, advance, setState) {
  const canvas = useRef(null);
  const [size, setSize] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    let onScreen = !window.IntersectionObserver;
    const visibility = () => setVisible(onScreen && !document.hidden);
    const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
      onScreen = entries[entries.length - 1].isIntersecting;
      visibility();
    });
    observer?.observe(node);
    visibility();
    document.addEventListener("visibilitychange", visibility);

    function resize() {
      const width = node.clientWidth, height = node.clientHeight;
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      setSize(old => old?.width === width && old.height === height && old.ratio === ratio
        ? old : { width, height, ratio });
    }
    const sizes = window.ResizeObserver && new ResizeObserver(resize);
    sizes?.observe(node);
    window.addEventListener("resize", resize);
    let density;
    function watchDensity() {
      density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      density.addEventListener("change", watchDensity, { once: true });
      resize();
    }
    watchDensity();
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function pauseOnChange() {
      if (preference.matches) setState(s => ({ ...s, playing: false }));
    }
    preference.addEventListener("change", pauseOnChange);
    return () => {
      observer?.disconnect();
      sizes?.disconnect();
      density.removeEventListener("change", watchDensity);
      preference.removeEventListener("change", pauseOnChange);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [setState]);

  useLayoutEffect(() => {
    if (!visible || !size || !window.CanvasRenderingContext2D) return;
    const { width, height } = size;
    // Emulated displays can change DPR without dispatching resize or media events.
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    if (width <= 95 || height <= 274) return;
    const node = canvas.current;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    if (node.width !== Math.round(width * ratio)) node.width = Math.round(width * ratio);
    if (node.height !== Math.round(height * ratio)) node.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height, state, values);
  }, [draw, size, visible, state, values]);

  useEffect(() => {
    if (!visible || !state.playing) return;
    let last, frame;
    function tick(now) {
      if (last !== undefined) {
        const dt = (now - last) / 1000;
        setState(s => s.playing ? advance(s, dt) : s);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [advance, setState, state.playing, visible]);
  return canvas;
}
