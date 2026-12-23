import { useEffect, useState } from "react";
import { visit } from "../campaign/leaderboard";

const REPO = "https://github.com/mithun-srinivasan/sticker-brains";
const SEEN = "sticker-brains:visited";

export function StarButton() {
  return (
    <a className="btn btn-line star" href={REPO} target="_blank" rel="noreferrer">
      <svg className="icon" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
      </svg>
      Star on GitHub
    </a>
  );
}

// Counts each browser once. If storage is blocked we can't tell, so we only read the total.
async function countVisit() {
  let isNew = false;
  try {
    // Local development shows the number without adding to it.
    if (import.meta.env.PROD && !localStorage.getItem(SEEN)) {
      localStorage.setItem(SEEN, "1");
      isNew = true;
    }
  } catch {
    // Storage is blocked.
  }
  try {
    return await visit(isNew);
  } catch (e) {
    if (isNew) localStorage.removeItem(SEEN); // try again next time
    throw e;
  }
}

// The strip at the bottom of both pages. If the count can't load, only the button shows.
export function Community() {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    countVisit().then(setTotal).catch(() => {});
  }, []);

  return (
    <div className="community">
      {total !== null && total > 0 && (
        <p className="visitors"><strong>{total.toLocaleString("en-IN")}</strong> {total === 1 ? "visitor" : "visitors"} so far</p>
      )}
      <StarButton />
    </div>
  );
}
