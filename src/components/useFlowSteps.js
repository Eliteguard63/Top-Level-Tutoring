import { useState } from "react";

export default function useFlowSteps() {
  const [history, setHistory] = useState(["intro"]);
  const step = history[history.length - 1];
  const advance = next => setHistory(path =>
    path[path.length - 1] === next ? path : [...path, next]
  );
  const back = () => setHistory(path => path.length > 1 ? path.slice(0, -1) : path);
  // All routes have five transitions from introduction to contact details.
  const stepNumber = history.length - 1;
  const stepCount = 5;
  return { step, advance, back, stepNumber, stepCount, progressPct: stepNumber * 100 / stepCount };
}
