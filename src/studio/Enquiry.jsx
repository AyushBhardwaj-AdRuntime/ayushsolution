import { localService } from "./services.ja";
import { useLanguage } from "./language";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Arrow, Breadcrumb, Button, Chapter, WhatsAppButton } from "./Studio";
import { contactEmail, linkedinProfile, projectEmail, whatsappUrl } from "./contact";
import { enquiryErrors, limits, sendEnquiry } from "./enquiry-model";
import { allowsArtworkMotion } from "./motion-preference";
import { getService, selectedService, services } from "./services";

const emptyFields = { name: "", email: "", phone: "", summary: "" };
const helpers = {
  "restaurant-tools": "We run a café. Guests call to ask about the menu, and table requests get missed.",
  billing: "We record orders in a notebook and need to find repeat customers’ receipts faster.",
  "web-apps": "We approve requests over email and need one place to see what’s waiting.",
  dashboards: "We make a weekly report by hand from three spreadsheets.",
  visibility: "Our site shows old opening hours and we need a way to keep them current.",
  "business-operations": "Bookings and customer follow-ups are spread across chats. We want to see what’s due and who’s handling it.",
  "growth-marketing": "Customers find us on Maps, but our hours are out of date. We’d also like to see whether a small ad campaign brings in enquiries.",
};
const defaultHelp = "We want customers to find our services and send enquiries without calling.";
const fieldLabels = { name: "Name", email: "Work email or personal email", phone: "Phone", summary: "Tell me a little about it" };

const japaneseFields = { name: "お名前", email: "メールアドレス（仕事用・個人用）", phone: "電話番号", summary: "ご相談内容をお聞かせください" };
const japaneseHelpers = {
  "restaurant-tools": "カフェを経営しています。メニューの問い合わせが多く、予約の電話を取り逃してしまいます。",
  billing: "注文をノートに記録しており、常連のお客様の領収書をすぐに探せるようにしたいです。",
  "web-apps": "メールで申請を承認しています。未対応の申請を一か所で確認したいです。",
  dashboards: "三つの表計算ファイルから毎週手作業で集計しています。",
  visibility: "サイトの営業時間が古いので、いつでも更新できるようにしたいです。",
  "business-operations": "予約やお客様への連絡が複数のチャットに分散しています。期限と担当者を一か所で確認できるようにしたいです。",
  "growth-marketing": "マップの営業時間を更新したいです。少額の広告で問い合わせにつながるかも確認したいです。",
};

function Field({ id, error, children, hint, optional = false }) {
  const { t, language } = useLanguage();
  return <div className="field">
    <label htmlFor={id}>{t(fieldLabels[id], japaneseFields[id])} {optional && <span>{t("(optional)", "（任意）")}</span>}</label>
    {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    {children}
    {error && <p id={`${id}-error`} className="field-error">{t(error, {
      name: "お名前は2文字以上で入力してください。", email: "正しいメールアドレスを入力してください。",
      summary: "ご相談内容は10文字以上で入力してください。", phone: "電話番号は40文字以内で入力してください。",
    }[id])}</p>}
  </div>;
}

function EnquiryMeadow() {
  const meadow = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!allowsArtworkMotion() || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(meadow.current);
    return () => observer.disconnect();
  }, []);

  return <span ref={meadow} className="enquiry-meadow" aria-hidden="true" data-seen={seen}>
    <span className="enquiry-meadow-art" />
  </span>;
}

