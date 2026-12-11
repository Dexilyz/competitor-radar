// POST /api/refresh — start the robot now (the "Check now" button).
// Guarded so a stray tap cannot burn free GitHub minutes: one run at a time,
// and at least 10 minutes between manual starts.
import { gh, latestRuns, WF } from './_gh.js';
const COOLDOWN_MIN = 10;

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'method' });
  try {
    const runs = await latestRuns(3);
    const busy = runs.find(r => r.status !== 'completed');
    if (busy) return res.status(200).json({ ok: false, reason: 'running', startedAt: busy.run_started_at || busy.created_at });
    // the hourly clock also starts runs by workflow_dispatch; only a person's press counts here
    const lastManual = runs.find(r => r.event === 'workflow_dispatch' && !/\[bot\]$/.test(r.triggering_actor?.login || r.actor?.login || ''));
    if (lastManual) {
      const mins = (Date.now() - new Date(lastManual.created_at)) / 60000;
      if (mins < COOLDOWN_MIN) return res.status(200).json({ ok: false, reason: 'cooldown', waitMin: Math.ceil(COOLDOWN_MIN - mins) });
    }
    await gh(`/actions/workflows/${WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main' }), headers: { 'content-type': 'application/json' } });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(200).json({ ok: false, reason: 'error', error: String(e.message || e) });
  }
}
