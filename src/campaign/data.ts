import type { ComponentType } from "react";
import { CodeOrder, Groups, KolamLine, Pairs, PowerCut, Riddle, SemicolonHunt, Slider, TiffinSudoku, Traffic, type PlayProps } from "./puzzles";

export type Challenge = {
  id: string; // also the sticker's file name in public/campaign/
  kind: "Puzzle" | "Riddle";
  title: string;
  intro: string;
  hint: string;
  opens?: string; // the day it opens; left out = open from the start
  sticker: string;
  cheer: string;
  Play: ComponentType<PlayProps>;
  riddle?: { question: string; accept: string[] };
};

export const challenges: Challenge[] = [
  { id: "semicolon", kind: "Puzzle", title: "The missing semicolon", Play: SemicolonHunt,
    intro: "Three crowds of colons. One semicolon hiding in each. You have trained for this your whole life.",
    hint: "Semicolons have a little tail at the bottom. Scan one row at a time.",
    sticker: "Semicolon enga?", cheer: "Found it! It was on line 1 the whole time, obviously." },
  { id: "coffee", kind: "Puzzle", title: "Made for each other", Play: Pairs,
    intro: "Flip two cards and find the pairs that belong together. The words won't match, but the vibes will.",
    hint: "Think about what always turns up with what. Idli never travels without sambar.",
    sticker: "Coffee first. Code later.", cheer: "Better matchmaking than any aunty at any wedding." },
  { id: "kolam", kind: "Puzzle", title: "One-line kolam", Play: KolamLine,
    intro: "Draw every line in one go, without using any line twice. Paati is watching.",
    hint: "Start at the upper left or upper right dot. Starting anywhere else can't work.",
    sticker: "One line. No undo button.", cheer: "Paati nodded. That's basically a Nobel Prize." },
  { id: "laptop", kind: "Riddle", title: "Who am I, part 1", Play: Riddle, opens: "2026-12-23",
    riddle: {
      question: "I have 47 tabs open, a fan louder than an MTC bus, and 3% battery. I ask to update only when you're presenting. Who am I?",
      accept: ["laptop", "computer", "pc", "notebook", "macbook", "lappy"],
    },
    intro: "Read it slowly. You may be looking at the answer.", hint: "It sits on your lap. It's also very hot.",
    sticker: "47 tabs open. Zero regrets.", cheer: "Correct! Now please close some tabs." },
  { id: "idli", kind: "Puzzle", title: "Tiffin sudoku", Play: TiffinSudoku, opens: "2026-12-24",
    intro: "Every row, column and 2×2 box gets one idli, one dosa, one vada and one coffee. Tap an empty plate to change it.",
    hint: "Look for a row, column or box that's missing the fewest dishes, and start there.",
    sticker: "Idli mode: ON", cheer: "Perfectly balanced tiffin. Your stomach salutes you." },
  { id: "current", kind: "Puzzle", title: "Power cut!", Play: PowerCut, opens: "2026-12-25",
    intro: "The hostel wiring was done by somebody's cousin. Each switch flips its own room and the rooms next to it. Light them all.",
    hint: "From the start, three switches are enough: top left, middle right and bottom middle.",
    sticker: "Current pochu!", cheer: "Current is back! Everyone, charge your phones. Go, go, go." },
  { id: "bug", kind: "Riddle", title: "Who am I, part 2", Play: Riddle, opens: "2026-12-26",
    riddle: {
      question: "I show up during the demo and vanish when you call your senior. You fix me once, and three of my cousins arrive. Who am I?",
      accept: ["bug", "bugs", "error", "glitch", "software bug", "code bug"],
    },
    intro: "Every developer has met this one.", hint: "Three letters. Usually six legs.",
    sticker: "Not a bug. It's family now.", cheer: "Squashed! Its cousins have been informed." },
  { id: "sun", kind: "Puzzle", title: "Marina, but scrambled", Play: Slider, opens: "2026-12-27",
    intro: "The sea breeze blew the beach apart. Slide the pieces back so 1 to 8 are in order and the gap is last.",
    hint: "Finish the top row first, then the left column. The last few pieces just go round in a circle.",
    sticker: "Winter in Chennai: 32 degrees", cheer: "The beach is back. So is the sweat." },
  { id: "dosa", kind: "Puzzle", title: "Debug the filter coffee", Play: CodeOrder, opens: "2026-12-28",
    intro: "Someone shuffled the filter coffee code. Put the lines in order, then run it.",
    hint: "No hot water, no decoction. No decoction, no mixing. And you show off before you drink.",
    sticker: "Dosa first. Deadline next.", cheer: "Build passed. Coffee deployed. Dosa on the house." },
  { id: "pool", kind: "Riddle", title: "Who am I, part 3", Play: Riddle, opens: "2026-12-29",
    riddle: {
      question: "The more you take out of me, the bigger I get. Autos dance around me. In the monsoon I pretend to be a lake. Who am I?",
      accept: ["pothole", "potholes", "hole", "pit", "pallam", "kuzhi", "குழி", "பள்ளம்"],
    },
    intro: "You probably met one on the way home.", hint: "You'll find it in the road. Or your scooter will.",
    sticker: "Pothole illa. Swimming pool.", cheer: "Correct! Please collect your swimsuit." },
  { id: "auto", kind: "Puzzle", title: "Escape from T. Nagar", Play: Traffic, opens: "2026-12-30",
    intro: "Get the yellow auto out through the exit. Vehicles only go forward and back, like your uncle's parking.",
    hint: "The bus is the problem. It has to go all the way down, so clear the bottom of its lane first.",
    sticker: "Anna, meter podunga!", cheer: "You escaped T. Nagar! Scientists want to study you." },
  { id: "cooker", kind: "Puzzle", title: "The final four groups", Play: Groups, opens: "2026-12-31",
    intro: "Sixteen words, four secret groups of four. Some words are troublemakers.",
    hint: "One group is things that run. A nose can run. So can a tap.",
    sticker: "3 whistles. Ship it!", cheer: "Three whistles! Your brain is fully cooked. Happy New Year!" },
];

export const opensAt = (c: Challenge) => (c.opens ? Date.parse(`${c.opens}T00:00:00+05:30`) : 0);
