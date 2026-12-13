// Remembers riddles you've solved in this browser (sticker id -> your answer),
// so you don't have to solve them again to re-download.
const KEY = "sticker-brains:solved";

function read(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export const allSolved = () => read();

export const solvedAnswer = (id: string) => read()[id];

export function rememberSolved(id: string, answer: string) {
  localStorage.setItem(KEY, JSON.stringify({ ...read(), [id]: answer }));
}
