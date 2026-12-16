import { customProjects } from "../data/customProjects.js";
import { githubProfile } from "./contact.js";

const caseDetails = {
  linealedge: {
    kind: "Client website",
    summary: "A finance website that takes visitor enquiries from a web form to Google Sheets.",
    workflow: ["Visit the site", "Submit an enquiry", "Review in Sheets"],
    evidence: "The published site shows the customer-facing pages. The form-to-sheet handoff was part of the original implementation.",
    service: "websites",
  },
  mockhire: {
    kind: "Product project",
    summary: "An interview practice app that uses a résumé to guide a live voice interview and provide feedback.",
    workflow: ["Upload a résumé", "Practise by voice", "Review feedback"],
    evidence: "The engineering notes document résumé parsing, the interview pipeline, and the voice connection.",
    service: "web-apps",
    note: "/thinking/building-real-time-ai-interviewer",
  },
  trevonev: {
    kind: "Client website",
    summary: "An electric scooter landing page with a path for prospective buyers to enquire.",
    workflow: ["Explore scooters", "Send an enquiry", "Follow up"],
    evidence: "The project was built around presenting the electric scooters and collecting sales enquiries.",
    service: "websites",
  },
};

export const cases = customProjects.map(project => ({ ...project, ...caseDetails[project.slug], to: `/systems/${project.slug}` }));
export const banking = {
  title: "Banking Ledger",
  slug: "Banking_Ledger",
  kind: "Backend project",
  summary: "A MongoDB-backed ledger that records transactions, debits, credits, and account balances.",
  workflow: ["Record transaction", "Post to ledger", "Read balance"],
  href: `${githubProfile}/Banking_Ledger`,
};
export const featuredWork = [cases.find(project => project.slug === "linealedge"), cases.find(project => project.slug === "mockhire"), banking];
