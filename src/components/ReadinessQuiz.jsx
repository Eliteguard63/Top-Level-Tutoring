import { useEffect, useMemo, useState } from "react";

const questions = [
  {
    id: "q1",
    text: "How confident do you feel with your current math/science class?",
    options: [
      { value: "high", label: "Very confident" },
      { value: "medium", label: "Somewhat confident" },
      { value: "low", label: "Not confident yet" },
    ],
  },
  {
    id: "q2",
    text: "How often do you complete homework on time?",
    options: [
      { value: "always", label: "Always" },
      { value: "usually", label: "Usually" },
      { value: "rarely", label: "Sometimes/rarely" },
    ],
  },
  {
    id: "q3",
    text: "What best describes your study routine?",
    options: [
      { value: "system", label: "I have a system and schedule" },
      { value: "some", label: "I study but inconsistently" },
      { value: "none", label: "I cram / not sure how to study" },
    ],
  },
  {
    id: "q4",
    text: "When you get stuck on a problem, what happens next?",
    options: [
      { value: "strategy", label: "I try strategies and usually solve it" },
      { value: "ask", label: "I ask a friend/teacher or look it up" },
      { value: "stuck", label: "I get stuck and move on" },
    ],
  },
  {
    id: "q5",
    text: "Time until next test/major assignment?",
    options: [
      { value: "soon", label: "This week" },
      { value: "near", label: "Within 2–3 weeks" },
      { value: "far", label: "A month or more" },
    ],
  },
  {
    id: "q6",
    text: "Biggest help you want from tutoring right now?",
    options: [
      { value: "content", label: "Understanding content" },
      { value: "practice", label: "Practice & problem-solving" },
      { value: "skills", label: "Study/test strategies & planning" },
    ],
  },
];


function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem("quiz-answers"));
    if (Number.isInteger(saved?.step) && saved.step >= 0 && saved.step < questions.length && saved.answers) {
      return saved;
    }
  } catch { /* Storage is optional. */ }
  return { step: 0, answers: {} };
}

export default function ReadinessQuiz() {
  const [saved] = useState(restore);
  const [step, setStep] = useState(saved.step);
  const [answers, setAnswers] = useState(saved.answers);
  const total = questions.length;
  const current = questions[step];
  useEffect(() => {
    try {
      localStorage.setItem("quiz-answers", JSON.stringify({ answers, step }));
    } catch { /* Continue without persistence. */ }
  }, [answers, step]);

  const answered = questions.filter(question => answers[question.id] != null).length;
  const progress = Math.round((answered / total) * 100);

  function select(value) {
    setAnswers(a => ({ ...a, [current.id]: value }));
  }
  function next() {
    if (step < total - 1) setStep(s => s + 1);
  }
  function back() {
    if (step > 0) setStep(s => s - 1);
  }
  function reset() {
    setAnswers({});
    setStep(0);

  }

  // --- Scoring (simple bands) ---
  const score = useMemo(() => {
    const weights = {
      high: 0, medium: 1, low: 2,
      always: 0, usually: 1, rarely: 2,
      system: 0, some: 1, none: 2,
      strategy: 0, ask: 1, stuck: 2,
      soon: 2, near: 1, far: 0
    };
    return Object.entries(answers).reduce((sum, [, v]) => sum + (weights[v] ?? 0), 0);
  }, [answers]);

  const done = answered === total;

  let band = "Explorer", msg = "You’re in good shape—let’s sharpen with targeted practice and a study blueprint.";
  if (score >= 4 && score <= 7) { band = "Momentum Builder"; msg = "You’ll benefit from consistent problem-solving reps + structured weekly goals."; }
  if (score >= 8) { band = "Launch Support"; msg = "Let’s stabilize the foundation quickly and build confident test-day habits."; }


  return <details className="frame" id="quiz">
    <summary>Take the optional 1-minute readiness quiz</summary>
    <div className="subject">
      <div role="progressbar" aria-label="Quiz progress" aria-valuenow={progress}>
        <div style={{ width: progress + "%" }} />
      </div>
      <div aria-live="polite">
        {done ? <>
          <h3>{band}</h3>
          <p>{msg}</p>
          <p>One-on-one tutoring includes weekly goals, check-ins, practice and study strategies tailored to your current unit.</p>
          <div className="links">
            <a className="cta" href="#request">Request a Session</a>
            <a href="#student">I’m a Student</a><a href="#parent">I’m a Parent</a>
            <button onClick={reset}>Retake</button>
          </div>
          <details><summary>Your responses</summary>
            {questions.map(q => <p key={q.id}>{q.text}<br /><b>{q.options.find(o => o.value === answers[q.id])?.label}</b></p>)}
          </details>
        </> : <>
          <h3>{current.text}</h3>
          {current.options.map(option => <button className="answer" key={option.value}
            aria-pressed={answers[current.id] === option.value} onClick={() => select(option.value)}>
            {option.label}
          </button>)}
          <div className="links">
            <button disabled={!step} onClick={back}>← Back</button>
            <small>{step + 1} of {total}</small>
            <button className="cta" disabled={!answers[current.id]} onClick={next}>Next →</button>
          </div>
        </>}
      </div>
    </div>
  </details>;
}
