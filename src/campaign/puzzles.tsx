import { useRef, useState } from "react";

// Every puzzle gets onSolved(), and calls it once when it's finished.
export type PlayProps = { onSolved: () => void; riddle?: { question: string; accept: string[] } };

function shuffled<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function swap(t: number[], a: number, b: number) {
  const n = [...t];
  [n[a], n[b]] = [n[b], n[a]];
  return n;
}
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function Say({ children, bad }: { children?: string; bad?: boolean }) {
  return <p className={`say${bad ? " nope" : ""}`} role="status">{children}</p>;
}

function Arrow({ turn = 0 }: { turn?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden style={{ transform: `rotate(${turn}deg)` }}>
      <path d="M12 20V5 M6 11l6-6 6 6" />
    </svg>
  );
}

/* ---------- Find the semicolon ---------- */

const rounds = [6, 7, 8];
export function SemicolonHunt({ onSolved }: PlayProps) {
  const [round, setRound] = useState(0);
  const [spots] = useState(() => rounds.map((n) => Math.floor(Math.random() * n * n)));
  const [msg, setMsg] = useState("");
  const n = rounds[round];
  return (
    <>
      <p className="count">Crowd {round + 1} of {rounds.length}</p>
      <div className="grid hunt" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {Array.from({ length: n * n }, (_, i) => (
          <button
            key={`${round}-${i}`}
            aria-label={i === spots[round] ? "semicolon" : "colon"}
            onClick={() => {
              if (i !== spots[round]) {
                return setMsg(pick(["That's a colon. It's doing its best.", "Colon. The compiler is judging you.", "Nope. Error on line 47."]));
              }
              if (round === rounds.length - 1) return onSolved();
              setMsg("Got it! The next crowd is bigger.");
              setRound(round + 1);
            }}
          >
            {i === spots[round] ? ";" : ":"}
          </button>
        ))}
      </div>
      <Say>{msg}</Say>
    </>
  );
}

/* ---------- Matching pairs ---------- */

const pairs = [
  ["Idli", "Sambar"], ["Git push", "Prayer"], ["Auto", "No meter"],
  ["Beach", "Sundal"], ["Exam", "Night before"], ["Bug", "Works on my laptop"],
];
export function Pairs({ onSolved }: PlayProps) {
  const [cards] = useState(() => shuffled(pairs.flatMap((p, i) => p.map((word) => ({ word, i })))));
  const [up, setUp] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [msg, setMsg] = useState("");

  function flip(k: number) {
    // The next tap turns a wrong pair back over, so there's no waiting around.
    const open = up.length === 2 ? [] : up;
    if (open.includes(k)) return;
    const next = [...open, k];
    setUp(next);
    if (next.length < 2) return;
    const [a, b] = next.map((x) => cards[x]);
    if (a.i !== b.i) return setMsg(`${a.word} and ${b.word}? The families did not agree.`);
    const found = [...done, a.i];
    setDone(found);
    setUp([]);
    setMsg(`${pairs[a.i][0]} and ${pairs[a.i][1]}. Made for each other.`);
    if (found.length === pairs.length) onSolved();
  }

  return (
    <>
      <div className="grid pairs">
        {cards.map((c, k) => {
          const matched = done.includes(c.i);
          const open = matched || up.includes(k);
          return (
            <button
              key={k}
              className={matched ? "is-done" : open ? "is-up" : ""}
              disabled={matched}
              aria-label={open ? c.word : `Card ${k + 1}, face down`}
              onClick={() => flip(k)}
            >
              {open ? c.word : "?"}
            </button>
          );
        })}
      </div>
      <Say>{msg}</Say>
    </>
  );
}

/* ---------- One-line kolam ---------- */

