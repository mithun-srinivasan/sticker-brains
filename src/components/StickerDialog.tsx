import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { deleteSticker, download, publicUrl, report, unlock, type Sticker } from "../lib/api";
import { rememberSolved, solvedAnswer } from "../lib/solved";
import { signIn } from "../lib/auth";
import { Modal } from "./Modal";

export function StickerDialog({ sticker, user, onClose, onDeleted }: {
  sticker: Sticker;
  user: User | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  // For free stickers the public image is the sticker. Locked ones get a
  // temporary link once the riddle is solved.
  const [url, setUrl] = useState<string | null>(sticker.locked ? null : publicUrl(sticker.image_path));
  const [justSolved, setJustSolved] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const isOwner = user?.id === sticker.user_id;

  // Solved it before in this browser? Fetch a fresh link quietly.
  useEffect(() => {
    const prev = sticker.locked && solvedAnswer(sticker.id);
    if (prev) unlock(sticker.id, prev).then((r) => r.url && setUrl(r.url)).catch(() => {});
  }, [sticker]);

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

  return (
    <Modal label={sticker.title} onClose={onClose} wide>
      <div className="detail">
        <div className={`detail-art${justSolved ? " slap" : ""}`}>
          <img
            src={url ?? publicUrl(sticker.image_path)}
            alt={url ? sticker.title : `Blurred preview of ${sticker.title}`}
            className={url ? "" : "blurred"}
          />
        </div>

        <div className="detail-body">
          <h2 className="detail-title">{sticker.title}</h2>
          <p className="detail-meta">
            Posted by {sticker.author_name} on {new Date(sticker.created_at).toLocaleDateString()}
          </p>
          {sticker.tags.length > 0 && (
            <ul className="tags">
              {sticker.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}

          {sticker.locked && !url ? (
            <Riddle
              sticker={sticker}
              onSolved={(answer, signed) => {
                rememberSolved(sticker.id, answer);
                setUrl(signed);
                setJustSolved(true);
              }}
            />
          ) : (
            <div className="actions">
              <button
                className="btn btn-sun"
                data-autofocus
                disabled={busy}
                onClick={() => run(() => download(sticker, url!))}
              >
                Download sticker
              </button>
              <button
                className="btn btn-line"
                onClick={() =>
                  run(async () => {
                    await navigator.clipboard.writeText(location.href);
                    setStatus("Link copied.");
                  })
                }
              >
                Copy link
              </button>
            </div>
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
                    setStatus("Reported. Thanks for keeping the mat clean.");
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
  onSolved: (answer: string, url: string) => void;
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
      if (r.correct && r.url) onSolved(value, r.url);
      else setWrong((w) => w + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className={`riddle${wrong ? " shake" : ""}`} key={wrong}>
      <p className="riddle-label">Solve this to unlock the sticker</p>
      <p className="riddle-q">{sticker.riddle}</p>

      {sticker.options?.length ? (
        <div className="options">
          {sticker.options.map((o, i) => (
            <button
              key={o}
              className="option"
              data-autofocus={i === 0 || undefined}
              disabled={checking}
              onClick={() => check(o)}
            >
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
            placeholder="Type your answer"
          />
          <button className="btn btn-ink" disabled={checking}>
            {checking ? "Checking…" : "Check"}
          </button>
        </form>
      )}

      <div className="feedback" aria-live="polite">
        {error && <p className="nope">{error}</p>}
        {wrong > 0 && !error && <p className="nope">Not that one. Try again.</p>}
        {sticker.hint &&
          (hint ? (
            <p className="hint">{sticker.hint}</p>
          ) : (
            <button className="link" onClick={() => setHint(true)}>Show a hint</button>
          ))}
      </div>
    </div>
  );
}
