import { createContext, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Language = createContext(null);

export function LanguageProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [preferred, setPreferred] = useState(() => {
    try { return localStorage.getItem("ayush-language") || "en"; } catch { return "en"; }
  });
  const requested = new URLSearchParams(location.search).get("lang");
  const language = requested === "ja" || requested === "en" ? requested : preferred;

  useEffect(() => {
    document.documentElement.lang = language;
    setPreferred(language);
    try { localStorage.setItem("ayush-language", language); } catch { /* Storage can be unavailable. */ }
  }, [language]);

  function setLanguage(next) {
    const params = new URLSearchParams(location.search);
    params.set("lang", next);
    navigate({ pathname: location.pathname, search: params.toString(), hash: location.hash }, { replace: true });
  }

  return <Language.Provider value={{ language, setLanguage, t: (english, japanese) => language === "ja" ? japanese ?? english : english }}>{children}</Language.Provider>;
}

export const useLanguage = () => useContext(Language);
