// GET /api/status — what the robot is doing right now.
import { gh, latestRuns } from './_gh.js';

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  try {
    const runs = await latestRuns(6);
    const run = runs[0];
    if (!run) return res.status(200).json({ state: 'idle' });
    const done = runs.find(r => r.status === 'completed' && r.conclusion === 'success');
    const lastDurationSec = done ? Math.round((new Date(done.updated_at) - new Date(done.run_started_at || done.created_at)) / 1000) : null;
    const out = {
      state: run.status === 'completed' ? 'idle' : 'running',
      status: run.status,
      conclusion: run.conclusion,
      trigger: run.event,
      startedAt: run.run_started_at || run.created_at,
      updatedAt: run.updated_at,
      url: run.html_url,
      lastDurationSec,
      steps: [],
    };
    if (run.status !== 'completed') {
      const jobs = await gh(`/actions/runs/${run.id}/jobs`);
      const job = jobs && jobs.jobs && jobs.jobs[0];
      if (job) out.steps = (job.steps || []).map(s => ({ name: s.name, status: s.status, conclusion: s.conclusion, startedAt: s.started_at, completedAt: s.completed_at }));
    }
    res.status(200).json(out);
  } catch (e) {
    res.status(200).json({ state: 'unknown', error: String(e.message || e) });
  }
}
