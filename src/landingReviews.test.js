import { pages, renderPage } from "../scripts/pages";
import { business } from "./business";

let panel;
const sample = {
  rating: 3, text: { text: "<i>Test text</i>" },
  authorAttribution: { displayName: "Test fixture", uri: "javascript:void(0)" },
};

beforeEach(() => {
  window.fetch = jest.fn();
  const doc = new DOMParser().parseFromString(renderPage(pages[0], "/bundle.js"), "text/html");
  panel = doc.querySelector(".request-reviews");
  document.body.replaceChildren(panel);
  jest.isolateModules(() => require("../public/landing-reviews"));
});
afterEach(() => { delete window.fetch; });

async function expand() {
  panel.open = true;
  panel.dispatchEvent(new Event("toggle"));
  await new Promise(resolve => setTimeout(resolve, 0));
}

test("loads attributed Google reviews only when opened, in service order with no HTML injection", async () => {
  const second = { ...sample, rating: 5, text: { text: "Second test" },
    authorAttribution: { displayName: "Test author", uri: "https://www.google.com/maps/contrib/1" } };
  window.fetch.mockResolvedValue({ ok: true, json: async () => ({ reviews: [null, sample, second] }) });
  expect(window.fetch).not.toHaveBeenCalled();
  await expand();
  expect(panel.querySelector("blockquote").textContent).toBe(sample.text.text);
  expect(panel.querySelector("i")).toBeNull();
  expect(panel.querySelector("b a")).toBeNull();
  expect(panel.querySelector("[role=img]").getAttribute("aria-label")).toBe("3 out of 5 stars");
  const next = panel.querySelector("button");
  expect(next.hidden).toBe(false);
  next.click();
  expect(panel.querySelector("b a").href).toBe(second.authorAttribution.uri);
  expect(panel.querySelector("blockquote").textContent).toBe("Second test");
  next.click();
  expect(panel.querySelector("blockquote").textContent).toBe(sample.text.text);
  panel.open = false;
  await expand();
  expect(window.fetch).toHaveBeenCalledTimes(1);
});

test.each([null, {}, { reviews: [] }, { reviews: [{ ...sample, rating: 6 }, { ...sample, authorAttribution: null }] }])(
  "keeps a direct Google Maps link when data is missing or unusable (%j)", async data => {
    if (!data) window.fetch.mockRejectedValue(Error("offline"));
    else window.fetch.mockResolvedValue({ ok: true, json: async () => data });
    await expand();
    expect(panel.querySelector("blockquote")).toBeNull();
    expect(panel.querySelector("button").hidden).toBe(true);
    expect(panel.querySelector("a").href).toBe(business.reviewsUrl);
    expect(panel.textContent).not.toContain("Loading");
  });
