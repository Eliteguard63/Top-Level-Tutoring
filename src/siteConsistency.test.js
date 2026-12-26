import { readFileSync } from "fs";
import { business } from "./business";
import { pages, renderPage } from "../scripts/pages";

const parse = html => new DOMParser().parseFromString(html, "text/html");
const load = name => parse(readFileSync("public/" + name + ".html", "utf8"));

test.each(pages)("$slug keeps the founder introduction separate from company copy", page => {
  const doc = parse(renderPage(page, "/bundle.js"));
  const founder = doc.querySelector("#arie");
  expect(founder.textContent).toContain(business.founderEducation);
  expect(founder.querySelector(".founder-photo img").alt).toContain(business.founder);
  expect(founder.querySelector("a[href*='request'], a[href*='schedule-session']").textContent).toContain("Request a Session");
  founder.remove();
  expect(doc.querySelector("main").textContent).not.toMatch(/\bArie\b|guardian should|Folsom Lake College/);
  expect(doc.querySelector("meta[name=description]").content).not.toContain("Arie");
  if (page.school || page.subject) {
    const faq = doc.querySelector("#faq");
    expect(faq.textContent).toContain("Greater Sacramento");
    expect(faq.textContent).toContain("Zoom");
    expect(faq.querySelector('a[href="/el-dorado-hills-tutoring"]')).toBeTruthy();
  }
});

test("the static home and every landing footer link to the full directory and contact options", () => {
  for (const page of [null, ...pages]) {
    const doc = page ? parse(renderPage(page, "/bundle.js")) : load("index");
    const footer = doc.querySelector("footer");
    for (const target of pages) {
      if (target !== page) expect(footer.querySelector(`a[href="/${target.slug}"]`)).toBeTruthy();
    }
    for (const href of ["/privacy-policy.html", "mailto:" + business.email, "tel:" + business.phone]) {
      expect(footer.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }
  }
});

test("inquiry copy and social previews use company language", () => {
  for (const file of ["index", "schedule-session", "thank-you", "404"]) {
    const doc = load(file);
    expect(doc.querySelector("main").textContent).not.toMatch(/\bArie\b|guardian should/);
    expect(doc.querySelector("meta[name=description]").content).not.toContain("Arie");
  }
  const form = load("schedule-session").querySelector("template").content;
  expect(form.querySelector('a[href^="mailto:"]')).toBeTruthy();
  expect(form.querySelector('a[href^="tel:"]')).toBeTruthy();
});

test.each(pages)("$slug opens the form directly from the header, introduction and founder section", page => {
  const doc = parse(renderPage(page, "/bundle.js"));
  const expected = page.inlineInquiry ? "#request" : doc.querySelector("#request a.cta").getAttribute("href");
  for (const selector of ["header a.cta", "main a.cta", "#arie h2 ~ a"]) {
    expect(doc.querySelector(selector).getAttribute("href")).toBe(expected);
  }
  if (!page.inlineInquiry) {
    expect(expected).toMatch(/^\/schedule-session\.html/);
    expect(doc.querySelector('a[href="#request"]')).toBeNull();
  }
});

test.each(pages)("$slug offers reviews at the request and uses the shared website measurement settings", page => {
  const doc = parse(renderPage(page, "/bundle.js"));
  const reviews = doc.querySelector("#request .request-reviews");
  expect(reviews.querySelector("a").href).toBe(business.reviewsUrl);
  expect(reviews.open).toBe(false);
  expect(doc.querySelector('script[src="/landing-reviews.js"]')).toBeTruthy();
  expect(doc.querySelector('script[src="/campaign.js"]')).toBeTruthy();
  const pixel = doc.querySelector("#meta-pixel").textContent;
  expect(pixel).toContain("fbq('set', 'autoConfig', false");
  expect(pixel.match(/'PageView'/g)).toHaveLength(1);
  expect(pixel).not.toContain("'Lead'");
});

test("founder images share responsive sources with a lazy original JPEG fallback", () => {
  const photo = require("./founderPhoto.json");
  for (const page of pages) {
    const doc = parse(renderPage(page, "/bundle.js"));
    const source = doc.querySelector('#arie picture source[type="image/webp"]');
    expect(source.getAttribute("srcset")).toBe(photo.srcSet);
    expect(source.getAttribute("sizes")).toBe(photo.sizes);
    const img = doc.querySelector("#arie picture img");
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("src")).toBe("/arie-keuning.jpg");
  }
  const variants = photo.srcSet.split(", ");
  expect(variants.length).toBeGreaterThanOrEqual(3);
  for (const variant of variants) {
    const [file, width] = variant.split(" ");
    const image = readFileSync("public" + file);
    expect(image.toString("ascii", 8, 12)).toBe("WEBP");
    expect(image.length).toBeLessThan(parseInt(width, 10) <= 1152 ? 150000 : 350000);
  }
});
