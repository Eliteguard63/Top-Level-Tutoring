import { readFileSync } from "fs";
import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { pages, renderPage } from "../scripts/pages";
import ParentFlow from "./components/ParentFlow";
import StudentFlow from "./components/StudentFlow";
import { business, levels, RATE } from "./business";

jest.mock("./components/GoogleReviews", () => () => null);
jest.mock("./components/useGoogleReviews", () => () => ({ data: null, loading: false }));
jest.mock("framer-motion", () => ({
  ...jest.requireActual("framer-motion"),
  AnimatePresence: ({ children }) => children,
}));

const html = page => readFileSync("public/" + page + ".html", "utf8");
const find = selector => document.querySelector(selector);
let root;

beforeEach(() => {
  jest.useFakeTimers();
  window.IS_REACT_ACT_ENVIRONMENT = true;
  window.fetch = jest.fn();
  window.fbq = jest.fn();
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  // Keep the explorer offscreen during isolated form and tracking tests.
  window.IntersectionObserver = class { observe() {} disconnect() {} };
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(find("#root"));
  localStorage.clear();
  sessionStorage.clear();
  jest.isolateModules(() => require("../public/inquiry"));
});

afterEach(() => {
  act(() => root.unmount());
  delete window.IntersectionObserver;
  delete window.websiteCampaign;
  jest.useRealTimers();
});

test.each(["index", "schedule-session", "thank-you"])("%s fires one initial PageView and no Lead", page => {
  const doc = new DOMParser().parseFromString(html(page), "text/html");
  // Only inline scripts, with fbq already mocked so the Pixel loader exits.
  doc.querySelectorAll("script:not([src]):not([type='application/ld+json'])").forEach(script => {
    new Function(script.textContent)();
  });
  window.dispatchEvent(new Event("DOMContentLoaded"));
  if (page !== "thank-you") expect(doc.querySelector('script[src="/inquiry.js"]')).toBeTruthy();
  if (page === "index") act(() => root.render(<StrictMode><App /></StrictMode>));
  expect(window.fbq.mock.calls[0]).toEqual(["set", "autoConfig", false, "1485887896012392"]);
  expect(window.fbq.mock.calls.filter(([type]) => type === "track")).toEqual([["track", "PageView"]]);
});

test("section links do not duplicate PageViews and questionnaire transitions count once", () => {
  const scroll = jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  act(() => root.render(<App />));
  function visit(hash) {
    const oldURL = window.location.href;
    window.history.replaceState(null, "", "/" + hash);
    act(() => window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL })));
  }
  visit("#request");
  visit("#subjects");
  expect(window.fbq).not.toHaveBeenCalled();
  // Both questionnaires must be ready immediately, even without a second download.
  visit("#student");
  expect(find("h1").textContent).toContain("students");
  clickStep();
  visit("#parent");
  expect(find("h1").textContent).toContain("parents and guardians");
  visit("");
  scroll.mockRestore();
  expect(window.fbq.mock.calls).toEqual(Array(3).fill(["track", "PageView"]));
});

function clickStep(index = 0) {
  act(() => document.querySelectorAll("button")[index].click());
}

