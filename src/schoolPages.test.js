import { pages, renderPage } from "../scripts/pages";
import { levels, RATE } from "./business";

const schools = pages.filter(page => page.school);
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const answers = {
  elementary: ["3", "12", "9"],
  middle: ["$10", "3 g/cm³", "2"],
  high: ["(3, 2)", "2 mol", "3 m/s²"],
  college: ["14 m/s", "Oxygen lone pair", "Out of the cell"],
};

function openSchool(school) {
  const page = schools.find(item => item.school === school);
  const html = renderPage(page);
  document.body.innerHTML = new DOMParser().parseFromString(html, "text/html").body.innerHTML;
  document.body.dataset.school = school;
  jest.isolateModules(() => {
    require("../public/subject-page");
    if (school === "elementary") require("../public/elementary-tutoring");
    if (school === "middle") require("../public/middle-school-tutoring");
    if (school === "high") require("../public/high-school-tutoring");
    if (school === "college") require("../public/college-tutoring");
  });
}

afterEach(() => {
  delete document.body.dataset.school;
  sessionStorage.clear();
});

test.each(schools)("$slug serves static exercises, metadata and one shared founder photo", page => {
  const html = renderPage(page);
  const doc = new DOMParser().parseFromString(html, "text/html");
  const url = "https://www.topleveltutoring.com/" + page.slug;
  expect(levels.some(level => level.page === "/" + page.slug)).toBe(true);
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.querySelector('meta[property="og:url"]').content).toBe(url);
  const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
  expect(schema.url).toBe(url);
  expect(schema.audience.audienceType).toBe(page.audience);
  expect(schema.offers.priceSpecification.price).toBe(50);
  expect(doc.querySelectorAll("[data-solution]")).toHaveLength(3);
  expect(doc.querySelector("#arie img").getAttribute("src")).toBe("/arie-keuning.jpg");
  expect(html).not.toMatch(/base64|design-reference|undefined|\{\{/);
  expect(html).toContain(RATE);
  expect(html.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(html).not.toContain("'Lead'");
  for (const other of pages.filter(p => p.subject)) {
    const subject = new DOMParser().parseFromString(renderPage(other, "/main.js"), "text/html");
    if (subject.getElementById(page.school)) {
      expect(subject.querySelector(`#${page.school} a[href="/${page.slug}"]`)).toBeTruthy();
    }
    if (page.school === "college") {
      expect(subject.querySelector('.sample a[href="/college-tutoring"]')).toBeTruthy();
    }
  }
});

test.each(schools)("$slug practice, initial selection and session links", ({ school }) => {
  openSchool(school);
  const buttons = all("#levels button");
  expect(buttons[school === "elementary" ? 1 : 0].getAttribute("aria-pressed")).toBe("true");
  const handoff = link => {
    expect(link.getAttribute("href")).toBe("/schedule-session.html?from=school");
    link.addEventListener("click", event => event.preventDefault());
    link.click();
    return JSON.parse(sessionStorage.getItem("school-level"));
  };
  for (const link of all('a[href*="schedule-session"]')) {
    expect(handoff(link)).toMatchObject({ choice: school, course: school === "elementary" ? "math" : null });
  }
  buttons.forEach((button, i) => {
    button.click();
    const panel = find(".sample:not([hidden])");
    expect(panel.id).toBe(button.getAttribute("aria-controls"));
    const feedback = panel.querySelector("[role=status]");
    for (const option of panel.querySelectorAll("button")) {
      option.click();
      expect(feedback.textContent).toMatch(option.textContent === answers[school][i] ? /^Yes!/ : /^Try again/);
    }
    if (school === "high") expect(handoff(find("#request a")).course).toBe(["math", "chemistry", "physics"][i]);
    if (school === "college") expect(handoff(find("#request a")).course).toBe(["math", "chemistry", "biology"][i]);
  });
});

test("all cookie cuts reach exactly half and stop at both ends", () => {
  openSchool("elementary");
  for (const button of all("#cuts button")) {
    button.click();
    const n = Number(button.value);
    expect(all("#slices > g")).toHaveLength(n);
    find("#less").click();
    expect(find("#less").disabled).toBe(true);
    for (let i = 1; i <= n; i++) {
      find("#more").click();
      expect(find("#hint").textContent.includes("Exactly half")).toBe(i === n / 2);
    }
    expect(find("#more").disabled).toBe(true);
  }
});

function move(id, value) {
  find(id).value = value;
  find(id).dispatchEvent(new Event("input"));
}

test("college tangent touches the selected point with slope −k[A] at all 33 times", () => {
  openSchool("college");
  const line = find("#tangent");
  for (let t = 0; t <= 8; t += 0.25) {
    move("#time", t);
    const concentration = 100 * Math.exp(-Math.log(2) * t / 2);
    const loss = concentration * Math.log(2) / 2;
    const x = +find("#point").getAttribute("cx");
    const y = +find("#point").getAttribute("cy");
    const slope = (line.getAttribute("y2") - line.getAttribute("y1")) /
      (line.getAttribute("x2") - line.getAttribute("x1"));
    expect(x).toBeCloseTo(48 + t * 44.5, 8);
    expect(y).toBeCloseTo(233 - 2 * concentration, 8);
    expect(+line.getAttribute("y1") + slope * (x - 48)).toBeCloseTo(y, 8);
    expect(-slope * 44.5 / 2).toBeCloseTo(-loss, 8);
    expect(find("#conc").textContent).toBe(concentration.toFixed(2) + " mM");
    expect(find("#rate").textContent).toBe(loss.toFixed(2) + " mM/min");
  }
  all("#presets button").forEach((button, i) => {
    button.click();
    expect(find("#time").valueAsNumber).toBe(i * 2);
    expect(find("#conc").textContent).toBe(["100.00 mM", "50.00 mM", "25.00 mM"][i]);
  });
});

test("balance and inequality direction for every whole block weight", () => {
  openSchool("middle");
  all("#presets button").forEach((button, i) => {
    button.click();
    const solution = [4, 6, 8][i];
    for (let x = 0; x <= 10; x++) {
      move("#x", x);
      expect(find("#hint").textContent).toContain(x === solution ? "Balanced!" : x < solution ? "Increase" : "Decrease");
    }
  });
});

test("parabola vertex and real intercept count over the full slider range", () => {
  openSchool("high");
  for (let h = -4; h <= 4; h++) {
    move("#h", h);
    for (let k = -4; k <= 4; k++) {
      move("#k", k);
      expect(+find("#vertex").getAttribute("cx")).toBe(210 + 24 * h);
      expect(+find("#vertex").getAttribute("cy")).toBe(144 - 24 * k);
      expect(find("#hint").textContent).toContain(k < 0 ? "Two x-" : k === 0 ? "One x-" : "No x-");
    }
  }
});
