"use client";

import { useEffect, useRef, useState } from "react";
import { TEAMS } from "@/lib/tournament";
import { decodePicks, extractCodeFromLink, scoreBracket } from "@/lib/picks";
import { extractCodeFromPNG } from "@/lib/png";
import { IconClose, IconUpload, IconTrophy } from "./Icons";

export default function CheckModal({ results, onClose }) {
  const [link, setLink] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileCode, setFileCode] = useState(null);
  const [error, setError] = useState("");
  const [score, setScore] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const confettiRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleFile(file) {
    setError("");
    if (!file) return;
    if (file.type && file.type !== "image/png") {
      setError("Posters are PNG files — upload the image you downloaded from Bracketeer.");
      return;
    }
    setFileName(file.name);
    try {
      const code = await extractCodeFromPNG(file);
      if (!code) {
        setFileCode(null);
        setError("No Bracketeer data found in that image — make sure it's a poster downloaded from this site.");
        return;
      }
      setFileCode(code);
    } catch {
      setError("Could not read that file.");
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer?.files?.[0]);
  }

  function check() {
    setError("");
    const code = fileCode || extractCodeFromLink(link);
    const picks = decodePicks(code);
    if (!picks) {
      setError("Paste a bracketeer.online share link or upload a downloaded poster first.");
      return;
    }
    const s = scoreBracket(picks, results);
    setScore(s);
  }

  useEffect(() => {
    if (score) fireConfetti(confettiRef.current, score.pct);
  }, [score]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Check a bracket">
        <canvas ref={confettiRef} className="confetti" />
        <button className="modal-close" onClick={onClose} aria-label="Close"><IconClose size={18} /></button>

        {!score ? (
          <>
            <h3 className="modal-title">Check a bracket</h3>
            <p className="modal-sub">Paste a shared bracket link, or upload a poster you downloaded earlier — we&apos;ll score it against the real results.</p>

            <label className="field-label" htmlFor="check-link">Share link</label>
            <input
              id="check-link" className="field" type="text" inputMode="url"
              placeholder="https://bracketeer.online/?p=…"
              value={link}
              onChange={(e) => { setLink(e.target.value); setFileCode(null); setFileName(""); setError(""); }}
            />

            <div className="or-rule"><span>or</span></div>

            <label
              className={`file-drop ${fileCode ? "has-file" : ""} ${dragOver ? "drag-over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              <IconUpload size={20} />
              <span>
                {dragOver ? "Drop it!" : fileCode ? `Poster loaded — ${fileName}` : "Upload or drag & drop your bracket poster (PNG)"}
              </span>
              <input type="file" accept="image/png" onChange={(e) => handleFile(e.target.files?.[0])} hidden />
            </label>

            {error && <p className="modal-error">{error}</p>}
            <button className="btn btn-blue btn-wide" onClick={check}>Check my score</button>
          </>
        ) : (
          <div className="score-result">
            <div className="score-big">
              <span className="score-num">{score.correct}<em>/{score.decided}</em></span>
              <span className="score-caption">decided matches predicted right{score.decided > 0 ? ` · ${score.pct}%` : ""}</span>
            </div>
            {score.champion && (
              <p className={`champ-line ${score.championDecided ? (score.championCorrect ? "good" : "bad") : ""}`}>
                <IconTrophy size={15} color={score.championDecided && !score.championCorrect ? "#b3bfd0" : "#ffd23e"} />
                Champion pick: <strong>{TEAMS[score.champion]?.name}</strong>
                {score.championDecided ? (score.championCorrect ? " — nailed it!" : " — not this time") : " — still alive?"}
              </p>
            )}
            {Object.keys(score.rounds).length > 0 && (
              <ul className="round-scores">
                {Object.entries(score.rounds).map(([round, r]) => (
                  <li key={round}>
                    <span>{round}</span>
                    <span className="rs-bar"><span style={{ width: `${(r.correct / r.total) * 100}%` }} /></span>
                    <strong>{r.correct}/{r.total}</strong>
                  </li>
                ))}
              </ul>
            )}
            <p className="score-note">
              {score.decided === 0
                ? "None of these picks have been decided yet — check back after the next matchday."
                : score.pct >= 70 ? "Elite form. Screenshot this and flex on the group chat."
                : score.pct >= 40 ? "Solid — the bracket giveth and the bracket taketh away."
                : "Rough tournament… there's always 2030."}
            </p>
            <div className="score-actions">
              <button className="btn btn-plain" onClick={() => { setScore(null); setLink(""); setFileCode(null); setFileName(""); }}>Check another</button>
              <button className="btn btn-blue" onClick={onClose}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- lightweight confetti (brand colors, no deps) ---------- */
function fireConfetti(canvas, pct) {
  if (!canvas) return;
  const panel = canvas.parentElement;
  canvas.width = panel.clientWidth;
  canvas.height = panel.clientHeight;
  const ctx = canvas.getContext("2d");
  const colors = ["#1638c2", "#e8402a", "#ffd23e", "#ffffff"];
  const count = 90 + Math.round(pct * 0.9);
  const parts = Array.from({ length: count }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 120,
    y: canvas.height * 0.35,
    vx: (Math.random() - 0.5) * 11,
    vy: -Math.random() * 10 - 4,
    w: 5 + Math.random() * 6,
    h: 8 + Math.random() * 6,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[(Math.random() * colors.length) | 0],
  }));
  const start = performance.now();
  function frame(t) {
    const elapsed = t - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of parts) {
      p.vy += 0.25;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 2600);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (elapsed < 2600) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}