const dots: [number, number, string][] = [
  [50, 10, "Top"], [20, 38, "Upper left"], [80, 38, "Upper right"], [80, 88, "Lower right"], [20, 88, "Lower left"],
];
// Upper left and upper right are the only dots with an odd number of lines, so a solution starts at one and ends at the other.
const lines: [number, number, string][] = [
  [0, 1, "M50 10 Q24 14 20 38"], [0, 2, "M50 10 Q76 14 80 38"],
  [1, 2, "M20 38 H80"], [3, 4, "M80 88 H20"],
  [1, 3, "M20 38 L80 88"], [2, 4, "M80 38 L20 88"],
  [1, 4, "M20 38 V88"], [1, 4, "M20 38 Q-8 63 20 88"],
  [2, 3, "M80 38 V88"], [2, 3, "M80 38 Q108 63 80 88"],
];
export function KolamLine({ onSolved }: PlayProps) {
  const [at, setAt] = useState<number | null>(null);
  const [drawn, setDrawn] = useState<number[]>([]);
  const [msg, setMsg] = useState("Tap a dot to start.");

  const free = (from: number, used: number[]) =>
    lines.flatMap(([a, b], i) => (!used.includes(i) && (a === from || b === from) ? [i] : []));

  function go(d: number) {
    if (at === null) {
      setAt(d);
      return setMsg("Now tap the next dot.");
    }
    if (d === at) return;
    const i = free(at, drawn).find((x) => lines[x][0] === d || lines[x][1] === d);
    if (i === undefined) return setMsg("There's no unused line to that dot.");
    const next = [...drawn, i];
    setDrawn(next);
    setAt(d);
    if (next.length === lines.length) return onSolved();
    const left = lines.length - next.length;
    setMsg(free(d, next).length ? `${left} ${left === 1 ? "line" : "lines"} to go.` : "Stuck! Paati sighed. Wipe it and start over.");
  }

  return (
    <>
      <div className="line-board">
        <svg viewBox="0 0 100 100" aria-hidden>
          {lines.map(([, , d], i) => <path key={i} d={d} className={drawn.includes(i) ? "drawn" : ""} />)}
        </svg>
        {dots.map(([x, y, name], i) => (
          <button
            key={i}
            className={at === i ? "is-up" : ""}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={`${name} dot${at === i ? ", you are here" : ""}`}
            onClick={() => go(i)}
          />
        ))}
      </div>
      <Say>{msg}</Say>
      <button className="btn btn-line" onClick={() => { setAt(null); setDrawn([]); setMsg("Fresh floor. Tap a dot to start."); }}>
        Wipe and start over
      </button>
    </>
  );
}

/* ---------- Riddles ---------- */

// Ignores capitals, spaces, punctuation and a leading "a", "an", "the" or "my".
const plain = (s: string) =>
  s.trim().toLowerCase().normalize("NFKC").replace(/^(an?|the|my)\s+/, "").replace(/[^\p{L}\p{M}\p{N}]/gu, "");
export function Riddle({ onSolved, riddle }: PlayProps) {
  const [guess, setGuess] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <>
      <p className="riddle-q">{riddle!.question}</p>
      <form
        className="answer"
        onSubmit={(e) => {
          e.preventDefault();
          if (!guess.trim()) return;
          if (riddle!.accept.some((a) => plain(a) === plain(guess))) return onSolved();
          setMsg(pick([`“${guess.trim()}”? Creative. Wrong, but creative.`, "Not that. Have some coffee and try again.", "Close! (It wasn't close.)"]));
        }}
      >
        <input aria-label="Your answer" autoComplete="off" maxLength={60} placeholder="Your answer" value={guess} onChange={(e) => setGuess(e.target.value)} />
        <button className="btn btn-sun" disabled={!guess.trim()}>Answer</button>
      </form>
      <Say bad>{msg}</Say>
    </>
  );
}

/* ---------- Tiffin sudoku ---------- */