function selectOption(input, value) {
  act(() => {
    input.value = value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function fillContact(form) {
  act(() => {
    for (const input of form.querySelectorAll("input[required]:not([type=checkbox]), textarea[required]")) {
      const value = input.type === "email" ? "test@example.com" : "1234567890";
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
}

function openForm(path, index = path === "student" ? 2 : 3, goal = path === "student" ? 1 : 2) {
  if (path === "schedule") {
    const doc = new DOMParser().parseFromString(html("schedule-session"), "text/html");
    expect(doc.body.textContent).toContain(RATE);
    document.body.append(doc.querySelector("#schedule-contact"), doc.querySelector("#schedule-template"));
    jest.isolateModules(() => require("../public/inquiry"));
  } else if (path === "contact") {
    act(() => root.render(<App />));
  } else {
    act(() => root.render(path === "student" ? <StudentFlow /> : <ParentFlow />));
    clickStep();
    clickStep(index);
    clickStep(goal);
    const previous = find("h1").textContent;
    clickStep();
    clickStep(1);
    expect(find("h1").textContent).toBe(previous);
    clickStep();
    clickStep();
  }
  const form = find("form");
  if (path === "schedule" || path === "contact") {
    selectOption(form.elements.namedItem("level"), levels[index].label);
  }
  if (path === "contact") {
    expect(find("#contact-details").hidden).toBe(true);
    act(() => find('[aria-controls="contact-details"]').click());
    expect(find("#contact-details").hidden).toBe(false);
    expect(window.fetch).not.toHaveBeenCalled();
  }
  return form;
}

test.each([
  ["student", "Online"], ["parent", "In-person"],
  ["contact", "Either / No preference"], ["schedule", "Online"],
])("%s preserves input, retries and tracks only one confirmed submission", async (path, format) => {
  const form = openForm(path);
  const selector = form.elements.namedItem("tutoringFormat");
  const button = form.querySelector('[type="submit"]');
  const submit = () => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  fillContact(form);
  selectOption(selector, format);
  expect(form.checkValidity()).toBe(true);
  window.fetch.mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: false }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) });
  for (let attempt = 1; attempt <= 4; attempt++) {
    await act(async () => {
      submit();
      submit();
      expect(button.disabled).toBe(true);
      expect(window.fetch).toHaveBeenCalledTimes(attempt);
    });
    expect(selector.value).toBe(format);
    expect(form.querySelector('[type="email"]').value).toBe("test@example.com");
    expect(window.fetch.mock.calls[attempt - 1][1].body.get("email")).toBe("test@example.com");
    expect(window.fetch.mock.calls[attempt - 1][1].body.get("tutoringFormat")).toBe(format);
    if (attempt < 4) {
      expect(button.disabled).toBe(false);
      expect(form.querySelector('[role="alert"]').textContent).toMatch(/try again/);
      expect(window.fbq).not.toHaveBeenCalled();
    }
  }
  submit();
  expect(window.fetch).toHaveBeenCalledTimes(4);
  const source = {
    student: "Student Questionnaire", parent: "Parent Questionnaire", contact: "Homepage", schedule: "Schedule Page",
  }[path];
  const data = window.fetch.mock.calls[3][1].body;
  expect(data.get("websiteForm")).toBe(source);
  expect(data.get("inquiryType")).toBe("Tutoring request");
  expect(window.fbq.mock.calls).toEqual([["track", "Lead", { source }]]);
});

test("homepage keeps credentials in the founder block and uses company language for requests", () => {
  act(() => root.render(<App />));
  expect(find("#arie .founder-photo img").getAttribute("src")).toBe("/arie-keuning.jpg");
  expect(find("#arie source, #arie img[srcset]")).toBeNull();
  expect(find("#arie .founder-photo img").getAttribute("loading")).toBe("lazy");
  expect(find("#arie").textContent).toContain(business.founderEducation);
  expect(find("#request").textContent).toContain("a parent or guardian must");
  expect(find("#request").textContent).not.toContain("Arie");
  expect(find('footer a[href*="/ariekeuning"]')).toBeNull();
  expect(find('footer a[href="/privacy-policy.html"]')).toBeTruthy();
  expect(find('footer a[href="/folsom-tutoring"]')).toBeTruthy();
  expect(find('footer a[href="/el-dorado-hills-tutoring"]')).toBeTruthy();
});

test("the homepage and organization schema point to the business social profiles", () => {
  act(() => root.render(<App />));
  const initial = new DOMParser().parseFromString(html("index"), "text/html");
  const [organization, founder] = JSON.parse(initial.querySelector('script[type="application/ld+json"]').textContent)["@graph"];
  for (const url of ["https://www.instagram.com/topleveltutoring123/", "https://www.facebook.com/profile.php?id=61581682088136"]) {
    expect(organization.sameAs).toContain(url);
    expect(founder.sameAs).not.toContain(url);
    expect(initial.querySelector(`footer a[href="${url}"]`)).toBeTruthy();
    expect(find(`footer a[href="${url}"]`)).toBeTruthy();
  }
  expect(founder.sameAs).toEqual([find('footer a[href*="linkedin.com"]').href]);
});

test("homepage links to the published subjects in their selected panels and footer", async () => {
  act(() => root.render(<App />));
  for (const { page } of levels) {
    expect(find(`#services a[href="${page}"]`)).toBeTruthy();
    expect(find(`footer a[href="${page}"]`)).toBeTruthy();
  }
  const link = '.lab-intro a[href="/math-tutoring"]';
  expect(find(link).textContent).toBe("Explore Math Tutoring →");
  expect(find('footer a[href="/math-tutoring"]')).toBeTruthy();
  expect(find('#request a[href="/sacramento-tutoring"]').textContent).toContain("Explore our service areas");
  expect(find('footer a[href="/sacramento-tutoring"]')).toBeTruthy();
  await act(async () => { find(".tabs button:nth-child(2)").click(); });
  expect(find('.lab-intro a[href="/biology-tutoring"]').textContent).toBe("Explore Biology Tutoring →");
  expect(find('footer a[href="/biology-tutoring"]')).toBeTruthy();
  expect(find(link)).toBeNull();
  expect(find('footer a[href="/math-tutoring"]')).toBeTruthy();
  await act(async () => { find(".tabs button:nth-child(3)").click(); });
  expect(find('.lab-intro a[href="/chemistry-tutoring"]').textContent).toBe("Explore Chemistry Tutoring →");
  expect(find('footer a[href="/chemistry-tutoring"]')).toBeTruthy();
  await act(async () => { find(".tabs button:nth-child(4)").click(); });
  expect(find('.lab-intro a[href="/physics-tutoring"]').textContent).toBe("Explore Physics Tutoring →");
  expect(find('footer a[href="/physics-tutoring"]')).toBeTruthy();
});

test.each(["math", "chemistry", "biology", "physics"].flatMap(subject =>
  ["elementary", "middle", "high", "college", null].map(choice => [subject, choice])
))("%s handoff for %s is editable and guarded", async (subject, choice) => {
  window.history.replaceState(null, "", "/schedule-session.html?subject=" + subject);
  if (choice) sessionStorage.setItem(subject + "-level", JSON.stringify({ choice, time: Date.now() }));
  const doc = new DOMParser().parseFromString(html("schedule-session"), "text/html");
  document.body.append(doc.querySelector("#schedule-contact"), doc.querySelector("#schedule-template"));
  jest.isolateModules(() => require("../public/inquiry"));
  window.history.replaceState(null, "", "/");
  const form = find("form");
  const select = find("#level");
  expect(sessionStorage.getItem(subject + "-level")).toBeNull();
  expect(find("#subject").value).toBe({ math: "Mathematics", chemistry: "Chemistry", biology: "Biology", physics: "Physics" }[subject]);
  expect(select.selectedOptions[0].dataset.level || null).toBe(choice);
  expect(find("[name=guardianConfirmed]").required).toBe(["elementary", "middle"].includes(choice));
  selectOption(select, levels[0].label);
  fillContact(form);
  find("#subject").value = "Algebra";
  selectOption(find("#tutoringFormat"), "Online");
  expect(form.checkValidity()).toBe(false);
  find("[name=guardianConfirmed]").click();
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  await act(async () => { form.querySelector("button").click(); });
  const payload = window.fetch.mock.calls[0][1].body;
  expect(payload.get("subject")).toBe("Algebra");
  expect(payload.get("level")).toBe(levels[0].label);
  expect(payload.get("contactRole")).toBe("Parent or guardian");
  expect(payload.get("tutoringFormat")).toBe("Online");
  expect(window.fbq).toHaveBeenCalledTimes(1);
});

test.each(["elementary", "middle", "high", "college"].flatMap((choice, index) =>
  business.formats.map(format => [choice, index, format])
))("school request for %s (%i) with %s uses guarded, editable fields", async (choice, index, format) => {
  const course = { high: "physics", college: "chemistry" }[choice];
  sessionStorage.setItem("school-level", JSON.stringify({ choice, time: Date.now(), course }));
  window.history.replaceState(null, "", "/schedule-session.html?from=school");
  const doc = new DOMParser().parseFromString(html("schedule-session"), "text/html");
  document.body.append(doc.querySelector("#schedule-contact"), doc.querySelector("#schedule-template"));
  jest.isolateModules(() => require("../public/inquiry"));
  window.history.replaceState(null, "", "/");
  expect(sessionStorage.getItem("school-level")).toBeNull();
  expect(find("#level").value).toBe(levels[index].label);
  expect(find("#subject").value).toBe({ high: "Physics", college: "Chemistry" }[choice] || "");
  const form = find("form");
  fillContact(form);
  selectOption(find("#tutoringFormat"), format);
  const guard = find("[name=guardianConfirmed]");
  expect(guard.required).toBe(index < 2);
  if (index < 2) {
    form.querySelector("button").click();
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.fbq).not.toHaveBeenCalled();
    guard.click();
  }
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  await act(async () => { form.querySelector("button").click(); });
  const body = window.fetch.mock.calls[0][1].body;
  expect(body.get("level")).toBe(levels[index].label);
  expect(body.get("tutoringFormat")).toBe(format);
  if (choice === "college") expect(body.get("subject")).toBe("Chemistry");
  if (index < 2) expect(body.get("contactRole")).toBe("Parent or guardian");
  expect(window.fbq.mock.calls).toEqual([["track", "Lead", { source: "Schedule Page" }]]);
});

test("without JavaScript the scheduler offers adult contact and no active submission path", () => {
  const doc = new DOMParser().parseFromString(html("schedule-session"), "text/html");
  expect(doc.querySelector("form, [formaction], button[type=submit]")).toBeNull();
  const fallback = doc.querySelector("#schedule-contact");
  expect(fallback.textContent).toMatch(/K–8, a parent or guardian must/);
  expect(fallback.querySelector('a[href^="tel:"]')).toBeTruthy();
  expect(fallback.querySelector('a[href^="mailto:"]')).toBeTruthy();
});

test.each([0, 1])("scheduler rechecks restored K–8 level %i before sending", index => {
  const form = openForm("schedule", 3);
  expect(find("#schedule-contact")).toBeNull();
  fillContact(form);
  form.elements.namedItem("level").value = levels[index].label;
  act(() => form.querySelector('[type="submit"]').click());
  expect(form.elements.namedItem("guardianConfirmed").required).toBe(true);
  expect(form.elements.namedItem("email").value).toBe("");
  expect(window.fetch).not.toHaveBeenCalled();
  expect(window.fbq).not.toHaveBeenCalled();
});

const cases = ["student", "parent", "schedule", "contact"].flatMap(path =>
  levels.flatMap(({ label }, index) =>
    business.formats.map((format, goal) => [path, label, format, index, goal])
  )
);

test.each(cases)("%s submits %s / %s", async (path, label, format, index, goal) => {
  const form = openForm(path, index, goal);
  if (path === "student" || path === "parent") {
    expect(find('[role="progressbar"]').getAttribute("aria-valuenow")).toBe("100");
  }
  fillContact(form);
  selectOption(form.elements.namedItem("tutoringFormat"), format);
  if (index < 2) {
    expect(form.checkValidity()).toBe(false);
    const confirm = form.elements.namedItem("guardianConfirmed");
    expect(confirm.required).toBe(true);
    expect(form.textContent).toMatch(/parent or guardian/i);
    act(() => form.querySelector('[type="submit"]').click());
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.fbq).not.toHaveBeenCalled();
    act(() => confirm.click());
  }
  expect(form.checkValidity()).toBe(true);
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  await act(async () => { form.querySelector('[type="submit"]').click(); });
  expect(window.fetch).toHaveBeenCalledTimes(1);
  const data = window.fetch.mock.calls[0][1].body;
  expect(data.get("level")).toBe(label);
  expect(data.get("tutoringFormat")).toBe(format);
  expect(data.get("email")).toBe("test@example.com");
  if (index < 2 || path === "parent") expect(data.get("contactRole")).toBe("Parent or guardian");
  if (path === "student" || path === "parent") expect(data.get("role")).toBe(path);
  expect(window.fbq).toHaveBeenCalledTimes(1);
});

