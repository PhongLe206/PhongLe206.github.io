import fs from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'data', 'github', 'config.yaml');
const SNAPSHOT_PATH = path.join(ROOT, 'data', 'github', 'snapshot.json');

async function fetchJson(url, token) {
  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'Ple-v2-Build-Sync',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}`);
  }
  return response.json();
}

async function readExistingSnapshot() {
  try {
    const raw = await fs.readFile(SNAPSHOT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const configRaw = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = yaml.load(configRaw);
  const repoEntries = Array.isArray(config?.repositories) ? config.repositories : [];
  const token = process.env.GITHUB_TOKEN || '';
  const existing = await readExistingSnapshot();

  const repositories = {};
  let successCount = 0;
  let failureCount = 0;

  for (const entry of repoEntries) {
    const fullName = typeof entry === 'string' ? entry : entry?.repo;
    if (!fullName || !fullName.includes('/')) continue;

    try {
      const repoData = await fetchJson(`https://api.github.com/repos/${fullName}`, token);
      // Never publish or cache private repository metadata
      if (repoData.private !== false) {
        console.warn(`[sync-github] Skipping non-public repository: ${fullName}`);
        continue;
      }

      let releasesData = [];
      try {
        const rawReleases = await fetchJson(
          `https://api.github.com/repos/${fullName}/releases?per_page=10`,
          token
        );
        if (Array.isArray(rawReleases)) {
          releasesData = rawReleases
            .filter((rel) => !rel.draft)
            .map((rel) => ({
              tag_name: rel.tag_name,
              name: rel.name || rel.tag_name,
              published_at: rel.published_at,
              prerelease: Boolean(rel.prerelease),
              html_url: rel.html_url,
              body: rel.body || '',
              assets: Array.isArray(rel.assets)
                ? rel.assets.map((asset) => ({
                    name: asset.name,
                    size: asset.size,
                    download_count: asset.download_count,
                    content_type: asset.content_type,
                    browser_download_url: asset.browser_download_url,
                  }))
                : [],
            }));
        }
      } catch (relErr) {
        console.warn(`[sync-github] Releases fetch failed for ${fullName}: ${relErr.message}`);
      }

      const totalDownloads = releasesData.reduce(
        (sum, rel) =>
          sum + rel.assets.reduce((aSum, asset) => aSum + (Number(asset.download_count) || 0), 0),
        0
      );

      repositories[fullName] = {
        full_name: repoData.full_name,
        name: repoData.name,
        private: false,
        description: repoData.description || '',
        html_url: repoData.html_url,
        homepage: repoData.homepage || '',
        language: repoData.language || '',
        stargazers_count: Number(repoData.stargazers_count) || 0,
        forks_count: Number(repoData.forks_count) || 0,
        open_issues_count: Number(repoData.open_issues_count) || 0,
        topics: Array.isArray(repoData.topics) ? repoData.topics : [],
        license: repoData.license?.spdx_id || '',
        default_branch: repoData.default_branch || 'main',
        updated_at: repoData.updated_at || '',
        pushed_at: repoData.pushed_at || '',
        latest_release: releasesData[0] || null,
        releases: releasesData,
        total_downloads: totalDownloads,
        archive_zip_url: `https://github.com/${repoData.full_name}/archive/refs/heads/${repoData.default_branch || 'main'}.zip`,
      };
      successCount += 1;
    } catch (err) {
      failureCount += 1;
      console.warn(`[sync-github] Warning fetching ${fullName}: ${err.message}`);
      if (existing?.repositories?.[fullName]) {
        repositories[fullName] = existing.repositories[fullName];
      }
    }
  }

  if (successCount === 0 && existing) {
    console.warn('[sync-github] All API requests failed; preserving existing snapshot.json');
    return;
  }

  const snapshot = {
    generated_at: new Date().toISOString(),
    source: 'github-rest-api',
    status: failureCount > 0 ? 'partial-fallback' : 'ok',
    repositories,
  };

  await fs.mkdir(path.dirname(SNAPSHOT_PATH), { recursive: true });
  await fs.writeFile(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
  console.log(
    `[sync-github] Synced ${successCount} repository(ies), ${failureCount} fallback(s) -> data/github/snapshot.json`
  );
}

main().catch((err) => {
  console.warn(`[sync-github] Non-fatal error: ${err.message}`);
  process.exit(0);
});
