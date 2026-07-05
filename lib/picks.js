import { MATCHES, TEAMS } from "./tournament";

/* Share / poster code format: raw team codes joined by dots, one slot
   per match in MATCHES order ("PAR.FRA.-…"). Order-independent of
   results, so old codes stay scoreable forever. */

export function encodePicks(picks) {
  return MATCHES.map((m) => picks[m.id] || "-").join(".");
}

export function decodePicks(code) {
  if (!code) return null;
  const parts = code.trim().split(".");
  if (parts.length !== MATCHES.length) return null;
  const picks = {};
  parts.forEach((c, i) => {
    if (TEAMS[c]) picks[MATCHES[i].id] = c;
  });
  return Object.keys(picks).length ? picks : null;
}

export function extractCodeFromLink(text) {
  if (!text) return null;
  try {
    const url = new URL(text.trim());
    return url.searchParams.get("p");
  } catch {
    // maybe they pasted just the code
    return text.includes(".") ? text.trim() : null;
  }
}

const ROUND_NAMES = {
  r32: "Round of 32", r16: "Round of 16", qf: "Quarter-finals",
  sf: "Semi-finals", final: "The Final", tp: "Third place",
};

export function scoreBracket(picks, results) {
  let decided = 0, correct = 0;
  const rounds = {};
  for (const m of MATCHES) {
    const res = results[m.id];
    const pick = picks[m.id];
    if (!res || !pick) continue;
    decided++;
    const r = ROUND_NAMES[m.round];
    rounds[r] = rounds[r] || { correct: 0, total: 0 };
    rounds[r].total++;
    if (pick === res) { correct++; rounds[r].correct++; }
  }
  return {
    decided,
    correct,
    rounds,
    champion: picks["f"] || null,
    championDecided: !!results["f"],
    championCorrect: !!results["f"] && picks["f"] === results["f"],
    pct: decided ? Math.round((correct / decided) * 100) : 0,
  };
}
