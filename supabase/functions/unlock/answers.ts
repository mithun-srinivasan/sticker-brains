// Ignores capitals, spaces, punctuation and Latin accents. Keeps Tamil and
// Malayalam vowel signs, because they change the word. An answer made only of
// symbols or emoji is compared as it is.
const norm = (s: string) => {
  const bare = s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\ufe00-\ufe0f]/g, "").trim();
  return bare.replace(/[^\p{L}\p{M}\p{N}]/gu, "") || bare;
};

export function isCorrect(guess: string, answers: string[]) {
  const g = norm(guess);
  return g !== "" && answers.some((a) => norm(a) === g);
}
