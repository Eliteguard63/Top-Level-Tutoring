import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// Public reviewsUri from the business's Google Places listing.
const listing = "https://www.google.com/maps/place//data=!4m4!3m3!1s0x49234d275d676131:0xe98ae127fa1bb9d3!9m1!1b1?g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAIYBCAA";

export default function GoogleReviews() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [autoPlay, setAutoPlay] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const trackRef = useRef(null);

  /* =========================
     LOAD GOOGLE REVIEW DATA
     ========================= */
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let active = true;
    async function loadReviews() {
      try {
        const response = await fetch("/api/google-reviews", {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!response.ok) return;
        const json = await response.json();
        if (!Array.isArray(json?.reviews)) return;
        const reviews = json.reviews.filter(review =>
          Number.isInteger(review?.rating) && review.rating >= 1 && review.rating <= 5 &&
          typeof review.text?.text === "string" && review.text.text.trim()
        );
        if (active && reviews.length) setData({ ...json, reviews });
      } catch {
        // Network, timeout or invalid JSON: show the direct Google link.
      } finally {
        clearTimeout(timeout);
        if (active) setLoading(false);
      }
    }

    loadReviews();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const reviews = data?.reviews || [];

  /* =========================
     RESPONSIVE CARD COUNT
     ========================= */
  useEffect(() => {
    function updateVisibleCount() {
      if (window.innerWidth >= 1024) {
        setVisibleCount(3);
      } else if (window.innerWidth >= 640) {
        setVisibleCount(2);
      } else {
        setVisibleCount(1);
      }
    }

    updateVisibleCount();

    window.addEventListener("resize", updateVisibleCount);

    return () => {
      window.removeEventListener("resize", updateVisibleCount);
    };
  }, []);

  /* =========================
     REDUCED MOTION
     ========================= */
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateMotionPreference = () => {
      setReducedMotion(mediaQuery.matches);
      setAutoPlay(!mediaQuery.matches);
    };

    updateMotionPreference();

    mediaQuery.addEventListener?.(
      "change",
      updateMotionPreference
    );

    return () => {
      mediaQuery.removeEventListener?.(
        "change",
        updateMotionPreference
      );
    };
  }, []);

  const maxIndex = Math.max(
    0,
    reviews.length - visibleCount
  );

  /* =========================
     SCROLL TO CARD
     ========================= */
  const scrollToIndex = useCallback(
    (requestedIndex) => {
      const track = trackRef.current;

      if (!track || reviews.length === 0) {
        return;
      }

      const targetIndex = Math.max(
        0,
        Math.min(requestedIndex, maxIndex)
      );

      const card = track.children[targetIndex];

      if (!card) {
        return;
      }

      const left =
        card.offsetLeft - track.offsetLeft;

      track.scrollTo({
        left,
        behavior: reducedMotion ? "auto" : "smooth",
      });

      setCurrentIndex(targetIndex);
    },
    [maxIndex, reducedMotion, reviews.length]
  );

  /* =========================
     PREVIOUS / NEXT
     ========================= */
  function previousReview() {
    if (currentIndex <= 0) {
      scrollToIndex(maxIndex);
    } else {
      scrollToIndex(currentIndex - 1);
    }
  }

  function nextReview() {
    if (currentIndex >= maxIndex) {
      scrollToIndex(0);
    } else {
      scrollToIndex(currentIndex + 1);
    }
  }

  /* =========================
     KEEP INDEX VALID ON RESIZE
     ========================= */
  useEffect(() => {
    if (currentIndex > maxIndex) {
      scrollToIndex(maxIndex);
    }
  }, [
    currentIndex,
    maxIndex,
    scrollToIndex,
  ]);

  /* =========================
     DETECT MANUAL SWIPING
     ========================= */
  function handleScroll() {
    const track = trackRef.current;

    if (!track || !track.children.length) {
      return;
    }

    let nearestIndex = 0;
    let nearestDistance = Infinity;

    Array.from(track.children).forEach(
      (card, index) => {
        if (index > maxIndex) {
          return;
        }

        const cardLeft =
          card.offsetLeft - track.offsetLeft;

        const distance = Math.abs(
          track.scrollLeft - cardLeft
        );

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      }
    );

    setCurrentIndex(nearestIndex);
  }

  /* =========================
     AUTO ADVANCE
     ========================= */
  useEffect(() => {
    if (
      paused || !autoPlay ||
      reviews.length <= visibleCount ||
      maxIndex <= 0
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      if (currentIndex >= maxIndex) {
        scrollToIndex(0);
      } else {
        scrollToIndex(currentIndex + 1);
      }
    }, 6500);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    currentIndex,
    maxIndex,
    paused,
    autoPlay,
    reviews.length,
    scrollToIndex,
    visibleCount,
  ]);

  return (
    <section id="google-reviews" className="frame" aria-labelledby="reviews-title">
      <div className="review-heading">
        <span className="tag">Google reviews</span>
        <h2 id="reviews-title">What students and parents say</h2>
        {loading && <p role="status">Loading Google reviews…</p>}
        {!loading && !data && (
          <a href={listing} target="_blank" rel="noopener noreferrer" className="cta">
            Read our reviews on Google
          </a>
        )}
        {data && <div className="rating">
          <img src="https://www.gstatic.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png" alt="Google" />
          {Number.isFinite(data.rating) && data.rating >= 1 && data.rating <= 5 &&
            <strong>{data.rating} / 5 <span aria-hidden="true" className="text-amber-400">★</span></strong>}
          {Number.isInteger(data.userRatingCount) && data.userRatingCount > 0 &&
            <a href={data.googleMapsLinks?.reviewsUri || listing} target="_blank" rel="noopener noreferrer">
              Based on {data.userRatingCount} Google reviews
            </a>}
        </div>}
      </div>
      {reviews.length > 0 && (
        <div
          className="relative mt-7"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >

          {/* REVIEW TRACK */}
          <div
            ref={trackRef}
            onScroll={handleScroll}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            onPointerCancel={() => setPaused(false)}
            className="
              flex cursor-grab snap-x snap-mandatory gap-4
              overflow-x-auto scroll-smooth
              px-1 pb-4
              active:cursor-grabbing
              [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden
            "
          >
            {reviews.map((review) => (
              <article
                key={review.name}
                className="
                  flex h-[310px] shrink-0 snap-start flex-col
                  basis-[92%]
                  sm:basis-[calc(50%-8px)]
                  lg:basis-[calc(33.333%-11px)]
                  p-5
                  transition duration-300
                  hover:-translate-y-1 hover:shadow-lg
                "
              >

                {/* AUTHOR */}
                <div className="flex items-center gap-3">
                  {review.authorAttribution?.photoUri && (
                    <a
                      href={review.authorAttribution?.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0"
                    >
                      <img
                        src={review.authorAttribution.photoUri}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-white"
                        referrerPolicy="no-referrer"
                      />
                    </a>
                  )}

                  <div className="min-w-0 text-left">
                    <a
                      href={review.authorAttribution?.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-sm font-bold text-white hover:text-cyan-700"
                    >
                      {review.authorAttribution?.displayName ||
                        "Google reviewer"}
                    </a>

                    <div className="mt-0.5 text-xs text-slate-500">
                      {review.relativePublishTimeDescription}
                    </div>
                  </div>
                </div>

                {/* STARS + GOOGLE LABEL */}
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div
                    className="text-sm tracking-wide text-amber-400"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(review.rating || 0)}
                  </div>

                  <span className="text-[11px] font-semibold text-slate-200">
                    Google Review
                  </span>
                </div>

                {/* REVIEW TEXT */}
                <div className="relative mt-4 flex-1 overflow-hidden">
                  <p className="text-left text-sm leading-6 text-slate-700">
                    “{review.text?.text ||
                      "Review text unavailable."}”
                  </p>

                  {/* fade long reviews toward bottom */}
                  <div className="review-fade pointer-events-none absolute inset-x-0 bottom-0 h-6" />
                </div>

                {/* ORIGINAL REVIEW */}
                {review.googleMapsUri && (
                  <a
                    href={review.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      relative z-10 mt-3
                      inline-flex items-center
                      text-left text-xs font-semibold
                      text-cyan-700 transition
                      hover:text-cyan-900
                    "
                  >
                    Read full review on Google
                    <span
                      className="ml-1"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>
                )}
              </article>
            ))}
          </div>

          {maxIndex > 0 && (
            <div className="dots flex items-center justify-center">
              <button type="button" onClick={previousReview} aria-label="Show previous Google reviews">
                <ChevronLeft />
              </button>
              {Array.from({ length: maxIndex + 1 }, (_, index) => (
                <button className="dot" key={index} type="button" onClick={() => scrollToIndex(index)}
                  aria-label={`Show review group ${index + 1}`}
                  aria-current={currentIndex === index ? "true" : undefined} />
              ))}
              <button type="button" onClick={nextReview} aria-label="Show next Google reviews">
                <ChevronRight />
              </button>
            </div>
          )}

          {maxIndex > 0 && <p className="text-center text-sm sm:hidden">Swipe to see more reviews</p>}
        </div>
      )}
      {data && <>
        <div className="links">
          <a href={data.googleMapsLinks?.reviewsUri || listing} target="_blank" rel="noopener noreferrer">Read all reviews ↗</a>
          {data.googleMapsLinks?.writeAReviewUri &&
            <a href={data.googleMapsLinks.writeAReviewUri} target="_blank" rel="noopener noreferrer">Write a review ↗</a>}
          {maxIndex > 0 && <button onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? "Pause slides" : "Play slides"}</button>}
        </div>
        <small className="block text-center mt-4">Reviews provided by Google Maps.</small>
      </>}
    </section>
  );
}
