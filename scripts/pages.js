// Static page inventory. Only production builds and the development server run this module.
const fs = require("fs");
const path = require("path");
const business = require("../src/company.json");
const footerLinks = require("../src/footerLinks.json");
const photo = require("../src/founderPhoto.json");
const region = require("./sacramento");
const origin = "https://www.topleveltutoring.com";
const read = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
const pages = [{
  slug: "math-tutoring",
  title: "Math Tutoring in Folsom, El Dorado Hills & Online",
  description: "Practice fractions, algebra and calculus. Explore interactive math examples and request one-on-one tutoring in person or online.",
  service: "Mathematics tutoring",
  subject: "math",
  navigation: { courses: "By grade", lab: "Math lab", arie: "Our founder", faq: "FAQ" },
}, {
  slug: "sacramento-tutoring",
  title: "Greater Sacramento Math & Science Tutoring",
  description: "Explore Greater Sacramento tutoring. Request one-on-one math and science help in person at an agreed location or online via Zoom.",
  service: "Math and science tutoring in Greater Sacramento",
  navigation: { region: "Communities", subjects: "Subjects", arie: "Our founder" },
  stylesheet: "sacramento",
  areaServed: ["Greater Sacramento", ...region.names],
  fields: region.fields,
  credits: region.credits,
  inlineInquiry: true,
}, {
  slug: "chemistry-tutoring",
  title: "Chemistry Tutoring in Greater Sacramento & Online",
  description: "Practice general chemistry, AP Chemistry and organic chemistry. Explore molecular models and request one-on-one help in person or online.",
  service: "Chemistry tutoring",
  subject: "chemistry",
  navigation: { courses: "Courses", lab: "Molecule lab", arie: "Our founder", faq: "FAQ" },
  extraStyle: "chemistry",
}, {
  slug: "biology-tutoring",
  title: "Biology Tutoring in Greater Sacramento & Online",
  description: "Study cell biology, genetics and DNA replication. Request one-on-one biology tutoring in Greater Sacramento or online.",
  service: "Biology tutoring",
  subject: "biology",
  navigation: { courses: "Courses", lab: "DNA lab", arie: "Our founder", faq: "FAQ" },
  extraStyle: "biology",
  module: true,
}, {
  slug: "physics-tutoring",
  title: "Physics Tutoring in Greater Sacramento & Online",
  description: "Explore mechanics, forces and energy. Request one-on-one high school, AP or college physics tutoring in Greater Sacramento or online.",
  service: "Physics tutoring",
  subject: "physics",
  navigation: { courses: "Courses", lab: "Projectile lab", arie: "Our founder", faq: "FAQ" },
  extraStyle: "physics",
  module: true,
}, {
  slug: "elementary-tutoring",
  title: "Elementary School Tutoring in Greater Sacramento & Online | K–5",
  description: "Explore fractions and equal groups. Request one-on-one K–5 math tutoring in Greater Sacramento or online.",
  service: "Elementary school math tutoring",
  school: "elementary",
  audience: "Elementary school (K–5)",
  navigation: { courses: "Grade levels", lab: "Fraction lab", arie: "Our founder", faq: "FAQ" },
}, {
  slug: "middle-school-tutoring",
  title: "Middle School Tutoring in Greater Sacramento & Online | Grades 6–8",
  description: "Balance equations and practice ratios, density and slope. Request one-on-one math and science tutoring for grades 6–8 in Greater Sacramento or online.",
  service: "Middle school math and science tutoring",
  school: "middle",
  audience: "Middle school (6–8)",
  navigation: { courses: "Grades", lab: "Balance lab", arie: "Our founder", faq: "FAQ" },
}, {
  slug: "high-school-tutoring",
  title: "High School Tutoring in Greater Sacramento & Online | Grades 9–12",
  description: "Explore quadratic graphs, chemistry and physics. Request high school math and science tutoring in Greater Sacramento or online.",
  service: "High school math and science tutoring",
  school: "high",
  audience: "High school (9–12)",
  navigation: { courses: "Courses", lab: "Graph lab", arie: "Our founder", faq: "FAQ" },
}, {
  slug: "college-tutoring",
  title: "College STEM Tutoring in Greater Sacramento & Online",
  description: "Explore reaction rates and practice calculus, organic chemistry and biology. Request one-on-one college tutoring in Greater Sacramento or online.",
  service: "College math and science tutoring",
  school: "college",
  audience: "College and university students",
  navigation: { courses: "Courses", lab: "Rate lab", arie: "Our founder", faq: "FAQ" },
}, {
  slug: "folsom-tutoring",
  title: "Math & Science Tutoring in Folsom, CA | In Person & Online",
  description: "Explore water pressure at Folsom Dam and practice math and science from elementary school through college. Request one-on-one tutoring in Folsom or online.",
  service: "Math and science tutoring in Folsom",
  areaServed: ["Folsom, California"],
  navigation: { lab: "Dam lab", courses: "By grade", arie: "Our founder", faq: "FAQ" },
  extraStyle: "city",
  city: "Folsom",
}, {
  slug: "el-dorado-hills-tutoring",
  title: "Math & Science Tutoring in El Dorado Hills, CA",
  description: "Try a foothill slope experiment and get one-on-one math and science tutoring in El Dorado Hills or online. Explore support from elementary school through college.",
  service: "Math and science tutoring in El Dorado Hills",
  areaServed: ["El Dorado Hills, California"],
  navigation: { lab: "Slope lab", courses: "By grade", arie: "Our founder", faq: "FAQ" },
  extraStyle: "city",
  city: "El Dorado Hills",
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
    areaServed: page.areaServed || business.serviceAreas,
    offers: { "@type": "Offer", url: origin + "/schedule-session.html",
      priceSpecification: { "@type": "UnitPriceSpecification", price: business.hourlyRate,
        priceCurrency: "USD", unitCode: "HUR", unitText: "hour" } },
  };
  if (page.audience) schema.audience = { "@type": "Audience", audienceType: page.audience };
  const schedule = page.school ? "/schedule-session.html?from=school"
    : subject ? `/schedule-session.html?subject=${subject}` : "/schedule-session.html";
  const reviews = `<details class="request-reviews">
    <summary>Read Google reviews</summary>
    <div class="review-card">
      <div role="status" aria-atomic="true"></div>
      <div class="review-actions">
        <a href="${business.reviewsUrl}" target="_blank" rel="noopener noreferrer">All reviews on Google Maps →</a>
        <button type="button" hidden>Next review →</button>
      </div>
    </div>
  </details>`;
  const values = {
    founderPhoto: `<picture class="founder-photo">
      <source type="image/webp" srcset="${photo.srcSet}" sizes="${photo.sizes}">
      <img loading="lazy" decoding="async" alt="${business.founder} speaking at a panel" src="/arie-keuning.jpg" width="3024" height="4032">
    </picture>`,
    reviews,
    rate, bundle, schedule, founder: business.founder, company: business.name,
    founderEducation: business.founderEducation, email: business.email,
    meetingFAQ: `<details><summary>Can we meet in person or online?</summary>
      <p>We meet at a mutually agreed location in <a href="/sacramento-tutoring">Greater Sacramento</a>, including <a href="/folsom-tutoring">Folsom</a> and <a href="/el-dorado-hills-tutoring">El Dorado Hills</a>, subject to availability. We also tutor online via Zoom with a shared whiteboard. We’ll confirm the time and format with you.</p></details>`,
    ...page.fields?.(read),
  };
  const template = read("pages/" + slug + ".html");
  const content = (page.city ? template.replace("{{cityFounder}}", read("pages/city-founder.html")) : template).replace(/{{(\w+)}}/g, (_, key) => {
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
  <link rel="stylesheet" href="/${page.stylesheet || "landing"}.css">
  ${page.school ? '<link rel="stylesheet" href="/school.css">' : ""}
  ${page.extraStyle ? `<link rel="stylesheet" href="/science.css">
  <link rel="stylesheet" href="/${page.extraStyle}.css">` : ""}
  <link rel="stylesheet" href="/site-parts.css">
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
  <script defer src="/campaign.js"></script>
  <script defer src="/landing-reviews.js"></script>
  ${page.inlineInquiry ? '<script defer src="/inquiry.js"></script>' : '<script defer src="/subject-page.js"></script>'}
  <script ${page.module ? 'type="module"' : "defer"} src="/${slug}.js"></script>
</head>
<body${page.school ? ` data-school="${page.school}"` : ""}>
  ${fallback}
  <a href="#main" class="skip">Skip to content</a>
  <header id="top">
    <a href="/"><strong><img src="/mark.svg" width="36" height="28" alt="">${business.name}</strong></a>
    <nav aria-label="On this page">
      ${Object.entries(page.navigation).map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}
    </nav>
    <a class="cta" href="${page.inlineInquiry ? "#request" : schedule}">Request a Session</a>
  </header>
  <main id="main">
    ${content}
    ${page.inlineInquiry || page.school ? "" : `<section class="last" id="request">
      <small>One-on-one ${page.city || subject} tutoring</small>
      <h2>What are you working on?</h2>
      <p>Tell us your grade level and topic. We’ll follow up to confirm a time.</p>
      <a class="cta" href="${schedule}">Request a Session →</a>
      <span class="rate">${rate} · Opens the scheduling form</span>
      ${reviews}
    </section>`}
  </main>
  <footer class="directory">
    <div class="directory-groups">
      ${Object.entries(footerLinks).map(([heading, links]) => `
        <div>
          <h2>${heading}</h2>
          ${Object.entries(links).map(([path, label]) => path === slug
            ? `<span aria-current="page">${label}</span>`
            : `<a href="/${path}">${label}</a>`).join("")}
        </div>`).join("")}
      <div>
        <h2>Contact us</h2>
        <a href="tel:${business.phone}">530-683-2309</a>
        <a href="mailto:${business.email}">${business.email}</a>
        <a href="/privacy-policy.html">Privacy policy</a>
      </div>
    </div>
    <div class="directory-bottom">
      <a href="/">© ${new Date().getFullYear()} ${business.name}</a>
      <a href="#top">Back to top ↑</a>
    </div>
    ${page.credits || ""}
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
