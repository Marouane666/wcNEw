import { FALLBACK_NEWS } from "./tournament";

/* ============================================================
   AUTO NEWS
   Pulls World Cup stories straight from trusted RSS feeds —
   zero manual content work. Falls back to a curated list if
   every feed is unreachable.
   ============================================================ */

const FEEDS = [
  { source: "BBC Sport", url: "https://feeds.bbci.co.uk/sport/football/rss.xml" },
  { source: "Sky Sports", url: "https://www.skysports.com/rss/12040" },
  { source: "ESPN", url: "https://www.espn.com/espn/rss/soccer/news" },
];

const WC_PATTERN = /world cup|worldcup|wc2026|fifa/i;

function pick(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? m[1].trim() : "";
}

function stripCdata(s) {
  return s.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1").trim();
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, "").trim();
}

function parseFeed(xml, source) {
  const items = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  for (const block of blocks) {
    const title = decodeEntities(stripCdata(pick(block, "title")));
    const description = decodeEntities(stripCdata(pick(block, "description"))).slice(0, 220);
    const link = decodeEntities(stripCdata(pick(block, "link")));
    const pub = pick(block, "pubDate");
    const thumb =
      block.match(/<media:thumbnail[^>]*url="([^"]+)"/i)?.[1] ||
      block.match(/<media:content[^>]*url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] ||
      block.match(/<enclosure[^>]*url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] ||
      null;
    if (!title || !link) continue;
    if (!WC_PATTERN.test(title + " " + description)) continue;
    const d = pub ? new Date(pub) : null;
    items.push({
      title,
      description,
      url: link,
      image: thumb,
      source,
      ts: d && !isNaN(d) ? d.getTime() : 0,
      date: d && !isNaN(d)
        ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : "",
    });
  }
  return items;
}

export async function getNews() {
  const settled = await Promise.allSettled(
    FEEDS.map(async (f) => {
      const res = await fetch(f.url, {
        next: { revalidate: 900 },
        headers: { "user-agent": "Mozilla/5.0 (compatible; BracketeerBot/1.0)" },
      });
      if (!res.ok) throw new Error(`${f.source} ${res.status}`);
      return parseFeed(await res.text(), f.source);
    })
  );
  const all = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));
  if (all.length === 0) return FALLBACK_NEWS;

  // newest first, avoid one source dominating: interleave by source
  all.sort((a, b) => b.ts - a.ts);
  const bySource = new Map();
  for (const item of all) {
    if (!bySource.has(item.source)) bySource.set(item.source, []);
    bySource.get(item.source).push(item);
  }
  const mixed = [];
  const queues = [...bySource.values()];
  while (mixed.length < 9 && queues.some((q) => q.length)) {
    for (const q of queues) {
      const item = q.shift();
      if (item) mixed.push(item);
      if (mixed.length >= 9) break;
    }
  }
  return mixed;
}
