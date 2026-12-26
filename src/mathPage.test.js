import { pages, renderPage } from "../scripts/pages";
import { business, RATE } from "./business";

const page = pages.find(p => p.slug === "math-tutoring");
const markup = renderPage(page, "/static/js/main.test.js");
const doc = new DOMParser().parseFromString(markup, "text/html");
const find = selector => document.querySelector(selector);
let media, observers;

beforeEach(() => {
  document.body.innerHTML = doc.body.innerHTML;
  media = { matches: true, addEventListener: jest.fn() };
  window.matchMedia = () => media;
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
    require("../public/math-tutoring");
  });
});

afterEach(() => {
  document.head.querySelector("script[src]")?.remove();
  delete window.IntersectionObserver;
});

test("generated HTML is crawlable before enhancement with one canonical and a matching service", () => {
  const url = "https://www.topleveltutoring.com/math-tutoring";
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1").textContent).toBe("Math finally makes sense.");
  expect(doc.title).toContain("Math Tutoring");
  expect(doc.head.querySelector("meta[name=description]").content).toContain("fractions");
  expect(doc.head.querySelectorAll("link[rel=canonical]")).toHaveLength(1);
  expect(doc.head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.head.querySelector("meta[property='og:url']").content).toBe(url);
  expect(doc.head.querySelector("meta[name='twitter:title']").content).toBe(doc.title);
  expect(doc.querySelector("[name=robots]")).toBeNull();
  expect(doc.querySelectorAll("#courses h3")).toHaveLength(4);
  expect(doc.querySelectorAll("#faq details")).toHaveLength(4);
  expect(doc.querySelector("#arie img").alt).toContain(business.founder);
  expect(doc.querySelector("main").textContent).toContain(RATE);
  expect(doc.querySelector('header a[href="/"]')).toBeTruthy();
  for (const link of doc.querySelectorAll('a[href^="#"]')) expect(doc.querySelector(link.hash)).toBeTruthy();
  const schema = JSON.parse(doc.head.querySelector('script[type="application/ld+json"]').textContent);
  expect(schema).toMatchObject({
    "@type": "Service", url, provider: { name: business.name },
    offers: { priceSpecification: { price: business.hourlyRate, unitCode: "HUR" } },
  });
  expect(markup).not.toMatch(/design-reference|base64|localhost|iframe|aggregateRating/);
  expect(markup.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(markup).not.toContain("'Lead'");
});

test("sine tangent and point match the derivative in graph coordinates, including during playback", () => {
  function check() {
    const [cx, cy] = find("#marker").getAttribute("transform").slice(10, -1).split(" ").map(Number);
    const x = (cx - 300) / 57.3;
    expect(cy).toBeCloseTo(195 - 108 * Math.sin(x), 8);
    const [x1, y1, x2, y2] = find("#tan").getAttribute("d").slice(1).split(/[ L]/).map(Number);
    expect(-(y2 - y1) / (x2 - x1) * 57.3 / 108).toBeCloseTo(Math.cos(x), 8);
    expect(find("#slope").textContent).toBe("Slope " + Math.cos(x).toFixed(2));
  }
  observers.wave([{ isIntersecting: true }]);
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  check();
  find("#run").click();
  for (let i = 0; i < 160; i++) {
    requestAnimationFrame.mock.calls[i][0](i * 50);
    if (i % 10 === 0) check();
  }
  find("#run").click();
  expect(find("#run").textContent).toContain("Play");
});

test("defers the shared graph until the lab approaches", () => {
  const script = () => document.head.querySelector("script[src]");
  observers["calculus-root"]([{ isIntersecting: false }]);
  expect(script()).toBeNull();
  observers["calculus-root"]([{ isIntersecting: true }]);
  expect(script().getAttribute("src")).toBe("/static/js/main.test.js");
});

test("an elementary example is displayed without choosing a level and all eighths give feedback", () => {
  const slider = find("#pieces");
  for (let n = 0; n <= 8; n++) {
    slider.value = n;
    slider.dispatchEvent(new Event("input"));
    expect(document.querySelectorAll("#parts .filled")).toHaveLength(n);
    expect(find("#result").textContent).toContain(n === 4 ? "Exactly" : n < 4 ? "Add pieces" : "Remove pieces");
  }
  const link = find("#request a");
  link.addEventListener("click", e => e.preventDefault());
  link.click();
  expect(link.getAttribute("href")).toBe("/schedule-session.html?subject=math");
  expect(sessionStorage.getItem("math-level")).toBeNull();
});

test.each([
  ["middle", String(20 / (8 / 2)), "5 cups"],
  ["high", "2, 3", "Either factor"],
  ["college", "1", "power rule"],
])("%s exercise allows correction and remembers an explicit selection", (level, answer, explanation) => {
  const selector = find(`[aria-controls="${level}"]`);
  selector.click();
  expect(selector.getAttribute("aria-pressed")).toBe("true");
  const panel = find(".sample:not([hidden])");
  expect(panel.id).toBe(level);
  for (const button of panel.querySelectorAll("button")) {
    button.click();
    expect(panel.querySelector("[role=status]").textContent)
      .toContain(button.textContent === answer ? explanation : "Try again");
  }
  const link = find("#request a");
  link.addEventListener("click", e => e.preventDefault());
  link.click();
  expect(JSON.parse(sessionStorage.getItem("math-level")).choice).toBe(level);
});

test("every math request link carries an explicit choice and clears stale selections", () => {
  for (const link of document.querySelectorAll('a[href^="/schedule-session.html"]')) {
    link.addEventListener("click", e => e.preventDefault());
    sessionStorage.setItem("math-level", "stale");
    link.click();
    expect(sessionStorage.getItem("math-level")).toBeNull();
  }
  find('[aria-controls="middle"]').click();
  for (const link of document.querySelectorAll('a[href^="/schedule-session.html"]')) {
    sessionStorage.removeItem("math-level");
    link.click();
    expect(JSON.parse(sessionStorage.getItem("math-level")).choice).toBe("middle");
  }
});
