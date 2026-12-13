import { useEffect, useState } from "react";
import { publicUrl, unlock, type Sticker } from "../lib/api";
import { Icon, KolamRing } from "./Kolam";

export function Gallery({ items, loading, empty, kept, onOpen, onPost }: {
  items: Sticker[];
  loading: boolean;
  empty: string;
  kept: Set<string>;
  onOpen: (s: Sticker) => void;
  onPost: () => void;
}) {
  if (!loading && items.length === 0) {
    return (
      <div className="empty">
        <KolamRing closed={false} />
        <p>{empty}</p>
        <button className="btn btn-sun" onClick={onPost}><Icon name="plus" />Post a sticker</button>
      </div>
    );
  }

  return (
    <ul className="gallery" aria-busy={loading}>
      {items.map((s) => {
        const isKept = kept.has(s.id);
        return (
          <li key={s.id}>
            <button
              className={`tile${s.locked && !isKept ? " tile-locked" : ""}${isKept ? " tile-kept" : ""}`}
              onClick={() => onOpen(s)}
              aria-label={`${s.title}${s.locked && !isKept ? ", riddle locked" : ""}${isKept ? ", kept" : ""}`}
            >
              <span className="cell">
                <Art sticker={s} kept={isKept} />
                {(s.locked || isKept) && <KolamRing closed={isKept} />}
                {s.locked && !isKept && <span className="badge"><Icon name="lock" />Riddle</span>}
                {isKept && <span className="badge badge-kept"><Icon name="kept" />Kept</span>}
              </span>
              <span className="tile-title">{s.title}</span>
              <span className="tile-meta">{s.author_name} · {s.downloads} {s.downloads === 1 ? "download" : "downloads"}</span>
            </button>
          </li>
        );
      })}
      {loading && Array.from({ length: 8 }, (_, i) => <li key={`sk${i}`} className="ghost" aria-hidden />)}
    </ul>
  );
}

// Kept riddle stickers show the real image, not the blurred preview.
// Signed links last an hour; refetch a little before that.
const real = new Map<string, { at: number; url: Promise<string | undefined> }>();
function Art({ sticker, kept }: { sticker: Sticker; kept: boolean }) {
  const [src, setSrc] = useState(publicUrl(sticker.image_path));
  useEffect(() => {
    if (!kept || !sticker.locked) return;
    const hit = real.get(sticker.id);
    if (!hit || Date.now() - hit.at > 50 * 60_000) {
      real.set(sticker.id, { at: Date.now(), url: unlock(sticker.id).then((r) => r.url).catch(() => undefined) });
    }
    let live = true;
    real.get(sticker.id)!.url.then((u) => live && u && setSrc(u));
    return () => { live = false; };
  }, [kept, sticker]);
  return <img src={src} alt="" loading="lazy" />;
}
