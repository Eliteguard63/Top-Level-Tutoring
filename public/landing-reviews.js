// Leave the static Google Maps link available without JavaScript or Places data.
(() => {
  const panel = document.querySelector(".request-reviews");
  if (!panel) return;
  const card = panel.querySelector('[role="status"]');
  const next = panel.querySelector("button");

  function display(reviews, index) {
    const review = reviews[index];
    const author = review.authorAttribution;
    const name = document.createElement("b");
    name.textContent = author.displayName;
    if (author.uri && /^https:\/\/(www\.|maps\.)?google\.com\//.test(author.uri)) {
      const profile = document.createElement("a");
      profile.href = author.uri;
      profile.target = "_blank";
      profile.rel = "noopener noreferrer";
      profile.textContent = author.displayName;
      name.replaceChildren(profile);
    }
    const stars = document.createElement("span");
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", review.rating + " out of 5 stars");
    stars.textContent = "★".repeat(review.rating);
    const quote = document.createElement("blockquote");
    quote.textContent = review.text.text;
    const credit = document.createElement("div");
    credit.className = "review-credit";
    credit.textContent = "Google Maps · Review " + (index + 1) + " of " + reviews.length;
    card.replaceChildren(name, stars, quote, credit);
  }

  async function load() {
    if (!panel.open) return;
    panel.removeEventListener("toggle", load);
    card.textContent = "Loading Google reviews…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch("/api/google-reviews", { signal: controller.signal });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data?.reviews)) return;
      const reviews = data.reviews.filter(item =>
        Number.isInteger(item?.rating) && item.rating >= 1 && item.rating <= 5 &&
        typeof item.text?.text === "string" && item.text.text.trim() &&
        typeof item.authorAttribution?.displayName === "string" && item.authorAttribution.displayName.trim()
      );
      if (!reviews.length) return;
      let index = 0;
      display(reviews, index);
      next.hidden = reviews.length < 2;
      next.onclick = () => {
        index = (index + 1) % reviews.length;
        display(reviews, index);
      };
    } catch {
      // The listing link remains usable after a timeout or network failure.
    } finally {
      clearTimeout(timeout);
      if (!card.querySelector("blockquote")) card.textContent = "Reviews couldn’t load here.";
    }
  }
  panel.addEventListener("toggle", load);
  if (panel.open) load();
})();
