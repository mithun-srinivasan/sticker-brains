import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { deleteSticker, download, keep, publicUrl, report, unkeep, unlock, type Sticker } from "../lib/api";
import { forgetSolved, rememberSolved, solvedAnswer } from "../lib/solved";
import { signIn } from "../lib/auth";
import { Modal } from "./Modal";
import { Icon, KolamRing } from "./Kolam";

export function StickerDialog({ sticker, user, kept, onKeptChange, onClose, onDeleted }: {
  sticker: Sticker;
  user: User | null;
  kept: boolean;
  onKeptChange: (id: string, kept: boolean) => void;
  onClose: () => void;
  onDeleted: () => void;
}) {
  // Free stickers: the public image is the sticker. Riddle stickers: a
  // temporary link arrives once solved (or once already kept).
  const [url, setUrl] = useState<string | null>(sticker.locked ? null : publicUrl(sticker.image_path));
  const [justSolved, setJustSolved] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const isOwner = user?.id === sticker.user_id;

  useEffect(() => {
    if (!sticker.locked) return;
    const prev = solvedAnswer(sticker.id);
    if (kept || prev) unlock(sticker.id, kept ? undefined : prev).then((r) => r.url && setUrl(r.url)).catch(() => {});
  }, [sticker, kept]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setStatus("");
    try {
      await fn();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const open = !!url;

  return (
    <Modal label={sticker.title} onClose={onClose} wide>
      <div className="detail">
        <div className={`detail-art${justSolved ? " lift" : ""}`}>
          <img
            src={url ?? publicUrl(sticker.image_path)}
            alt={open ? sticker.title : `Blurred preview of ${sticker.title}`}
            className={open ? "" : "blurred"}
          />
          {sticker.locked && <KolamRing closed={open} animate={justSolved} />}
        </div>

        <div className="detail-body">
          <h2 className="detail-title">{sticker.title}</h2>
          <p className="detail-meta">
            {sticker.author_name} · {new Date(sticker.created_at).toLocaleDateString()} · {sticker.downloads}{" "}
            {sticker.downloads === 1 ? "download" : "downloads"}
          </p>
          {sticker.tags.length > 0 && (
            <ul className="tags">{sticker.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          )}

          {sticker.locked && !open ? (
            <Riddle
              sticker={sticker}
              onSolved={(answer, signed, savedToAccount) => {
                rememberSolved(sticker.id, answer);
                setUrl(signed);
                setJustSolved(true);
                if (savedToAccount) onKeptChange(sticker.id, true);
              }}
            />
          ) : (
            <>
              {justSolved && (
                <p className="solved" role="status">
                  {user ? "Solved. It's in your Kept stickers now." : "Solved. Sign in to keep it on every device."}
                </p>
              )}
              <div className="actions">
                <button
                  className="btn btn-sun"
                  data-autofocus
                  disabled={busy}
                  onClick={() => run(() => download(sticker, url!))}
                >
                  <Icon name="download" />Download
                </button>
                {user ? (
                  <button
                    className={`btn btn-line${kept ? " is-on" : ""}`}
                    aria-pressed={kept}
                    disabled={busy || (sticker.locked && !kept)}
                    onClick={() =>
                      run(async () => {
                        if (kept) {
                          await unkeep(sticker.id);
                          forgetSolved(sticker.id); // or the saved answer would keep it again
                        } else await keep(sticker.id);
                        onKeptChange(sticker.id, !kept);
                      })
                    }
                  >
                    <Icon name="kept" />{kept ? "Kept" : "Keep"}
                  </button>
                ) : (
                  <button className="btn btn-line" onClick={() => signIn()}>
                    <Icon name="kept" />Sign in to keep
                  </button>
                )}
                <button
                  className="btn btn-quiet"
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(location.href);
                      setStatus("Link copied.");
                    })
                  }
                >
                  <Icon name="link" />Copy link
                </button>
              </div>
            </>
          )}

          <p className="status" aria-live="polite">{status}</p>

          <div className="detail-foot">
            {isOwner ? (
              <button
                className="link link-danger"
                disabled={busy}
                onClick={() => {
                  if (confirm("Delete this sticker for everyone? This can't be undone.")) {
                    run(async () => {
                      await deleteSticker(sticker);
                      onDeleted();
                    });
                  }
                }}
              >
                Delete my sticker
              </button>
            ) : (
              <button
                className="link"
                disabled={busy}
                onClick={() => {
                  if (!user) return void signIn();
                  const reason = prompt("What's wrong with this sticker? (optional)");
                  if (reason === null) return;
                  run(async () => {
                    await report(sticker.id, reason);
                    setStatus("Reported. Thanks for keeping the wall clean.");
                  });
                }}
              >
                Report sticker
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Riddle({ sticker, onSolved }: {
  sticker: Sticker;
  onSolved: (answer: string, url: string, kept: boolean) => void;
}) {
  const [guess, setGuess] = useState("");
  const [wrong, setWrong] = useState(0);
  const [hint, setHint] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function check(value: string) {
    setChecking(true);
    setError("");
    try {
      const r = await unlock(sticker.id, value);
      if (r.correct && r.url) onSolved(value, r.url, !!r.kept);
      else setWrong((w) => w + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className={`riddle${wrong ? " shake" : ""}`} key={wrong}>
      <p className="riddle-label"><Icon name="lock" />Solve it to keep it</p>
      <p className="riddle-q">{sticker.riddle}</p>

      {sticker.options?.length ? (
        <div className="options">
          {sticker.options.map((o, i) => (
            <button key={o} className="option" data-autofocus={i === 0 || undefined} disabled={checking} onClick={() => check(o)}>
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="answer"
          onSubmit={(e) => {
            e.preventDefault();
            if (guess.trim()) check(guess);
          }}
        >
          <input
            data-autofocus
            aria-label="Your answer"
            autoComplete="off"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Your answer"
          />
          <button className="btn btn-sun" disabled={checking || !guess.trim()}>
            {checking ? "Checking…" : "Unlock"}
          </button>
        </form>
      )}

      <div className="feedback" aria-live="polite">
        {error && <p className="nope">{error}</p>}
        {wrong > 0 && !error && <p className="nope">Not quite. {wrong > 1 && sticker.hint && !hint ? "Want a hint?" : "Try again."}</p>}
        {sticker.hint &&
          (hint ? <p className="hint">{sticker.hint}</p> : <button className="link" onClick={() => setHint(true)}>Show a hint</button>)}
      </div>
    </div>
  );
}
