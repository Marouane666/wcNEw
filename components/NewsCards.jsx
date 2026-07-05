/* Server component — articles come pre-fetched from RSS feeds */
export default function NewsCards({ items }) {
  if (!items?.length) return null;
  return (
    <div className="news-grid">
      {items.map((n, i) => (
        <a className="news-card" href={n.url} target="_blank" rel="noopener nofollow" key={`${n.url}-${i}`}>
          <div className={`news-visual ${n.image ? "" : "placeholder"}`}>
            {n.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={n.image} alt="" loading="lazy" />
            ) : (
              <span className="news-mono">WC 2026</span>
            )}
            <span className="source-chip">{n.source}</span>
          </div>
          <div className="news-body">
            {n.date && <span className="news-date">{n.date}</span>}
            <h3>{n.title}</h3>
            {n.description && <p>{n.description}</p>}
            <span className="news-source">Read on {n.source} →</span>
          </div>
        </a>
      ))}
    </div>
  );
}
