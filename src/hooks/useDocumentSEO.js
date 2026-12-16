import { useEffect } from "react";

export default function useDocumentSEO({ title, description, canonical, image, robots }) {
  useEffect(() => {
    document.title = title;
    const tags = {
      description, robots, "og:title": title, "og:description": description,
      "og:url": canonical, "og:image": image, "twitter:title": title,
      "twitter:description": description, "twitter:image": image,
    };
    for (const [name, value] of Object.entries(tags)) {
      document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.setAttribute("content", value);
    }
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
  }, [title, description, canonical, image, robots]);
}
