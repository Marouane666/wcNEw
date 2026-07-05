import Logo from "@/components/Logo";
import Bracket from "@/components/Bracket";
import NewsCards from "@/components/NewsCards";
import { IconCoffee, IconHeart } from "@/components/Icons";
import { getResults } from "@/lib/live";
import { getNews } from "@/lib/news";
import { SITE } from "@/lib/tournament";

export const revalidate = 60; // page re-renders with fresh results every minute

export default async function Home() {
  const [{ results, live, asOf }, news] = await Promise.all([getResults(), getNews()]);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <a className="brand" href="#bracket" aria-label="Bracketeer home">
            <Logo size={26} cup="#1638c2" />
            <span className="wordmark">Bracketeer</span>
          </a>
          <nav className="main-nav" aria-label="Main">
            <a href="#bracket">Bracket</a>
            <a href="#how">How it works</a>
            <a href="#updates">Updates</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn btn-gold btn-sm" href="#support"><IconCoffee size={14} /> Support</a>
        </div>
      </header>

      {/* Ad slot: top leaderboard — paste your AdSense unit inside */}
      <div className="wrap">
        <div className="ad-slot ad-leaderboard" aria-label="Advertisement"><span>Advertisement</span></div>
      </div>

      <main>
        <Bracket initialResults={results} initialLive={live} asOf={asOf} />

        <section id="how" className="wrap band">
          <h2>How it works</h2>
          <div className="steps">
            <article className="step"><span className="step-num">1</span>
              <h3>Predict what&apos;s next</h3>
              <p>Finished matches lock in with their real result. Tap the team you think wins each remaining match — tap again to undo. Winners advance automatically.</p>
            </article>
            <article className="step"><span className="step-num">2</span>
              <h3>Download &amp; share</h3>
              <p>Export your bracket as a Bracketeer poster or share a link that rebuilds your exact prediction. Tag {SITE.handle} on socials!</p>
            </article>
            <article className="step"><span className="step-num">3</span>
              <h3>Watch your score climb</h3>
              <p>As real results roll in, every pick gets a gold ✓ or red ✗ and your running score updates — no need to do anything.</p>
            </article>
          </div>
        </section>

        {/* Ad slot: in-content — paste your AdSense unit inside */}
        <div className="wrap">
          <div className="ad-slot ad-rect" aria-label="Advertisement"><span>Advertisement</span></div>
        </div>

        <section id="updates" className="wrap band">
          <h2>Latest World Cup 2026 news</h2>
          <p className="section-sub">Pulled automatically from BBC Sport, Sky Sports and ESPN — refreshed every 15 minutes.</p>
          <NewsCards items={news} />
        </section>

        <section id="faq" className="wrap band">
          <h2>World Cup 2026 bracket — FAQ</h2>
          <details open>
            <summary>How does Bracketeer work?</summary>
            <p>Matches that have been played show their real result and are locked. For everything still to come, click the team you think wins — your pick advances to the next round automatically, all the way to a champion, a runner-up and the third-place play-off. Picks are saved in your browser; no account needed.</p>
          </details>
          <details>
            <summary>Does the bracket update by itself?</summary>
            <p>Yes. Results are fetched from live sports data every minute and news every 15 minutes. When a match finishes, it locks in and your prediction for it is scored with a ✓ or ✗.</p>
          </details>
          <details>
            <summary>Can I download or print my bracket?</summary>
            <p>Yes — the Download button exports your full prediction as a Bracketeer-branded PNG poster with your podium, ready for socials. Share it and tag {SITE.handle}!</p>
          </details>
          <details>
            <summary>How is the 2026 knockout stage different?</summary>
            <p>It is the first World Cup with 48 teams, so the knockout stage starts with a brand-new <strong>Round of 32</strong>: 16 matches, then the Round of 16, quarter-finals, semi-finals, the third-place play-off in Miami on July 18, and the final at MetLife Stadium on <strong>July 19, 2026</strong>.</p>
          </details>
          <details>
            <summary>Is it free?</summary>
            <p>Completely free, no sign-up. The site is supported by ads and optional donations — and it will return, re-skinned, for future tournaments.</p>
          </details>
        </section>

        <section id="support" className="wrap band support">
          <h2>Enjoying Bracketeer? Support the project</h2>
          <p>This site is free and always will be. If it made your World Cup more fun, you can buy me a coffee — no strings attached.</p>
          <div className="support-buttons">
            <a className="btn btn-gold" href="https://www.buymeacoffee.com/YOUR-HANDLE" rel="noopener" target="_blank"><IconCoffee /> Buy me a coffee</a>
            <a className="btn btn-blue" href="https://ko-fi.com/YOUR-HANDLE" rel="noopener" target="_blank"><IconHeart /> Ko-fi</a>
            <a className="btn btn-plain" href="https://paypal.me/YOUR-HANDLE" rel="noopener" target="_blank">PayPal</a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <Logo size={22} />
            <span className="wordmark light">Bracketeer</span>
          </div>
          <p>{SITE.tagline} · Follow {SITE.handle} — share your predictions &amp; tag us on socials.</p>
          <p className="fine">A free fan project. Not affiliated with FIFA. Team names and flags are used for identification only. Final: July 19, 2026, MetLife Stadium.</p>
        </div>
      </footer>
    </>
  );
}
