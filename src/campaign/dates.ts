// Puzzle Kadai closes at the end of 1 January 2027, Chennai time.
export const ENDS = Date.parse("2027-01-02T00:00:00+05:30");

// While developing, /shebuilds/?now=2026-12-31 shows the page as it will look that day.
const fake = import.meta.env.DEV ? new URLSearchParams(location.search).get("now") : null;
const offset = fake ? Date.parse(`${fake}T12:00:00+05:30`) - Date.now() : 0;
export const now = () => Date.now() + offset;
