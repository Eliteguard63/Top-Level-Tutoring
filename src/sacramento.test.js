import { pages, renderPage } from "../scripts/pages";
import { business, levels, RATE } from "./business";

const get = id => document.getElementById(id);
const names = ["Sacramento", "Folsom", "El Dorado Hills", "Roseville", "Rocklin", "Granite Bay",
  "Orangevale", "Fair Oaks", "Citrus Heights", "Rancho Cordova", "Elk Grove", "Carmichael",
  "West Sacramento", "Antelope", "Gold River", "Lincoln", "Loomis", "Cameron Park",
  "Shingle Springs", "Placerville"].sort();
const page = pages.find(item => item.slug === "sacramento-tutoring");
const html = renderPage(page);
const doc = new DOMParser().parseFromString(html, "text/html");
const pin = name => document.querySelector(`[data-name="${name}"]`);
let visibility, preference;

function change(id, value) {
  get(id).value = value;
  get(id).dispatchEvent(new Event(get(id).tagName === "SELECT" ? "change" : "input"));
}

beforeEach(() => {
  jest.useFakeTimers();
  document.body.innerHTML = doc.body.innerHTML;
  window.fetch = jest.fn();
  window.fbq = jest.fn();
  window.IntersectionObserver = class {
    constructor(callback) { visibility = isIntersecting => callback([{ isIntersecting }]); }
    observe() {}
  };
  window.matchMedia = () => ({
    matches: true, addEventListener: (_, callback) => { preference = callback; },
  });
  jest.isolateModules(() => {
    require("../public/inquiry");
    require("../public/sacramento-tutoring");
  });
});

afterEach(() => {
  jest.useRealTimers();
  delete window.IntersectionObserver;
  delete window.fetch;
  delete window.fbq;
});

