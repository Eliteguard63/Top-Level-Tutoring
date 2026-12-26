import { lazy, Suspense, useEffect, useState } from "react";
import { Navigation, Hero, SubjectExplorer, Founder, Footer } from "./components/Landing";
import GoogleReviews from "./components/GoogleReviews";
import useGoogleReviews from "./components/useGoogleReviews";
import Request from "./components/Request";
import ReadinessQuiz from "./components/ReadinessQuiz";

const Questionnaire = lazy(() => import("./components/InquiryFlow").catch(() => ({
  default: () => <main className="frame band" role="alert">
    <h1>We couldn’t load the questionnaire.</h1>
    <a className="cta" href="#request">Use the short request form →</a>
  </main>,
})));

const currentRoute = () => window.location.hash.slice(1).toLowerCase();
const page = route => ["student", "parent"].includes(route) ? route : "home";

function Home({ route }) {
  const { data, loading } = useGoogleReviews();
  return <div className="site" id="top">
    <a className="skip" href="#main">Skip to content</a>
    <Navigation />
    <main id="main">
      <Hero reviews={data} />
      <SubjectExplorer />
      <Founder />
      <GoogleReviews data={data} loading={loading} />
      <Request showContact={route === "contact"} />
      <ReadinessQuiz />
    </main>
    <Footer />
  </div>;
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    function change(event) {
      setRoute(currentRoute());
      // Only full questionnaire transitions change pages. Section links stay on the homepage.
      const previous = new URL(event.oldURL).hash.slice(1).toLowerCase();
      if (page(previous) !== page(currentRoute())) window.fbq?.("track", "PageView");
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  useEffect(() => {
    const target = document.getElementById(route);
    if (target?.tagName === "DETAILS") target.open = true;
    if (target) target.scrollIntoView?.();
    else if (page(route) !== "home") window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  if (page(route) === "home") return <Home route={route} />;
  return <Suspense fallback={<main className="frame band" role="status">Loading questionnaire…</main>}>
    <Questionnaire key={route} role={route} />
  </Suspense>;
}
