import { localService } from "./services.ja";
import { useLanguage } from "./language";
import { Link, useParams } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter, ContactStrip, Diagram, NotFound, SectionHeader, ServiceGrid, WhatsAppButton } from "./Studio";
import { getService, services } from "./services";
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
  "business-operations": "A repair shop uses one calendar for bookings, assigns each job to a technician, and checks which customers still need a pickup reminder.",
  "growth-marketing": "A local shop updates its Maps profile, asks customers for honest feedback after each visit, and tracks enquiries from a small ad campaign.",
};

const businessServices = services.filter(service => service.group === "business");
const technicalServices = services.filter(service => service.group !== "business");

function ServiceCatalogue() {
  const { t } = useLanguage();
  return <>
    <section className="business-services">
      <SectionHeader
        title={t("Business solutions", "事業支援")}
        description={t("Improve how the team works or help more customers find you.", "日々の業務を改善したい方や、事業をもっと知ってもらいたい方へ。")}
      />
      <ServiceGrid entries={businessServices} />
    </section>
    <section className="section">
      <SectionHeader title={t("Web & software services", "ウェブ・ソフトウェア制作")} />
      <ServiceGrid entries={technicalServices} />
    </section>
  </>;
}

export function Home() {
  const { t, language } = useLanguage();
  return <>
    <section className="frame hero">
      <div className="hero-title"><p className="eyebrow">{t("Independent web & software developer", "個人のウェブ・ソフトウェア開発者")}</p><h1>{t("Websites and software for everyday business.", "日々の仕事を支える、ウェブサイトとソフトウェア。")}</h1></div>
      <HeroArt />
      <div className="hero-copy">
        <p>{t("I build websites, apps, dashboards, and tools for orders, bookings, and billing.", "ウェブサイトや業務アプリ、ダッシュボードのほか、注文・予約・請求のツールを制作します。")}</p>
        <div className="actions"><Button to="/services">{t("Explore services", "サービスを見る")} <Arrow /></Button><Link to="/systems">{t("See my work", "制作実績を見る")} <Arrow diagonal /></Link></div>
      </div>
    </section>
    <section className="frame section">
      <ServiceCatalogue />
    </section>
    <section className="frame section">
      <SectionHeader title={t("See the work behind the services.", "制作実績")} />
      <ProjectGrid projects={featuredWork} />
      <div className="actions block-actions"><Button to="/systems" secondary>{t("All work", "すべての制作実績")} <Arrow /></Button></div>
    </section>
    <section className="frame section">
      <SectionHeader title={t("How projects run", "制作の進め方")} />
      <ol className="process-rows">{(language === "ja" ? [
        ["業務の流れを整理", "今の進め方と、どこで手間がかかるかをお聞かせください。"],
        ["最初の制作範囲を決定", "必要な機能と、後から追加できる機能を一緒に決めます。"],
        ["制作・動作確認・引き渡し", "問い合わせや予約、注文を実際の流れで確認します。"],
      ] : projectSteps).map(([title, copy], index) => <li key={title}><span className="eyebrow">0{index + 1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </section>
    <section id="about" tabIndex={-1} className="frame section about">
      <SectionHeader title={t("I’m Ayush Bhardwaj.", "アユシュ・バルドワジです。")} description={t("I build the pages customers see and the tools teams use behind them.", "お客様が見るサイトから、スタッフが日々使う業務ツールまで制作します。")} />
      <div className="actions"><Button to="/resume" secondary>{t("View résumé", "職務経歴書を見る")} <Arrow /></Button><Link to="/blogs">{t("Read engineering notes", "技術ノートを読む")}</Link></div>
    </section>
    <section className="shoji-panel">
      <div className="frame shoji-copy">
        <p className="eyebrow">{t("Project enquiries", "制作のご相談")}</p>
        <h2>{t("What would make your day-to-day easier?", "日々の仕事を、もっとスムーズに。")}</h2>
        <p>{t("Tell me what you’re doing today and what you’d like to improve.", "今の仕事の進め方と、改善したいことをお聞かせください。")}</p>
        <div className="actions">
          <Button to="/engage">{t("Start a project", "制作を相談する")} <Arrow /></Button>
          <WhatsAppButton />
        </div>
      </div>
    </section>
  </>;
}

export function Services() {
  const { t } = useLanguage();
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: t("Services", "サービス") }]} />
      <Chapter label={t("Services", "サービス")} title={t("Find the right support for your business.", "事業に合った支援を見つけましょう。")}><p>{t("Get help organizing daily work, reaching customers, or building the website and software your business needs.", "日々の業務の整理、集客の改善、事業に必要なウェブサイトやソフトウェアの制作をお手伝いします。")}</p></Chapter>
      <ServiceCatalogue />
      <section className="section compact-section">
        <SectionHeader title={t("Not sure where to start?", "何から始めるか迷ったら")} description={t("Tell me what you do today, which step takes the most effort, and what would make it easier.", "今の進め方、手間がかかっている作業、改善したいことをお聞かせください。")} />
      </section>
    </div>
    <ContactStrip />
  </>;
}

