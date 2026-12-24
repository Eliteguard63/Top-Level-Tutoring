// Serve the same static page template before CRA's development SPA fallback.
const { pages, renderPage } = require("../scripts/pages");

module.exports = app => {
  for (const page of pages) {
    const route = "/" + page.slug;
    app.get(route + ".html", (req, res) => res.redirect(308, req.originalUrl.replace(".html", "")));
    app.get(route, (req, res) => res.type("html").send(renderPage(page, "/static/js/bundle.js")));
  }
};
