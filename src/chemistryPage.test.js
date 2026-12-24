import { pages, renderPage } from "../scripts/pages";
import { business, RATE } from "./business";

const page = pages.find(p => p.slug === "chemistry-tutoring");
const markup = renderPage(page, "/static/js/main.test.js");
const doc = new DOMParser().parseFromString(markup, "text/html");
const find = selector => document.querySelector(selector);
let ctx, observers;

beforeEach(() => {
  document.body.innerHTML = doc.body.innerHTML;
  ctx = {
    beginPath() {}, stroke() {}, fill() {}, moveTo() {}, lineTo() {}, setTransform() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    clearRect: jest.fn(), fillRect: jest.fn(), drawImage: jest.fn(), arc: jest.fn(),
  };
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  window.matchMedia = () => ({ matches: true, addEventListener() {} });
  window.requestAnimationFrame = jest.fn();
  window.cancelAnimationFrame = jest.fn();
  observers = {};
  window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(node) { observers[node.id] = this.callback; }
    disconnect() {}
  };
  sessionStorage.clear();
  jest.isolateModules(() => {
    require("../public/subject-page");
    require("../public/chemistry-tutoring");
  });
});

afterEach(() => {
  document.head.querySelector("script[src]")?.remove();
  delete window.IntersectionObserver;
  jest.restoreAllMocks();
});

test("initial HTML includes all exercises, a canonical, social metadata and a single service", () => {
  const url = "https://www.topleveltutoring.com/chemistry-tutoring";
  expect(doc.title).toContain("Chemistry Tutoring");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1").textContent).toBe("See how chemistry fits together.");
  expect(doc.head.querySelector("meta[name=description]").content).toContain("organic chemistry");
  expect(doc.head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.head.querySelector("meta[property='og:url']").content).toBe(url);
  expect(doc.head.querySelector("meta[property='og:title']").content).toBe(doc.title);
  const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
  expect(schema).toMatchObject({
    "@type": "Service", url, provider: { name: business.name },
    offers: { priceSpecification: { price: business.hourlyRate, unitCode: "HUR" } },
  });
  expect(doc.querySelectorAll("#courses [data-solution]")).toHaveLength(4);
  expect(doc.querySelector("main").textContent).toContain(RATE);
  expect(doc.querySelector("#lab").textContent).toContain("schematic");
  for (const other of pages.filter(p => p !== page)) {
    expect(doc.querySelector('footer a[href="/' + other.slug + '"]')).toBeTruthy();
    expect(renderPage(other, "/main.js")).toContain('href="/chemistry-tutoring"');
  }
  expect(markup.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(markup).not.toMatch(/design-reference|base64|localhost|'Lead'/);
});

test.each([
  ["foundations", "It spreads out", "ions spread"],
  ["high", "2", "four hydrogen atoms"],
  ["advanced", "Forward and reverse rates", "Concentrations stay constant"],
  ["organic", "At an electron pair", "donates a pair"],
])("%s exercise checks every answer and avoids guessing levels from topics", (id, correct, reason) => {
  find('[aria-controls="high"]').click();
  find('[aria-controls="' + id + '"]').click();
  const panel = find(".sample:not([hidden])");
  expect(panel.id).toBe(id);
  const answers = [...panel.querySelectorAll("button")];
  expect(answers.map(a => a.textContent)).toContain(correct);
  for (const button of answers) {
    button.click();
    const feedback = panel.querySelector("[role=status]").textContent;
    expect(feedback).toContain(button.textContent === correct ? "Exactly." : "Try again.");
    expect(feedback).toContain(reason);
  }
  const link = find("#request a");
  link.addEventListener("click", e => e.preventDefault());
  link.click();
  expect(link.getAttribute("href")).toBe("/schedule-session.html?subject=chemistry");
  const saved = JSON.parse(sessionStorage.getItem("chemistry-level"));
  expect(saved?.choice).toBe(id === "high" ? "high" : undefined);
});

test("default course does not carry a stale level and the lab waits for proximity", () => {
  sessionStorage.setItem("chemistry-level", "old");
  find("#request a").addEventListener("click", e => e.preventDefault());
  find("#request a").click();
  expect(sessionStorage.getItem("chemistry-level")).toBeNull();
  observers["chemistry-root"]([{ isIntersecting: false }]);
  expect(find("head script[src]")).toBeNull();
  observers["chemistry-root"]([{ isIntersecting: true }]);
  expect(find("head script[src]").getAttribute("src")).toBe("/static/js/main.test.js");
});

test("polarity explains bent water and linear CO₂ with opposing dipoles", () => {
  for (const id of ["carbon", "water"]) {
    find("#" + id).click();
    expect(find("#" + id).getAttribute("aria-pressed")).toBe("true");
    expect(find(".diagram svg:not([hidden])").textContent).toContain(id === "water" ? "104.5°" : "180° · Net pull = 0");
    expect(find("#polarity [aria-live] p:not([hidden])").textContent)
      .toContain(id === "water" ? "Water is polar" : "nonpolar");
  }
});

test("benzene has six coplanar C–H pairs, a regular hexagon and two π layers", () => {
  observers.ring([{ isIntersecting: true }]);
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  expect(ctx.arc).toHaveBeenCalledTimes(12);
  // Undo the initial pitch to check all twelve projected center positions.
  for (let i = 0; i < 6; i++) {
    const angle = .27 + i * Math.PI / 3;
    for (const [r, size] of [[126, 31], [224, 18]]) {
      expect(ctx.arc.mock.calls.some(([x, y, radius]) => radius === size &&
        Math.abs(x - 345 - r * Math.cos(angle)) < 1e-6 &&
        Math.abs((y - 250) / Math.cos(.77) - r * Math.sin(angle)) < 1e-6)).toBe(true);
    }
  }
  expect(ctx.drawImage).toHaveBeenCalledTimes(384);
  const ys = ctx.drawImage.mock.calls.map(([, , y]) => y + 54 - 250);
  expect(Math.max(...ys)).toBeCloseTo(117 * Math.cos(.77) + 53 * Math.sin(.77), 1);
  expect(Math.min(...ys)).toBeCloseTo(-Math.max(...ys), 5);
  ctx.drawImage.mockClear();
  find("#cloud").click();
  expect(ctx.drawImage).not.toHaveBeenCalled();
  expect(find("#caption").textContent).toContain("equivalent");
  find("#ring").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
  find("#home").click();
  expect(ctx.drawImage).toHaveBeenCalledTimes(384);
  find("#rotate").click();
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  observers.ring([{ isIntersecting: false }]);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  observers.ring([{ isIntersecting: true }]);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(2);
});
