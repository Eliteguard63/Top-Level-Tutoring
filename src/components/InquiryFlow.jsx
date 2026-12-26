import { business, levels, localArea, RATE } from "../business";
import TutoringFormat from "./TutoringFormat";
import React, { useState } from "react";
import useFlowSteps from "./useFlowSteps";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

/* ---------------------------
   Motion / style utilities
---------------------------- */
const stepVariants = {
  initial: { opacity: 0, x: 30, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -30, scale: 0.98 },
};
const stepTransition = { type: "tween", duration: 0.28, ease: "easeInOut" };

// AnimatePresence mounts the next heading after the outgoing step exits.
function focusStep(heading) {
  if (!heading) return;
  heading.focus({ preventScroll: true });
  const { top, bottom } = heading.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) {
    heading.closest(".flow-panel").scrollIntoView?.({ block: "start", behavior: "instant" });
  }
}

export default function InquiryFlow({ role }) {
  return <MotionConfig reducedMotion="user"><Steps role={role} /></MotionConfig>;
}

function Steps({ role }) {
  const parent = role === "parent";
  const [level, setLevel] = useState(null);
  const [goal, setGoal] = useState("");
  const guardian = parent || level?.guardian;
  const contact = guardian ? "Parent or guardian" : "Your";
  const { step, advance, back, stepNumber, stepCount, progressPct } = useFlowSteps();

  const [subject, setSubject] = useState("");
  const [topicDetails, setTopicDetails] = useState("");
  const [time, setTime] = useState("");
  const [ampm, setAmPm] = useState("AM");
  const [days, setDays] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [format, setFormat] = useState(business.formats[0]);
  const [canCall, setCanCall] = useState(false);

  const [studySubjects, setStudySubjects] = useState("");
  const [studyOptions, setStudyOptions] = useState({});
  const [confirmed, setConfirmed] = useState(false);

  function chooseLevel(next) {
    if (next !== level) {
      setLevel(next);
      setGoal("");
      setSubject("");
      setTopicDetails("");
      setStudySubjects("");
      setStudyOptions({});
      setConfirmed(false);
      if (!parent && Boolean(next.guardian) !== Boolean(level?.guardian)) {
        setName("");
        setEmail("");
        setPhone("");
        setCanCall(false);
      }
    }
    advance("options");
  }

  const goals = {
    master: level?.guardian ? "Practice a Subject" : "Master a Subject",
    test: level?.guardian ? "Get Ready for a Quiz or Test" : "Prepare for a Test",
    study: level?.guardian ? "Build Homework Habits" : "Build Stronger Study Skills",
  };

  const handleOptionChange = (option) => {
    setStudyOptions((prev) => ({ ...prev, [option]: !prev[option] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (level.guardian && !confirmed) return;
    const formData = new FormData(e.currentTarget);
    formData.set("contactRole", guardian ? "Parent or guardian" : "Student");
    formData.set("goal", goals[goal]);
    if (goal === "study") {
      formData.set("studySubjects", studySubjects);
      formData.set("studyOptions", JSON.stringify(studyOptions));
    } else {
      formData.set("subject", subject);
      formData.set("topicDetails", topicDetails);
    }
    formData.append("time", time ? `${time} ${ampm}` : "");
    formData.append("days", days);
    formData.set("role", role);
    formData.set("level", level.label);
    formData.append("canCall", canCall ? "Yes" : "No");

    return window.submitInquiry(e, formData);
  };

  return (
    <div className="site">
      <header className="frame">
        <a className="logo" href="/"><img src="/mark.svg" alt="" width="38" />{business.name}</a>
        <a href="/">← Back to Home</a>
      </header>
      <main className="frame band split">
        <div className="flow-panel">
          <div className="tag mb-2" role="status">
            {step === "intro" ? `Optional questionnaire · ${stepCount} steps` : `Step ${stepNumber} of ${stepCount}`}
          </div>
          <div role="progressbar" aria-label="Inquiry progress" aria-valuenow={progressPct} className="relative mb-6">
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <motion.div
                className="h-full"
                style={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {step === "intro" && (
              <motion.div
                key="intro"
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={stepTransition}
                className="relative w-full"
              >
                <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-4">
                  {parent ? "Welcome, parents and guardians!" : "Welcome, students!"}
                </h1>
                <p className="text-base mb-8">
                  {parent
                    ? "Tell us about your student so we can plan your first session."
                    : "Tell us what you want to learn so we can plan your first session."}
                </p>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "tween", duration: 0.12 }}
                  onClick={() => advance("select-level")}
                  className="w-full text-lg py-4 cta"
                >
                  Let’s Get Started
                </motion.button>

                <a className="back inline-block mt-4" href="#request">Use the short request form instead →</a>
              </motion.div>
            )}

            {step === "select-level" && (
              <motion.div
                key="select-level"
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={stepTransition}
                className="relative w-full"
              >
                <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-8">
                  {parent ? "What level is your student in?" : "What level are you in?"}
                </h1>

                <div className="flex flex-col items-center gap-4">
                  {levels.map(item => (
                    <motion.button
                      key={item.label}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "tween", duration: 0.12 }}
                      onClick={() => chooseLevel(item)}
                      className="w-full max-w-sm px-3 text-lg py-4 cta"
                    >
                      {item.label}
                    </motion.button>
                  ))}
                </div>

                <motion.button
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "tween", duration: 0.12 }}
                  onClick={back}
                  className="back mt-8"
                >
                  &larr; Back
                </motion.button>
              </motion.div>
            )}

            {(step === "options" || step === "details") && (
              <motion.div key={step} variants={stepVariants} initial="initial" animate="animate"
                exit="exit" transition={stepTransition} className="relative w-full">
                <p className="text-base mb-2">{level.label}</p>
                {level.guardian && (
                  <p className="mb-4">
                    A parent or guardian must complete this request. Please leave out the student’s personal information.
                  </p>
                )}
                {step === "options" ? (
                  <>
                    <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-4">
                      {parent ? "What would help your student most?" : "What would you like help with?"}
                    </h1>
                    <p className="mb-6">{level.subjects.join(" · ")}</p>
                    <div className="flex flex-col gap-4">
                      {Object.entries(goals).map(([key, label]) => (
                        <motion.button key={key} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          className="w-full text-lg py-4 cta"
                          onClick={() => { setGoal(key); advance("details"); }}>
                          {label}
                        </motion.button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-6">{level[goal]}</h1>
                    {goal === "study" ? (
                      <>
                        <label htmlFor="subjects-to-practice">Subjects to practice</label>
                        <textarea id="subjects-to-practice" value={studySubjects}
                          onChange={e => setStudySubjects(e.target.value)}
                          placeholder={level.example}
                          className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg mb-6 resize-none" />
                        <h2 className="text-xl font-semibold mb-4">What would help most?</h2>
                        <div className="space-y-4 mb-6">
                          {(level.guardian ? [
                            ["memory", "Remember facts with pictures and games"],
                            ["routine", "Make a homework checklist"],
                            ["practice", "Practice a little each day"],
                            ["combo", "Put these ideas into a weekly plan"],
                          ] : [
                            ["memory", "Discover new memory techniques"],
                            ["learner", "Find effective ways to learn"],
                            ["ai", "Learn to create practice tests using AI tools"],
                            ["combo", "Combine study strategies into one personalized plan"],
                          ]).map(([key, label]) => (
                            <motion.label
                              key={key}
                              whileTap={{ scale: 0.98 }}
                              className="flex items-center gap-3 text-lg"
                            >
                              <input
                                type="checkbox"
                                checked={!!studyOptions[key]}
                                onChange={() => handleOptionChange(key)}
                                className="h-5 w-5 accent-cyan-600"
                              />
                              {label}
                            </motion.label>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <p>{level.example}</p>
                        <label htmlFor="practice-subject">Subject</label>
                        <input type="text" id="practice-subject" value={subject}
                          onChange={e => setSubject(e.target.value)} placeholder="Subject"
                          className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg mb-4" />
                        <label htmlFor="topic-details">Topic details (optional)</label>
                        <textarea id="topic-details" value={topicDetails}
                          onChange={e => setTopicDetails(e.target.value)} rows={3} placeholder={level.detail}
                          className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg mb-6 resize-none" />
                      </>
                    )}
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="w-full text-lg py-3 cta"
                      onClick={() => advance("time-selection")}>
                      Next
                    </motion.button>
                  </>
                )}
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
                  onClick={back} className="back mt-4">
                  &larr; Back
                </motion.button>
              </motion.div>
            )}

            {step === "time-selection" && (
              <motion.div
                key="time-selection"
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={stepTransition}
                className="relative w-full"
              >
                <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-6">
                  Which days work best for tutoring?
                </h1>

                <label htmlFor="days">Preferred days</label>
                <textarea
                  id="days" value={days}
                  onChange={(e) => setDays(e.target.value)}
                  placeholder="e.g., Mon and Wed"
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg mb-6 resize-none"
                />

                <h2 className="text-2xl font-bold mb-4">
                  Which times of the day do you prefer?
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-4 mb-6">
                  <label>Preferred time
                    <input type="text" value={time}
                      onChange={(e) => setTime(e.target.value)}
                      placeholder="e.g., 4:00"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg"
                    />
                  </label>
                  <label>AM or PM
                    <select value={ampm}
                      onChange={(e) => setAmPm(e.target.value)}
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg text-lg"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </label>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "tween", duration: 0.12 }}
                  onClick={() => advance("final-info")}
                  className="w-full text-lg py-3 cta"
                >
                  Next
                </motion.button>

                <motion.button
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "tween", duration: 0.12 }}
                  onClick={back}
                  className="back mt-4"
                >
                  &larr; Back
                </motion.button>
              </motion.div>
            )}

            {step === "final-info" && (
              <motion.div
                key="final-info"
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={stepTransition}
                className="relative w-full"
              >
                <form data-inquiry={role} action="https://formspree.io/f/xblonwwg" method="POST" onSubmit={handleSubmit}>
                  <h1 tabIndex={-1} ref={focusStep} className="text-3xl font-bold mb-6">
                    {guardian ? "Parent or guardian contact information" : "Your contact information"}
                  </h1>
                  {level.guardian && (
                    <label className="block mb-4">
                      <input type="checkbox" className="mr-2" required name="guardianConfirmed"
                        checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
                      I am the parent or guardian and these are my contact details.
                    </label>
                  )}

                  <label>{contact} name
                    <input name="name" autoComplete="name" required type="text" value={name}
                      onChange={e => setName(e.target.value)} />
                  </label>
                  <label>{contact} email
                    <input name="email" autoComplete="email" required type="email" value={email}
                      onChange={e => setEmail(e.target.value)} />
                  </label>
                  <label>{contact} phone number
                    <input name="phone" autoComplete="tel" required type="tel" value={phone}
                      onChange={e => setPhone(e.target.value)} />
                  </label>
                  <TutoringFormat value={format} onChange={(e) => setFormat(e.target.value)} />
                  <label className="flex items-center text-lg mb-6">
                    <input
                      type="checkbox"
                      className="mr-3 h-5 w-5 accent-cyan-600"
                      checked={canCall}
                      onChange={(e) => setCanCall(e.target.checked)}
                    />
                    Would you like to receive a phone call?
                  </label>

                  <p role="alert" tabIndex={-1} className="font-medium text-red-800" />
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "tween", duration: 0.12 }}
                    type="submit"
                    className="w-full text-lg py-3 cta"
                  >
                    Submit
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -1, scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "tween", duration: 0.12 }}
                    onClick={back}
                    type="button"
                    className="back mt-4"
                  >
                    &larr; Back
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <aside className="flow-aside">
          <span className="tag">In person &amp; online</span>
          <h2>{RATE}</h2>
          <p>Meet in person in {localArea}, or online via Zoom with interactive whiteboards.</p>
          <p>Work one-on-one with us to practice challenging problems and build study habits that last.</p>
          <img width="1920" height="1080" loading="lazy" src="/Pic2.jpg" alt="Tutoring session" />
        </aside>
      </main>
      <footer className="frame">© {new Date().getFullYear()} {business.name}<a href="/privacy-policy.html">Privacy policy</a></footer>
    </div>
  );
}