test.each(["student", "parent"])("%s can backtrack to change level and switch goals", path => {
  const form = openForm(path, 3, 0);
  fillContact(form);
  for (const progress of [80, 60, 40, 20]) {
    const back = Array.from(document.querySelectorAll("button")).find(b => b.textContent.trim().endsWith("Back"));
    act(() => back.click());
    expect(find('[role="progressbar"]').getAttribute("aria-valuenow")).toBe(String(progress));
  }
  clickStep(0);
  clickStep(2);
  expect(find("h1").textContent).toBe(levels[0].study);
  clickStep();
  clickStep();
  expect(find("form").checkValidity()).toBe(false);
  expect(find('[name="guardianConfirmed"]').required).toBe(true);
  if (path === "student") expect(find('[type="email"]').value).toBe("");
});

test("quiz reaches 100% on its last answer", () => {
  act(() => root.render(<App />));
  act(() => find("#quiz summary").click());
  for (let question = 0; question < 6; question++) {
    act(() => find("#quiz [aria-pressed]").click());
    if (question < 5) {
      const next = Array.from(document.querySelectorAll("#quiz button")).find(b => b.textContent.includes("Next"));
      act(() => next.click());
    }
  }
  expect(find("#quiz [role=progressbar]").getAttribute("aria-valuenow")).toBe("100");
});

