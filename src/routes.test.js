/** @jest-environment node */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { tmpdir } = require("os");
const { pages, renderPage } = require("../scripts/pages");
const preview = require("../scripts/preview");
const config = require("../vercel.json");

const reviews = async () => ({ status: 200, text: async () => '{"reviews":[]}' });
let server, directory;
beforeAll(async () => {
  directory = fs.mkdtempSync(path.join(tmpdir(), "tutoring-routes-"));
  for (const name of fs.readdirSync("public").filter(file => /\.(html|js|css|txt|svg|xml)$/.test(file))) {
    fs.copyFileSync(path.join("public", name), path.join(directory, name));
  }
  for (const page of pages) {
    fs.writeFileSync(path.join(directory, page.slug + ".html"), renderPage(page, "/bundle.js"));
  }
  server = preview(directory, reviews);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
});
afterAll(async () => {
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(directory, { recursive: true });
});

function get(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: "127.0.0.1", port: server.address().port, path }, response => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", chunk => { body += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body }));
    }).on("error", reject);
  });
}

test("Vercel builds static files without the CRA catch-all", () => {
  expect(config.framework).toBeNull();
  expect(config.outputDirectory).toBe("build");
  expect(config.buildCommand).toBe("npm run build");
  expect(config.trailingSlash).toBe(false);
  expect(config.rewrites.slice(0, -1)).toEqual(pages.map(({ slug }) => ({
    source: "/" + slug, destination: "/" + slug + ".html",
  })));
  expect(config.routes).toBeUndefined();
  expect(config.redirects.every(rule => rule.permanent)).toBe(true);
});

test("the final rewrite handles unknown pages without taking over root, API or static paths", () => {
  const fallback = config.rewrites.at(-1);
  expect(fallback.destination).toBe("/api/not-found");
  const matches = new RegExp("^" + fallback.source + "$");
  for (const url of ["/", "/api/google-reviews", "/static/js/main.js"]) expect(url).not.toMatch(matches);
  for (const url of ["/folsom-tutoring/missing", "/el-dorado-hills-tutoring/missing", "/missing/file.html"]) {
    expect(url).toMatch(matches);
  }
});

test.each([
  ["/", "text/html", "Math and"],
  ["/math-tutoring", "text/html", "Math finally"],
  ["/math-tutoring?utm_source=test", "text/html", "Math finally"],
  ["/sacramento-tutoring", "text/html", "Local expertise."],
  ["/sacramento-tutoring?utm_source=test", "text/html", "Greater Sacramento"],
  ["/chemistry-tutoring", "text/html", "See how"],
  ["/chemistry-tutoring?utm_source=test", "text/html", "Organic"],
  ["/biology-tutoring", "text/html", "life works."],
  ["/biology-tutoring?utm_source=test", "text/html", "Follow the fork."],
  ["/biology-models.js", "text/javascript", "helix"],
  ["/physics-tutoring", "text/html", "What keeps"],
  ["/physics-tutoring?utm_source=test", "text/html", "Same throw."],
  ["/folsom-tutoring", "text/html", "Folsom Dam"],
  ["/el-dorado-hills-tutoring", "text/html", "Oak Ridge High School"],
  ["/orbit.js", "text/javascript", "circularSpeed"],
  ["/schedule-session.html", "text/html", "Request a Tutoring Session"],
  ["/privacy-policy.html", "text/html", "Privacy Policy"],
  ["/thank-you.html", "text/html", "noindex"],
  ["/stem.css", "text/css", ".frame"],
  ["/inquiry.js", "text/javascript", "submitInquiry"],
  ["/mark.svg", "image/svg+xml", "<svg"],
  ["/robots.txt", "text/plain", "User-agent:"],
  ["/sitemap.xml", "application/xml", "<urlset"],
  ["/api/google-reviews", "application/json", '"reviews"'],
])("local HTTP response for %s", async (path, type, expected) => {
  const { status, headers, body } = await get(path);
  expect(status).toBe(200);
  expect(headers["content-type"]).toBe(type);
  expect(body).toContain(expected);
});

test.each(pages)("landing page aliases for $slug are permanent", async ({ slug }) => {
  for (const suffix of ["/", ".html"]) {
    const { status, headers } = await get("/" + slug + suffix + "?utm_source=test");
    expect(status).toBe(308);
    expect(headers.location).toBe("/" + slug + "?utm_source=test");
  }
});

test.each(["/missing", "/math-tutoring/missing", "/sacramento-tutoring/missing", "/biology-tutoring/missing", "/folsom-tutoring/missing", "/el-dorado-hills-tutoring/missing", "/a/b.html", "/static/js/gone.js"])(
  "missing %s returns a branded HTTP 404", async path => {
    const { status, headers, body } = await get(path);
    expect(status).toBe(404);
    if (!path.startsWith("/static/")) expect(headers["x-robots-tag"]).toBe("noindex");
    expect(body).toContain("Page Not Found | Top Level Tutoring");
    expect(body).toContain("noindex");
    expect(body).not.toContain('id="root"');
  }
);

test("missing API endpoints never resolve to the homepage", async () => {
  const response = await get("/api/unknown");
  expect(response.status).toBe(404);
  expect(response.body).not.toContain("<html");
});

test.each(["index.html", "schedule-session", "privacy-policy", "thank-you"])(
  "alias %s preserves query parameters", async alias => {
    const { status, headers } = await get("/" + alias + "?utm_source=test");
    expect(status).toBe(308);
    const page = alias === "index.html" ? "/" : "/" + alias + ".html";
    expect(headers.location).toBe(page + "?utm_source=test");
  }
);
