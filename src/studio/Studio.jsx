import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigationType } from "react-router-dom";
import { contactEmail, githubProfile, linkedinProfile, projectEmail } from "./contact";
import { services } from "./services";

export function Button({ to, href, secondary = false, children, ...props }) {
  const className = `button${secondary ? " button--secondary" : ""}`;
  if (to) return <Link className={className} to={to} {...props}>{children}</Link>;
  if (href) return <a className={className} href={href} {...props}>{children}</a>;
  return <button className={className} {...props}>{children}</button>;
}

export function Arrow({ diagonal = false }) {
  return <svg className="arrow" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path d={diagonal ? "M4 12l8-8M5 4h7v7" : "M2.5 8h10.75M9 4l4 4-4 4"} />
  </svg>;
}

export function Brand() {
  return <Link className="brand" to="/"><span className="seal" aria-hidden="true">AB</span>Ayush Solutions</Link>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const location = useLocation();
  const aboutCurrent = location.pathname === "/" && location.hash === "#about";

  useEffect(() => { setOpen(false); }, [location.key]);

  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }

  return <header className="site-header" onKeyDown={(event) => {
    if (open && event.key === "Escape") { event.preventDefault(); dismiss(); }
  }}>
    <div className="frame header-layout">
      <Brand />
      <button ref={trigger} type="button" className="menu-trigger" aria-expanded={open} aria-controls="main-navigation" onClick={() => open ? dismiss() : setOpen(true)}>
        <svg className="menu-icon" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.4">
          <path d={open ? "M4 4l8 8m0-8-8 8" : "M2 4h12M2 8h12M2 12h12"} />
        </svg> Menu
      </button>
      <nav id="main-navigation" className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
        <NavLink to="/services" onClick={() => setOpen(false)}>Services</NavLink>
        <NavLink to="/systems" onClick={() => setOpen(false)}>Work</NavLink>
        <Link to="/#about" aria-current={aboutCurrent ? "location" : undefined} onClick={() => setOpen(false)}>About</Link>
        <Button to="/engage" aria-current={location.pathname === "/engage" ? "page" : undefined} onClick={() => setOpen(false)}>Start a project <Arrow /></Button>
      </nav>
    </div>
  </header>;
}

export function RoutePosition() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(null);

  useEffect(() => {
    const initial = previous.current === null;
    previous.current = pathname;
    if (hash) {
      let id;
      try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView();
        return;
      }
    }
    if (!initial) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
      if (navigation !== "POP") window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigation]);

  return null;
}

export function Breadcrumb({ items }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb">
    <ol><li><Link to="/">Home</Link></li>{items.map(({ label, to }) =>
      <li key={label}>{to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}</li>
    )}</ol>
  </nav>;
}

export function SectionHeader({ title, description }) {
  return <div className="section-header"><h2>{title}</h2>{description && <p>{description}</p>}</div>;
}

export function Chapter({ label, title, children }) {
  return <header className="chapter">
    {label && <p className="eyebrow">{label}</p>}
    {title && <h1>{title}</h1>}
    {children}
  </header>;
}

export function Diagram({ labels, compact = false, caption = "Workflow" }) {
  return <figure className={compact ? "diagram diagram--compact" : "diagram"}>
    {!compact && <figcaption className="eyebrow">{caption}</figcaption>}
    <ol aria-label={compact ? "Workflow" : undefined}>
      {labels.map((label, index) => <li key={label}><span className="diagram-index" aria-hidden="true">0{index + 1}</span><span>{label}</span></li>)}
    </ol>
  </figure>;
}

export function ServiceCard({ service, heading: Heading }) {
  return <article className="service-card">
    <Link to={service.path} aria-labelledby={`service-${service.slug}`}>
      <div className="card-rail"><span className="eyebrow">Service {service.number}</span><Arrow diagonal /></div>
      <Heading className="card-title" id={`service-${service.slug}`}>{service.title}</Heading>
      <p>{service.fit}</p>
      <Diagram labels={service.diagram} compact />
    </Link>
  </article>;
}

export function ServiceGrid({ entries = services, heading = "h3" }) {
  return <div className="service-grid">{entries.map(service => <ServiceCard key={service.slug} service={service} heading={heading} />)}</div>;
}

export function ContactStrip({ service, title = "Let’s talk about what you need." }) {
  return <section className="contact-strip">
    <div className="frame strip-layout">
      <div><p className="eyebrow">Project enquiries</p><h2>{title}</h2></div>
      <div className="actions"><Button to={service?.ctaPath ?? "/engage"}>{service ? "Discuss this project" : "Start a project"} <Arrow /></Button><a href={projectEmail}>Email Ayush</a></div>
    </div>
  </section>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="frame">
      <div className="footer-lead"><h2>Tell me what you need built.</h2><Button to="/engage" secondary>Start a project <Arrow /></Button></div>
      <div className="footer-grid">
        <div><h3>Services</h3><ul>{services.map(service => <li key={service.slug}><Link to={service.path}>{service.title}</Link></li>)}</ul></div>
        <div><h3>Work</h3><ul><li><Link to="/systems">Selected work</Link></li><li><Link to="/blogs">Engineering notes</Link></li><li><Link to="/resume">Résumé</Link></li></ul></div>
        <div><h3><Link to="/connect">Contact</Link></h3><ul><li><a href={projectEmail}>{contactEmail}</a></li><li><a href={githubProfile}>GitHub</a></li><li><a href={linkedinProfile}>LinkedIn</a></li><li><a href="#site-top" onClick={(event) => {
          event.preventDefault();
          document.querySelector(".site-header .brand")?.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }}>Back to top ↑</a></li></ul></div>
      </div>
      <div className="footer-brand"><Brand /><span>Ayush Bhardwaj · Independent developer</span></div>
    </div>
  </footer>;
}

export function NotFound() {
  return <section className="frame page space-after">
    <Chapter label="Page unavailable" title="That page couldn’t be found."><p>Choose a service, browse my work, or return to the homepage.</p></Chapter>
    <div className="actions"><Button to="/services">Services <Arrow /></Button><Button to="/systems" secondary>Work</Button><Link to="/">Home</Link></div>
  </section>;
}