test("regional page describes all communities in static, self-canonical HTML", () => {
  const url = "https://www.topleveltutoring.com/sacramento-tutoring";
  expect(doc.head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(doc.head.querySelector("meta[property='og:url']").content).toBe(url);
  expect(doc.head.querySelector("meta[name=description]").content).toContain("Greater Sacramento");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1").textContent).toBe("Local expertise. Greater possibilities.");
  expect(doc.querySelector("main").textContent).toContain(RATE);
  expect(doc.querySelector("form")).toBeNull();
  expect(doc.querySelector("#schedule-contact a[href^='tel:']")).toBeTruthy();
  expect(doc.querySelectorAll(".pin")).toHaveLength(20);
  expect([...doc.querySelectorAll("#town option")].slice(1, -1).map(o => o.textContent)).toEqual(names);
  expect(doc.querySelector("image").getAttribute("href")).toBe("/sacramento-terrain.png");
  expect(doc.querySelector(".credits").textContent).toMatch(/Geological Survey/);
  expect(doc.querySelector('.credits a[href*="Water"]').href.length).toBeLessThan(150);
  expect(doc.querySelector('footer a[href="/math-tutoring"]')).toBeTruthy();
  const math = renderPage(pages.find(item => item.slug === "math-tutoring"), "/bundle.js");
  expect(math).toContain('href="/sacramento-tutoring"');
  const schema = JSON.parse(doc.head.querySelector('script[type="application/ld+json"]').textContent);
  expect(schema).toMatchObject({
    "@type": "Service", url, provider: { name: business.name },
    areaServed: ["Greater Sacramento", ...names],
    offers: { priceSpecification: { price: business.hourlyRate, unitCode: "HUR" } },
  });
  expect(html).not.toMatch(/design-reference|base64|local preview|demo|practice inquiry|aggregateRating|streetAddress/i);
  expect(html.match(/fbq\('track', 'PageView'\)/g)).toHaveLength(1);
  expect(html).toContain("'autoConfig', false");
});

test.each(names)("marker and list select %s and populate the inquiry", name => {
  const marker = pin(name);
  expect(marker.getAttribute("aria-label")).toBe(name);
  marker.dispatchEvent(new MouseEvent("click"));
  expect(get("town").value).toBe(name);
  expect(get("city").value).toBe(name);
  expect(get("heading").textContent).toContain(name);
  change("town", "");
  expect(get("city").value).toBe("");
  expect(marker.getAttribute("aria-pressed")).toBe("false");
  change("town", name);
  expect(marker.getAttribute("aria-pressed")).toBe("true");
  expect(document.querySelectorAll(".pin.active")).toHaveLength(1);
  expect(new FormData(document.forms[0]).get("community")).toBe(name);
  expect(window.fbq).not.toHaveBeenCalled();
});

test("keyboard, another community and manual entry stay in sync", () => {
  for (const [name, key] of [["Lincoln", "Enter"], ["Rocklin", " "]]) {
    pin(name).dispatchEvent(new KeyboardEvent("keydown", { key }));
    expect(get("city").value).toBe(name);
  }
  change("town", "Another community");
  expect(document.activeElement).toBe(get("city"));
  change("city", "Unlisted town");
  expect(document.querySelector(".pin.active")).toBeNull();
  expect(get("town").value).toBe("Another community");
  change("city", "folsom");
  expect(get("town").value).toBe("Folsom");
  change("city", "");
  expect(get("town").value).toBe("");
});

test("motion preference, explicit pause and visibility gate the glow", () => {
  const still = () => document.querySelector(".map").classList.contains("still");
  visibility(true);
  expect(still()).toBe(true);
  get("pause").click();
  expect(still()).toBe(false);
  visibility(false);
  expect(still()).toBe(true);
  visibility(true);
  expect(still()).toBe(false);
  preference({ matches: true });
  expect(still()).toBe(true);
  get("pause").click();
  get("pause").click();
  visibility(false);
  visibility(true);
  expect(still()).toBe(true);
});

test("only explicit subject choices populate the form and remain editable", () => {
  expect(get("sub").value).toBe("Help me decide");
  for (const button of get("tabs").children) {
    button.click();
    expect(get("sub").value).toBe(button.textContent);
    const activeLink = document.querySelector(".subject-link:not([hidden])");
    if (button.textContent === "Physics") expect(activeLink).toBeNull();
    else expect(activeLink.getAttribute("href")).toBe("/" + button.textContent.toLowerCase() + "-tutoring");
    expect(get(button.getAttribute("aria-controls")).hidden).toBe(false);
    expect(button.getAttribute("aria-pressed")).toBe("true");
  }
  change("sub", "Chemistry");
  expect(get("chemistry").hidden).toBe(false);
});

test.each(levels.flatMap(level => business.formats.map(format => [level.label, format, !!level.guardian])))(
  "guarded retry, duplicate lock and success-only Lead for %s / %s", async (level, format, guardian) => {
    const form = document.forms[0];
    const checkbox = form.elements.namedItem("guardianConfirmed");
    const submit = form.querySelector("[type=submit]");
    get("go").click();
    expect(get("contact-details").hidden).toBe(true);
    change("level", level);
    change("format", format);
    get("tabs").children[1].click();
    if (guardian) change("town", "Lincoln");
    get("go").click();
    expect(get("contact-details").hidden).toBe(false);
    expect(checkbox.required).toBe(guardian);
    expect(checkbox.disabled).toBe(!guardian);
    expect(document.activeElement).toBe(guardian ? checkbox : get("name"));
    change("name", "Test");
    change("email", "test@example.invalid");
    change("phone", "0000000000");
    change("message", "Mock inquiry");
    if (guardian) {
      submit.click();
      expect(window.fetch).not.toHaveBeenCalled();
      checkbox.click();
      change("city", " Unlisted town ");
    }
    const success = { ok: true, json: async () => ({ ok: true }) };
    window.fetch.mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ ok: false, status: 500 }).mockResolvedValueOnce(success);
    for (let i = 0; i < 3; i++) {
      submit.click();
      submit.click();
      expect(window.fetch).toHaveBeenCalledTimes(i + 1);
      const data = window.fetch.mock.calls[i][1].body;
      expect(data.get("community")).toBe(guardian ? "Unlisted town" : null);
      expect(data.get("level")).toBe(level);
      expect(data.get("subject")).toBe("Biology");
      expect(data.get("tutoringFormat")).toBe(format);
      expect(data.has("guardianConfirmed")).toBe(guardian);
      if (guardian) expect(data.get("contactRole")).toBe("Parent or guardian");
      // Let the mocked network and JSON promises settle without running the redirect timer.
      await new Promise(resolve => jest.requireActual("timers").setImmediate(resolve));
      if (i < 2) {
        expect(window.fbq).not.toHaveBeenCalled();
        expect(document.activeElement.getAttribute("role")).toBe("alert");
        expect(get("message").value).toBe("Mock inquiry");
        expect(submit.disabled).toBe(false);
      }
    }
    expect(window.fbq.mock.calls).toEqual([["track", "Lead", { source: "Schedule Page" }]]);
    expect(submit.disabled).toBe(true);
  }
);
