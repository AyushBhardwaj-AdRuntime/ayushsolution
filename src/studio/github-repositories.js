export const githubAccount = "AyushBhardwaj-AdRuntime";

export async function listPublicRepositories({ signal, token } = {}) {
  const projects = new Map();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const pageSize = 100;
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/users/${githubAccount}/repos?type=owner&sort=pushed&per_page=${pageSize}&page=${page}`;
    const response = await fetch(url, { headers, signal });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error("Invalid GitHub repository list");
    for (const repo of repos) {
      if (!repo.private && repo.name) projects.set(repo.name, {
        id: repo.id, slug: repo.name, title: repo.name, category: repo.language,
        description: repo.description, url: repo.html_url, homepage: repo.homepage,
        stars: repo.stargazers_count, pushed_at: repo.pushed_at,
      });
    }
    if (repos.length < pageSize) return [...projects.values()];
  }
}
