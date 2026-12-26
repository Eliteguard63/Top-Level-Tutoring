import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { business, levels, RATE } from "../business";
import MoleculeViewer from "./MoleculeViewer";

export function Navigation() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const header = useRef(null);
  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);
  return (
    <header className="frame" ref={header}
      onClick={e => { if (e.target.closest("a")) setOpen(false); }}>
      <a className="logo" href="#top"><img src="/mark.svg" alt="" width="38" height="32" />{business.name}</a>
      <button className="menu" ref={toggle} aria-expanded={open} aria-controls="navigation"
        aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <path d={open ? "M4 4L18 18M4 18L18 4" : "M1 5H21M1 11H21M1 17H21"} stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <nav id="navigation" aria-label="Main" className={open ? "open" : ""}>
        <a href="#subjects">Subjects</a><a href="#arie">Meet Arie</a><a href="#request">Pricing</a>
      </nav>
      <a className="cta" href="#request">Request a Session</a>
    </header>
  );
}

function HeroRating({ data }) {
  const { rating, userRatingCount: count } = data || {};
  if (!Number.isFinite(rating) || rating < 1 || rating > 5 || !Number.isInteger(count) || count < 1) return null;

  return <a className="hero-rating" href="#google-reviews">
    <strong>{rating.toFixed(1)}</strong>
    <span className="sr-only"> out of 5 from </span>
    <span className="stars" aria-hidden="true" style={{ "--filled": `${rating * 20}%` }}>★★★★★</span>
    <span>{count} Google {count === 1 ? "review" : "reviews"}</span>
  </a>;
}

export function Hero({ reviews }) {
  return <div className="hero frame">
    <div>
      <span className="tag">{business.serviceAreas[0]} &nbsp; / &nbsp; Online</span>
      <h1>Math and <br />science, <br /><em>made clear.</em></h1>
      <p>One-on-one tutoring from elementary school through college. Meet in person in Folsom or El Dorado Hills, or join online from anywhere.</p>
      <div className="actions">
        <a className="cta" href="#request">Request a Session &nbsp; ↗</a>
        <a href="#subjects">Explore subjects ↓</a>
      </div>
      <div className="hero-meta">
        <small>{RATE} &nbsp; · &nbsp; In person or online</small>
        <HeroRating data={reviews} />
      </div>
    </div>
    <MoleculeViewer />
  </div>;
}

// A failed chunk download should leave subject descriptions and inquiries available.
const loadLab = load => lazy(() => load().catch(() => ({
  default: () => <p role="alert">The interactive lab couldn’t load. Refresh the page to try again.</p>,
})));
const Laboratory = loadLab(() => import("./lab/Laboratory"));
const Experiments = loadLab(() => import("./lab/Experiments.jsx"));

const topics = [
  ["Math", "From fractions to calculus", "Draw a fraction, solve an equation or see what a derivative tells you about a curve."],
  ["Biology", "From cells to ecosystems", "Trace a trait through a family tree or work through an AP Biology data question."],
  ["Chemistry", "From atoms to reactions", "Use a molecular model to explain why water bends and methane forms a tetrahedron."],
  ["Physics", "From motion to energy", "Sketch the forces on a moving object before choosing an equation."],
];

export function SubjectExplorer() {
  const [topic, setTopic] = useState(topics[0]);
  const Lab = topic[0] === "Biology" || topic[0] === "Chemistry" ? Laboratory : Experiments;
  const panel = useRef(null);
  const [ready, setReady] = useState(!window.IntersectionObserver);
  useEffect(() => {
    if (ready) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setReady(true);
    }, { rootMargin: "120px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, [ready]);
  const placeholder = <div className="lab-loading" role="status">{ready && `Loading ${topic[0]} lab…`}</div>;
  return <section id="subjects" className="frame band">
    <span className="tag">What we're working on</span>
    <h2>Bring the problem that stumped you.</h2>
    <div className="tabs" role="group" aria-label="Explore subjects">
      {topics.map(item => <button key={item[0]} aria-pressed={item === topic} aria-controls="subject-panel"
        onClick={() => { setReady(true); setTopic(item); }}>{item[0]}</button>)}
    </div>
    <div id="subject-panel" ref={panel} role="region" aria-label={topic[0]}>
      <div className="lab-intro" aria-live="polite">
        <h3>{topic[1]}</h3><p>{topic[2]}</p>
        <a href={`/${topic[0].toLowerCase()}-tutoring`}>Explore {topic[0]} Tutoring →</a>
      </div>
      {ready ? <Suspense fallback={placeholder}><Lab subject={topic[0]} /></Suspense> : placeholder}
    </div>
    <details id="services">
      <summary>All subjects and study skills by level</summary>
      {levels.map(level => <p key={level.label}>
        <strong>{level.page ? <a href={level.page}>{level.label} →</a> : level.label}</strong>
        <br />{level.subjects.join(" · ")}
      </p>)}
      <p>Personalized lesson plans include guided practice, test preparation, study strategies and weekly goals.</p>
    </details>
  </section>;
}

export function Founder() {
  const [video, setVideo] = useState(false);
  return <div className="paper" id="arie">
    <section className="frame split band" id="about">
      <img className="portrait" width="4032" height="3024" loading="lazy" decoding="async"
        src="/arie-keuning.jpg" alt="Arie Keuning speaking at an education panel" />
      <div>
        <span className="tag">Founder &amp; Lead Tutor</span>
        <h2>Meet {business.founder}</h2>
        <p>As a molecular biology student and the founder of {business.name}, I've always been fascinated by how complex ideas can become surprisingly simple when they're explained the right way.</p>
        <p>I believe every student is capable of understanding challenging material. Sometimes, all it takes is a different perspective, a little patience, and someone willing to meet them where they are.</p>
        <p>My goal is to help students develop the confidence, curiosity, and independent thinking they need to succeed long after our sessions end.</p>
        <a href="#request"><b>Work with Arie ↗</b></a>
        <details id="video" onToggle={e => setVideo(e.currentTarget.open)}>
          <summary>Watch Arie’s tutoring overview</summary>
          {video && <iframe title="Top Level Tutoring — A Personalized Approach"
            src="https://www.youtube-nocookie.com/embed/BJMI5NYQ3yg" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" />}
        </details>
      </div>
    </section>
  </div>;
}

export function Footer() {
  return <footer className="frame">
    <span>© {new Date().getFullYear()} {business.name}</span>
    <div className="links">
      <a href="/math-tutoring">Math tutoring</a>
      <a href="/biology-tutoring">Biology Tutoring</a>
      <a href="/chemistry-tutoring">Chemistry Tutoring</a>
      <a href="/physics-tutoring">Physics Tutoring</a>
      {levels.filter(level => level.page).map(level => <a key={level.page} href={level.page}>{level.label}</a>)}
      <a href="/sacramento-tutoring">Service areas</a>
      <a href="/folsom-tutoring">Folsom tutoring</a>
      <a href="/el-dorado-hills-tutoring">El Dorado Hills tutoring</a>
      <a href={`tel:${business.phone}`}>530-683-2309</a>
      <a href={`mailto:${business.email}`}>{business.email}</a>
    </div>
    <div className="links">
      <a href="/privacy-policy.html">Privacy policy</a>
      <a href="https://www.instagram.com/ariekeuning">Instagram</a>
      <a href="https://www.facebook.com/ariekeuning">Facebook</a>
      <a href="https://www.linkedin.com/in/arie-keuning-370636139">LinkedIn</a>
    </div>
    <a href="#top">Back to top ↑</a>
  </footer>;
}
