import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SubjectExplorer } from "../Landing";
import Viewer from "./Viewer";

let host, root, media;
beforeEach(() => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  media = { matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() };
  window.matchMedia = () => media;
  host = document.createElement("div");
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  jest.restoreAllMocks();
  delete window.matchMedia;
  delete window.IntersectionObserver;
  delete window.CanvasRenderingContext2D;
});

test("switching subjects mounts only the active lab and keeps the study list", async () => {
  const get = s => host.querySelector(s);
  const choose = async n => act(async () => get(".tabs button:nth-child(" + n + ")").click());
  await act(async () => root.render(<StrictMode><SubjectExplorer /></StrictMode>));
  expect(get(".lab-intro").textContent).toContain("fractions");
  expect(get("#fn").options).toHaveLength(4);
  const graph = get("canvas");
  await choose(2);
  expect(host.contains(graph)).toBe(false);
  expect(get(".controls button").textContent).toContain("Play");
  expect(host.querySelectorAll(".seq button")).toHaveLength(21);
  act(() => get(".seq button:nth-child(3)").click());
  expect(get(".divider").textContent).toContain("3 H-bonds");
  const helix = get("canvas");
  await choose(3);
  expect(host.contains(helix)).toBe(false);
  expect(get("#zip")).toBeNull();
  expect(get("#choose").options).toHaveLength(8);
  expect(get("[role=status]").textContent).toContain("104.0°");
  await choose(4);
  expect(get(".lab-intro").textContent).toContain("forces");
  expect(get("#choose")).toBeNull();
  expect(get("#flight")).toBeTruthy();
  expect(host.querySelectorAll("canvas")).toHaveLength(1);
  expect(get("#services summary").textContent).toContain("All subjects");
});

test("Strict Mode schedules one visible loop, cancels it when hidden or removed, and redraws once when paused", () => {
  media.matches = false;
  const frames = new Map();
  let id = 0;
  jest.spyOn(window, "requestAnimationFrame").mockImplementation(fn => {
    frames.set(++id, fn);
    return id;
  });
  jest.spyOn(window, "cancelAnimationFrame").mockImplementation(key => frames.delete(key));
  function tick(t) {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(t));
  }
  window.CanvasRenderingContext2D = class {};
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ setTransform() {}, clearRect() {} });
  jest.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(640);
  jest.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(540);
  const hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(false);
  const observers = new Set();
  window.IntersectionObserver = class {
    constructor(fn) { this.notify = fn; }
    observe() { observers.add(this); }
    disconnect() { observers.delete(this); }
  };
  const draw = jest.fn(() => []);
  act(() => root.render(<StrictMode><Viewer label="test" model={{}} draw={draw} /></StrictMode>));
  expect(observers.size).toBe(1);
  expect(frames.size).toBe(0);
  const show = isIntersecting => [...observers][0].notify([{ isIntersecting }]);
  show(true);
  show(true);
  tick(50);
  expect(draw).toHaveBeenCalledTimes(1);
  expect(frames.size).toBe(1);
  show(false);
  expect(frames.size).toBe(0);
  show(true);
  hidden.mockReturnValue(true);
  document.dispatchEvent(new Event("visibilitychange"));
  expect(frames.size).toBe(0);
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event("visibilitychange"));
  tick(120);
  expect(frames.size).toBe(1);
  act(() => host.querySelector("button").click());
  tick(170);
  expect(frames.size).toBe(0);
  act(() => host.querySelector("canvas").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
  tick(190);
  expect(draw).toHaveBeenCalledTimes(4);
  expect(frames.size).toBe(0);
  act(() => host.querySelector("button").click());
  expect(frames.size).toBe(1);
  act(() => root.render(null));
  expect(observers.size).toBe(0);
  expect(frames.size).toBe(0);
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("resize"));
  expect(frames.size).toBe(0);
  expect(media.removeEventListener).toHaveBeenCalledTimes(4);
});
