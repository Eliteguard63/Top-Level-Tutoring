import { pages, renderPage } from "../scripts/pages";
import { business, RATE } from "./business";

const page = pages.find(p => p.slug === "biology-tutoring");
const markup = renderPage(page, "/main.test.js");
const doc = new DOMParser().parseFromString(markup, "text/html");
const find = selector => document.querySelector(selector);

beforeEach(() => {
  document.body.innerHTML = doc.body.innerHTML;
  sessionStorage.clear();
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  jest.isolateModules(() => {
    require("../public/subject-page");
    require("../public/biology-tutoring");
  });
});

afterEach(() => jest.restoreAllMocks());

test("the initial Biology document describes the service and lessons before enhancement", () => {
  const url = "https://www.topleveltutoring.com/biology-tutoring";
  expect(doc.title).toContain("Biology Tutoring");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1").textContent).toBe("See how life works.");
  expect(doc.head.querySelector("meta[name=description]").content).toContain("DNA replication");
  expect(doc.head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.head.querySelector("meta[property='og:url']").content).toBe(url);
  expect(doc.head.querySelector("meta[property='og:title']").content).toBe(doc.title);
  expect(JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)).toMatchObject({
    "@type": "Service", url, provider: { name: business.name },
    offers: { priceSpecification: { price: business.hourlyRate, unitCode: "HUR" } },
  });
  expect(doc.querySelectorAll("#courses [data-solution]")).toHaveLength(4);
  expect(doc.querySelector("main").textContent).toContain(RATE);
  expect(doc.querySelector("#lab details").textContent).toContain("Okazaki fragments");
  expect(doc.querySelector("#arie img").getAttribute("src")).toBe("/arie-keuning.jpg");
  for (const other of pages.filter(p => p !== page)) {
    expect(doc.querySelector('footer a[href="/' + other.slug + '"]')).toBeTruthy();
    expect(renderPage(other, "/main.js")).toContain('href="/biology-tutoring"');
  }
  expect(markup.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(markup).not.toMatch(/design-reference|base64|localhost|'Lead'|main.test.js/);
});

function requestLevel() {
  const link = find("#request a");
  link.addEventListener("click", event => event.preventDefault());
  link.click();
  expect(link.getAttribute("href")).toBe("/schedule-session.html?subject=biology");
  return JSON.parse(sessionStorage.getItem("biology-level"))?.choice;
}

test.each([
  ["elementary", "Roots", "Root hairs"],
  ["middle", "Carbon dioxide", "Photosynthesis"],
  ["high", "25%", "Multiply"],
  ["advanced", "Oxygen", "protons"],
])("%s checks all answers and carries only an explicit school level", (id, correct, reason) => {
  expect(requestLevel()).toBeUndefined();
  find('[aria-controls="middle"]').click();
  find('[aria-controls="' + id + '"]').click();
  const panel = find(".sample:not([hidden])");
  expect(panel.id).toBe(id);
  const choices = [...panel.querySelectorAll("button")];
  expect(choices.map(b => b.textContent)).toContain(correct);
  for (const choice of choices) {
    choice.click();
    const feedback = panel.querySelector("[role=status]").textContent;
    expect(feedback).toContain(choice.textContent === correct ? "Exactly." : "Try again.");
    expect(feedback).toContain(reason);
  }
  expect(requestLevel()).toBe(id === "advanced" ? undefined : id);
});

test("the slider reversibly updates the two antiparallel templates and synthesis arrows", () => {
  const step = find("#step");
  const labels = [...document.querySelectorAll("#fork text")].map(t => t.textContent);
  expect(labels.slice(2)).toEqual(["3′", "5′", "5′", "3′"]);
  const original = find("#fork").innerHTML;
  for (const position of [100, 0, 54]) {
    step.value = position;
    step.dispatchEvent(new Event("input"));
    expect(find("#percent").textContent).toBe(position + "%");
    expect(find("#leading").getAttribute("d")).toBe("M32 76H" + (145 + position * 2.85 - 60));
    expect(find("#lagging").getAttribute("d")).toMatch(/^M81 184H/);
  }
  expect(find("#fork").innerHTML).toBe(original);
});

test("3′ to 5′ template builds the independently expected 5′ to 3′ complement", () => {
  const keys = [...find("#keys").children];
  const choose = letter => keys.find(k => k.textContent === letter).click();
  expect(find("#strand").textContent).toBe("ATGCCGTA········");
  for (const [i, letter] of [..."TACGGCAT"].entries()) {
    const before = find("#strand").textContent;
    choose(letter === "A" ? "T" : "A");
    expect(find("#result").textContent).toContain("Try again");
    expect(find("#strand").textContent).toBe(before);
    expect(find("#result").textContent).toContain(i + 1 + " of 8");
    choose(letter);
    expect(find("#result").textContent).toContain("Correct.");
  }
  choose("A");
  expect(find("#result").textContent).toContain("Complete! Your strand reads 5′–TACGGCAT–3′.");
  choose("Reset");
  expect(find("#strand").textContent).toBe("ATGCCGTA········");
  expect(find("#result").textContent).toContain("1 of 8");
});
