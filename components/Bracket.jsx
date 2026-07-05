"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TEAMS, MATCHES, MATCH_BY_ID, SITE } from "@/lib/tournament";
import { encodePicks, decodePicks } from "@/lib/picks";
import { embedCodeInPNG } from "@/lib/png";
import Logo from "./Logo";
import CheckModal from "./CheckModal";
import { IconDownload, IconShare, IconReset, IconCheckBadge, IconArrowsLR, IconTrophy, Medal } from "./Icons";

const STORAGE_KEY = "bracketeer-picks-wc2026";

const ROUND_LABELS = { r32: "Round of 32", r16: "Round of 16", qf: "Quarter-finals", sf: "Semi-finals" };
const COLUMNS = [
  { round: "r32", side: "L" }, { round: "r16", side: "L" }, { round: "qf", side: "L" }, { round: "sf", side: "L" },
  { center: true },
  { round: "sf", side: "R" }, { round: "qf", side: "R" }, { round: "r16", side: "R" }, { round: "r32", side: "R" },
];

/* ---------- pure bracket resolution (results override picks) ---------- */

function buildResolver(picks, results) {
  const teams = {};
  const outcome = {};
  const loser = {};
  for (const m of MATCHES) {
    if (m.teams) teams[m.id] = m.teams.slice();
    else if (m.feedLoser) teams[m.id] = m.feedLoser.map((fid) => loser[fid] ?? null);
    else teams[m.id] = m.feed.map((fid) => outcome[fid] ?? null);
    const t = teams[m.id];
    const result = results[m.id];
    const pick = picks[m.id];
    outcome[m.id] = result || (pick && t.includes(pick) ? pick : null);
    loser[m.id] = outcome[m.id] ? t.find((x) => x && x !== outcome[m.id]) || null : null;
  }
  return { teams, outcome, loser };
}

/* ================================================================ */

