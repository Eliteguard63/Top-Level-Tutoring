// Local check of the static build, exact redirects and public reviews route.
// This is not a Vercel emulator. Keep submissions and third-party scripts off.
const fs = require("fs");
const http = require("http");
const path = require("path");
const { createGzip } = require("zlib");
const config = require("../vercel.json");
const notFound = require("../api/not-found");

const types = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".txt": "text/plain", ".xml": "application/xml", ".json": "application/json",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4",
};

function preview(directory, reviews) {
  const files = new Map();
  for (const name of fs.readdirSync(directory, { recursive: true })) {
    const file = path.join(directory, name);
    if (fs.statSync(file).isFile()) files.set("/" + name.split(path.sep).join("/"), file);
  }
  const aliases = new Map(config.redirects.map(rule => [rule.source, rule.destination]));
  const pages = new Map(config.rewrites.slice(0, -1).map(rule => [rule.source, rule.destination]));
  const fallback = new RegExp("^" + config.rewrites.at(-1).source + "$");
  return http.createServer(async (req, res) => {
    res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.gstatic.com https://lh3.googleusercontent.com; form-action 'none'; frame-src https://www.youtube-nocookie.com");
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    let route, search;
    try {
      const url = new URL(req.url, "http://localhost");
      route = decodeURIComponent(url.pathname);
      search = url.search;
    } catch {
      return res.writeHead(400).end();
    }
    if (aliases.has(route)) return res.writeHead(308, { Location: aliases.get(route) + search }).end();
    if (pages.has(route.slice(0, -1)) && route.endsWith("/")) {
      return res.writeHead(308, { Location: route.slice(0, -1) + search }).end();
    }
    if (route === "/api/google-reviews") {
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      try {
        const response = await reviews();
        const body = await response.text();
        return res.writeHead(response.status).end(body);
      } catch {
        return res.writeHead(502).end("{}");
      }
    }
    if (route.startsWith("/api/")) return res.writeHead(404).end();
    const match = files.get(route === "/" ? "/index.html" : pages.get(route) || route);
    if (!match && fallback.test(route)) return notFound(req, res);
    const file = match || files.get("/404.html");
    res.statusCode = match ? 200 : 404;
    const type = types[path.extname(file)] || "application/octet-stream";
    res.setHeader("Content-Type", type);
    if (req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(file);
    if (/gzip/.test(req.headers["accept-encoding"]) && /text|json|xml/.test(type)) {
      res.setHeader("Content-Encoding", "gzip");
      stream.pipe(createGzip()).pipe(res);
    } else {
      stream.pipe(res);
    }
  });
}

module.exports = preview;

if (require.main === module) {
  const directory = path.resolve(__dirname, "..", config.outputDirectory);
  const reviews = () => fetch("https://www.topleveltutoring.com/api/google-reviews", {
    signal: AbortSignal.timeout(9000),
  });
  preview(directory, reviews).listen(4173, "127.0.0.1", () => {
    console.log("Local build at http://127.0.0.1:4173/ with analytics and submissions blocked");
  });
}
