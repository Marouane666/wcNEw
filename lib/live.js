import { MATCHES, BASE_RESULTS, NAME_ALIASES } from "./tournament";

/* ============================================================
   LIVE RESULTS
   Merges finished-match winners from ESPN's public scoreboard
   on top of BASE_RESULTS. Every failure degrades gracefully to
   the baseline — the site never breaks if the feed does.
   ============================================================ */

// full knockout window so finished matches from past days merge too
const SCOREBOARD_URL =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard?dates=20260628-20260719";

function codeFor(name) {
  return NAME_ALIASES[(name || "").toLowerCase().trim()] || null;
}

/* Resolve which team codes currently occupy each match, given the
   results known so far (winners flow forward, semi losers into tp). */
function currentTeams(results) {
  const teams = {};
  for (const m of MATCHES) {
    if (m.teams) teams[m.id] = m.teams.slice();
    else if (m.feedLoser)
      teams[m.id] = m.feedLoser.map((fid) => {
        const w = results[fid];
        const t = teams[fid] || [];
        return w ? t.find((x) => x && x !== w) || null : null;
      });
    else teams[m.id] = m.feed.map((fid) => results[fid] || null);
  }
  return teams;
}

function matchIdForPair(a, b, results) {
  const teams = currentTeams(results);
  for (const m of MATCHES) {
    const t = teams[m.id];
    if (t && t.includes(a) && t.includes(b) && !results[m.id]) return m.id;
  }
  return null;
}

export async function getResults() {
  const results = { ...BASE_RESULTS };
  const live = [];
  try {
    const res = await fetch(SCOREBOARD_URL, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`scoreboard ${res.status}`);
    const data = await res.json();
    const events = (data?.events || [])
      .slice()
      .sort((x, y) => new Date(x.date) - new Date(y.date));

    // pass 1: finished matches → winners merge into results
    for (const ev of events) {
      const comp = ev?.competitions?.[0];
      if (!comp?.status?.type?.completed) continue;
      const sides = comp.competitors || [];
      const winner = sides.find((c) => c.winner);
      if (!winner || sides.length !== 2) continue;
      const wCode = codeFor(winner.team?.displayName) || codeFor(winner.team?.shortDisplayName);
      const lCode = sides
        .filter((c) => c !== winner)
        .map((c) => codeFor(c.team?.displayName) || codeFor(c.team?.shortDisplayName))[0];
      if (!wCode || !lCode) continue;
      const id = matchIdForPair(wCode, lCode, results);
      if (id) results[id] = wCode;
    }

    // pass 2: in-play matches → LIVE badges with score + clock
    for (const ev of events) {
      const comp = ev?.competitions?.[0];
      if (comp?.status?.type?.state !== "in") continue;
      const sides = comp.competitors || [];
      if (sides.length !== 2) continue;
      const scores = {};
      let a = null, b = null;
      for (const c of sides) {
        const code = codeFor(c.team?.displayName) || codeFor(c.team?.shortDisplayName);
        if (!code) { a = null; break; }
        if (a === null) a = code; else b = code;
        scores[code] = c.score ?? "0";
      }
      if (!a || !b) continue;
      const id = matchIdForPair(a, b, results);
      if (id) live.push({ id, scores, clock: comp.status?.displayClock || ev.status?.displayClock || "" });
    }
  } catch (e) {
    // feed unreachable — baseline results still serve the site
  }
  return { results, live, asOf: new Date().toISOString() };
}
