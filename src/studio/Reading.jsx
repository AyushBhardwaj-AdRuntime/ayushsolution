import { useLanguage } from "./language";
import { useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { blogPosts } from "../data/blogData";
import { Arrow, Breadcrumb, Button, Chapter, NotFound, SectionHeader } from "./Studio";

function NoteList({ notes, heading: Heading = "h3" }) {
  return <ul lang="en" className="notes-list">{notes.map(post => <li key={post.id}>
    <p className="eyebrow">{post.category} · {post.date}</p>
    <Heading className="card-title"><Link to={`/thinking/${post.id}`}>{post.title} <Arrow /></Link></Heading>
    <p>{post.excerpt}</p>
  </li>)}</ul>;
}

export function Notes() {
  const { t, language } = useLanguage();
  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: t("Engineering notes", "技術ノート") }]} />
    <Chapter label={t("Notes", "ノート")} title={t("Engineering notes.", "技術ノート")}><p>{t("How I build software, from the first workflow to the decisions behind the architecture.", "仕事の流れを整理するところから、設計の判断まで、ソフトウェアの作り方を記録しています。")}</p></Chapter>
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
  const { t, language } = useLanguage();
  const { slug } = useParams();
  const post = blogPosts.find(item => item.id === slug && item.published !== false);
  if (!post) return <NotFound />;
  const related = blogPosts.filter(item => item.id !== post.id && item.published !== false);
  return <article className="frame page space-after">
    <Breadcrumb items={[{ label: t("Engineering notes", "技術ノート"), to: "/blogs" }, { label: post.title }]} />
    <Chapter label={`${post.category} · ${post.date}`} title={post.title}><p>{post.excerpt}</p></Chapter>
    {language === "ja" && <p className="field-hint">記事の本文は英語で掲載しています。</p>}
    <div lang="en"><ReadingBody html={DOMPurify.sanitize(post.content, { FORBID_ATTR: ["style"] })} /></div>
    {related.length > 0 && <section className="section compact-section"><SectionHeader title={t("Related notes", "関連記事")} /><NoteList notes={related} /></section>}
  </article>;
}

export function Resume() {
  const { t, language } = useLanguage();
  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: t("Work", "制作実績"), to: "/systems" }, { label: t("Résumé", "職務経歴書") }]} />
    <Chapter label="Ayush Bhardwaj" title={t("Résumé.", "職務経歴書")}><p>{t("Experience, projects, and technical contributions.", "職務経験、制作実績、技術的な取り組みを英語のPDFにまとめています。")}</p>
      <div className="actions"><Button href="/Resume.pdf" download>{t("Download résumé (PDF)", "職務経歴書をダウンロード（PDF）")}</Button><Link to="/systems">{t("Back to work", "制作実績へ戻る")} <Arrow /></Link></div>
    </Chapter>
    <object className="resume-pdf" data="/Resume.pdf" type="application/pdf" aria-label="Ayush Bhardwaj’s résumé">
      <p><a href="/Resume.pdf">{t("Open the résumé PDF", "職務経歴書のPDFを開く")}</a></p>
    </object>
  </section>;
}
