import { useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { blogPosts } from "../data/blogData";
import { Arrow, Breadcrumb, Button, Chapter, NotFound, SectionHeader } from "./Studio";

function NoteList({ notes, heading: Heading = "h3" }) {
  return <ul className="notes-list">{notes.map(post => <li key={post.id}>
    <p className="eyebrow">{post.category} · {post.date}</p>
    <Heading className="card-title"><Link to={`/thinking/${post.id}`}>{post.title} <Arrow /></Link></Heading>
    <p>{post.excerpt}</p>
  </li>)}</ul>;
}

export function Notes() {
  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: "Engineering notes" }]} />
    <Chapter label="Notes" title="Engineering notes."><p>How I build software, from the first workflow to the decisions behind the architecture.</p></Chapter>
    <NoteList heading="h2" notes={blogPosts.filter(post => post.published !== false)} />
  </section>;
}

export function ReadingBody({ html }) {
  const body = useRef(null);
  useEffect(() => {
    for (const table of body.current.querySelectorAll("table")) {
      if (table.parentElement.classList.contains("table-scroll")) continue;
      const region = document.createElement("div");
      region.className = "table-scroll";
      region.tabIndex = 0;
      region.setAttribute("role", "region");
      region.setAttribute("aria-label", table.caption?.textContent || "Scrollable table");
      table.before(region);
      region.append(table);
    }
    for (const image of body.current.querySelectorAll("img")) image.loading = "lazy";
  }, [html]);
  return <div ref={body} className="reading-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Note() {
  const { slug } = useParams();
  const post = blogPosts.find(item => item.id === slug && item.published !== false);
  if (!post) return <NotFound />;
  const related = blogPosts.filter(item => item.id !== post.id && item.published !== false);
  return <article className="frame page space-after">
    <Breadcrumb items={[{ label: "Engineering notes", to: "/blogs" }, { label: post.title }]} />
    <Chapter label={`${post.category} · ${post.date}`} title={post.title}><p>{post.excerpt}</p></Chapter>
    <ReadingBody html={DOMPurify.sanitize(post.content, { FORBID_ATTR: ["style"] })} />
    {related.length > 0 && <section className="section compact-section"><SectionHeader title="Related notes" /><NoteList notes={related} /></section>}
  </article>;
}

export function Resume() {
  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: "Work", to: "/systems" }, { label: "Résumé" }]} />
    <Chapter label="Ayush Bhardwaj" title="Résumé."><p>Experience, projects, and technical contributions.</p>
      <div className="actions"><Button href="/Resume.pdf" download>Download résumé (PDF)</Button><Link to="/systems">Back to work <Arrow /></Link></div>
    </Chapter>
    <object className="resume-pdf" data="/Resume.pdf" type="application/pdf" aria-label="Ayush Bhardwaj’s résumé">
      <p><a href="/Resume.pdf">Open the résumé PDF</a></p>
    </object>
  </section>;
}
