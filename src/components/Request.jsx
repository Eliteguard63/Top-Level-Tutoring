import { useState } from "react";
import { business, levels, RATE } from "../business";
import TutoringFormat from "./TutoringFormat";

function Pricing() {
  return <div>
    <span className="tag">In person &amp; online</span>
    <h2>Request a session</h2>
    <div className="price">{RATE}</div>
    <p>Meet locally or work together over Zoom with a shared interactive whiteboard. The rate is the same from your first session onward.</p>
    <a className="areas" href="/sacramento-tutoring">Explore our service areas →</a>
    <p>We’ll follow up to confirm a time. For grades K–8, a parent or guardian must submit the request using their own contact information.</p>
    <small>Optional questionnaires</small>
    <div className="links">
      <a href="#student">Student questionnaire →</a>
      <a href="#parent">Parent questionnaire →</a>
    </div>
    <details>
      <summary>Scheduling and contact</summary>
      <p>Tell us which days and times work for you. We’ll confirm availability and answer any questions about scheduling or cancellations.</p>
      <p>Call or leave a voicemail at <a href="tel:+15306832309">530-683-2309</a> or email <a href="mailto:arie@topleveltutoring.com">arie@topleveltutoring.com</a>.</p>
    </details>
  </div>;
}

export default function Request({ showContact }) {
  const [level, setLevel] = useState("");
  const [expanded, setExpanded] = useState(false);
  const guardian = levels.some(item => item.label === level && item.guardian);
  const contact = guardian ? "Parent or guardian" : "Your";
  const open = expanded || showContact;
  return <section className="frame band split" id="request">
    <Pricing />
    <form id="contact" data-inquiry="home" className="request-form" action="https://formspree.io/f/xblonwwg"
      method="POST" onSubmit={window.submitInquiry}>
      <input type="hidden" name="_subject" value={"New message from " + business.name} />
      <input type="text" name="_gotcha" hidden tabIndex={-1} autoComplete="off" />
      <span className="tag" role="status">{open ? "Step 2 of 2 · Contact details" : "Step 1 of 2 · Preferences"}</span>
      <label>Student level
        <select name="level" required value={level} onChange={event => setLevel(event.target.value)}>
          <option value="" disabled>Select a level</option>
          {levels.map(item => <option key={item.label}>{item.label}</option>)}
          <option>General inquiry</option>
        </select>
      </label>
      {level === "General inquiry" && <small>For general questions, please leave out student details. To request K–8 tutoring, choose the student’s level and have a parent or guardian complete the form.</small>}
      <TutoringFormat />
      {!open && <button type="button" className="cta" aria-controls="contact-details"
        onClick={event => {
          const form = event.currentTarget.form;
          if (!form.elements.namedItem("level").reportValidity()) return;
          setExpanded(true);
          requestAnimationFrame(() => form.querySelector("#contact-details input")?.focus());
        }}>Continue →</button>}
      <fieldset id="contact-details" hidden={!open} disabled={!open}>
        {guardian && <label><input type="checkbox" name="guardianConfirmed" required /> I am the parent or guardian and these are my contact details.</label>}
        <label>{contact} name<input key={"name" + guardian} type="text" name="name" autoComplete="name" required /></label>
        <label>{contact} email<input key={"email" + guardian} type="email" name="email" autoComplete="email" required /></label>
        <label>What would you like help with?<textarea name="message" rows="4" required /></label>
        <p role="alert" tabIndex={-1} />
        <button type="submit" className="cta">Send inquiry →</button>
      </fieldset>
      <small>Prefer to include your phone number? <a href="/schedule-session.html">Use the scheduling form →</a></small>
    </form>
  </section>;
}
