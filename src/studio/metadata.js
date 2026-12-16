import { blogPosts } from "../data/blogData.js";
import { banking, cases } from "./projects.js";
import { services } from "./services.js";

const origin = "https://ayushsolutions.tech";
const shareImage = `${origin}/art/studio-share.jpg`;
const routes = new Map([
  ["/", ["Websites and software for everyday business", "Ayush Solutions builds websites, apps, dashboards, and tools for orders, bookings, and billing."]],
  ["/services", ["Business, growth, and web services", "Explore business operations, marketing, websites, apps, dashboards, billing, and restaurant tools."]],
  ["/systems", ["Selected work", "Explore client websites, product development, and backend engineering by Ayush Bhardwaj."]],
  ["/engage", ["Start a project", "Share a short brief about the website or software you need."]],
  ["/connect", ["Contact Ayush Bhardwaj", "Chat with Ayush on WhatsApp, send an email, or share a brief for a new project."]],
  ["/blogs", ["Engineering notes", "Read Ayush Bhardwaj’s notes on software architecture and implementation."]],
  [`/systems/${banking.slug}`, [banking.title, banking.summary]],
  ["/resume", ["Résumé", "View and download Ayush Bhardwaj’s résumé, including experience and technical work."]],
  ...services.map(service => [service.path, [service.title, service.fit]]),
  ...cases.map(project => [project.to, [project.title, project.summary]]),
  ...blogPosts.filter(post => post.published !== false).map(post => [`/thinking/${post.id}`, [post.title, post.excerpt, `${origin}${post.image}`]]),
]);

export const indexablePaths = [...routes.keys()];
export function metadataFor(path) {
  const pathname = path.replace(/\/+$/, "") || "/";
  const match = pathname.match(/^\/systems\/([^/]+)$/);
  let repo;
  if (match) {
    try { repo = decodeURIComponent(match[1]); } catch { /* Invalid route. */ }
  }
  const route = routes.get(pathname);
  const [title, description, image = shareImage] = route ?? (repo
    ? [repo, "Source and documentation for an engineering project by Ayush Bhardwaj."]
    : ["Page unavailable", "Find services, work, and engineering notes from Ayush Solutions."]);
  return {
    title: `${title} | Ayush Solutions`, description, image,
    canonical: `${origin}${pathname}`, robots: route ? "index, follow" : "noindex, follow",
  };
}
