// Talks to the Puzzle Kadai leaderboard, which has its own Supabase project.
// Both values are public by design: the database only lets them call five functions.
const URL_BASE = "https://ryzuncibybgahsrkoutt.supabase.co";
const KEY = "sb_publishable_C3NEVVtb7d2x55AQ8wgkcQ_jn6uAk4E";

export type Player = { id: string; name: string };
export type Row = { place: number; nickname: string; wins: number; is_me: boolean };

async function call<T>(fn: string, args: object): Promise<T> {
  const res = await fetch(`${URL_BASE}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  }).catch(() => {
    throw new Error("Couldn't reach the leaderboard. Check your connection and try again.");
  });
  if (res.ok) return res.status === 204 ? (undefined as T) : res.json();
  const error = await res.json().catch(() => null);
  // P0001 marks the messages we wrote for players in the database functions.
  throw new Error(error?.code === "P0001" ? error.message : "The leaderboard isn't working right now. Try again in a moment.");
}

export const saveWins = (p: Player, wins: string[]) => call<string[]>("save_wins", { p_player: p.id, p_nickname: p.name, p_wins: wins });
export const leaderboard = (id?: string) => call<Row[]>("leaderboard", { p_player: id ?? null });
export const leave = (id: string) => call<void>("leave", { p_player: id });
export const getPlayer = (id: string) => call<{ nickname: string; wins: string[] }[]>("get_player", { p_player: id }).then((r) => r[0]);
// The visitor total for both pages; true also counts this browser as a new visitor.
export const visit = (isNew: boolean) => call<number>("visit", { p_new: isNew });

const STORE = "sticker-brains:moolai-player";

export function readPlayer(): Player | null {
  try {
    const p = JSON.parse(localStorage.getItem(STORE) ?? "null");
    return p?.id && p?.name ? p : null;
  } catch {
    return null;
  }
}

export function writePlayer(p: Player | null) {
  try {
    if (p) localStorage.setItem(STORE, JSON.stringify(p));
    else localStorage.removeItem(STORE);
  } catch {
    // Storage is blocked: you'll stay signed up until the page closes.
  }
}
