import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter } from "./Studio";
import { contactEmail, linkedinProfile, projectEmail } from "./contact";
import { enquiryErrors, limits, sendEnquiry } from "./enquiry-model";
import { getService, selectedService, services } from "./services";

const emptyFields = { name: "", email: "", phone: "", summary: "" };
const helpers = {
  "restaurant-tools": "We run a café. Guests call to ask about the menu, and table requests get missed.",
  billing: "We record orders in a notebook and need to find repeat customers’ receipts faster.",
  "web-apps": "We approve requests over email and need one place to see what’s waiting.",
  dashboards: "We make a weekly report by hand from three spreadsheets.",
  visibility: "Our site shows old opening hours and we need a way to keep them current.",
};
const defaultHelp = "We want customers to find our services and send enquiries without calling.";
const fieldLabels = { name: "Name", email: "Work email or personal email", phone: "Phone", summary: "Tell me a little about it" };

function Field({ id, error, children, hint, optional = false }) {
  return <div className="field">
    <label htmlFor={id}>{fieldLabels[id]} {optional && <span>(optional)</span>}</label>
    {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    {children}
    {error && <p id={`${id}-error`} className="field-error">{error}</p>}
  </div>;
}

export function Enquiry() {
  const { search, hash } = useLocation();
  const preset = selectedService(search, hash);
  const [category, setCategory] = useState(preset);
  const [fields, setFields] = useState(emptyFields);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const feedback = useRef(null);
  const inFlight = useRef(false);

  useEffect(() => { setCategory(preset); }, [preset]);
  useEffect(() => {
    if (["validation", "failed", "sent", "simulated"].includes(status)) feedback.current?.focus();
  }, [status, errors]);

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const validation = enquiryErrors(fields);
    setErrors(validation);
    if (Object.keys(validation).length) {
      setStatus("validation");
      return;
    }
    inFlight.current = true;
    setStatus("sending");
    try {
      const payload = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
      const outcome = await sendEnquiry({ ...payload, projectTitle: getService(category)?.title ?? "Not sure yet" });
      setFields(emptyFields);
      setStatus(outcome);
    } catch {
      setStatus("failed");
    } finally {
      inFlight.current = false;
    }
  }

  function inputProps(id, hint) {
    return {
      id, name: id, value: fields[id], maxLength: limits[id], disabled: status === "sending",
      "aria-invalid": errors[id] ? true : undefined,
      "aria-describedby": [hint && `${id}-hint`, errors[id] && `${id}-error`].filter(Boolean).join(" ") || undefined,
      onChange: event => setFields(previous => ({ ...previous, [id]: event.target.value })),
    };
  }

  const confirmation = status === "sent" || status === "simulated";
  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: "Start a project" }]} />
    <Chapter label="Project brief" title={confirmation ? undefined : "Tell me what you need built."}>
      {!confirmation && <p>Share what you’re trying to do and what’s making it hard today.</p>}
    </Chapter>
    <p className="mobile-email">Prefer email? <a href={projectEmail}>Email Ayush</a></p>
    <div className="enquiry-grid">
      {confirmation ? <section className="enquiry-form confirmation">
        <h1 ref={feedback} tabIndex={-1}>{status === "simulated" ? "Test complete. No email was sent." : "Thanks. Your enquiry was sent."}</h1>
        {status === "sent" && <p>I’ll reply to the email address you provided.</p>}
        <div className="actions"><Button to="/systems" secondary>Explore selected work <Arrow /></Button><button className="text-link" type="button" onClick={() => {
          setCategory(preset);
          setStatus("idle");
          requestAnimationFrame(() => document.getElementById("name")?.focus());
        }}>Send another enquiry</button></div>
      </section> : <form id="what" tabIndex={-1} className="enquiry-form" noValidate aria-busy={status === "sending"} onSubmit={submit}>
        {status === "validation" && <div className="notice" tabIndex={-1} ref={feedback}>
          <p><strong>Check the following fields</strong></p>
          <ul>{Object.keys(errors).map(id => <li key={id}><a href={`#${id}`} onClick={(event) => {
            event.preventDefault();
            document.getElementById(id)?.focus();
          }}>{fieldLabels[id]}</a></li>)}</ul>
        </div>}
        {status === "failed" && <div className="notice" tabIndex={-1} ref={feedback}>
          <p>Couldn’t send your enquiry. Your details are still here. Try again or <a href={projectEmail}>email Ayush</a>.</p>
        </div>}
        <Field id="name" error={errors.name}><input {...inputProps("name")} autoComplete="name" required /></Field>
        <div className="field-pair">
          <Field id="email" error={errors.email}><input {...inputProps("email")} type="email" autoComplete="email" required /></Field>
          <Field id="phone" error={errors.phone} optional><input {...inputProps("phone")} type="tel" autoComplete="tel" /></Field>
        </div>
        <div className="field">
          <label htmlFor="service">What do you need?</label>
          <select id="service" value={category} disabled={status === "sending"} onChange={event => setCategory(event.target.value)}>
            <option value="">Not sure yet</option>
            {services.map(service => <option key={service.slug} value={service.slug}>{service.title}</option>)}
          </select>
        </div>
        <Field id="summary" error={errors.summary} hint="What are you trying to improve? How do you handle it today?">
          <textarea {...inputProps("summary", true)} rows={4} required />
        </Field>
        <p className="privacy">I’ll use these details to respond to your enquiry. Please don’t include passwords, payment details, or customer records.</p>
        <div className="actions"><Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : status === "failed" ? "Try again" : "Send enquiry"} <Arrow />
        </Button><span role="status">{status === "sending" ? "Sending your project brief." : ""}</span></div>
      </form>}
      <aside className="scope-card">
        <div className="scope-person"><strong>Ayush Bhardwaj</strong><p>Web &amp; software developer</p><a href={projectEmail}>{contactEmail}</a></div>
        <h2>What happens next</h2>
        <p>I’ll read your brief and reply by email. If I need more detail, I’ll ask a few questions before suggesting a scope.</p>
        <h3>What helps</h3>
        <p>Tell me what you do, what’s hard today, and what you’d like the new website or tool to do.</p>
        <blockquote><p className="eyebrow">Example brief</p><p>“{helpers[category] ?? defaultHelp}”</p></blockquote>
      </aside>
    </div>
  </section>;
}

export function Contact() {
  const [copyStatus, setCopyStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus("Email address copied.");
    } catch {
      setCopyStatus("Select the email address to copy it.");
    }
  }

  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: "Contact" }]} />
    <Chapter label="Contact" title="Contact Ayush Bhardwaj."><p>For client projects, send a short brief. For other enquiries, email me directly.</p></Chapter>
    <div className="contact-lanes">
      <section className="scope-card"><h2>Have a project?</h2><p>Share what needs building and how you handle it today.</p><Button to="/engage">Start a project <Arrow /></Button></section>
      <section className="scope-card"><h2>Prefer email?</h2>
        <p><a href={projectEmail}>{contactEmail}</a></p>
        <Button onClick={copy} type="button" secondary>Copy email</Button>
        <p className="copy-status" role="status">{copyStatus}</p>
        <a href={linkedinProfile}>LinkedIn <Arrow diagonal /></a>
      </section>
    </div>
  </section>;
}
