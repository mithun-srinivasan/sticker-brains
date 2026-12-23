import { useCallback, useEffect, useRef, useState } from "react";
import { getSticker, keptIds, listStickers, PAGE, unlock, type Filter, type Sort, type Sticker } from "./lib/api";
import { signIn, signOut, useUser } from "./lib/auth";
import { configured } from "./lib/supabase";
import { Gallery } from "./components/Gallery";
import { StickerDialog } from "./components/StickerDialog";
import { PostDialog } from "./components/PostDialog";
import { Community, StarButton } from "./components/Community";
import { Icon, Knot } from "./components/Kolam";
import { allSolved } from "./lib/solved";
import { ENDS, now } from "./campaign/dates";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "riddles", label: "Riddles" },
  { id: "kept", label: "Kept" },
  { id: "mine", label: "Posted by me" },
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
  const [open, setOpen] = useState<Sticker | null>(null);
  const [posting, setPosting] = useState(false);
  const [kept, setKept] = useState<Set<string>>(new Set());

  // On sign-in, carry riddles solved while signed out into the account, then load Kept.
  useEffect(() => {
    if (!user) {
      setKept(new Set());
      setFilter((f) => (f === "mine" || f === "kept" ? "all" : f)); // those two need an account
      return;
    }
    (async () => {
      let ids = await keptIds();
      const missing = Object.entries(allSolved()).filter(([id]) => !ids.has(id));
      if (missing.length) {
        await Promise.all(missing.map(([id, a]) => unlock(id, a).catch(() => null)));
        ids = await keptIds();
      }
      setKept(ids);
    })();
  }, [user?.id]);

  function onKeptChange(id: string, on: boolean) {
    setKept((k) => {
      const n = new Set(k);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
    if (!on && filter === "kept") setItems((xs) => xs.filter((x) => x.id !== id));
  }

  const latest = useRef(0);
  const load = useCallback(
    async (p: number) => {
      if (!configured) return setLoading(false);
      const request = ++latest.current; // a slow, older reply must not replace a newer one
      setLoading(true);
      setError("");
      try {
        const rows = await listStickers({ filter, sort, search, userId: user?.id, page: p });
        if (request !== latest.current) return;
        setItems((prev) => (p === 0 ? rows : [...prev, ...rows]));
        setMore(rows.length === PAGE);
        setPage(p);
      } catch {
        if (request === latest.current) setError("Couldn't load stickers. Check your connection and reload.");
      } finally {
        if (request === latest.current) setLoading(false);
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

  const visibleFilters = filters.filter((f) => (f.id !== "mine" && f.id !== "kept") || user);

  return (
    <>
      <header className="bar">
        <a className="logo" href="/" aria-label="Sticker Brains home">
          <Knot />
          <span>Sticker Brains</span>
        </a>
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Search stickers or tags"
            aria-label="Search stickers or tags"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="bar-actions">
          <StarButton />
          {user && (
            <button className="btn btn-quiet kept-count" aria-pressed={filter === "kept"} onClick={() => setFilter("kept")}>
              <Icon name="kept" />Kept <span className="num">{kept.size}</span>
            </button>
          )}
          <button className="btn btn-sun" onClick={() => setPosting(true)}>
            <Icon name="plus" />Post
          </button>
          {user ? (
            <button className="btn btn-quiet" onClick={() => signOut()} title={user.email ?? ""}>
              Sign out
            </button>
          ) : (
            <button className="btn btn-line" onClick={() => signIn()}>
              Sign in
            </button>
          )}
        </div>
      </header>

      <main className="mat">
        {now() < ENDS && (
          <a className="mela-link" href="/shebuilds/">
            <img src="/campaign/auto.webp" alt="" width="64" height="64" />
            <span><strong>Puzzle Kadai is on!</strong> 12 silly brain teasers, 12 stickers. Ends 1 January.</span>
          </a>
        )}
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
            <h1 className="lede">Stickers you earn. <span>Solve the riddle, keep the sticker.</span></h1>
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
              kept={kept}
              empty={
                search
                  ? `No stickers match “${search}”. Try a different word.`
                  : filter === "mine"
                    ? "You haven't posted anything yet."
                    : filter === "kept"
                    ? "Nothing kept yet. Solve a riddle or keep a free sticker and it lands here."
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
        <Community />
        <p>
          Post stickers you made or have the right to share. Anything hateful, sexual, or targeting a real person
          gets removed. Three reports hide a sticker until it's reviewed.
        </p>
      </footer>

      {open && (
        <StickerDialog
          sticker={open}
          user={user}
          kept={kept.has(open.id)}
          onKeptChange={onKeptChange}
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
