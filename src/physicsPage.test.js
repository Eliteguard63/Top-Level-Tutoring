import { pages, renderPage } from "../scripts/pages";
import { business, RATE } from "./business";

const page = pages.find(p => p.slug === "physics-tutoring");
const markup = renderPage(page, "/main.test.js");
const doc = new DOMParser().parseFromString(markup, "text/html");
const find = selector => document.querySelector(selector);
let observers, media;

beforeEach(() => {
  document.body.innerHTML = doc.body.innerHTML;
  sessionStorage.clear();
  observers = {};
  media = { matches: true, addEventListener() {} };
  window.matchMedia = () => media;
  window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(node) { observers[node.id] = this.callback; }
    disconnect() {}
  };
  window.requestAnimationFrame = jest.fn(() => 1);
  window.cancelAnimationFrame = jest.fn();
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({});
  jest.isolateModules(() => {
    require("../public/subject-page");
    require("../public/physics-tutoring");
  });
});

afterEach(() => {
  document.head.querySelector("script[src]")?.remove();
  delete window.IntersectionObserver;
  jest.restoreAllMocks();
});

test("initial HTML describes physics tutoring and links the shared service, other pages and scheduler", () => {
  const url = "https://www.topleveltutoring.com/physics-tutoring";
  expect(doc.title).toContain("Physics Tutoring");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1").textContent).toBe("What keeps a satellite in orbit?");
  expect(doc.head.querySelector("meta[name=description]").content).toContain("mechanics");
  expect(doc.head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.head.querySelector("meta[property='og:url']").content).toBe(url);
  expect(doc.head.querySelector("meta[property='og:title']").content).toBe(doc.title);
  expect(JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)).toMatchObject({
    "@type": "Service", url, provider: { name: business.name },
    offers: { priceSpecification: { price: business.hourlyRate, unitCode: "HUR" } },
  });
  expect(doc.querySelectorAll("#courses [data-solution]")).toHaveLength(4);
  expect(doc.querySelector("main").textContent).toContain(RATE);
  expect(doc.querySelector("#lab").textContent).toContain("air resistance");
  expect(doc.querySelector("#arie img").getAttribute("src")).toBe("/arie-keuning.jpg");
  for (const other of pages.filter(p => p !== page)) {
    expect(doc.querySelector('footer a[href="/' + other.slug + '"]')).toBeTruthy();
    expect(renderPage(other, "/main.js")).toContain('href="/physics-tutoring"');
  }
  expect(markup.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(markup).not.toMatch(/design-reference|base64|localhost|'Lead'/);
});

function requestLevel() {
  const link = find("#request a");
  link.addEventListener("click", event => event.preventDefault());
  link.click();
  expect(link.getAttribute("href")).toBe("/schedule-session.html?subject=physics");
  return JSON.parse(sessionStorage.getItem("physics-level"))?.choice;
}

test.each([
  ["elementary", "Smooth tile", "deforms"],
  ["middle", "Toward the center", "velocity changes direction"],
  ["high", "They tie", "zero vertical velocity"],
  ["advanced", "Divides by √2", "√(GM/r)"],
])("%s gives feedback on every answer and hands off only an explicit level", (id, correct, reason) => {
  expect(requestLevel()).toBeUndefined();
  find('[aria-controls="middle"]').click();
  find('[aria-controls="' + id + '"]').click();
  const panel = find(".sample:not([hidden])");
  expect(panel.id).toBe(id);
  const answers = [...panel.querySelectorAll("button")];
  expect(answers.map(b => b.textContent)).toContain(correct);
  for (const answer of answers) {
    answer.click();
    const feedback = panel.querySelector("[role=status]").textContent;
    expect(feedback).toContain(answer.textContent === correct ? "Exactly." : "Try again.");
    expect(feedback).toContain(reason);
  }
  expect(requestLevel()).toBe(id === "advanced" ? undefined : id);
});

test("uses distinct threshold presets, respects reduced motion and defers the shared projectile lab", () => {
  expect(find("#go").textContent).toBe("Play");
  expect(find("#report b").textContent).toBe("Elliptical");
  find("#fall").click();
  expect(find("#report b").textContent).toBe("Impact");
  find("#circ").click();
  expect(find("#report b").textContent).toBe("Circular");
  expect(find("#val").textContent).toBe("5.59307 km/s");
  find("#esc").click();
  expect(find("#report").textContent).toMatch(/parabolic.*beyond/);
  expect(find("#val").textContent).toBe("7.90979 km/s");
  find("#v").value = 7.91;
  find("#v").dispatchEvent(new Event("input"));
  expect(find("#report").textContent).toMatch(/hyperbolic.*beyond/);
  expect(find("#go").textContent).toBe("Play");
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  observers.orbit([{ isIntersecting: true }]);
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  observers.orbit([{ isIntersecting: false }]);
  expect(cancelAnimationFrame).toHaveBeenLastCalledWith(1);
  observers["physics-root"]([{ isIntersecting: false }]);
  expect(find("head script[src]")).toBeNull();
  expect(find("#physics-root").dataset.subject).toBe("Physics");
  observers["physics-root"]([{ isIntersecting: true }]);
  expect(find("head script[src]").getAttribute("src")).toBe("/main.test.js");
});
