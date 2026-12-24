// Static page inventory. Only production builds and the development server run this module.
const fs = require("fs");
const path = require("path");
const business = require("../src/company.json");
const origin = "https://www.topleveltutoring.com";
const read = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
const pages = [{
  slug: "math-tutoring",
  title: "Math Tutoring in Folsom, El Dorado Hills & Online",
  description: "Practice fractions, algebra and calculus with Arie Keuning. Explore interactive math examples and request one-on-one tutoring in person or online.",
  service: "Mathematics tutoring",
  subject: "math",
  navigation: { courses: "By grade", lab: "Math lab", arie: "Meet Arie", faq: "FAQ" },
}];

function renderPage(page, bundle) {
  const { slug, description, service, subject } = page;
  const url = origin + "/" + slug;
  const title = (page.title + " | " + business.name).replaceAll("&", "&amp;");
  const rate = "$" + business.hourlyRate + " per hour";
  const home = read("public/index.html");
  // Retain the same Pixel initialization, with no second PageView on lab mount.
  const pixel = home.match(/<script id="meta-pixel">[\s\S]*?<\/script>/)[0];
  const fallback = home.match(/<noscript id="pixel-fallback">[\s\S]*?<\/noscript>/)[0];
  const schema = {
    "@context": "https://schema.org", "@type": "Service", "@id": url + "#service",
    url, name: service, serviceType: service, description,
    provider: { "@type": "EducationalOrganization", "@id": origin + "/#organization",
      name: business.name, url: origin + "/" },
    areaServed: business.serviceAreas,
    offers: { "@type": "Offer", url: origin + "/schedule-session.html",
      priceSpecification: { "@type": "UnitPriceSpecification", price: business.hourlyRate,
        priceCurrency: "USD", unitCode: "HUR", unitText: "hour" } },
  };
  const values = { rate, bundle, founder: business.founder, company: business.name };
  const content = read("pages/" + slug + ".html").replace(/{{(\w+)}}/g, (_, key) => {
    if (!values[key]) throw Error("Missing page field " + key);
    return values[key];
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#061326">
  <meta name="application-name" content="${business.name}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/landing.css">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${business.name}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${origin}/arie-keuning.jpg">
  <meta property="og:image:alt" content="${business.founder} speaking at an education panel">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${origin}/arie-keuning.jpg">
  <meta name="twitter:image:alt" content="${business.founder} speaking at an education panel">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  ${pixel}
  <script defer src="/${slug}.js"></script>
</head>
<body>
  ${fallback}
  <a href="#main" class="skip">Skip to content</a>
  <header>
    <a href="/"><strong><img src="/mark.svg" width="36" height="28" alt="">${business.name}</strong></a>
    <nav aria-label="On this page">
      ${Object.entries(page.navigation).map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}
    </nav>
    <a class="cta" href="#request">Request a Session</a>
  </header>
  <main id="main">
    ${content}
    <section class="last" id="request">
      <small>One-on-one ${subject} tutoring</small>
      <h2>What are you working on?</h2>
      <p>Tell Arie your grade level and topic. He’ll follow up to confirm a time.</p>
      <a class="cta" href="/schedule-session.html?subject=${subject}">Request a Session ↗</a>
      <span class="rate">${rate} · Opens the scheduling form</span>
    </section>
  </main>
  <footer>
    <a href="/">© ${new Date().getFullYear()} ${business.name}</a>
    <a href="mailto:${business.email}">${business.email}</a>
    <a href="tel:${business.phone}">530-683-2309</a>
  </footer>
</body>
</html>`;
}

module.exports = { pages, renderPage };

if (require.main === module) {
  const bundle = JSON.parse(read("build/asset-manifest.json")).files["main.js"];
  for (const page of pages) {
    fs.writeFileSync(path.resolve(__dirname, "../build", page.slug + ".html"), renderPage(page, bundle));
  }
}
