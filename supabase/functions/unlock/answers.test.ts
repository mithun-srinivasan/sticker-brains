import { test } from "node:test";
import assert from "node:assert/strict";
import { isCorrect } from "./answers.ts";

const cases: [guess: string, answer: string, right: boolean][] = [
  ["  a MAP! ", "A map", true],
  ["cafe", "Café", true],
  ["globe", "map", false],
  // Tamil and Malayalam: vowel signs matter
  ["குழி", "குழி", true],
  ["கழு", "குழி", false],
  ["பாடு", "படி", false],
  ["മഴ", "മഴ", true],
  ["മാഴ", "മഴ", false],
  // Symbols and emoji
  ["😂", "😂", true],
  ["?", "😂", false],
  ["❤", "❤️", true],
  ["☂️", "❤️", false],
  // Nothing typed never wins
  ["", "map", false],
  ["   ", "", false],
];

for (const [guess, answer, right] of cases) {
  test(`"${guess}" for "${answer}" is ${right ? "right" : "wrong"}`, () => assert.equal(isCorrect(guess, [answer]), right));
}

test("other accepted answers count", () => assert.equal(isCorrect("thirty two", ["32", "Thirty-Two"]), true));
