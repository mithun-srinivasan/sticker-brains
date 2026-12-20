import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { postSticker } from "../lib/api";
import { prepareSticker } from "../lib/images";
import { signIn } from "../lib/auth";
import { Modal } from "./Modal";

// No GIFs: resizing would silently drop the animation.
const types = ["image/png", "image/jpeg", "image/webp"];
const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function PostDialog({ user, onClose, onPosted }: {
  user: User | null;
  onClose: () => void;
  onPosted: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [locked, setLocked] = useState(false);
  const [riddle, setRiddle] = useState("");
  const [answer, setAnswer] = useState("");
  const [accept, setAccept] = useState("");
  const [choices, setChoices] = useState(false);
  const [wrongOptions, setWrongOptions] = useState(["", "", ""]);
  const [hint, setHint] = useState("");
  const [rights, setRights] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  if (!user) {
    return (
      <Modal label="Sign in to post" onClose={onClose}>
        <h2 className="sheet-title">Sign in to post a sticker</h2>
        <p className="sheet-text">
          Anyone can browse and download. To post, sign in with Google so your stickers show your name and
          you can delete them later.
        </p>
        <button className="btn btn-sun" data-autofocus onClick={() => signIn()}>
          Sign in with Google
        </button>
      </Modal>
    );
  }

  function pick(f: File | undefined) {
    setError("");
    if (!f) return;
    if (!types.includes(f.type)) return setError("Choose a PNG, JPG or WebP image.");
    if (f.size > 10 * 1024 * 1024) return setError("That image is over 10 MB. Choose a smaller one.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 60));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!file) return setError("Choose an image to post.");
    if (!rights) return setError("Confirm you have the right to share this sticker.");
    if (locked && (!riddle.trim() || !answer.trim())) return setError("A riddle needs a question and an answer.");
    const wrong = wrongOptions.map((o) => o.trim()).filter(Boolean);
    if (locked && choices && wrong.length < 1) return setError("Add at least one wrong choice, or turn choices off.");

    setSaving(true);
    try {
      const { sticker, preview: blurred } = await prepareSticker(file);
      await postSticker({
        userId: user!.id,
        file: sticker,
        preview: blurred,
        title: title.trim(),
        tags: split(tags).slice(0, 8),
        riddle: locked
          ? {
              riddle: riddle.trim(),
              answer: answer.trim(),
              accept: split(accept),
              options: choices ? shuffle([answer.trim(), ...wrong]) : null,
              hint: hint.trim(),
            }
          : undefined,
      });
      onPosted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't post the sticker. Try again.");
      setSaving(false);
    }
  }

  return (
    <Modal label="Post a sticker" onClose={onClose} wide>
      <form className="post" onSubmit={submit}>
        <label className={`drop${preview ? " has-file" : ""}`}>
          {preview ? (
            <img src={preview} alt="Your sticker" />
          ) : (
            <span>
              <strong>Choose an image</strong>
              <br />
              PNG with a transparent background works best
            </span>
          )}
          <input
            type="file"
            accept={types.join()}
            data-autofocus
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>

        <div className="fields">
          <h2 className="sheet-title">Post a sticker</h2>

          <label className="field">
            <span>Name</span>
            <input required maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          <label className="field">
            <span>Tags, separated by commas</span>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="vadivelu, reaction, tamil" />
          </label>

          <label className="toggle">
            <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
            <span>Lock it behind a riddle. People see a blurred preview until they solve it.</span>
          </label>

          {locked && (
            <fieldset className="riddle-fields">
              <label className="field">
                <span>Riddle</span>
                <textarea required rows={2} maxLength={300} value={riddle} onChange={(e) => setRiddle(e.target.value)} />
              </label>
              <label className="field">
                <span>Answer</span>
                <input required maxLength={100} value={answer} onChange={(e) => setAnswer(e.target.value)} />
              </label>
              <label className="field">
                <span>Other accepted answers, separated by commas (optional)</span>
                <input value={accept} onChange={(e) => setAccept(e.target.value)} />
              </label>
              <label className="toggle">
                <input type="checkbox" checked={choices} onChange={(e) => setChoices(e.target.checked)} />
                <span>Make it multiple choice</span>
              </label>
              {choices && (
                <div className="field">
                  <span>Wrong choices</span>
                  {wrongOptions.map((o, i) => (
                    <input
                      key={i}
                      aria-label={`Wrong choice ${i + 1}`}
                      maxLength={60}
                      value={o}
                      onChange={(e) => setWrongOptions((xs) => xs.map((x, j) => (j === i ? e.target.value : x)))}
                    />
                  ))}
                </div>
              )}
              <label className="field">
                <span>Hint (optional)</span>
                <input maxLength={200} value={hint} onChange={(e) => setHint(e.target.value)} />
              </label>
            </fieldset>
          )}

          <label className="toggle">
            <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
            <span>I made this, or I have the right to share it.</span>
          </label>

          {error && <p className="nope" role="alert">{error}</p>}

          <button className="btn btn-sun" disabled={saving}>
            {saving ? "Posting…" : "Post sticker"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
