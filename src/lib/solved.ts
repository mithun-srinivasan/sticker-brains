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

function write(all: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage is blocked or full: the sticker still opens, it just isn't remembered.
  }
}

export function rememberSolved(id: string, answer: string) {
  write({ ...read(), [id]: answer });
}

export function forgetSolved(id: string) {
  const { [id]: _, ...rest } = read();
  write(rest);
}