test("general questions reach the inbox without inflating tutoring leads", async () => {
  const form = openForm("contact");
  selectOption(form.elements.namedItem("level"), "General inquiry");
  fillContact(form);
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  await act(async () => { form.querySelector('[type="submit"]').click(); });
  const data = window.fetch.mock.calls[0][1].body;
  expect(data.get("inquiryType")).toBe("General inquiry");
  expect(data.get("websiteForm")).toBe("Homepage");
  expect(window.fbq).not.toHaveBeenCalled();
  expect(form.querySelector('[type="submit"]').textContent).toBe("Sent");
});

const campaignLinks = ["instagram", "facebook"].flatMap(platform => [
  ["math-tutoring", "confidence"],
  ["physics-tutoring", "expertise"],
  ["folsom-tutoring", "local_trust"],
  ["el-dorado-hills-tutoring", "local_trust"],
  ["", "founder"],
].map(([slug, creative]) => [platform, slug, creative]));

test.each(campaignLinks)("%s /%s keeps %s attribution through retry and clears it on success", async (platform, slug, creative) => {
  const tags = { utm_source: platform, utm_medium: "paid_social", utm_campaign: "spring_2027", utm_content: creative };
  const params = new URLSearchParams({ ...tags, utm_term: "ignored", fbclid: "ignored" });
  window.history.replaceState(null, "", `/${slug}?${params}`);
  jest.isolateModules(() => require("../public/campaign"));
  if (slug) {
    const html = renderPage(pages.find(page => page.slug === slug), "/bundle.js");
    const doc = new DOMParser().parseFromString(html, "text/html");
    const link = doc.querySelector(".hero a.cta").getAttribute("href");
    expect(link).toMatch(/^\/schedule-session\.html/);
    window.history.replaceState(null, "", link);
    jest.isolateModules(() => require("../public/campaign"));
  }
  const form = openForm(slug ? "schedule" : "contact");
  const source = slug ? "Schedule Page" : "Homepage";
  window.history.replaceState(null, "", "/");
  fillContact(form);
  window.fetch.mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) });
  for (let i = 0; i < 2; i++) {
    await act(async () => { form.querySelector('[type="submit"]').click(); });
    const data = window.fetch.mock.calls[i][1].body;
    for (const [key, value] of Object.entries(tags)) expect(data.get(key)).toBe(value);
    expect(data.get("websiteForm")).toBe(source);
    expect(data.has("utm_term")).toBe(false);
    expect(data.has("fbclid")).toBe(false);
    if (!i) {
      expect(window.websiteCampaign.current()).toEqual(tags);
      expect(window.fbq).not.toHaveBeenCalled();
    }
  }
  expect(window.websiteCampaign.current()).toBeNull();
  expect(window.fbq.mock.calls).toEqual([["track", "Lead", { source }]]);
});

test("blocked analytics cannot turn a confirmed request into a retry", async () => {
  const form = openForm("contact");
  fillContact(form);
  window.fbq.mockImplementation(() => { throw Error("blocked"); });
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  await act(async () => { form.querySelector('[type="submit"]').click(); });
  expect(form.querySelector('[type="submit"]').textContent).toBe("Sent");
  expect(form.querySelector('[role="alert"]').textContent).toBe("");
});

test.each(["student", "parent"])("%s questionnaire keeps one focused heading and visible labels through Back", path => {
  act(() => root.render(path === "student" ? <StudentFlow /> : <ParentFlow />));
  function checkStep() {
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.activeElement).toBe(find("h1"));
    for (const field of document.querySelectorAll(".flow-panel :is(textarea,select,input:not([type=hidden],[hidden]))")) {
      expect(field.labels[0]?.textContent.trim()).toBeTruthy();
    }
  }
  checkStep();
  for (const index of [0, 0, path === "student" ? 0 : 2, 0, 1, 0, 0]) {
    clickStep(index);
    checkStep();
  }
  expect(find('[name="guardianConfirmed"]').required).toBe(true);
});
