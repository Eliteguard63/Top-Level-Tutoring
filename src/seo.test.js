import { existsSync, readFileSync } from "fs";
import { business, RATE } from "./business";

const base = "https://www.topleveltutoring.com";
const read = file => readFileSync("public/" + file, "utf8");
const parse = file => new DOMParser().parseFromString(read(file), "text/html");
const pages = ["index", "schedule-session", "privacy-policy", "thank-you", "404"];
const publicUrls = ["/", "/schedule-session.html", "/math-tutoring", "/sacramento-tutoring",
  "/chemistry-tutoring", "/biology-tutoring", "/physics-tutoring", "/elementary-tutoring",
  "/middle-school-tutoring", "/high-school-tutoring", "/college-tutoring", "/folsom-tutoring", "/el-dorado-hills-tutoring"].map(path => base + path);

test.each(pages)("%s metadata stays in the head with scripts disabled", page => {
  const doc = parse(page + ".html");
  const { head } = doc;
  const meta = key => head.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.content;
  expect(doc.documentElement.lang).toBe("en");
  expect(head.querySelector("meta[charset]")).toBeTruthy();
  expect(head.querySelector("title").textContent).toContain(business.name);
  expect(meta("description")).toBeTruthy();
  expect(head.querySelector("link[rel=icon]").getAttribute("href")).toBe("/mark.svg");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.body.querySelector("meta, title, link[rel=canonical]")).toBeNull();
  const url = base + (page === "index" ? "/" : "/" + page + ".html");
  expect(/noindex/i.test(meta("robots"))).toBe(!publicUrls.includes(url));
  if (page === "404") {
    expect(head.querySelector("link[rel=canonical]")).toBeNull();
    return;
  }
  expect(head.querySelectorAll("link[rel=canonical]")).toHaveLength(1);
  expect(head.querySelector("link[rel=canonical]").href).toBe(url);
  expect(meta("og:url")).toBe(url);
  expect(meta("twitter:card")).toBe("summary_large_image");
  for (const site of ["og", "twitter"]) {
    expect(meta(site + ":title")).toBe(doc.title);
    expect(meta(site + ":description")).toBe(meta("description"));
    expect(meta(site + ":image:alt")).toBeTruthy();
    const image = new URL(meta(site + ":image"));
    expect(image.origin).toBe(base);
    expect(existsSync("public" + image.pathname)).toBe(true);
  }
});

test("titles and descriptions distinguish all pages", () => {
  const docs = pages.map(page => parse(page + ".html"));
  expect(new Set(docs.map(doc => doc.title)).size).toBe(pages.length);
  expect(new Set(docs.map(doc => doc.head.querySelector("meta[name=description]").content)).size).toBe(pages.length);
});

test("robots allows crawling including noindex pages and lists the canonical sitemap", () => {
  expect(read("robots.txt").trim().split(/\s*\r?\n\s*/)).toEqual([
    "User-agent: *", "Allow: /", "Sitemap: " + base + "/sitemap.xml",
  ]);
  const xml = new DOMParser().parseFromString(read("sitemap.xml"), "application/xml");
  expect(xml.querySelector("parsererror")).toBeNull();
  expect(xml.documentElement.namespaceURI).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
  expect(Array.from(xml.querySelectorAll("urlset > url > loc"), node => node.textContent)).toEqual(publicUrls);
});

test("initial homepage and schema reflect the same services, provider and price", () => {
  const { head, body } = parse("index.html");
  expect(body.querySelector("main").textContent).toContain(RATE);
  expect(body.querySelector('a[href="/schedule-session.html"]')).toBeTruthy();
  const json = head.querySelector('script[type="application/ld+json"]').textContent;
  expect(json).not.toMatch(/aggregateRating|reviewCount|address|openingHours|localhost|vercel\.app/i);
  const data = JSON.parse(json);
  expect(data["@context"]).toBe("https://schema.org");
  const [org, founder, service] = data["@graph"];
  expect(org).toMatchObject({
    "@type": "EducationalOrganization", name: business.name, url: base + "/",
    areaServed: business.serviceAreas, founder: { "@id": founder["@id"] },
  });
  expect(body.querySelector(`a[href="tel:${org.telephone}"]`)).toBeTruthy();
  expect(body.querySelector(`a[href="mailto:${org.email}"]`)).toBeTruthy();
  expect(founder).toMatchObject({ "@type": "Person", name: business.founder, jobTitle: business.founderRole });
  expect(service).toMatchObject({
    "@type": "Service", provider: { "@id": org["@id"] },
    offers: { url: publicUrls[1], priceSpecification: {
      "@type": "UnitPriceSpecification", price: business.hourlyRate, priceCurrency: "USD", unitCode: "HUR",
    } },
  });
  expect(service.serviceType).toHaveLength(4);
  expect(service.audience.audienceType).toHaveLength(4);
});
