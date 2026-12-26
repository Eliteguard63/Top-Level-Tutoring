// Shared by the standalone scheduling page and the React forms.
(() => {
  // Keep event labels independent of the URL, free text and student selections.
  const sources = new Map([
    ["home", "Homepage"],
    ["parent", "Parent Questionnaire"],
    ["student", "Student Questionnaire"],
    ["schedule", "Schedule Page"],
    ["region", "Regional Form"],
  ]);

  async function submitInquiry(event, payload) {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.getAttribute("aria-busy") === "true" || !form.reportValidity()) return;

    const data = payload || new FormData(form);
    const source = sources.get(form.dataset.inquiry);
    const general = data.get("level") === "General inquiry";
    data.set("inquiryType", general ? "General inquiry" : "Tutoring request");
    if (source) data.set("websiteForm", source);
    const campaign = window.websiteCampaign?.current();
    if (campaign) {
      for (const [name, value] of Object.entries(campaign)) data.set(name, value);
    }
    if (data.has("community")) {
      const town = data.get("community").trim();
      if (town) data.set("community", town);
      else data.delete("community");
    }
    if (data.has("guardianConfirmed")) data.set("contactRole", "Parent or guardian");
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
      window.websiteCampaign?.clear();
      if (source && !general) window.fbq?.("track", "Lead", { source });
    } catch {
      // Tracking may be blocked by the browser.
    }
    setTimeout(() => window.location.replace("/thank-you.html"), 350);
  }

  window.submitInquiry = submitInquiry;
  const template = document.getElementById("schedule-template");
  if (template) {
    const schedule = template.content.querySelector("form[data-schedule]");
    const level = schedule.elements.namedItem("level");
    const confirmation = schedule.elements.namedItem("guardianConfirmed");
    const params = new URLSearchParams(location.search);
    const preset = params.get("subject");
    const fromSchool = params.get("from") === "school";
    const subjects = new Map([["math", "Mathematics"], ["chemistry", "Chemistry"], ["biology", "Biology"], ["physics", "Physics"]]);
    if (schedule.querySelector("#subject") && (fromSchool || subjects.has(preset))) {
      const subject = schedule.elements.namedItem("subject");
      subject.value = subjects.get(preset) || "";
      subject.disabled = false;
      subject.closest("label").hidden = false;
      try {
        const key = fromSchool ? "school-level" : preset + "-level";
        const saved = JSON.parse(sessionStorage.getItem(key));
        sessionStorage.removeItem(key);
        if (saved && Math.abs(Date.now() - saved.time) < 60000) {
          const option = [...level.options].find(item => item.dataset.level === saved.choice);
          if (option) {
            level.value = option.value;
            if (fromSchool) subject.value = subjects.get(saved.course) || "";
          }
        }
      } catch { /* Ask for the level normally when storage is unavailable. */ }
    }
    let previousGuardian;
    function updateContact() {
      const guardian = level.selectedOptions[0]?.hasAttribute("data-guardian") || false;
      if (guardian === previousGuardian) return;
      previousGuardian = guardian;
      confirmation.closest("label").hidden = !guardian;
      confirmation.required = guardian;
      confirmation.disabled = !guardian;
      confirmation.checked = false;
      for (const [field, label] of [["name", "name"], ["email", "email"], ["phone", "phone number"]]) {
        const input = schedule.elements.namedItem(field);
        if (guardian) input.value = "";
        schedule.querySelector('label[for="' + field + '"] span').textContent =
          (guardian ? "Parent or guardian " : "Your ") + label;
      }
    }
    level.addEventListener("change", updateContact);
    updateContact();
    const next = schedule.querySelector("[data-continue]");
    const details = schedule.querySelector("[data-contact]");
    function showContact() {
      if (!schedule.reportValidity()) return;
      updateContact();
      details.hidden = details.disabled = false;
      next.hidden = true;
      details.querySelector("input:enabled").focus();
    }
    next?.addEventListener("click", showContact);
    schedule.addEventListener("submit", event => {
      if (details?.hidden) {
        event.preventDefault();
        showContact();
        return;
      }
      // Recheck a restored or autofilled level even if no change event fired.
      updateContact();
      submitInquiry(event);
    });
    document.getElementById("schedule-contact").replaceWith(schedule);
    template.remove();
  }
})();
