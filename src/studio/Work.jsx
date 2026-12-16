import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter, ContactStrip, Diagram, NotFound, SectionHeader } from "./Studio";
import { banking, cases, featuredWork } from "./projects";
import { getService } from "./services";
import { githubProfile } from "./contact";
import { ReadingBody } from "./Reading";

export function ProjectGrid({ projects, heading: Heading = "h3" }) {
  return <div className="project-grid">{projects.map((project, index) => {
    const CardLink = project.href ? "a" : Link;
    return <article className="project-card" key={project.slug}>
      <CardLink {...(project.href ? { href: project.href } : { to: project.to })} aria-label={project.href ? `${project.title} on GitHub` : project.title}>
        <div className={`project-visual project-visual--${index % 3}`}><Diagram labels={project.workflow} caption="Project workflow" /></div>
        <div className="project-meta"><p className="eyebrow">{project.kind}</p><Arrow diagonal /></div>
        <Heading className="card-title">{project.title}</Heading><p>{project.summary}</p>
      </CardLink>
    </article>;
  })}</div>;
}

async function fetchJSON(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Request returned ${response.status}`);
  return response.json();
}

async function getRepos(signal) {
  if (!import.meta.env.DEV) {
    try {
      const projects = await fetchJSON("/api/projects", signal);
      if (Array.isArray(projects)) return projects;
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  const repos = await fetchJSON("https://api.github.com/users/AyushBhardwaj-AdRuntime/repos?per_page=100&sort=pushed&type=owner", signal);
  return repos.filter(repo => !repo.private).map(repo => ({
    slug: repo.name, title: repo.name, description: repo.description, category: repo.language,
  }));
}

function EngineeringProjects() {
  const [state, setState] = useState({ loading: true, repos: [] });
  useEffect(() => {
    const controller = new AbortController();
    getRepos(controller.signal).then(
      repos => { if (!controller.signal.aborted) setState({ loading: false, repos }); },
      () => { if (!controller.signal.aborted) setState({ loading: false, repos: [] }); },
    );
    return () => controller.abort();
  }, []);
  const excluded = [banking.slug, ...cases.map(project => project.slug)].map(value => value.toLowerCase());
  const repos = state.repos.filter(repo => repo.slug && !excluded.includes(repo.slug.toLowerCase()));
  return <section className="section space-after">
    <SectionHeader title="Engineering projects" description="Browse source code and notes from my public repositories." />
    <ul className="repo-list">
      <li><Link to={`/systems/${banking.slug}`}>{banking.title} <Arrow /></Link><p>{banking.summary}</p></li>
      {repos.map(repo => <li key={repo.slug}><Link to={`/systems/${encodeURIComponent(repo.slug)}`}>{repo.title} <Arrow /></Link><p>{repo.description || repo.category}</p></li>)}
    </ul>
    {state.loading && <p role="status">Loading public repositories…</p>}
    <a className="text-link" href={githubProfile}>Browse GitHub <Arrow diagonal /></a>
  </section>;
}

export function Work() {
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: "Work" }]} />
      <Chapter label="Selected work" title="What I’ve built."><p>Client websites, product development, and backend engineering. See the problem each project addresses and the work behind it.</p></Chapter>
      <ProjectGrid heading="h2" projects={[...featuredWork, cases.find(project => project.slug === "trevonev")]} />
      <EngineeringProjects />
    </div>
    <ContactStrip />
  </>;
}

function CaseStudy({ project }) {
  const service = getService(project.service);
  return <>
    <article className="frame page">
      <Breadcrumb items={[{ label: "Work", to: "/systems" }, { label: project.title }]} />
      <div className="detail-hero">
        <Chapter label={project.kind} title={project.title}><p>{project.summary}</p><div className="actions"><Button href={project.link} secondary>Visit the project <Arrow diagonal /></Button></div></Chapter>
        <Diagram caption="Project workflow" labels={project.workflow} />
      </div>
      <div className="section case-columns">
        <div className="case-copy">
          <section><SectionHeader title="The problem" /><p>{project.problem}</p></section>
          <section><SectionHeader title="My contribution" /><p>{project.solution}</p></section>
          <section><SectionHeader title="Evidence" /><p>{project.evidence}</p>{project.note && <Link to={project.note}>Read the engineering note <Arrow /></Link>}</section>
        </div>
        <aside className="scope-card"><h2>Tools and features</h2><ul className="tag-list">{project.tech.map(item => <li key={item}>{item}</li>)}</ul><ul className="ruled-list">{project.features.map(item => <li key={item}>{item}</li>)}</ul></aside>
      </div>
      <section className="section compact-section space-after"><SectionHeader title="Related service" /><div className="actions"><Link to={service.path}>{service.title} <Arrow /></Link><Button to={service.ctaPath}>Discuss a similar project <Arrow /></Button><Link to="/systems">Browse work</Link></div></section>
    </article>
    <ContactStrip />
  </>;
}

async function getRepo(slug, signal) {
  const name = encodeURIComponent(slug);
  if (!import.meta.env.DEV) {
    try {
      const info = await fetchJSON(`/api/github/details?name=${name}`, signal);
      if (info.name && info.url) return info;
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  const root = `https://api.github.com/repos/AyushBhardwaj-AdRuntime/${name}`;
  const response = await fetch(root, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Repository unavailable");
  const repo = await response.json();
  const [readme, languages] = await Promise.allSettled([
    fetch(`${root}/readme`, { headers: { Accept: "application/vnd.github.v3.html" }, signal }).then(result => result.ok ? result.text() : ""),
    fetchJSON(`${root}/languages`, signal),
  ]);
  return {
    name: repo.name, description: repo.description, url: repo.html_url, homepage: repo.homepage,
    topics: repo.topics, languages: languages.value, readmeHtml: readme.value,
  };
}

function publicUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

function Repository({ slug }) {
  const isBanking = slug.toLowerCase() === banking.slug.toLowerCase();
  const [result, setResult] = useState({ loading: true });
  useEffect(() => {
    if (!/^[\w.-]+$/.test(slug) || /^\.+$/.test(slug)) { setResult({ missing: true }); return; }
    const controller = new AbortController();
    getRepo(slug, controller.signal).then(
      repo => { if (!controller.signal.aborted) setResult(repo ? { repo } : { missing: true }); },
      () => { if (!controller.signal.aborted) setResult({ unavailable: true }); },
    );
    return () => controller.abort();
  }, [slug]);
  if (result.missing && !isBanking) return <NotFound />;
  const info = result.repo;
  const title = isBanking ? banking.title : info?.name ?? slug;
  const tags = [...Object.keys(info?.languages ?? {}), ...(info?.topics ?? [])];
  const source = isBanking ? banking.href : publicUrl(info?.url) ?? `${githubProfile}/${encodeURIComponent(slug)}`;
  const homepage = publicUrl(info?.homepage);
  return <>
    <article className="frame page space-after">
      <Breadcrumb items={[{ label: "Work", to: "/systems" }, { label: title }]} />
      <Chapter label="Backend & engineering work" title={title}><p>{isBanking ? banking.summary : info?.description}</p>
        <div className="actions"><Button href={source} secondary>View source <Arrow diagonal /></Button>{homepage && <Button href={homepage} secondary>Visit the project <Arrow diagonal /></Button>}</div>
      </Chapter>
      {isBanking && <Diagram caption="Project workflow" labels={banking.workflow} />}
      {result.loading && <p role="status">Loading project details…</p>}
      {result.unavailable && <p role="status">GitHub details are unavailable right now. You can open the source on GitHub.</p>}
      {tags.length > 0 && <ul className="tag-list">{[...new Set(tags)].map(item => <li key={item}>{item}</li>)}</ul>}
      {info?.readmeHtml && <section className="compact-section"><SectionHeader title="Repository documentation" /><ReadingBody html={DOMPurify.sanitize(info.readmeHtml, { FORBID_TAGS: ["h1"], FORBID_ATTR: ["style"] })} /></section>}
    </article>
    <ContactStrip />
  </>;
}

export function WorkDetail() {
  const { slug } = useParams();
  const project = cases.find(item => item.slug === slug);
  return project ? <CaseStudy project={project} /> : <Repository key={slug} slug={slug} />;
}
