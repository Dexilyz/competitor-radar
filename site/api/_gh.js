// Shared GitHub helpers for the robot status / "check now" endpoints.
const REPO = 'Dexilyz/competitor-radar';
const WF = 'collect.yml';

async function gh(path, init = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${process.env.GH_TOKEN}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'radar-site',
      ...(init.headers || {}),
    },
  });
  if (r.status === 204) return null;
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`GitHub ${r.status}: ${body && body.message}`);
  return body;
}

async function latestRuns(n = 5) {
  const d = await gh(`/actions/workflows/${WF}/runs?per_page=${n}`);
  return (d && d.workflow_runs) || [];
}

module.exports = { gh, latestRuns, WF };