export default function Bracket({ initialResults, initialLive, asOf }) {
  const [picks, setPicks] = useState({});
  const [results, setResults] = useState(initialResults || {});
  const [live, setLive] = useState(initialLive || []);
  const [updatedAt, setUpdatedAt] = useState(asOf);
  const [toast, setToast] = useState("");
  const [checkOpen, setCheckOpen] = useState(false);
  const scrollRef = useRef(null);
  const toastTimer = useRef(null);
  const dragState = useRef({ down: false, dragged: false, startX: 0, startLeft: 0 });

  /* ----- boot: saved picks + shared link + live polling ----- */
  useEffect(() => {
    let stored = {};
    try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch {}
    const shared = new URLSearchParams(window.location.search).get("p");
    const decoded = shared ? decodePicks(shared) : null;
    if (decoded) {
      setPicks(decoded);
      showToast("Shared bracket loaded — tweak it or make it yours!");
    } else {
      setPicks(stored);
    }

    const poll = setInterval(async () => {
      try {
        const res = await fetch("/api/results");
        if (!res.ok) return;
        const data = await res.json();
        if (data?.results) {
          setResults(data.results);
          setLive(data.live || []);
          setUpdatedAt(data.asOf);
        }
      } catch {}
    }, 60_000);
    return () => clearInterval(poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(picks)); } catch {}
  }, [picks]);

  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  /* ----- derived state ----- */
  const R = buildResolver(picks, results);
  const liveById = Object.fromEntries(live.map((l) => [l.id, l]));
  const openMatches = MATCHES.filter((m) => !results[m.id]);
  const predicted = openMatches.filter((m) => R.outcome[m.id]).length;
  const scored = MATCHES.filter((m) => results[m.id] && picks[m.id]);
  const correct = scored.filter((m) => picks[m.id] === results[m.id]).length;
  const champ = R.outcome["f"];
  const podium = {
    1: results["f"] || R.outcome["f"],
    2: R.loser["f"],
    3: results["tp"] || R.outcome["tp"],
    4: R.loser["tp"],
  };

  /* ----- interactions ----- */
  const onPick = useCallback((matchId, team) => {
    if (results[matchId]) return; // decided by the real world — locked
    setPicks((prev) => {
      const next = { ...prev };
      if (next[matchId] === team) delete next[matchId]; // click again = deselect
      else next[matchId] = team;
      return next;
    });
  }, [results]);

  function resetPicks() {
    setPicks({});
    showToast("Predictions cleared — real results stay put.");
  }

  async function share() {
    const url = `${SITE.url}/?p=${encodePicks(picks)}`;
    const text = champ
      ? `I'm predicting ${TEAMS[champ].name} to win the 2026 World Cup. Beat my bracket & tag ${SITE.handle}:`
      : `Predict the whole World Cup 2026 knockout bracket & tag ${SITE.handle}:`;
    if (navigator.share) {
      try { await navigator.share({ title: "My World Cup 2026 Bracket", text, url }); return; }
      catch {}
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      showToast("Link copied — send it to your friends!");
    } catch {
      window.prompt("Copy your bracket link:", url);
    }
  }

  /* ----- desktop click & drag scrolling ----- */
  function onPointerDown(e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    dragState.current = { down: true, dragged: false, startX: e.clientX, startLeft: scrollRef.current.scrollLeft };
  }
  useEffect(() => {
    function move(e) {
      const s = dragState.current;
      if (!s.down) return;
      const dx = e.clientX - s.startX;
      if (!s.dragged && Math.abs(dx) > 6) {
        s.dragged = true;
        scrollRef.current?.classList.add("dragging");
      }
      if (s.dragged) scrollRef.current.scrollLeft = s.startLeft - dx;
    }
    function up() {
      dragState.current.down = false;
      scrollRef.current?.classList.remove("dragging");
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, []);
  function onClickCapture(e) {
    if (dragState.current.dragged) {
      e.stopPropagation();
      e.preventDefault();
      dragState.current.dragged = false;
    }
  }

  /* ----- rendering ----- */
  function flag(code) {
    return <img src={`https://flagcdn.com/w40/${TEAMS[code].flag}.png`} alt="" width={22} loading="lazy" />;
  }

  function TeamRow({ m, code }) {
    if (!code) return <button className="team-row" disabled><span className="tname tbd">— TBD —</span></button>;
    const result = results[m.id];
    const locked = !!result;
    const isWinner = locked && result === code;
    const isPick = !locked && R.outcome[m.id] === code && picks[m.id] === code;
    const rawPick = picks[m.id] === code;
    const liveScore = liveById[m.id]?.scores?.[code];
    let mark = null;
    if (locked && rawPick) mark = isWinner ? <span className="mark ok">✓</span> : <span className="mark bad">✗</span>;
    else if (isPick) mark = <span className="mark pick">✓</span>;
    const cls = [
      "team-row",
      isPick && "picked",
      locked && isWinner && "won",
      locked && !isWinner && "lost",
      !locked && m.teams && R.outcome[m.id] && !isPick && "eliminated",
    ].filter(Boolean).join(" ");
    return (
      <button className={cls} disabled={locked} onClick={() => onPick(m.id, code)}
        aria-pressed={isPick} title={locked ? `${TEAMS[code].name} — final result` : `Advance ${TEAMS[code].name}`}>
        {flag(code)}<span className="tname">{TEAMS[code].name}</span>
        {liveScore != null && <span className="live-score">{liveScore}</span>}
        {mark}
      </button>
    );
  }

  function MatchCard({ id, extra = "" }) {
    const m = MATCH_BY_ID[id];
    const [a, b] = R.teams[id];
    const locked = !!results[id];
    const liveInfo = liveById[id];
    return (
      <div className={`match ${extra} ${locked ? "locked" : ""} ${liveInfo ? "is-live" : ""}`}>
        {m.label && <div className="match-label">{m.label}</div>}
        <div className="match-date">
          {locked && <span className="ft-chip">FT</span>}
          {liveInfo ? (
            <span className="live-chip"><span className="live-dot" />LIVE{liveInfo.clock ? ` · ${liveInfo.clock}` : ""}</span>
          ) : (
            m.date
          )}
        </div>
        <TeamRow m={m} code={a} />
        <TeamRow m={m} code={b} />
      </div>
    );
  }

  function PodiumRow({ place, ph }) {
    const code = podium[place];
    return (
      <div className="podium-row">
        <Medal place={place} />
        {code ? <>{flag(code)}<span>{TEAMS[code].name}</span></> : <span className="ph">{ph}</span>}
      </div>
    );
  }

  return (
    <>
      <section className="hero">
        <div className="hero-bracket left" aria-hidden="true" />
        <div className="hero-bracket right" aria-hidden="true" />
        <div className="hero-inner wrap">
          <div className="live-pill">
            <span className="dot" />
            World Cup 2026 · Knockout stage · auto-updating
          </div>
          <h1>Who wins <span className="gold">it all?</span></h1>
          <p className="tagline">
            Real results lock in automatically — you predict what&apos;s still to come, from
            the <strong>Round of 16</strong> to the <strong>final on July 19</strong>. Download
            your bracket, tag <strong>{SITE.handle}</strong>, and see how many you got right.
          </p>
          <div className="toolbar" role="toolbar" aria-label="Bracket actions">
            <button className="btn btn-gold" onClick={() => downloadPNG(picks, results, R, podium, showToast)}>
              <IconDownload /> Download bracket
            </button>
            <button className="btn btn-outline" onClick={share}><IconShare /> Share prediction</button>
            <button className="btn btn-outline" onClick={() => setCheckOpen(true)}><IconCheckBadge /> Check a bracket</button>
            <button className="btn btn-ghost" onClick={resetPicks}><IconReset /> Reset picks</button>
          </div>
          <p className="progress-line">
            {predicted} / {openMatches.length} upcoming matches predicted
            {scored.length > 0 && <> · score so far <strong>{correct}/{scored.length}</strong></>}
          </p>
        </div>
      </section>

      <section id="bracket" className="bracket-section" aria-label="World Cup 2026 knockout bracket">
        <div className="champion-box">
          <span className="champ-label">Your champion</span>
          <span className="champ-team">
            {champ ? <>{flag(champ)} {TEAMS[champ].name} <IconTrophy size={20} /></> : "Make your picks below"}
          </span>
        </div>
        <p className="swipe-hint">
          Tap a team to advance it · tap again to undo · drag sideways to explore <IconArrowsLR size={13} className="hint-icon" />
          {updatedAt && <span className="as-of"> · results updated {new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
        </p>
        <div className="bracket-scroll" ref={scrollRef} onPointerDown={onPointerDown} onClickCapture={onClickCapture}>
          <div className="bracket">
            {COLUMNS.map((col) =>
              col.center ? (
                <div className="round-col final-col" key="center">
                  <div className="round-title">The Final · Jul 19</div>
                  <div className="center-stack">
                    <div className="logo-wrap">
                      <Logo size={92} />
                      <span className="logo-caption">World Cup 2026</span>
                    </div>
                    <MatchCard id="f" />
                    <MatchCard id="tp" extra="third-place" />
                    <div className="podium">
                      <PodiumRow place={1} ph="Champion" />
                      <PodiumRow place={2} ph="Runner-up" />
                      <PodiumRow place={3} ph="Third" />
                      <PodiumRow place={4} ph="Fourth" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="round-col" key={`${col.round}-${col.side}`}>
                  <div className="round-title">{ROUND_LABELS[col.round]}</div>
                  <div className="col-matches">
                    {MATCHES.filter((m) => m.round === col.round && m.side === col.side).map((m) => (
                      <MatchCard id={m.id} key={m.id} />
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {checkOpen && <CheckModal results={results} onClose={() => setCheckOpen(false)} />}
      <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}

/* ================================================================
   PNG EXPORT — brand poster, champion-first hierarchy
   ================================================================ */

const FLAG_CACHE = {};
function loadFlag(code, size = "w80") {
  const key = `${code}-${size}`;
  if (FLAG_CACHE[key]) return FLAG_CACHE[key];
  FLAG_CACHE[key] = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `https://flagcdn.com/${size}/${TEAMS[code].flag}.png`;
    setTimeout(() => resolve(null), 4000);
  });
  return FLAG_CACHE[key];
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMark(ctx, x, y, size, cup = "#ffd23e") {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = cup;
  rr(ctx, 17, 8, 30, 5, 2.5); ctx.fill();
  ctx.fill(new Path2D("M21 15 H43 V25 A11 11 0 0 1 21 25 Z"));
  ctx.fillRect(29.5, 35, 5, 10);
  rr(ctx, 22, 46, 20, 5, 2); ctx.fill();
  ctx.strokeStyle = "#e8402a";
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D("M16 17 H9 V28 H14"));
  ctx.stroke(new Path2D("M48 17 H55 V28 H50"));
  ctx.restore();
}

/* Three nested chevron arrows aimed into a corner. dir=1 → up-left, dir=-1 → down-right */
function drawCornerArrows(ctx, cx, cy, dir) {
  ctx.save();
  ctx.strokeStyle = "#e8402a";
  ctx.lineWidth = 13;
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";
  const arm = 46;
  for (let i = 0; i < 3; i++) {
    const off = i * 42 * dir;
    ctx.globalAlpha = 1 - i * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx + off + arm * dir, cy + off);
    ctx.lineTo(cx + off, cy + off);
    ctx.lineTo(cx + off, cy + off + arm * dir);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlag(ctx, img, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, Math.min(6, h / 5));
  ctx.clip();
  if (img) ctx.drawImage(img, x, y, w, h);
  else { ctx.fillStyle = "#d9dee8"; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, Math.min(6, h / 5));
  ctx.stroke();
}

const MEDAL_COLORS = { 2: { bg: "#ccd3de", fg: "#14171f" }, 3: { bg: "#cd7f32", fg: "#ffffff" }, 4: { bg: "rgba(255,255,255,.22)", fg: "#ffffff" } };

async function downloadPNG(picks, results, R, podium, showToast) {
  showToast("Rendering your bracket…");
  const flags = {}, bigFlags = {};
  await Promise.all(Object.keys(TEAMS).map(async (c) => {
    flags[c] = await loadFlag(c, "w40");
    bigFlags[c] = await loadFlag(c, "w160");
  }));

  const cs = (sel, fallback) => {
    const el = document.querySelector(sel);
    return el ? getComputedStyle(el).fontFamily : fallback;
  };
  const displayFont = cs(".hero h1", "'Archivo Black', Arial");
  const bodyFont = cs("body", "Archivo, Arial");
  const labelFont = cs(".round-title", "'Space Grotesk', monospace");

  const W = 2400, H = 1580, PAD = 48;
  const colW = 232, gap = (W - 2 * PAD - 9 * colW) / 8;
  const topY = 330, colH = H - topY - 190;
  const boxH = 86, rowH = boxH / 2;

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Bracket Blue field + red corner arrows (chevrons pointing into the corners)
  ctx.fillStyle = "#1638c2";
  ctx.fillRect(0, 0, W, H);
  drawCornerArrows(ctx, 44, 44, 1);        // top-left, pointing up-left
  drawCornerArrows(ctx, W - 44, H - 44, -1); // bottom-right, pointing down-right

  /* ----- header: small lockup, then CHAMPION as the hero ----- */
  const markSize = 44;
  ctx.font = `400 34px ${displayFont}`;
  const wordW = ctx.measureText("BRACKETEER").width;
  const lockupW = markSize + 16 + wordW;
  drawMark(ctx, W / 2 - lockupW / 2, 34, markSize);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("BRACKETEER", W / 2 - lockupW / 2 + markSize + 16, 68);

  const champ = podium[1];
  if (champ) {
    ctx.textAlign = "center";
    ctx.font = `600 21px ${labelFont}`;
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.fillText("M Y   P R E D I C T E D   C H A M P I O N", W / 2, 128);

    const name = TEAMS[champ].name.toUpperCase();
    ctx.font = `400 78px ${displayFont}`;
    const nameW = ctx.measureText(name).width;
    const fw = 104, fh = 69, fgap = 26;
    const totalW = fw + fgap + nameW;
    const startX = W / 2 - totalW / 2;
    drawFlag(ctx, bigFlags[champ], startX, 148, fw, fh);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffd23e";
    ctx.fillText(name, startX + fw + fgap, 210);
  } else {
    ctx.textAlign = "center";
    ctx.font = `400 66px ${displayFont}`;
    ctx.fillStyle = "#ffd23e";
    ctx.fillText("MY WORLD CUP 2026 BRACKET", W / 2, 190);
  }

  // podium chips (2nd / 3rd / 4th) — measured & centered
  const chips = [2, 3, 4].filter((p) => podium[p]);
  if (chips.length) {
    ctx.font = `700 26px ${bodyFont}`;
    const chipR = 17, chipGap = 64, inGap = 12;
    const widths = chips.map((p) => chipR * 2 + inGap + ctx.measureText(TEAMS[podium[p]].name).width);
    const total = widths.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1);
    let cx = W / 2 - total / 2;
    chips.forEach((p, i) => {
      const col = MEDAL_COLORS[p];
      ctx.beginPath();
      ctx.arc(cx + chipR, 262, chipR, 0, Math.PI * 2);
      ctx.fillStyle = col.bg;
      ctx.fill();
      ctx.fillStyle = col.fg;
      ctx.font = `800 19px ${bodyFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(p), cx + chipR, 263);
      ctx.font = `700 26px ${bodyFont}`;
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(TEAMS[podium[p]].name, cx + chipR * 2 + inGap, 263);
      cx += widths[i] + chipGap;
    });
    ctx.textBaseline = "alphabetic";
  }

  /* ----- columns ----- */
  const roundTag = { r32: "ROUND OF 32", r16: "ROUND OF 16", qf: "QUARTERS", sf: "SEMIS", final: "THE FINAL", tp: "3RD PLACE" };

  COLUMNS.forEach((col, ci) => {
    const x = PAD + ci * (colW + gap);

    if (col.center) {
      const mid = topY + colH / 2;
      // logo centered between the semis, above the final
      const mSize = 120;
      drawMark(ctx, x + colW / 2 - mSize / 2, topY + 26, mSize);
      ctx.font = `700 19px ${labelFont}`;
      ctx.fillStyle = "#ffd23e";
      ctx.textAlign = "center";
      ctx.fillText("WORLD CUP 2026", x + colW / 2, topY + 26 + mSize + 38);

      const slots = [
        { id: "f", y: mid - boxH - 26, final: true },
        { id: "tp", y: mid + 66, final: false },
      ];
      for (const s of slots) {
        ctx.font = `700 19px ${labelFont}`;
        ctx.fillStyle = s.final ? "#ffd23e" : "rgba(255,255,255,.85)";
        ctx.textAlign = "center";
        ctx.fillText(roundTag[MATCH_BY_ID[s.id].round], x + colW / 2, s.y - 14);
        drawMatchBox(ctx, x, s.y, colW, boxH, rowH, s.id, picks, results, R, flags, bodyFont, s.final);
      }
      return;
    }

    const ms = MATCHES.filter((m) => m.round === col.round && m.side === col.side);
    ctx.font = `700 19px ${labelFont}`;
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.textAlign = "center";
    ctx.fillText(roundTag[col.round], x + colW / 2, topY - 20);
    ms.forEach((m, i) => {
      const cy = topY + (colH * (i + 0.5)) / ms.length;
      drawMatchBox(ctx, x, cy - boxH / 2, colW, boxH, rowH, m.id, picks, results, R, flags, bodyFont, false);
    });
  });

  /* ----- footer ----- */
  ctx.textAlign = "center";
  ctx.font = `400 46px ${displayFont}`;
  ctx.fillStyle = "#ffd23e";
  ctx.fillText(SITE.domain.toUpperCase(), W / 2, H - 92);
  ctx.font = `600 23px ${labelFont}`;
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fillText(`FOLLOW US ON ${SITE.handle.toUpperCase()} · SHARE YOUR PREDICTIONS & TAG US ON SOCIALS`, W / 2, H - 42);

  try {
    // embed the picks so this poster can be re-uploaded & scored later
    const withMeta = embedCodeInPNG(canvas.toDataURL("image/png"), encodePicks(picks));
    const a = document.createElement("a");
    a.download = "my-bracketeer-world-cup-2026.png";
    a.href = withMeta;
    a.click();
    showToast("Bracket poster downloaded");
  } catch {
    showToast("Could not export the image in this browser, sorry!");
  }
}

function drawMatchBox(ctx, x, y, w, boxH, rowH, id, picks, results, R, flags, bodyFont, isFinal) {
  const teams = R.teams[id];
  const result = results[id];

  rr(ctx, x, y, w, boxH, 10);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  if (isFinal) { ctx.lineWidth = 4; ctx.strokeStyle = "#ffd23e"; ctx.stroke(); }

  teams.forEach((code, s) => {
    const ry = y + s * rowH;
    const cyMid = ry + rowH / 2;
    if (s === 1) {
      ctx.strokeStyle = "#eae6dd"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 8, ry); ctx.lineTo(x + w - 8, ry); ctx.stroke();
    }
    if (!code) {
      ctx.fillStyle = "#9aa7ba";
      ctx.font = `600 17px ${bodyFont}`;
      ctx.textAlign = "left";
      ctx.fillText("—", x + 16, cyMid + 6);
      return;
    }
    const isWinner = result === code;
    const isPick = !result && R.outcome[id] === code && picks[id] === code;
    const wrongPick = result && picks[id] === code && !isWinner;
    if (isPick || (result && isWinner)) {
      ctx.fillStyle = "#fff8e2";
      ctx.fillRect(x + 2, ry + 2, w - 4, rowH - 4);
    }
    const f = flags[code];
    if (f) {
      ctx.drawImage(f, x + 12, cyMid - 9, 27, 18);
      ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 1;
      ctx.strokeRect(x + 12, cyMid - 9, 27, 18);
    }
    const dim = (result && !isWinner) || (!result && R.outcome[id] && !isPick && MATCH_BY_ID[id].teams);
    ctx.fillStyle = dim ? "#8a93a3" : "#14171f";
    ctx.font = `${isPick || isWinner ? "800" : "600"} 17px ${bodyFont}`;
    ctx.textAlign = "left";
    ctx.fillText(TEAMS[code].name, x + 48, cyMid + 6, w - 92);

    if (isPick || (isWinner && picks[id] === code)) {
      ctx.fillStyle = "#b98f00";
      ctx.font = `900 18px ${bodyFont}`;
      ctx.textAlign = "right";
      ctx.fillText("✓", x + w - 12, cyMid + 6);
    } else if (wrongPick) {
      ctx.fillStyle = "#e8402a";
      ctx.font = `900 18px ${bodyFont}`;
      ctx.textAlign = "right";
      ctx.fillText("✗", x + w - 12, cyMid + 6);
    } else if (isWinner) {
      // red FT chip, white text — matches the site
      const chipW = 30, chipH = 17;
      rr(ctx, x + w - 12 - chipW, cyMid - chipH / 2, chipW, chipH, 4);
      ctx.fillStyle = "#e8402a";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 11px ${bodyFont}`;
      ctx.textAlign = "center";
      ctx.fillText("FT", x + w - 12 - chipW / 2, cyMid + 4);
    }
  });
}
