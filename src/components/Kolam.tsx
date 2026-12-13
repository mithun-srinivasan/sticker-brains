// Kolam pieces drawn in one chalk stroke. A locked sticker sits inside an open
// loop; solving it draws the loop shut.

export function KolamRing({ closed, animate }: { closed: boolean; animate?: boolean }) {
  return (
    <svg className={`ring${closed ? " ring-closed" : ""}${animate ? " ring-draw" : ""}`} viewBox="0 0 100 100" aria-hidden>
      {/* pulli: the dots a kolam is drawn around */}
      {[[11, 11], [89, 11], [11, 89], [89, 89]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" className="pulli" />)}
      <path
        pathLength={100}
        d="M50 6 C66 6 72 4 78 4 C90 4 96 10 96 22 C96 28 94 34 94 50 C94 66 96 72 96 78 C96 90 90 96 78 96 C72 96 66 94 50 94 C34 94 28 96 22 96 C10 96 4 90 4 78 C4 72 6 66 6 50 C6 34 4 28 4 22 C4 10 10 4 22 4 C28 4 34 6 50 6 Z"
      />
    </svg>
  );
}

export function Knot() {
  return (
    <svg className="knot" viewBox="0 0 40 40" aria-hidden>
      <circle cx="13" cy="13" r="1.8" /><circle cx="27" cy="13" r="1.8" />
      <circle cx="13" cy="27" r="1.8" /><circle cx="27" cy="27" r="1.8" />
      <path d="M20 4 C30 4 36 10 36 20 C36 30 30 36 20 36 C10 36 4 30 4 20 C4 10 10 4 20 4 Z M20 4 C26 12 26 28 20 36 M20 4 C14 12 14 28 20 36 M4 20 C12 14 28 14 36 20 M4 20 C12 26 28 26 36 20" />
    </svg>
  );
}

const paths = {
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z M12 15v2",
  download: "M12 4v11 M7 10l5 5 5-5 M5 20h14",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  kept: "M6 4h12v17l-6-4-6 4z",
  plus: "M12 5v14 M5 12h14",
  close: "M6 6l12 12 M18 6L6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M16 16l4 4",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
