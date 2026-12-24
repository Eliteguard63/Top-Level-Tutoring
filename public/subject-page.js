// Enhance the subject pages without loading React until a React lab is near.
(() => {
  const byId = id => document.getElementById(id);
  const request = document.querySelector("#request a");
  const subject = new URL(request.href).searchParams.get("subject");

  function exercises() {
    const levels = byId("levels");
    const buttons = [...levels.querySelectorAll("button")];
    const panels = buttons.map(button => byId(button.getAttribute("aria-controls")));
    let choice;
    function show(index) {
      buttons.forEach((button, i) => {
        button.setAttribute("aria-pressed", i === index);
        panels[i].hidden = i !== index;
      });
    }
    buttons.forEach((button, i) => {
      button.onclick = () => {
        // A topic like Organic or a combined AP/college tab cannot determine a grade.
        const id = panels[i].id;
        choice = ["elementary", "middle", "high", "college"].includes(id) ? id : null;
        show(i);
      };
    });
    show(0);
    levels.hidden = false;

    for (const sheet of document.querySelectorAll(".sheet[role=group]")) {
      const answers = sheet.querySelectorAll("button");
      const solution = sheet.querySelector("[data-solution]");
      solution.hidden = true;
      for (const answer of answers) {
        answer.onclick = () => {
          for (const other of answers) other.setAttribute("aria-pressed", other === answer);
          sheet.querySelector("[role=status]").textContent = answer.hasAttribute("data-correct")
            ? (subject === "math" ? "Correct! " : "Exactly. ") + solution.textContent
            : "Try again. " + (sheet.querySelector("[data-hint]") || solution).textContent;
        };
      }
    }

    // Only an explicit choice goes to the next form. Keep school level out of URLs.
    request.addEventListener("click", () => {
      try {
        sessionStorage.removeItem(subject + "-level");
        if (choice) sessionStorage.setItem(subject + "-level", JSON.stringify({ choice, time: Date.now() }));
      } catch { /* The scheduler is still usable with storage blocked. */ }
    });
  }

  function deferLab() {
    const root = document.querySelector("#lab [data-bundle]");
    if (!root) return;
    root.classList.add("pending");
    function load() {
      const script = document.createElement("script");
      script.src = root.dataset.bundle;
      script.onerror = () => { root.textContent = "The lab couldn’t load. Refresh to try again."; };
      document.head.append(script);
    }
    if (!window.IntersectionObserver) return load();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load();
    }, { rootMargin: "240px" });
    observer.observe(root);
  }

  exercises();
  deferLab();
})();
