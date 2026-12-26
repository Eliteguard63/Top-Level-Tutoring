// Website ads only. Map an exact campaign tag to fixed labels for the inquiry.
// Never copy arbitrary query strings, click IDs, search terms or URLs.
(() => {
  const key = "tlt-website-campaign";
  const lifetime = 30 * 60 * 1000;
  const tags = {
    utm_source: ["facebook", "instagram"],
    utm_medium: ["paid_social"],
    utm_campaign: ["spring_2027"],
    utm_content: ["confidence", "expertise", "local_trust", "founder"],
  };

  function readTags(params) {
    const result = {};
    for (const [key, allowed] of Object.entries(tags)) {
      const values = params.getAll(key);
      if (values.length !== 1 || !allowed.includes(values[0])) return null;
      result[key] = values[0];
    }
    return result;
  }

  function clear() {
    try { sessionStorage.removeItem(key); } catch { /* Storage is optional. */ }
  }

  function current() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (!saved) return null;
      const age = Date.now() - saved.time;
      if (Number.isFinite(saved.time) && age >= 0 && age < lifetime) {
        const labels = readTags(new URLSearchParams(saved.tags));
        if (labels) return labels;
      }
    } catch { /* Invalid or unavailable storage must not block requests. */ }
    clear();
    return null;
  }

  const params = new URLSearchParams(location.search);
  if ([...params.keys()].some(name => name.startsWith("utm_"))) {
    clear();
    const labels = readTags(params);
    if (labels) {
      try {
        sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), tags: labels }));
      } catch { /* An untagged inquiry is still valid. */ }
    }
  } else {
    current(); // Discard stale labels on the next visit.
  }

  window.websiteCampaign = { current, clear };
})();
