import { useEffect, useState } from 'react';

const API = 'https://api.github.com';
// Public service that exposes the contribution calendar without a token.
const CALENDAR_API = 'https://github-contributions-api.jogruber.de/v4';
const CACHE_MS = 60 * 60 * 1000; // cache for one hour to stay under rate limits

async function cachedJSON(url) {
  const key = `gh:${url}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key));
    if (hit && Date.now() - hit.time < CACHE_MS) return hit.data;
  } catch {
    /* ignore cache errors */
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const data = await res.json();
  try {
    sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), data }));
  } catch {
    /* storage may be unavailable */
  }
  return data;
}

// GitHub reports the commit count in payload.size; if a push has no count at all, count it as 1.
const pushSize = (e) => e.payload?.size ?? e.payload?.commits?.length ?? 1;

export function buildCommitSeries(events, days = 90) {
  const counts = new Map();
  for (const e of events) {
    if (e.type !== 'PushEvent') continue;
    const key = e.created_at.slice(0, 10);
    counts.set(key, (counts.get(key) || 0) + pushSize(e));
  }
  const now = new Date();
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, count: counts.get(key) || 0 });
  }
  return series;
}

export function summarizeEvents(events) {
  const s = { commits: 0, pullRequests: 0, issues: 0, reviews: 0, created: 0 };
  for (const e of events) {
    switch (e.type) {
      case 'PushEvent':
        s.commits += pushSize(e);
        break;
      case 'PullRequestEvent':
        if (e.payload?.action === 'opened') s.pullRequests += 1;
        break;
      case 'IssuesEvent':
        if (e.payload?.action === 'opened') s.issues += 1;
        break;
      case 'PullRequestReviewEvent':
        s.reviews += 1;
        break;
      case 'CreateEvent':
        s.created += 1;
        break;
      default:
        break;
    }
  }
  return s;
}

export function summarizeLanguages(repos) {
  const own = repos.filter((r) => !r.fork && r.language);
  const counts = new Map();
  own.forEach((r) => counts.set(r.language, (counts.get(r.language) || 0) + 1));
  const total = own.length || 1;
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 100) }));
}

function normalizeCalendar(raw) {
  const days = raw?.contributions;
  if (!Array.isArray(days) || days.length === 0) return null;
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  return { days: sorted, total: sorted.reduce((sum, d) => sum + d.count, 0) };
}

export function useGitHubActivity(username) {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    let alive = true;

    (async () => {
      const results = await Promise.allSettled([
        cachedJSON(`${API}/users/${username}`),
        cachedJSON(`${API}/users/${username}/repos?per_page=100&sort=pushed`),
        cachedJSON(`${API}/users/${username}/events/public?per_page=100&page=1`),
        cachedJSON(`${API}/users/${username}/events/public?per_page=100&page=2`),
        cachedJSON(`${API}/users/${username}/events/public?per_page=100&page=3`),
        cachedJSON(`${CALENDAR_API}/${username}?y=last`),
      ]);
      if (!alive) return;

      const ok = (r) => (r.status === 'fulfilled' ? r.value : null);
      const [user, repos, e1, e2, e3, calendar] = results.map(ok);
      const events = [e1, e2, e3].filter(Array.isArray).flat();

      if (!user && !repos && events.length === 0 && !calendar) {
        setState({ status: 'error', data: null });
        return;
      }

      setState({
        status: 'ready',
        data: {
          user,
          languages: Array.isArray(repos) ? summarizeLanguages(repos) : [],
          summary: summarizeEvents(events),
          series: buildCommitSeries(events),
          hasEvents: events.length > 0,
          calendar: normalizeCalendar(calendar),
        },
      });
    })();

    return () => {
      alive = false;
    };
  }, [username]);

  return state;
}
