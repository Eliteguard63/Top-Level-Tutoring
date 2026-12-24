import { useEffect, useState } from "react";

export default function useGoogleReviews() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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

    // Skip a mount already cleaned up by React's development Strict Mode replay.
    Promise.resolve().then(() => {
      if (active) loadReviews();
    });
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return { data, loading };
}