export function Enquiry() {
  const { t, language } = useLanguage();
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
      const outcome = await sendEnquiry({ ...payload, projectTitle: getService(category)?.title ?? t("Not sure yet", "まだ決まっていない") });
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
  return <section id="project-brief" tabIndex={-1} className="enquiry-page">
    <div className="frame page space-after">
      <Breadcrumb items={[{ label: t("Start a project", "制作を相談する") }]} />
      <Chapter label={t("Project brief", "ご相談内容")} title={confirmation ? undefined : t("Tell me what you need built.", "作りたいものをお聞かせください。")}>
        {!confirmation && <p>{t("Share what you’re trying to do and what’s making it hard today.", "実現したいことと、今お困りのことをお聞かせください。")}</p>}
      </Chapter>
      <p className="mobile-email">
        <a href={projectEmail}>{t("Email Ayush", "メールで問い合わせる")}</a>
        {" · "}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">{t("Chat on WhatsApp", "WhatsAppで相談する")}</a>
      </p>
      <div className="enquiry-grid">
        {confirmation ? <section className="enquiry-form confirmation">
          <h1 ref={feedback} tabIndex={-1}>{status === "simulated" ? t("Test complete. No email was sent.", "テストが完了しました。メールは送信されていません。") : t("Thanks. Your enquiry was sent.", "お問い合わせを送信しました。ありがとうございます。")}</h1>
          {status === "sent" && <p>{t("I’ll reply to the email address you provided.", "ご入力いただいたメールアドレスへ返信します。")}</p>}
          <div className="actions"><Button to="/systems" secondary>{t("Explore selected work", "制作実績を見る")} <Arrow /></Button><button className="text-link" type="button" onClick={() => {
            setCategory(preset);
            setStatus("idle");
            requestAnimationFrame(() => document.getElementById("name")?.focus());
          }}>{t("Send another enquiry", "別の相談を送る")}</button></div>
          <EnquiryMeadow />
        </section> : <form id="what" tabIndex={-1} className="enquiry-form" noValidate aria-busy={status === "sending"} onSubmit={submit}>
          {status === "validation" && <div className="notice" tabIndex={-1} ref={feedback}>
            <p><strong>{t("Check the following fields", "次の項目をご確認ください")}</strong></p>
            <ul>{Object.keys(errors).map(id => <li key={id}><a href={`#${id}`} onClick={(event) => {
              event.preventDefault();
              document.getElementById(id)?.focus();
            }}>{t(fieldLabels[id], japaneseFields[id])}</a></li>)}</ul>
          </div>}
          {status === "failed" && <div className="notice" tabIndex={-1} ref={feedback}>
            <p>{t("Couldn’t send your enquiry. Your details are still here. Try again or ", "送信できませんでした。入力内容は保持されています。再試行するか、")}<a href={projectEmail}>{t("email Ayush", "メールでご連絡ください")}</a>.</p>
          </div>}
          <Field id="name" error={errors.name}><input {...inputProps("name")} autoComplete="name" required /></Field>
          <div className="field-pair">
            <Field id="email" error={errors.email}><input {...inputProps("email")} type="email" autoComplete="email" required /></Field>
            <Field id="phone" error={errors.phone} optional><input {...inputProps("phone")} type="tel" autoComplete="tel" /></Field>
          </div>
          <div className="field">
            <label htmlFor="service">{t("What do you need?", "ご希望のサービス")}</label>
            <select id="service" value={category} disabled={status === "sending"} onChange={event => setCategory(event.target.value)}>
              <option value="">{t("Not sure yet", "まだ決まっていない")}</option>
              {services.map(service => <option key={service.slug} value={service.slug}>{localService(service, language).title}</option>)}
            </select>
          </div>
          <Field id="summary" error={errors.summary} hint={t("What are you trying to improve? How do you handle it today?", "何を改善したいですか？現在の進め方もお聞かせください。")}>
            <textarea {...inputProps("summary", true)} rows={4} required />
          </Field>
          <p className="privacy">{t("I’ll use these details to respond to your enquiry. Please don’t include passwords, payment details, or customer records.", "入力内容はお問い合わせへの返信に使用します。パスワード、決済情報、顧客情報は記載しないでください。")}</p>
          <div className="actions"><Button type="submit" disabled={status === "sending"}>
            {status === "sending" ? t("Sending…", "送信中…") : status === "failed" ? t("Try again", "再試行する") : t("Send enquiry", "相談を送信する")} <Arrow />
          </Button><span role="status">{status === "sending" ? t("Sending your project brief.", "ご相談内容を送信しています。") : ""}</span></div>
          <EnquiryMeadow />
        </form>}
        <aside className="scope-card">
          <div className="scope-person">
            <strong>Ayush Bhardwaj</strong><p>{t("Web & software developer", "ウェブ・ソフトウェア開発者")}</p>
            <div className="actions"><a href={projectEmail}>{contactEmail}</a><WhatsAppButton /></div>
          </div>
          <h2>{t("What happens next", "ご相談後の流れ")}</h2>
          <p>{t("I’ll read your brief and reply by email. If I need more detail, I’ll ask a few questions before suggesting a scope.", "ご相談内容を確認し、メールで返信します。必要に応じて追加でお伺いしたうえで、制作範囲をご提案します。")}</p>
          <h3>{t("What helps", "お聞かせいただきたいこと")}</h3>
          <p>{t("Tell me what you do, what’s hard today, and what you’d like the new website or tool to do.", "事業の内容、今お困りのこと、新しいサイトやツールでできるようにしたいことを教えてください。")}</p>
          <blockquote><p className="eyebrow">{t("Example brief", "ご相談の例")}</p><p>“{t(helpers[category] ?? defaultHelp, japaneseHelpers[category] ?? "電話をかけなくても、サービスを見つけて問い合わせできるサイトにしたいです。")}”</p></blockquote>
          <EnquiryMeadow />
        </aside>
      </div>
    </div>
  </section>;
}

export function Contact() {
  const { t } = useLanguage();
  const [copyStatus, setCopyStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus(t("Email address copied.", "メールアドレスをコピーしました。"));
    } catch {
      setCopyStatus(t("Select the email address to copy it.", "メールアドレスを選択してコピーしてください。"));
    }
  }

  return <section className="frame page space-after">
    <Breadcrumb items={[{ label: t("Contact", "お問い合わせ") }]} />
    <Chapter label={t("Contact", "お問い合わせ")} title={t("Contact Ayush Bhardwaj.", "アユシュ・バルドワジへのお問い合わせ")}><p>{t("Send a short brief for a new project. For a quick question or help with an existing project, reach me by WhatsApp or email.", "新規のご依頼はフォームからご相談ください。簡単なご質問や進行中の案件については、WhatsAppまたはメールでご連絡いただけます。")}</p></Chapter>
    <div className="contact-lanes">
      <section className="scope-card"><h2>{t("Have a project?", "制作をご検討ですか？")}</h2><p>{t("Share what needs building and how you handle it today.", "作りたいものと、今の仕事の進め方をお聞かせください。")}</p><Button to="/engage">{t("Start a project", "制作を相談する")} <Arrow /></Button></section>
      <section className="scope-card"><h2>{t("Contact me directly", "直接のお問い合わせ")}</h2>
        <WhatsAppButton />
        <p><a href={projectEmail}>{contactEmail}</a></p>
        <Button onClick={copy} type="button" secondary>{t("Copy email", "メールアドレスをコピー")}</Button>
        <p className="copy-status" role="status">{copyStatus}</p>
        <a href={linkedinProfile}>LinkedIn <Arrow diagonal /></a>
      </section>
    </div>
  </section>;
}
