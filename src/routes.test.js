/** @jest-environment node */
const http = require("http");
const preview = require("../scripts/preview");
const config = require("../vercel.json");

const reviews = async () => ({ status: 200, text: async () => '{"reviews":[]}' });
let server;
beforeAll(async () => {
  server = preview("public", reviews);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
});
afterAll(async () => {
  await new Promise(resolve => server.close(resolve));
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
  expect(config.rewrites).toBeUndefined();
  expect(config.routes).toBeUndefined();
  expect(config.redirects.every(rule => rule.permanent)).toBe(true);
});

test.each([
  ["/", "text/html", "Math and"],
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

test.each(["/missing", "/math-tutoring", "/folsom-tutoring", "/a/b.html", "/static/js/gone.js"])(
  "missing %s returns a branded HTTP 404", async path => {
    const { status, body } = await get(path);
    expect(status).toBe(404);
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
