import { publicUrl, type Sticker } from "../lib/api";

// A few fixed tilts so the mat looks hand-placed but stays the same on every load.
const tilts = [-3, 2, -1.5, 3.5, -2.5, 1, -4, 2.5];
const tiltFor = (id: string) => tilts[parseInt(id.slice(0, 2), 16) % tilts.length];

export function Gallery({ items, loading, empty, onOpen, onPost }: {
  items: Sticker[];
  loading: boolean;
  empty: string;
  onOpen: (s: Sticker) => void;
  onPost: () => void;
}) {
  if (!loading && items.length === 0) {
    return (
      <div className="empty">
        <p>{empty}</p>
        <button className="btn btn-sun" onClick={onPost}>Post a sticker</button>
      </div>
    );
  }

  return (
    <ul className="gallery" aria-busy={loading}>
      {items.map((s) => (
        <li key={s.id}>
          <button
            className={`tile${s.locked ? " tile-locked" : ""}`}
            style={{ "--tilt": `${tiltFor(s.id)}deg` } as React.CSSProperties}
            onClick={() => onOpen(s)}
          >
            <span className="die">
              <img src={publicUrl(s.image_path)} alt="" loading="lazy" />
              {s.locked && <span className="lock-tag">Solve to unlock</span>}
            </span>
            <span className="tile-title">{s.title}</span>
            <span className="tile-meta">
              by {s.author_name}, {s.downloads} {s.downloads === 1 ? "download" : "downloads"}
            </span>
          </button>
        </li>
      ))}
      {loading && Array.from({ length: 8 }, (_, i) => <li key={`sk${i}`} className="ghost" aria-hidden />)}
    </ul>
  );
}
