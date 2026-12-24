import { act } from "react";
import { createRoot } from "react-dom/client";
import GoogleReviews from "./GoogleReviews";

let root;
beforeEach(() => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = () => ({ matches: true });
  window.fetch = jest.fn();
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.querySelector("#root"));
});

afterEach(() => act(() => root.unmount()));

test.each(["network", "http", "invalid", "empty"])("%s failure links to the listing without inventing a rating", async failure => {
  if (failure === "network") window.fetch.mockRejectedValue(new Error("Failed to fetch"));
  else window.fetch.mockResolvedValue({
    ok: failure !== "http",
    json: async () => failure === "empty" ? { reviews: [] } : { reviews: [null] },
  });
  await act(async () => root.render(<GoogleReviews />));
  expect(window.fetch).toHaveBeenCalledWith("/api/google-reviews", expect.anything());
  expect(document.querySelector("a").href).toContain("google.com/maps/place//data=!4m4!3m3!1s0x49234d275d676131:0xe98ae127fa1bb9d3");
  expect(document.body.textContent).not.toMatch(/failed|error|★|based on|loading/i);
});
