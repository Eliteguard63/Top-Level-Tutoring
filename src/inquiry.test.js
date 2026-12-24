import { readFileSync } from "fs";
import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ParentFlow from "./components/ParentFlow";
import StudentFlow from "./components/StudentFlow";
import { RATE } from "./components/TutoringFormat";

jest.mock("./components/GoogleReviews", () => () => null);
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
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(find("#root"));
  localStorage.clear();
  jest.isolateModules(() => require("../public/inquiry"));
});

afterEach(() => {
  act(() => root.unmount());
  jest.useRealTimers();
});

test.each(["index", "schedule-session", "thank-you"])("%s fires one initial PageView and no Lead", page => {
  const doc = new DOMParser().parseFromString(html(page), "text/html");
  // Only inline scripts, with fbq already mocked so the Pixel loader exits.
  doc.querySelectorAll("script:not([src])").forEach(script => {
    new Function(script.textContent)();
  });
  window.dispatchEvent(new Event("DOMContentLoaded"));
  if (page !== "thank-you") expect(doc.querySelector('script[src="/inquiry.js"]')).toBeTruthy();
  if (page === "index") act(() => root.render(<StrictMode><App /></StrictMode>));
  expect(window.fbq.mock.calls.filter(([type]) => type === "track")).toEqual([["track", "PageView"]]);
});

function clickStep(index = 0) {
  act(() => document.querySelectorAll("button")[index].click());
}

function openForm(path) {
  if (path === "schedule") {
    const doc = new DOMParser().parseFromString(html("schedule-session"), "text/html");
    expect(doc.body.textContent).toContain(RATE);
    document.body.append(doc.querySelector("form"));
    jest.isolateModules(() => require("../public/inquiry"));
  } else if (path === "contact") {
    act(() => root.render(<App />));
  } else {
    act(() => root.render(path === "student" ? <StudentFlow /> : <ParentFlow />));
    clickStep();
    clickStep(path === "student" ? 0 : 1);
    clickStep(path === "student" ? 1 : 2);
    const previous = find("h1").textContent;
    clickStep();
    clickStep(1);
    expect(find("h1").textContent).toBe(previous);
    clickStep();
    clickStep();
  }
  return find("form");
}

test.each([
  ["student", "Online"], ["parent", "In-person"],
  ["contact", "Either / No preference"], ["schedule", "Online"],
])("%s preserves input, retries and tracks only one confirmed submission", async (path, format) => {
  const form = openForm(path);
  const selector = form.elements.namedItem("tutoringFormat");
  const button = form.querySelector('[type="submit"]');
  const submit = () => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  act(() => {
    for (const input of form.querySelectorAll("[required]")) {
      const value = input.type === "email" ? "test@example.com" : "1234567890";
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    selector.value = format;
    selector.dispatchEvent(new Event("change", { bubbles: true }));
  });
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
  expect(window.fbq.mock.calls).toEqual([["track", "Lead", { source: "Schedule Page" }]]);
});

test("quiz reaches 100% on its last answer", () => {
  act(() => root.render(<App />));
  for (let question = 0; question < 6; question++) {
    act(() => find("#quiz [aria-pressed]").click());
    if (question < 5) {
      const next = Array.from(document.querySelectorAll("#quiz button")).find(b => b.textContent.includes("Next"));
      act(() => next.click());
    }
  }
  expect(find("#quiz [role=progressbar]").getAttribute("aria-valuenow")).toBe("100");
});
