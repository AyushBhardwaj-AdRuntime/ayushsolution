import { listPublicRepositories } from "../src/studio/github-repositories.js";

export default async function handler(req, res) {
  try {
    const projects = await listPublicRepositories({ token: process.env.GITHUB_TOKEN });
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.status(200).json(projects);
  } catch (error) {
    console.error("Projects API error:", error.message);
    res.status(502).json({ error: "Could not load public GitHub repositories" });
  }
}
