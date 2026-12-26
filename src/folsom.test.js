const { pages, renderPage } = require("../scripts/pages");
const folsom = pages.find(page => page.slug === "folsom-tutoring");

test("Folsom links both ways with every landing page and keeps scheduling editable", () => {
  const html = renderPage(folsom);
  expect(html).toContain('href="/schedule-session.html"');
  expect(html).toContain('rel="canonical" href="https://www.topleveltutoring.com/folsom-tutoring"');
  for (const page of pages.filter(item => item !== folsom)) {
    expect(html).toContain(`href="/${page.slug}"`);
    expect(renderPage(page, "/bundle.js")).toContain('href="/folsom-tutoring"');
  }
});

test("the Folsom sensor tracks gauge pressure from the surface to 40 m", () => {
  document.body.innerHTML = new DOMParser().parseFromString(renderPage(folsom), "text/html").body.innerHTML;
  require("../public/folsom-tutoring");
  const depth = document.getElementById("depth");
  expect(depth.disabled).toBe(false);
  for (const [meters, pressure] of [[0, "0.0"], [10, "98.1"], [20, "196.2"], [40, "392.4"]]) {
    depth.value = meters;
    depth.dispatchEvent(new Event("input"));
    expect(document.getElementById("pressure").value).toBe(pressure + " kPa");
    expect(document.getElementById("meter").textContent).toBe(meters + " m");
  }
});

test("Folsom speaks for the company outside the founder introduction", () => {
  const doc = new DOMParser().parseFromString(renderPage(folsom), "text/html");
  expect(doc.querySelector("#request p").textContent).toContain("Tell us your grade level and topic.");
  expect(doc.querySelector("#arie h2").textContent).toContain("Arie Keuning");
  doc.querySelector("#arie").remove();
  expect(doc.querySelector("main").textContent).not.toMatch(/\bArie\b|He’ll|Work with me/);
});
