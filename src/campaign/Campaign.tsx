import { useEffect, useRef, useState } from "react";
import { Icon, KolamRing, Knot } from "../components/Kolam";
import { Community, StarButton } from "../components/Community";
import { Modal } from "../components/Modal";
import { Board } from "./Board";
import { challenges, opensAt, type Challenge } from "./data";
import { ENDS, now } from "./dates";

const KEY = "sticker-brains:moolai-mela";
const COMMUNITY = "https://shebuildschennai.in/";
const art = (c: Challenge) => `/campaign/${c.id}.webp`;

function readSolved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

const day = (t: number) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const unit = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

function timeLeft() {
  const ms = ENDS - now();
  if (ms <= 0) return null;
  const mins = Math.ceil(ms / 60_000);
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  if (d) return `${unit(d, "day")} ${unit(h, "hour")} left`;
  return h ? `${unit(h, "hour")} ${unit(m, "minute")} left` : `${unit(m, "minute")} left`;
}

export function Campaign() {
  const [solved, setSolved] = useState(readSolved);
  const [open, setOpen] = useState<Challenge | null>(null);

  // Re-render now and then so the countdown moves and new puzzles open at midnight.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  function addWins(ids: string[]) {
    const next = [...new Set([...solved, ...readSolved(), ...ids])];
    if (next.length === solved.length) return;
    setSolved(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked: progress just won't be remembered after a reload.
    }
  }

  const left = timeLeft();
  const isOpen = (c: Challenge) => !left || opensAt(c) <= now();
  const count = challenges.filter((c) => solved.includes(c.id)).length;
  const next = challenges.find((c) => isOpen(c) && !solved.includes(c.id));
  const upcoming = challenges.find((c) => !isOpen(c));
  const all = count === challenges.length;
  const brag = `${all ? "I finished Puzzle Kadai! All 12 stickers are mine." : `My brain has won ${count} of 12 stickers at Puzzle Kadai.`} Beat me: ${location.origin}/shebuilds/`;

  return (
    <>
      <header className="bar">
        <div className="partners">
          <a href={COMMUNITY}><img src="/campaign/shebuilds-logo.png" alt="SheBuilds Chennai" width="440" height="360" /></a>
          <span aria-hidden />
          <a className="logo" href="/" aria-label="Sticker Brains home"><Knot /><span>Sticker Brains</span></a>
        </div>
        <div className="bar-actions"><StarButton /></div>
      </header>

      <main className="mat">
        <section className="mela">
          <div>
            <h1>Puzzle Kadai</h1>
            <p className="mela-sub">A fun year-end activity</p>
            <p className="mela-lede">
              A little puzzle shop for the <a href={COMMUNITY}>SheBuilds Tamil Nadu</a> community. Nine silly puzzles, three sillier
              riddles. Solve one, win a sticker for your WhatsApp.
            </p>
            <div className="actions">
              {next ? (
                <button className="btn btn-sun" onClick={() => setOpen(next)}>{count ? "Play the next one" : "Start playing"}</button>
              ) : (
                <p className="solved">
                  {upcoming ? `All caught up! The next one opens on ${day(opensAt(upcoming))}.` : "All 12 solved. Your brain deserves a biryani."}
                </p>
              )}
              {count > 0 && (
                <a className="btn btn-line" href={`https://wa.me/?text=${encodeURIComponent(brag)}`} target="_blank" rel="noreferrer">
                  Brag on WhatsApp
                </a>
              )}
            </div>
            <p className="mela-time">
              <span className="mela-dates"><strong>Starts:</strong> 20 December 2026</span>
              <span className="mela-dates"><strong>Ends:</strong> 1 January 2027, 11:59 PM</span>
              {left ? <strong>{left}.</strong> : "Puzzle Kadai has ended, but you can still play everything for fun."}
            </p>
          </div>
          <div className="mela-art" aria-hidden>
            {["auto", "semicolon", "idli"].map((id) => <img key={id} src={`/campaign/${id}.webp`} alt="" width="512" height="512" />)}
          </div>
        </section>

        <h2 className="mela-h2">{count ? `${count} of 12 stickers won` : "12 stickers to win"}</h2>
        <ul className="gallery">
          {challenges.map((c) => {
            const won = solved.includes(c.id);
            const ready = isOpen(c);
            return (
              <li key={c.id}>
                <button className={`tile ${won ? "tile-kept" : "tile-locked"}`} disabled={!ready} onClick={() => setOpen(c)}>
                  <span className="cell">
                    {ready ? <img src={art(c)} alt="" loading="lazy" /> : <span className="soon">{day(opensAt(c))}</span>}
                    <KolamRing closed={won} />
                    {!won && <span className="badge"><Icon name="lock" />{ready ? c.kind : "Opens soon"}</span>}
                  </span>
                  <span className="tile-title">{c.title}</span>
                  {won && <span className="tile-meta">Won: {c.sticker}</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <Board solved={solved} addWins={addWins} />
      </main>

      <footer className="foot">
        <Community />
        <p>
          There's no sign-in. Your wins are saved in this browser, and on the leaderboard if you join it. Enjoyed this?{" "}
          <a href={`${COMMUNITY}#join`}>Join SheBuilds Tamil Nadu</a> or <a href="/">post a riddle sticker of your own</a>.
        </p>
      </footer>

      {open && (
        <Play
          key={open.id}
          c={open}
          won={solved.includes(open.id)}
          next={challenges.find((c) => isOpen(c) && c.id !== open.id && !solved.includes(c.id))}
          onSolved={() => addWins([open.id])}
          onNext={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function Play({ c, won, next, onSolved, onNext, onClose }: {
  c: Challenge;
  won: boolean;
  next?: Challenge;
  onSolved: () => void;
  onNext: (c: Challenge) => void;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(!won);
  const [justWon, setJustWon] = useState(false);
  const [hint, setHint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  // The game disappears when solved, so move keyboard focus to the result.
  useEffect(() => {
    if (justWon) heading.current?.focus();
  }, [justWon]);

  return (
    <Modal label={c.title} onClose={onClose}>
      <h2 className="sheet-title" tabIndex={-1} ref={heading} data-autofocus>{playing ? c.title : c.sticker}</h2>
      {playing ? (
        <>
          <p className="sheet-text">{c.intro}</p>
          <div className="play">
            <c.Play riddle={c.riddle} onSolved={() => { onSolved(); setPlaying(false); setJustWon(true); }} />
          </div>
          <div className="feedback" aria-live="polite">
            {hint ? <p className="hint">{c.hint}</p> : <button className="link" onClick={() => setHint(true)}>Show a hint</button>}
          </div>
        </>
      ) : (
        <>
          <div className={`detail-art prize${justWon ? " lift" : ""}`}>
            <img src={art(c)} alt={`Sticker: ${c.sticker}`} />
            <KolamRing closed animate={justWon} />
          </div>
          <p className="prize-cheer" role="status">{c.cheer}</p>
          <div className="actions prize-actions">
            <a className="btn btn-sun" href={art(c)} download={`puzzle-kadai-${c.id}.webp`}><Icon name="download" />Download sticker</a>
            {next && <button className="btn btn-line" onClick={() => onNext(next)}>Play the next one</button>}
            <button className="btn btn-quiet" onClick={() => { setPlaying(true); setJustWon(false); }}>Play again</button>
          </div>
        </>
      )}
    </Modal>
  );
}
