import { useEffect, useRef, useState } from "react";
import { getPlayer, leaderboard, leave, readPlayer, saveWins, writePlayer, type Player, type Row } from "./leaderboard";

// The leaderboard is optional: if it can't be reached, the games still work.
export function Board({ solved, addWins }: { solved: string[]; addWins: (ids: string[]) => void }) {
  const [player, setPlayer] = useState(readPlayer);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const latest = useRef(0);

  function become(p: Player | null) {
    writePlayer(p);
    setPlayer(p);
  }

  // A private link (/shebuilds/#me=<id>) brings your name and wins to another phone.
  useEffect(() => {
    const id = location.hash.match(/^#me=([0-9a-f-]{36})$/)?.[1];
    if (!id) return;
    history.replaceState(null, "", location.pathname + location.search); // so it isn't shared by accident
    getPlayer(id)
      .then((p) => {
        if (!p) return setMsg("That private link doesn't work any more.");
        become({ id, name: p.nickname });
        addWins(p.wins);
        setMsg(`Welcome back, ${p.nickname}! Your wins are here.`);
      })
      .catch(() => setMsg("Couldn't open your private link. Check your connection and open it again."));
  }, []);

  // Send wins whenever they change, then show the board.
  const wins = solved.join();
  useEffect(() => {
    const request = ++latest.current;
    (async () => {
      try {
        if (player) addWins(await saveWins(player, solved));
        const next = await leaderboard(player?.id);
        if (request !== latest.current) return;
        setRows(next);
        setFailed(false);
      } catch {
        if (request === latest.current) setFailed(true);
      }
    })();
  }, [player, wins, retry]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="board" aria-labelledby="board-title">
      <h2 className="mela-h2" id="board-title">Leaderboard</h2>
      {failed ? (
        <p className="board-note">Couldn't load the leaderboard. Your wins are safe on this phone. <button className="link" onClick={() => setRetry(retry + 1)}>Try again</button></p>
      ) : !rows ? (
        <p className="board-note">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="board-note">Nobody's here yet. First place is just sitting there.</p>
      ) : (
        <ol className="board-rows">
          {rows.map((r) => (
            <li key={r.place} value={r.place} className={r.is_me ? "is-me" : ""}>
              <span className="board-place">{r.place}</span>
              <span className="board-name">{r.nickname}{r.is_me && " (you)"}</span>
              <span className="board-wins">{r.wins} {r.wins === 1 ? "sticker" : "stickers"}</span>
            </li>
          ))}
        </ol>
      )}

      {player ? (
        <>
          <p className="board-note">
            You're playing as <strong>{player.name}</strong>.{solved.length === 0 && " Win a sticker to get on the board."} Your private link
            opens your wins on another phone. Anyone who has it can play as you, so keep it to yourself.
          </p>
          <div className="actions">
            <button className="btn btn-line" disabled={busy} onClick={() => run(async () => {
              await navigator.clipboard.writeText(`${location.origin}/shebuilds/#me=${player.id}`);
              setMsg("Private link copied. Send it to yourself.");
            })}>Copy my private link</button>
            <button className="btn btn-quiet" disabled={busy} onClick={() => run(async () => {
              await leave(player.id);
              setRows(null); // don't show the old place while the board reloads
              become(null);
              setMsg("You're off the leaderboard. Your stickers are still on this phone.");
            })}>Leave the leaderboard</button>
          </div>
        </>
      ) : (
        <form className="board-join" onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const p = { id: crypto.randomUUID(), name: name.trim().replace(/\s+/g, " ") };
            await saveWins(p, solved);
            become(p);
            setMsg(`You're in, ${p.name}!`);
          });
        }}>
          <label htmlFor="nickname">Pick a nickname to join. Everyone can see it, so skip your full name.</label>
          <div className="answer">
            <input id="nickname" required minLength={2} maxLength={20} autoComplete="off" placeholder="Nickname" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn btn-sun" disabled={busy || name.trim().length < 2}>{busy ? "Joining…" : "Join"}</button>
          </div>
        </form>
      )}
      <p className="status" role="status">{msg}</p>
    </section>
  );
}
