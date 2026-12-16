import { Link, useParams } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter, ContactStrip, Diagram, NotFound, SectionHeader, ServiceGrid } from "./Studio";
import { getService } from "./services";
import { cases, featuredWork } from "./projects";
import { ProjectGrid } from "./Work";
import HeroArt from "./HeroArt";

const projectSteps = [
  ["Map the workflow", "Show me what happens today and where it gets stuck."],
  ["Agree on the first version", "We’ll decide what it needs to do and what can wait."],
  ["Build, test, hand over", "We’ll follow a real enquiry, booking, or order from start to finish."],
];

const conceptExamples = {
  dashboards: "An owner combines booking and sales sheets, checks duplicate entries, and reviews one weekly report with links back to the source records.",
  billing: "A shop assistant records a sample counter order, issues its receipt, and finds it again when the customer returns.",
  "restaurant-tools": "A guest opens a café’s menu on their phone and requests a table. The request goes to the staff member who checks availability and replies.",
  visibility: "A shop updates its opening hours and checks that the website, business listing, and contact links all show the same information.",
};

export function Home() {
  return <>
    <section className="frame hero">
      <div className="hero-title"><p className="eyebrow">Independent web &amp; software developer</p><h1>Websites and software for everyday business.</h1></div>
      <HeroArt />
      <div className="hero-copy">
        <p>I build websites, apps, dashboards, and tools for orders, bookings, and billing.</p>
        <div className="actions"><Button to="/services">Explore services <Arrow /></Button><Link to="/systems">See my work <Arrow diagonal /></Link></div>
      </div>
    </section>
    <section className="frame section">
      <SectionHeader title="What I build for businesses" description="Choose the closest fit. If you’re not sure, tell me how your team handles the job today." />
      <ServiceGrid />
    </section>
    <section className="frame section">
      <SectionHeader title="See the work behind the services." />
      <ProjectGrid projects={featuredWork} />
      <div className="actions block-actions"><Button to="/systems" secondary>All work <Arrow /></Button></div>
    </section>
    <section className="frame section">
      <SectionHeader title="How projects run" />
      <ol className="process-rows">{projectSteps.map(([title, copy], index) => <li key={title}><span className="eyebrow">0{index + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </section>
    <section id="about" tabIndex={-1} className="frame section about">
      <SectionHeader title="I’m Ayush Bhardwaj." description="I build the pages customers see and the tools teams use behind them." />
      <div className="actions"><Button to="/resume" secondary>View résumé <Arrow /></Button><Link to="/blogs">Read engineering notes</Link></div>
    </section>
    <ContactStrip />
  </>;
}

export function Services() {
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: "Services" }]} />
      <Chapter label="Services" title="Find the right tool for your business."><p>From the website customers find to the software your team uses to track bookings, payments, and orders.</p></Chapter>
      <ServiceGrid heading="h2" />
      <section className="section compact-section">
        <SectionHeader title="Not sure where to start?" description="Tell me what you do today, which step takes the most effort, and what would make it easier." />
      </section>
    </div>
    <ContactStrip />
  </>;
}

export function ServiceDetail() {
  const { slug } = useParams();
  const service = getService(slug);
  if (!service) return <NotFound />;
  const proof = cases.find(project => project.slug === service.proof);
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: "Services", to: "/services" }, { label: service.title }]} />
      <div className="detail-hero">
        <Chapter label={`Service ${service.number}`} title={service.h1}>
          <p>{service.fit}</p>
          <div className="actions"><Button to={service.ctaPath}>Discuss this project <Arrow /></Button></div>
        </Chapter>
        <Diagram labels={service.diagram} caption={slug === "restaurant-tools" ? "Guest workflow" : "Example workflow"} />
      </div>
      <p className="detail-problem">{service.problem}</p>
      <div className="section compact-section detail-lists">
        <section><SectionHeader title="What you can get" /><ul className="ruled-list">{service.deliverables.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section><SectionHeader title="Typical projects" /><ul className="ruled-list">{service.examples.map(item => <li key={item}>{item}</li>)}</ul></section>
      </div>
      <section className="section compact-section">
        <SectionHeader title="How it works" />
        <ol className="step-grid">{service.steps.map((step, index) => <li key={step}><span className="eyebrow">0{index + 1}</span><p>{step}</p></li>)}</ol>
      </section>
      <section className="section compact-section">
        <SectionHeader title={proof ? "Related work" : "Example workflow"} />
        {proof ? <ProjectGrid projects={[proof]} /> : <div className="example-panel"><p className="eyebrow">Concept example</p><p>{conceptExamples[slug]}</p></div>}
      </section>
      <section className="section compact-section">
        <SectionHeader title="Questions before we start" />
        <div className="faq">{service.faq.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>
      <section className="section compact-section space-after">
        <SectionHeader title="Related services" />
        <ServiceGrid entries={service.related.map(getService)} />
      </section>
    </div>
    <ContactStrip service={service} />
  </>;
}
