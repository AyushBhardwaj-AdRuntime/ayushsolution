import { indexablePaths, metadataFor } from "../src/studio/metadata.js";

const marker = "<!-- studio-metadata -->";
const escapeHtml = value => value.replace(/[&"<>]/g, character => ({
  "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;",
})[character]);

function metadataHtml(pathname) {
  const { title, description, canonical, image, robots } = metadataFor(pathname);
  const values = { description, robots, "twitter:card": "summary_large_image",
    "twitter:title": title, "twitter:description": description, "twitter:image": image };
  const openGraph = { type: "website", site_name: "Ayush Solutions", title, description, url: canonical, image };
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    ...Object.entries(values).map(([name, value]) => `<meta name="${name}" content="${escapeHtml(value)}" />`),
    ...Object.entries(openGraph).map(([name, value]) => `<meta property="og:${name}" content="${escapeHtml(value)}" />`),
  ].join("\n    ");
}

export function studioMetadata() {
  return {
    name: "studio-route-metadata",
    transformIndexHtml(html, context) {
      if (context.server) return html.replace(marker, metadataHtml(new URL(context.originalUrl ?? "/", "https://ayushsolutions.tech").pathname));
      return html;
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const entry = bundle["index.html"];
        if (!entry?.source.includes(marker)) this.error("Could not find the site metadata marker");
        for (const path of indexablePaths.slice(1)) {
          this.emitFile({ type: "asset", fileName: `${path.slice(1)}.html`, source: entry.source.replace(marker, metadataHtml(path)) });
        }
        this.emitFile({ type: "asset", fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexablePaths.map(path => `  <url><loc>${escapeHtml(metadataFor(path).canonical)}</loc></url>`).join("\n")}\n</urlset>\n` });
        this.emitFile({ type: "asset", fileName: "spa.html", source: entry.source.replace(marker, metadataHtml("/page-unavailable")) });
        entry.source = entry.source.replace(marker, metadataHtml("/"));
      },
    },
  };
}
