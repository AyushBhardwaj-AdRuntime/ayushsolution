import { LanguageProvider, useLanguage } from "./studio/language";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { NotFound, RoutePosition, SiteFooter, SiteHeader } from "./studio/Studio";
import { Home, Services, ServiceDetail } from "./studio/Services";
import { Work, WorkDetail } from "./studio/Work";
import { Contact, Enquiry } from "./studio/Enquiry";
import { Notes, Note, Resume } from "./studio/Reading";
import { metadataFor } from "./studio/metadata";
import useDocumentSEO from "./hooks/useDocumentSEO";

function Layout() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  useDocumentSEO(metadataFor(pathname));
  return <>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      const main = document.getElementById("main-content");
      if (!main) return;
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView();
    }}>{t("Skip to content", "本文へ移動")}</a>
    <div id="site-top" />
    <SiteHeader />
    <main id="main-content" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path="/systems" element={<Work />} />
        <Route path="/systems/:slug" element={<WorkDetail />} />
        <Route path="/engage" element={<Enquiry />} />
        <Route path="/connect" element={<Contact />} />
        <Route path="/blogs" element={<Notes />} />
        <Route path="/thinking/:slug" element={<Note />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <SiteFooter />
    <RoutePosition />
  </>;
}

export default function App() {
  return <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><LanguageProvider><Layout /></LanguageProvider></BrowserRouter>;
}