export function ServiceDetail() {
  const { t, language } = useLanguage();
  const { slug } = useParams();
  const source = getService(slug);
  if (!source) return <NotFound />;
  const service = localService(source, language);
  const proof = cases.find(project => project.slug === service.proof);
  return <>
    <div className="frame page">
      <Breadcrumb items={[{ label: t("Services", "サービス"), to: "/services" }, { label: service.title }]} />
      <div className="detail-hero">
        <Chapter label={`${t("Service", "サービス")} ${service.number}`} title={service.h1}>
          <p>{service.fit}</p>
          <div className="actions"><Button to={service.ctaPath}>{t("Discuss this project", "このサービスについて相談する")} <Arrow /></Button></div>
        </Chapter>
        <Diagram labels={service.diagram} caption={slug === "restaurant-tools" ? t("Guest workflow", "お客様の利用の流れ") : t("Example workflow", "利用の流れの例")} />
      </div>
      <p className="detail-problem">{service.problem}</p>
      <div className="section compact-section detail-lists">
        <section><SectionHeader title={t("What you can get", "制作内容")} /><ul className="ruled-list">{service.deliverables.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section><SectionHeader title={t("Typical projects", "よくあるご相談")} /><ul className="ruled-list">{service.examples.map(item => <li key={item}>{item}</li>)}</ul></section>
      </div>
      <section className="section compact-section">
        <SectionHeader title={t("How it works", "制作の流れ")} />
        <ol className="step-grid">{service.steps.map((step, index) => <li key={step}><span className="eyebrow">0{index + 1}</span><p>{step}</p></li>)}</ol>
      </section>
      <section className="section compact-section">
        <SectionHeader title={proof ? t("Related work", "関連する制作実績") : t("Example workflow", "利用の流れの例")} />
        {proof ? <ProjectGrid projects={[proof]} /> : <div className="example-panel"><p className="eyebrow">{t("Concept example", "利用イメージ")}</p><p>{t(conceptExamples[slug], {
          dashboards: "予約と売上の表をまとめ、重複を確認して、元の記録を参照できる週次レポートを確認します。",
          billing: "スタッフがテスト用の店頭注文を入力し、領収書を発行します。お客様が再来店したときに注文履歴を確認できます。",
          "restaurant-tools": "お客様がスマートフォンでメニューを見て予約を申し込みます。スタッフが空席を確認して返信します。",
          visibility: "営業時間を更新し、公式サイトと店舗情報に同じ内容が掲載されているか確認します。",
          "business-operations": "修理店が一つのカレンダーで予約を管理し、担当者を決め、引き取りの案内が必要なお客様を確認します。",
          "growth-marketing": "地域のお店がマップの店舗情報を更新し、来店したお客様に率直な口コミをお願いし、少額の広告からの問い合わせを確認します。",
        }[slug])}</p></div>}
      </section>
      <section className="section compact-section">
        <SectionHeader title={t("Questions before we start", "よくある質問")} />
        <div className="faq">{service.faq.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>
      <section className="section compact-section space-after">
        <SectionHeader title={t("Related services", "関連サービス")} />
        <ServiceGrid entries={service.related.map(getService)} />
      </section>
    </div>
    <ContactStrip service={service} />
  </>;
}
