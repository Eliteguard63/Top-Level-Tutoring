const { readFileSync } = require("fs");
const { join } = require("path");

// Vercel's SPA fallback otherwise returns the homepage with status 200.
const page = readFileSync(join(process.cwd(), "public", "404.html"));

module.exports = function notFound(req, res) {
  res.writeHead(404, {
    "Content-Type": "text/html; charset=utf-8",
    "X-Robots-Tag": "noindex",
    "Cache-Control": "public, max-age=0, s-maxage=60",
  });
  res.end(req.method === "HEAD" ? undefined : page);
};
