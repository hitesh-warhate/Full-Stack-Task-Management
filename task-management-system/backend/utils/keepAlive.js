// Keeps the server awake on hosts that sleep idle instances (e.g. Render's free tier
// spins down after 15 minutes without traffic) by pinging our own /api/health endpoint.
//
// URL resolution: KEEP_ALIVE_URL, else RENDER_EXTERNAL_URL (set automatically by Render).
// If neither is set (e.g. local development) the pinger does not start.
// Set KEEP_ALIVE_DISABLED=true to turn it off.

const DEFAULT_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const startKeepAlive = () => {
  if (process.env.KEEP_ALIVE_DISABLED === 'true') return null;

  const baseUrl = process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL;
  if (!baseUrl) return null;

  const intervalMs = Number(process.env.KEEP_ALIVE_INTERVAL_MS) || DEFAULT_INTERVAL_MS;
  const target = `${baseUrl.replace(/\/+$/, '')}/api/health`;

  const ping = async () => {
    try {
      const res = await fetch(target, { signal: AbortSignal.timeout(30000) });
      console.log(`[keep-alive] ${new Date().toISOString()} GET ${target} -> ${res.status}`);
    } catch (err) {
      console.error(`[keep-alive] ping to ${target} failed: ${err.message}`);
    }
  };

  console.log(`[keep-alive] pinging ${target} every ${Math.round(intervalMs / 1000)}s`);
  const timer = setInterval(ping, intervalMs);
  timer.unref(); // never keep the process alive just for this timer
  return timer;
};

module.exports = { startKeepAlive };
