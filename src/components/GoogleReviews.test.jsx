import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "../App";

let root;
beforeEach(() => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  window.fetch = jest.fn();
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.querySelector("#root"));
});

afterEach(() => act(() => root.unmount()));

async function renderHome() {
  await act(async () => root.render(<StrictMode><App /></StrictMode>));
  expect(window.fetch).toHaveBeenCalledTimes(1);
  expect(window.fetch).toHaveBeenCalledWith("/api/google-reviews", expect.anything());
}

test("one request populates the carousel and fractional hero rating", async () => {
  window.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      rating: 4.6, userRatingCount: 27,
      reviews: [{
        name: "fixture", rating: 4, text: { text: "Test fixture" },
        authorAttribution: { displayName: "Example", photoUri: "/avatar.jpg", uri: "https://example.org/" },
      }],
    }),
  });
  await renderHome();
  const badge = document.querySelector(".hero-rating");
  expect(badge.hash).toBe("#google-reviews");
  expect(badge.textContent).toContain("4.6");
  expect(badge.textContent).toContain("27 Google reviews");
  expect(badge.textContent).toContain("4.6 out of 5 from");
  expect(document.querySelector('#google-reviews a[href="https://example.org/"] img').alt).toContain("Example");
  expect(badge.querySelector(".stars").style.getPropertyValue("--filled")).toBe("92%");
  expect(document.querySelector("#google-reviews article").textContent).toContain("Test fixture");
});

test.each([{ rating: 4 }, { rating: 6, userRatingCount: 1 }, { rating: 4, userRatingCount: 0 }])(
  "invalid aggregates hide only the hero indicator: %j", async aggregate => {
    window.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...aggregate,
        reviews: [{ name: "fixture", rating: 4, text: { text: "Test fixture" } }],
      }),
    });
    await renderHome();
    expect(document.querySelector(".hero-rating")).toBeNull();
    expect(document.querySelector("#google-reviews article")).not.toBeNull();
  }
);

test.each(["network", "http", "invalid", "empty"])("%s failure links to the listing without inventing a rating", async failure => {
  if (failure === "network") window.fetch.mockRejectedValue(new Error("Failed to fetch"));
  else window.fetch.mockResolvedValue({
    ok: failure !== "http",
    json: async () => failure === "empty" ? { reviews: [] } : { reviews: [null] },
  });
  await renderHome();
  expect(document.querySelector(".hero-rating")).toBeNull();
  const section = document.querySelector("#google-reviews");
  expect(section.querySelector("a").href).toContain("google.com/maps/place//data=!4m4!3m3!1s0x49234d275d676131:0xe98ae127fa1bb9d3");
  expect(section.textContent).not.toMatch(/failed|error|★|based on|loading/i);
});