const dishes = ["Idli", "Dosa", "Vada", "Coffee"];
const plates = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0];
const given = [1, 5, 6, 11, 12]; // checked by brute force: exactly one solution
function Dish({ kind }: { kind: number }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={`dish dish-${kind}`}>
      {kind === 0 && <path d="M4 22 C4 10 36 10 36 22 C36 32 4 32 4 22Z" />}
      {kind === 1 && <path d="M20 4 L35 33 Q20 39 5 33Z" />}
      {kind === 2 && <path fillRule="evenodd" d="M20 5a15 15 0 1 0 0 30a15 15 0 1 0 0-30Z M20 15a5 5 0 1 1 0 10a5 5 0 1 1 0-10Z" />}
      {kind === 3 && <path d="M11 5 H29 L26 27 H14Z M6 28 H34 L31 35 H9Z" />}
    </svg>
  );
}
export function TiffinSudoku({ onSolved }: PlayProps) {
  const [cells, setCells] = useState(() => plates.map((p, i) => (given.includes(i) ? p : -1)));
  return (
    <>
      <ul className="legend">{dishes.map((d, i) => <li key={d}><Dish kind={i} />{d}</li>)}</ul>
      <div className="grid sudoku">
        {cells.map((c, i) => (
          <button
            key={i}
            disabled={given.includes(i)}
            className={given.includes(i) ? "is-given" : ""}
            aria-label={`Row ${Math.floor(i / 4) + 1}, column ${(i % 4) + 1}: ${c < 0 ? "empty" : dishes[c]}`}
            onClick={() => {
              const next = cells.map((x, j) => (j === i ? (x === 3 ? -1 : x + 1) : x));
              setCells(next);
              if (next.every((x, j) => x === plates[j])) onSolved();
            }}
          >
            {c >= 0 && <Dish kind={c} />}
          </button>
        ))}
      </div>
      <Say bad>{cells.includes(-1) ? "" : "Somebody got two of the same dish. There will be a fight."}</Say>
    </>
  );
}

/* ---------- Power cut (lights out) ---------- */

const nextTo = (i: number) => [i, i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((x) => x >= 0 && x < 9);
const flipRooms = (on: boolean[], i: number) => on.map((v, j) => (nextTo(i).includes(j) ? !v : v));
// Flipping the same three switches again undoes this, so it can always be solved.
const darkStart = [0, 5, 7].reduce(flipRooms, Array<boolean>(9).fill(true));
export function PowerCut({ onSolved }: PlayProps) {
  const [on, setOn] = useState(darkStart);
  const [moves, setMoves] = useState(0);
  return (
    <>
      <div className="grid rooms">
        {on.map((v, i) => (
          <button
            key={i}
            className={v ? "is-lit" : ""}
            aria-label={`Room ${i + 1}, light ${v ? "on" : "off"}`}
            onClick={() => {
              const next = flipRooms(on, i);
              setOn(next);
              setMoves(moves + 1);
              if (next.every(Boolean)) onSolved();
            }}
          >
            <svg viewBox="0 0 40 40" aria-hidden><path d="M20 5a11 11 0 0 0-6 20v4h12v-4a11 11 0 0 0-6-20Z M15 34h10" /></svg>
          </button>
        ))}
      </div>
      <Say>{`${on.filter(Boolean).length} of 9 rooms lit.${moves > 12 ? " The electrician has stopped answering calls." : ""}`}</Say>
      <button className="btn btn-line" onClick={() => { setOn(darkStart); setMoves(0); }}>Start over</button>
    </>
  );
}

/* ---------- Sliding picture ---------- */

const canSlide = (a: number, b: number) => Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) + Math.abs((a % 3) - (b % 3)) === 1;
function scrambled() {
  // Scrambling with real moves means it can always be solved.
  let t = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let last = -1;
  for (let k = 0; k < 60 || t.every((x, i) => x === i); k++) {
    const gap = t.indexOf(8);
    const i = pick(t.map((_, j) => j).filter((j) => canSlide(j, gap) && j !== last));
    t = swap(t, i, gap);
    last = gap;
  }
  return t;
}
export function Slider({ onSolved }: PlayProps) {
  const [tiles, setTiles] = useState(scrambled);
  const gap = tiles.indexOf(8);
  return (
    <>
      <div className="grid slider">
        {tiles.map((t, i) =>
          t === 8 ? <span key={t} /> : (
            <button
              key={t}
              aria-label={`Piece ${t + 1}${canSlide(i, gap) ? ", can slide" : ""}`}
              style={{ backgroundPosition: `${(t % 3) * 50}% ${Math.floor(t / 3) * 50}%` }}
              onClick={() => {
                if (!canSlide(i, gap)) return;
                const next = swap(tiles, i, gap);
                setTiles(next);
                if (next.every((x, j) => x === j)) onSolved();
              }}
            >
              <span>{t + 1}</span>
            </button>
          ),
        )}
      </div>
      <Say>Tap a piece next to the gap to slide it.</Say>
    </>
  );
}

/* ---------- Filter coffee code ---------- */

