import { localProject } from "./work.ja";
import { listPublicRepositories } from "./github-repositories";
import { localService } from "./services.ja";
import { useLanguage } from "./language";
import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter, ContactStrip, Diagram, NotFound, SectionHeader } from "./Studio";
import { banking, cases, featuredWork } from "./projects";
import { getService } from "./services";
import { githubProfile } from "./contact";
import { ReadingBody } from "./Reading";

export function ProjectGrid({ projects, heading: Heading = "h3" }) {
  const { t, language } = useLanguage();
  return <div className="project-grid">{projects.map((source, index) => {
    const project = localProject(source, language);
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
  return listPublicRepositories({ signal });
}

function EngineeringProjects() {
  const { t, language } = useLanguage();
  const [state, setState] = useState({ loading: true, repos: [] });
  useEffect(() => {
    const controller = new AbortController();
    getRepos(controller.signal).then(
      repos => { if (!controller.signal.aborted) setState({ loading: false, repos }); },
      () => { if (!controller.signal.aborted) setState({ loading: false, repos: [], unavailable: true }); },
    );
    return () => controller.abort();
  }, []);
  const repos = state.repos;
  return <section className="section space-after">
    <SectionHeader title={t("Engineering projects", "GitHubの公開プロジェクト")} description={t("Browse source code and notes from my public repositories.", "公開リポジトリのソースコードと解説をご覧いただけます。")} />
    <ul className="repo-list">
      {repos.map(repo => <li key={repo.slug}><Link to={`/systems/${encodeURIComponent(repo.slug)}`}>{repo.title} <Arrow /></Link><p>{repo.description || repo.category}</p>{repo.url && <a className="source-link" href={repo.url}>GitHub <Arrow diagonal /></a>}</li>)}
    </ul>
    {state.loading && <p role="status">{t("Loading public repositories…", "公開リポジトリを読み込んでいます…")}</p>}
    {state.unavailable && <p role="status">{t("GitHub is unavailable right now. Open my repository list on GitHub to see the projects.", "現在GitHubから取得できません。GitHubのリポジトリ一覧からご覧ください。")}</p>}
    {!state.loading && !state.unavailable && <p className="repo-count">{t(`${repos.length} public repositories`, `公開リポジトリ ${repos.length} 件`)}</p>}
    <a className="text-link" href={`${githubProfile}?tab=repositories`}>{t("Browse GitHub", "GitHubを見る")} <Arrow diagonal /></a>
  </section>;
}

export function Work() {
  const { t, language } = useLanguage();
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: t("Work", "制作実績") }]} />
      <Chapter label={t("Selected work", "主な制作実績")} title={t("What I’ve built.", "これまで制作したもの")}><p>{t("Client websites, product development, and backend engineering. See the problem each project addresses and the work behind it.", "お客様のウェブサイトからプロダクト開発、バックエンドまで。それぞれの制作で取り組んだ課題をご紹介します。")}</p></Chapter>
      <ProjectGrid heading="h2" projects={[...featuredWork, cases.find(project => project.slug === "trevonev")]} />
      <EngineeringProjects />
    </div>
    <ContactStrip />
  </>;
}

function CaseStudy({ project: source }) {
  const { t, language } = useLanguage();
  const project = localProject(source, language);
  const service = localService(getService(project.service), language);
  return <>
    <article className="frame page">
      <Breadcrumb items={[{ label: t("Work", "制作実績"), to: "/systems" }, { label: project.title }]} />
      <div className="detail-hero">
        <Chapter label={project.kind} title={project.title}><p>{project.summary}</p><div className="actions"><Button href={project.link} secondary>{t("Visit the project", "プロジェクトを見る")} <Arrow diagonal /></Button></div></Chapter>
        <Diagram caption="Project workflow" labels={project.workflow} />
      </div>
      <div className="section case-columns">
        <div className="case-copy">
          <section><SectionHeader title={t("The problem", "課題")} /><p>{project.problem}</p></section>
          <section><SectionHeader title={t("My contribution", "担当したこと")} /><p>{project.solution}</p></section>
          <section><SectionHeader title={t("Evidence", "制作内容の確認")} /><p>{project.evidence}</p>{project.note && <Link to={project.note}>{t("Read the engineering note", "技術ノートを読む")} <Arrow /></Link>}</section>
        </div>
        <aside className="scope-card"><h2>{t("Tools and features", "使用技術と機能")}</h2><ul className="tag-list">{project.tech.map(item => <li key={item}>{item}</li>)}</ul><ul className="ruled-list">{project.features.map(item => <li key={item}>{item}</li>)}</ul></aside>
      </div>
      <section className="section compact-section space-after"><SectionHeader title={t("Related service", "関連サービス")} /><div className="actions"><Link to={service.path}>{service.title} <Arrow /></Link><Button to={service.ctaPath}>{t("Discuss a similar project", "似たプロジェクトを相談する")} <Arrow /></Button><Link to="/systems">{t("Browse work", "制作実績を見る")}</Link></div></section>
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
  const { t, language } = useLanguage();
  const ledger = localProject(banking, language);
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
      <Breadcrumb items={[{ label: t("Work", "制作実績"), to: "/systems" }, { label: title }]} />
      <Chapter label={t("Backend & engineering work", "バックエンド・技術プロジェクト")} title={title}><p>{isBanking ? ledger.summary : info?.description}</p>
        <div className="actions"><Button href={source} secondary>{t("View source", "ソースコードを見る")} <Arrow diagonal /></Button>{homepage && <Button href={homepage} secondary>{t("Visit the project", "プロジェクトを見る")} <Arrow diagonal /></Button>}</div>
      </Chapter>
      {isBanking && <Diagram caption="Project workflow" labels={ledger.workflow} />}
      {result.loading && <p role="status">{t("Loading project details…", "詳細を読み込んでいます…")}</p>}
      {result.unavailable && <p role="status">{t("GitHub details are unavailable right now. You can open the source on GitHub.", "詳細を読み込めませんでした。ソースコードはGitHubでご覧いただけます。")}</p>}
      {tags.length > 0 && <ul className="tag-list">{[...new Set(tags)].map(item => <li key={item}>{item}</li>)}</ul>}
      {info?.readmeHtml && <section className="compact-section"><SectionHeader title={t("Repository documentation", "リポジトリのドキュメント")} /><ReadingBody html={DOMPurify.sanitize(info.readmeHtml, { FORBID_TAGS: ["h1"], FORBID_ATTR: ["style"] })} /></section>}
    </article>
    <ContactStrip />
  </>;
}

export function WorkDetail() {
  const { slug } = useParams();
  const project = cases.find(item => item.slug === slug);
  return project ? <CaseStudy project={project} /> : <Repository key={slug} slug={slug} />;
}
