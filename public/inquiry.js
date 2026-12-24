// Shared by the standalone scheduling page and the React forms.
(() => {
  async function submitInquiry(event, payload) {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.getAttribute("aria-busy") === "true") return;

    const data = payload || new FormData(form);
    const submit = form.querySelector('button[type="submit"]');
    const error = form.querySelector('[role="alert"]');
    const label = submit.textContent;
    const controls = Array.from(form.elements).filter(control => !control.disabled);
    error.textContent = "";
    form.setAttribute("aria-busy", "true");
    controls.forEach(control => { control.disabled = true; });
    submit.textContent = "Sending…";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok || (await response.json()).ok !== true) {
        throw new Error("Submission not confirmed");
      }
    } catch {
      controls.forEach(control => { control.disabled = false; });
      submit.textContent = label;
      form.removeAttribute("aria-busy");
      error.textContent = "We couldn’t confirm your inquiry. Check your connection and try again. Your answers are still here.";
      error.focus();
      return;
    } finally {
      clearTimeout(timeout);
    }

    // Keep the form locked until navigation. Analytics failures must never invite a retry.
    submit.textContent = "Sent";
    try {
      window.fbq?.("track", "Lead", { source: "Schedule Page" });
    } catch {
      // Tracking may be blocked by the browser.
    }
    setTimeout(() => window.location.replace("/thank-you.html"), 350);
  }

  window.submitInquiry = submitInquiry;
  document.querySelector("form[data-schedule]")?.addEventListener("submit", submitInquiry);
})();