// Each line, and the error you get when it runs too early.
const code = [
  ["boilWater();", ""],
  ["pourOver(powder);", "you poured cold water on the powder. That's mud."],
  ["waitForDecoction();", "wait for what? Nothing is dripping yet."],
  ["mix(decoction, hotMilk, sugar);", "decoction is undefined. So is your morning."],
  ["pourBackAndForth(\"1 metre\");", "you're pouring an empty tumbler. Very stylish. Very empty."],
  ["drink();", "you drank it before it was ready. Amma saw."],
];
const jumble = [3, 5, 0, 4, 2, 1];
export function CodeOrder({ onSolved }: PlayProps) {
  const [order, setOrder] = useState(jumble);
  const [msg, setMsg] = useState("");
  return (
    <>
      <ol className="code">
        {order.map((c, i) => (
          <li key={c}>
            <code>{code[c][0]}</code>
            <button disabled={i === 0} onClick={() => setOrder(swap(order, i, i - 1))} aria-label={`Move ${code[c][0]} up`}><Arrow /></button>
            <button disabled={i === order.length - 1} onClick={() => setOrder(swap(order, i, i + 1))} aria-label={`Move ${code[c][0]} down`}><Arrow turn={180} /></button>
          </li>
        ))}
      </ol>
      <Say bad>{msg}</Say>
      <button
        className="btn btn-sun"
        onClick={() => {
          const wrong = order.findIndex((c, i) => c !== i);
          if (wrong < 0) return onSolved();
          setMsg(`Error on line ${wrong + 1}: ${code[order[wrong]][1]}`);
        }}
      >
        Run the code
      </button>
    </>
  );
}

/* ---------- T. Nagar traffic ---------- */

// h = moves sideways, lane = its row or column, at = first cell, len = cells long.
// Checked with a solver: the shortest way out takes 8 moves.
const vehicles = [
  { name: "Auto", h: true, lane: 2, at: 1, len: 2 },
  { name: "MTC bus", h: false, lane: 4, at: 0, len: 3 },
  { name: "Cow", h: true, lane: 5, at: 4, len: 2 },
  { name: "Scooty", h: false, lane: 0, at: 2, len: 2 },
  { name: "Car", h: false, lane: 2, at: 3, len: 2 },
  { name: "Van", h: true, lane: 4, at: 3, len: 2 },
  { name: "Bike", h: false, lane: 5, at: 0, len: 2 },
  { name: "Tempo", h: true, lane: 0, at: 2, len: 2 },
];
const parked = vehicles.map((v) => v.at);
const cell = (v: (typeof vehicles)[number], c: number) => (v.h ? v.lane * 6 + c : c * 6 + v.lane);
export function Traffic({ onSolved }: PlayProps) {
  const [pos, setPos] = useState(parked);
  const [sel, setSel] = useState(0);
  const [msg, setMsg] = useState("Pick a vehicle, then move it. Dragging works too.");
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; x: number; y: number } | null>(null);

  function move(i: number, by: number) {
    const v = vehicles[i];
    const busy = new Set(vehicles.flatMap((o, j) => (j === i ? [] : Array.from({ length: o.len }, (_, k) => cell(o, pos[j] + k)))));
    const dir = Math.sign(by);
    let p = pos[i];
    for (let k = 0; k < Math.abs(by); k++) {
      const c = dir > 0 ? p + v.len : p - 1;
      if (c < 0 || c > 5 || busy.has(cell(v, c))) break;
      p += dir;
    }
    if (p === pos[i]) {
      return setMsg(v.name === "Cow" ? "The cow is not moving that way. The cow has decided." : `${v.name} is stuck that way. Horn louder?`);
    }
    setPos(pos.map((x, j) => (j === i ? p : x)));
    if (i === 0 && p === 4) return onSolved();
    setMsg(`${v.name} moved.`);
  }

  const v = vehicles[sel];
  return (
    <>
      <div
        className="traffic"
        ref={board}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const px = vehicles[d.i].h ? e.clientX - d.x : e.clientY - d.y;
          const by = Math.round(px / (board.current!.clientWidth / 6));
          if (by) move(d.i, by);
        }}
        onPointerCancel={() => { drag.current = null; }}
      >
        {vehicles.map((x, i) => (
          <button
            key={x.name}
            className={`car car-${i}${x.h ? "" : " car-v"}${sel === i ? " is-up" : ""}`}
            aria-pressed={sel === i}
            aria-label={`${x.name}, ${x.h ? "row" : "column"} ${x.lane + 1}, ${x.h ? "columns" : "rows"} ${pos[i] + 1} to ${pos[i] + x.len}`}
            style={{
              width: `${((x.h ? x.len : 1) * 100) / 6}%`, height: `${((x.h ? 1 : x.len) * 100) / 6}%`,
              left: `${((x.h ? pos[i] : x.lane) * 100) / 6}%`, top: `${((x.h ? x.lane : pos[i]) * 100) / 6}%`,
            }}
            onPointerDown={(e) => {
              setSel(i);
              board.current!.setPointerCapture(e.pointerId);
              drag.current = { i, x: e.clientX, y: e.clientY };
            }}
            onClick={() => setSel(i)}
            onKeyDown={(e) => {
              const by = { ArrowLeft: x.h ? -1 : 0, ArrowRight: x.h ? 1 : 0, ArrowUp: x.h ? 0 : -1, ArrowDown: x.h ? 0 : 1 }[e.key];
              if (by === undefined) return;
              e.preventDefault();
              setSel(i);
              if (by) move(i, by);
            }}
          >
            <span>{x.name}</span>
          </button>
        ))}
        <span className="exit" aria-hidden>Exit</span>
      </div>
      <Say>{msg}</Say>
      <div className="actions">
        <button className="btn btn-line" onClick={() => move(sel, -1)}><Arrow turn={v.h ? -90 : 0} />{v.name} {v.h ? "left" : "up"}</button>
        <button className="btn btn-line" onClick={() => move(sel, 1)}><Arrow turn={v.h ? 90 : 180} />{v.name} {v.h ? "right" : "down"}</button>
        <button className="btn btn-quiet" onClick={() => { setPos(parked); setSel(0); setMsg("Back to the original traffic jam."); }}>Start over</button>
      </div>
    </>
  );
}

