const { pages, renderPage } = require("../scripts/pages");
const cities = pages.filter(page => page.city);
const folsom = pages.find(page => page.slug === "folsom-tutoring");

test.each(cities)("$city links both ways with every landing page and keeps scheduling editable", city => {
  const html = renderPage(city);
  expect(html).toContain('href="/schedule-session.html"');
  expect(html).toContain(`rel="canonical" href="https://www.topleveltutoring.com/${city.slug}"`);
  for (const page of pages.filter(item => item !== city)) {
    expect(html).toContain(`href="/${page.slug}"`);
    expect(renderPage(page, "/bundle.js")).toContain(`href="/${city.slug}"`);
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

test.each(cities)("$city speaks for the company outside the founder introduction", city => {
  const doc = new DOMParser().parseFromString(renderPage(city), "text/html");
  expect(doc.querySelector("#request p").textContent).toContain("Tell us your grade level and topic.");
  expect(doc.querySelector("#arie h2").textContent).toContain("Arie Keuning");
  doc.querySelector("#arie").remove();
  expect(doc.querySelector("main").textContent).not.toMatch(/\bArie\b|He’ll|Work with me/);
});

test("El Dorado Hills uses a fixed 100 m run and the corresponding angle", () => {
  const hills = pages.find(page => page.slug === "el-dorado-hills-tutoring");
  document.body.innerHTML = new DOMParser().parseFromString(renderPage(hills), "text/html").body.innerHTML;
  require("../public/el-dorado-hills-tutoring");
  const rise = document.getElementById("rise");
  expect(rise.disabled).toBe(false);
  for (const [meters, angle] of [[0, "0.0°"], [10, "5.7°"], [30, "16.7°"], [50, "26.6°"]]) {
    rise.value = meters;
    rise.dispatchEvent(new Event("input"));
    expect(document.getElementById("angle").textContent).toBe(angle);
    expect(document.getElementById("grade").textContent).toBe(meters + "%");
    expect(document.getElementById("heightText").textContent).toBe(meters + " m");
    expect(document.getElementById("trail").getAttribute("d")).toBe(`M56 276L456 ${276 - 4 * meters}`);
  }
});
