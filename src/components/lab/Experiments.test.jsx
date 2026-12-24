import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Experiments from "./Experiments";

let host, root, frames, observers, frameId, hidden;
beforeEach(() => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement("div");
  root = createRoot(host);
  frames = new Map();
  frameId = 0;
  observers = new Set();
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  window.IntersectionObserver = class {
    constructor(fn) { this.notify = fn; }
    observe() { observers.add(this); }
    disconnect() { observers.delete(this); }
  };
  hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(false);
  jest.spyOn(window, "requestAnimationFrame").mockImplementation(fn => {
    frames.set(++frameId, fn);
    return frameId;
  });
  jest.spyOn(window, "cancelAnimationFrame").mockImplementation(id => frames.delete(id));
});

afterEach(() => {
  act(() => root.unmount());
  jest.restoreAllMocks();
  delete window.IntersectionObserver;
  delete window.matchMedia;
});

const get = selector => host.querySelector(selector);
const click = selector => act(() => get(selector).click());
const render = subject => act(() => root.render(<StrictMode><Experiments subject={subject} /></StrictMode>));
const show = isIntersecting => act(() => [...observers][0].notify([{ isIntersecting }]));
function tick(now) {
  expect(frames.size).toBe(1);
  const [fn] = frames.values();
  frames.clear();
  act(() => fn(now));
}
function seek(value) {
  const slider = get("#flight");
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(slider, value);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

test("convergence pauses offscreen, resumes without a jump, stops at zero and resets", () => {
  render("Math");
  expect(observers.size).toBe(1);
  show(true);
  expect(frames.size).toBe(0);
  click(".primary");
  tick(0);
  tick(1500);
  expect(get("#h").value).toBe("0.25");
  show(false);
  expect(frames.size).toBe(0);
  show(true);
  tick(9000);
  expect(get("#h").value).toBe("0.25");
  tick(10500);
  expect(get(".stats").textContent).toContain("Undefined");
  expect(get(".stats").textContent).toContain("0.750");
  expect(frames.size).toBe(0);
  click(".primary");
  expect(frames.size).toBe(1);
  click(".reset");
  expect(get("#h").value).toBe("1");
  expect(frames.size).toBe(0);
});

test("launch, pause, quarter speed, scrubbing, replay and gravity reset", () => {
  render("Physics");
  show(true);
  click(".controls button:nth-child(2)");
  click(".primary");
  tick(0);
  tick(1000);
  expect(get(".timeline").textContent).toContain("0.25 /");
  click(".primary");
  expect(frames.size).toBe(0);
  expect(get(".primary").textContent).toContain("Resume");
  click(".primary");
  tick(4000);
  tick(5000);
  expect(get(".timeline").textContent).toContain("0.50 /");
  seek(500);
  expect(frames.size).toBe(0);
  expect(get(".prompt").textContent).toContain("At the peak");
  seek(1000);
  expect(get(".primary").textContent).toContain("Replay");
  click(".primary");
  expect(get("#flight").value).toBe("0");
  click(".tog button:nth-child(2)");
  expect(get("#gravity").value).toBe("1.62");
  expect(frames.size).toBe(0);
  click(".reset");
  expect(get("#gravity").value).toBe("9.81");
  expect(get(".controls button:nth-child(2)").getAttribute("aria-pressed")).toBe("false");
});

test("hidden documents and subject changes cancel the single live frame and release observers", () => {
  render("Physics");
  show(true);
  click(".primary");
  tick(0);
  hidden.mockReturnValue(true);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(frames.size).toBe(0);
  hidden.mockReturnValue(false);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  tick(6000);
  expect(get("#flight").value).toBe("0");
  render("Math");
  expect(frames.size).toBe(0);
  expect(observers.size).toBe(1);
  show(true);
  click(".primary");
  act(() => root.render(null));
  expect(observers.size).toBe(0);
  expect(frames.size).toBe(0);
});
