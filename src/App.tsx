import { useCallback, useEffect, useState } from "react";
import { getSticker, listStickers, PAGE, type Filter, type Sort, type Sticker } from "./lib/api";
import { signIn, signOut, useUser } from "./lib/auth";
import { configured } from "./lib/supabase";
import { Gallery } from "./components/Gallery";
import { StickerDialog } from "./components/StickerDialog";
import { PostDialog } from "./components/PostDialog";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "riddles", label: "Riddle-locked" },
  { id: "mine", label: "My stickers" },
];

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function App() {
  const user = useUser();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [query, setQuery] = useState("");
  const search = useDebounced(query, 250);
  const [items, setItems] = useState<Sticker[]>([]);
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Sticker | null>(null); useEffect(() => { if (location.hash === "#d") import("./lib/api").then(m => setOpen(m.MOCK[1])); if (location.hash === "#p") setPosting(true); }, []);
  const [posting, setPosting] = useState(false);

  const load = useCallback(
    async (p: number) => {
      if (!configured) return setLoading(false);
      setLoading(true);
      setError("");
      try {
        const rows = await listStickers({ filter, sort, search, userId: user?.id, page: p });
        setItems((prev) => (p === 0 ? rows : [...prev, ...rows]));
        setMore(rows.length === PAGE);
        setPage(p);
      } catch {
        setError("Couldn't load stickers. Check your connection and reload.");
      } finally {
        setLoading(false);
      }
    },
    [filter, sort, search, user?.id],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  // Shared links look like /?s=<sticker id>
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("s");
    if (id && configured) getSticker(id).then((s) => s && setOpen(s)).catch(() => {});
  }, []);

  function show(s: Sticker | null) {
    setOpen(s);
    const url = new URL(location.href);
    if (s) url.searchParams.set("s", s.id);
    else url.searchParams.delete("s");
    history.replaceState(null, "", url);
  }

  const visibleFilters = filters.filter((f) => f.id !== "mine" || user);

  return (
    <>
      <header className="bar">
        <a className="logo" href="/" aria-label="Sticker Brains home">
          <span>Sticker</span>
          <span>Brains</span>
        </a>
        <input
          className="search"
          type="search"
          placeholder="Search stickers or tags"
          aria-label="Search stickers or tags"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="bar-actions">
          <button className="btn btn-sun" onClick={() => setPosting(true)}>
            Post a sticker
          </button>
          {user ? (
            <button className="btn btn-ghost" onClick={() => signOut()} title={user.email ?? ""}>
              Sign out
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => signIn()}>
              Sign in
            </button>
          )}
        </div>
      </header>

      <main className="mat">
        {!configured ? (
          <div className="notice">
            <h2>Almost there</h2>
            <p>
              Add your Supabase URL and anon key to a <code>.env</code> file (copy <code>.env.example</code>), then
              restart <code>npm run dev</code>. The steps are in <code>docs/SETUP.md</code>.
            </p>
          </div>
        ) : (
          <>
            <div className="controls">
              <div className="chips" role="group" aria-label="Show">
                {visibleFilters.map((f) => (
                  <button
                    key={f.id}
                    className="chip"
                    aria-pressed={filter === f.id}
                    onClick={() => setFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <label className="sort">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="new">Newest</option>
                  <option value="popular">Most downloaded</option>
                </select>
              </label>
            </div>

            {error && <p className="notice notice-error">{error}</p>}

            <Gallery
              items={items}
              loading={loading}
              empty={
                search
                  ? `No stickers match “${search}”. Try a different word.`
                  : filter === "mine"
                    ? "You haven't posted anything yet."
                    : "No stickers here yet. Post the first one."
              }
              onOpen={show}
              onPost={() => setPosting(true)}
            />

            {more && !loading && (
              <button className="btn btn-paper load-more" onClick={() => load(page + 1)}>
                Load more stickers
              </button>
            )}
          </>
        )}
      </main>

      <footer className="foot">
        <p>
          Post stickers you made or have the right to share. Anything hateful, sexual, or targeting a real person
          gets removed. Three reports hide a sticker until it's reviewed.
        </p>
      </footer>

      {open && (
        <StickerDialog
          sticker={open}
          user={user}
          onClose={() => show(null)}
          onDeleted={() => {
            setItems((xs) => xs.filter((x) => x.id !== open.id));
            show(null);
          }}
        />
      )}
      {posting && (
        <PostDialog
          user={user}
          onClose={() => setPosting(false)}
          onPosted={() => {
            setPosting(false);
            setFilter("all");
            setSort("new");
            setQuery("");
            load(0);
          }}
        />
      )}
    </>
  );
}