/* ---------- Four groups ---------- */

const groups = [
  { name: "Chennai areas", words: ["Adyar", "Guindy", "Mylapore", "Velachery"] },
  { name: "Breakfast", words: ["Idli", "Dosa", "Vada", "Pongal"] },
  { name: "Programming languages", words: ["Python", "Ruby", "Rust", "Swift"] },
  { name: "Things that run", words: ["Nose", "Tap", "Server", "Election candidate"] },
];
export function Groups({ onSolved }: PlayProps) {
  const [words, setWords] = useState(() => shuffled(groups.flatMap((g) => g.words)));
  const [sel, setSel] = useState<string[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [msg, setMsg] = useState("Pick four words that belong together.");

  function check() {
    const hits = groups.map((g) => g.words.filter((w) => sel.includes(w)).length);
    const g = hits.indexOf(4);
    if (g < 0) {
      return setMsg(Math.max(...hits) === 3 ? "So close! One word is an impostor." : "That's not a group. That's a family WhatsApp chat.");
    }
    const next = [...found, g];
    setFound(next);
    setWords(words.filter((w) => !sel.includes(w)));
    setSel([]);
    setMsg(`Yes! ${groups[g].name}.`);
    if (next.length === groups.length) onSolved();
  }

  return (
    <>
      {found.map((g) => <p className="found" key={g}><strong>{groups[g].name}:</strong> {groups[g].words.join(", ")}</p>)}
      <div className="grid words">
        {words.map((w) => (
          <button
            key={w}
            aria-pressed={sel.includes(w)}
            className={sel.includes(w) ? "is-up" : ""}
            onClick={() => setSel(sel.includes(w) ? sel.filter((x) => x !== w) : sel.length < 4 ? [...sel, w] : sel)}
          >
            {w}
          </button>
        ))}
      </div>
      <Say>{msg}</Say>
      <div className="actions">
        <button className="btn btn-sun" disabled={sel.length !== 4} onClick={check}>Check these four</button>
        <button className="btn btn-quiet" onClick={() => setWords(shuffled(words))}>Shuffle</button>
      </div>
    </>
  );
}
