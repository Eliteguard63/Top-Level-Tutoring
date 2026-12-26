// Enhance the subject pages without loading React until a React lab is near.
(() => {
  const byId = id => document.getElementById(id);
  const request = document.querySelector("#request a");
  const subject = new URL(request.href).searchParams.get("subject");
  const school = document.body.dataset.school;

  function exercises() {
    const levels = byId("levels");
    const buttons = [...levels.querySelectorAll("button")];
    const panels = buttons.map(button => byId(button.getAttribute("aria-controls")));
    let choice;
    let course = school === "elementary" ? "math" : null;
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
        if (school) {
          if (panels[i].dataset.subject) course = panels[i].dataset.subject;
          panels[i].querySelector("[role=status]").textContent = "";
          panels[i].querySelectorAll("button").forEach(answer => answer.removeAttribute("aria-pressed"));
        } else {
          choice = ["elementary", "middle", "high", "college"].includes(id) ? id : null;
        }
        show(i);
      };
    });
    show(Math.max(0, buttons.findIndex(button => button.hasAttribute("data-initial"))));
    levels.hidden = false;

    for (const sheet of document.querySelectorAll(".sheet[role=group]")) {
      const answers = sheet.querySelectorAll("button");
      const solution = sheet.querySelector("[data-solution]");
      const hint = sheet.closest(".sample").querySelector("[data-hint]") || solution;
      const correct = school ? "Yes! " : subject === "math" ? "Correct! " : "Exactly. ";
      solution.hidden = true;
      for (const answer of answers) {
        answer.onclick = () => {
          for (const other of answers) other.setAttribute("aria-pressed", other === answer);
          sheet.querySelector("[role=status]").textContent = answer.hasAttribute("data-correct")
            ? correct + solution.textContent
            : "Try again. " + hint.textContent;
        };
      }
    }

    // A school page already identifies a level. Only an explicit course selection
    // on the high school or college page should suggest a subject.
    if (school) {
      for (const link of document.querySelectorAll('a[href^="/schedule-session.html"]')) {
        link.addEventListener("click", () => {
          try {
            sessionStorage.setItem("school-level", JSON.stringify({ choice: school, course, time: Date.now() }));
          } catch { /* The scheduler still allows manual selection. */ }
        });
      }
      return;
    }
    if (!subject) return; // A city exercise does not imply a scheduling preference.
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
