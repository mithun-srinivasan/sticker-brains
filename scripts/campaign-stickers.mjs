// Draws the Puzzle Kadai campaign stickers and saves them to public/campaign/.
// Only needed if you change the art:  BROWSER=<path to chrome/edge/brave> node scripts/campaign-stickers.mjs
// All art here is original, drawn as SVG below.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const K = "#14100e", RED = "#981020", CORAL = "#f87868", TEAL = "#50c8c8", SUN = "#f5b942", CREAM = "#fff6e3", LAV = "#b9a6e0", GREEN = "#9ccf8f", STEEL = "#cfd8dc";

function face(x, y, mood = "happy", s = 1) {
  const eye = {
    happy: `<circle cx="-30" cy="0" r="9" fill="${K}"/><circle cx="30" cy="0" r="9" fill="${K}"/><path d="M-18 18 Q0 40 18 18"/>`,
    wink: `<circle cx="-30" cy="0" r="9" fill="${K}"/><path d="M20 2 Q30 -10 42 2"/><path d="M-18 18 Q0 40 18 18"/>`,
    smug: `<path d="M-42 -4 H-18 M18 -4 H42"/><circle cx="-26" cy="4" r="6" fill="${K}"/><circle cx="34" cy="4" r="6" fill="${K}"/><path d="M-12 26 Q10 34 22 18"/>`,
    shock: `<circle cx="-30" cy="0" r="13" fill="#fff"/><circle cx="30" cy="0" r="13" fill="#fff"/><circle cx="-30" cy="0" r="4" fill="${K}"/><circle cx="30" cy="0" r="4" fill="${K}"/><ellipse cx="0" cy="34" rx="11" ry="15" fill="${K}"/>`,
    tired: `<path d="M-42 0 Q-30 10 -18 0 M18 0 Q30 10 42 0"/><path d="M-16 32 Q0 18 16 32"/>`,
    yay: `<path d="M-42 4 Q-30 -14 -18 4 M18 4 Q30 -14 42 4"/><path d="M-22 18 H22 Q18 46 0 46 Q-18 46 -22 18Z" fill="${RED}"/>`,
  }[mood];
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="7" fill="none">${eye}<g stroke="none" fill="${CORAL}" opacity=".7"><circle cx="-52" cy="20" r="10"/><circle cx="52" cy="20" r="10"/></g></g>`;
}
const cap = (y, text, size = 62, fill = RED) =>
  `<text x="256" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" stroke="none" font-weight="800">${text}</text>`;
const cup = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 -70 H62 L48 80 H-48Z" fill="${STEEL}"/><path d="M-70 -70 H70" /><path d="M-100 80 H100 L84 122 H-84Z" fill="${STEEL}"/></g>`;

const art = {
  semicolon: `<circle cx="256" cy="110" r="62" fill="${TEAL}"/>${face(256, 100, "wink", 0.9)}
    <path d="M196 220 Q256 180 316 220 Q336 300 226 356 Q252 300 214 284 Q184 260 196 220Z" fill="${TEAL}"/>
    <path d="M314 120 q50 -10 56 -60 M198 120 q-50 0 -60 40" fill="none"/>` + cap(424, "Semicolon") + cap(484, "enga?"),
  coffee: `<path d="M210 60 q-20 -24 0 -44 M256 60 q-20 -24 0 -44 M302 60 q-20 -24 0 -44" fill="none"/>${cup(256, 184, 1.35)}
    <path d="M170 92 q20 -30 46 -12 q40 -26 74 0 q34 -14 52 12Z" fill="${CREAM}"/>${face(256, 180, "yay")}` + cap(422, "Coffee first.", 60) + cap(482, "Code later.", 60),
  kolam: `<rect x="106" y="24" width="300" height="300" rx="56" fill="${RED}"/>
    <g fill="none" stroke="${CREAM}" stroke-width="11"><path d="M256 50 C340 50 380 90 380 174 C380 258 340 298 256 298 C172 298 132 258 132 174 C132 90 172 50 256 50Z"/><path d="M256 50 C316 120 316 228 256 298 C196 228 196 120 256 50Z M132 174 C202 114 310 114 380 174 C310 234 202 234 132 174Z"/></g>
    <g fill="${SUN}" stroke="none"><circle cx="188" cy="106" r="10"/><circle cx="324" cy="106" r="10"/><circle cx="188" cy="242" r="10"/><circle cx="324" cy="242" r="10"/></g>${""}` + cap(404, "One line.", 60) + cap(466, "No undo button.", 56),
  laptop: `<path d="M120 60 H392 Q408 60 408 76 V256 H104 V76 Q104 60 120 60Z" fill="${LAV}"/><path d="M70 256 H442 L466 306 H46Z" fill="${STEEL}"/>
    <g fill="${CREAM}" stroke-width="6"><path d="M124 92 V72 h34 v20 M158 92 V72 h34 v20 M192 92 V72 h34 v20 M226 92 V72 h34 v20 M260 92 V72 h34 v20 M294 92 V72 h34 v20 M328 92 V72 h34 v20"/><path d="M104 92 H408" /></g>
    ${face(256, 158, "tired", 1.2)}<path d="M420 40 q14 -26 30 0 q-2 22 -15 22 q-13 0 -15 -22Z" fill="${TEAL}" stroke-width="6"/>` + cap(390, "47 tabs open.", 60) + cap(452, "Zero regrets.", 60),
  idli: `<ellipse cx="256" cy="300" rx="190" ry="34" fill="${GREEN}"/><path d="M110 270 q146 60 292 0 q10 -60 -146 -60 t-146 60Z" fill="#fff"/><path d="M130 206 q126 54 252 0 q8 -56 -126 -56 t-126 56Z" fill="#fff"/>
    <path d="M142 142 q114 60 228 0 q6 -104 -114 -104 t-114 104Z" fill="#fff"/>${face(256, 108, "smug")}` + cap(404, "Idli mode: ON", 64) + cap(462, "do not disturb", 46, K),
  current: `<path d="M256 20 C340 20 382 84 366 146 C356 188 316 200 312 244 H200 C196 200 156 188 146 146 C130 84 172 20 256 20Z" fill="#8c96a8"/>
    <path d="M204 244 H308 V290 H204Z M220 290 H292 V314 H220Z" fill="${STEEL}"/>${face(256, 120, "shock", 1.2)}<path d="M396 60 l30 -20 M404 120 h38 M116 60 l-30 -20 M108 120 h-38" fill="none"/>` + cap(408, "Current", 78) + cap(476, "pochu!", 78),
  bug: `<path d="M150 110 L84 70 M140 180 H66 M150 240 L90 290 M362 110 L428 70 M372 180 H446 M362 240 L422 290 M220 50 Q200 10 170 22 M292 50 Q312 10 342 22" fill="none"/>
    <ellipse cx="256" cy="186" rx="122" ry="136" fill="${CORAL}"/><path d="M144 130 Q256 186 368 130" fill="none"/><g fill="${RED}" stroke="none"><circle cx="196" cy="250" r="18"/><circle cx="316" cy="250" r="18"/><circle cx="256" cy="282" r="14"/></g>${face(256, 96, "happy", 0.95)}` + cap(404, "Not a bug.", 64) + cap(468, "It's family now.", 56),
  sun: `<g fill="${SUN}">${Array.from({ length: 12 }, (_, i) => `<path d="M236 64 L256 10 L276 64Z" transform="rotate(${i * 30} 256 176)"/>`).join("")}<circle cx="256" cy="176" r="116"/></g>
    ${face(256, 170, "smug", 1.35)}<path d="M352 66 q26 44 0 60 q-28 -12 0 -60Z" fill="${TEAL}" stroke-width="7"/>` + cap(402, "Winter in Chennai:", 50, K) + cap(466, "32 degrees", 74),
  dosa: `<ellipse cx="256" cy="296" rx="200" ry="32" fill="${STEEL}"/><path d="M256 18 L380 280 Q256 326 132 280Z" fill="${SUN}"/><path d="M256 18 Q300 160 262 300 M196 190 q12 -8 22 2 M300 150 q12 -8 20 2" fill="none" stroke="#b8741a" stroke-width="8"/>
    ${face(256, 212, "yay", 0.95)}<path d="M60 250 h70 q-4 42 -35 42 t-35 -42Z" fill="${GREEN}"/><path d="M382 250 h70 q-4 42 -35 42 t-35 -42Z" fill="${CORAL}"/>` + cap(408, "Dosa first.", 66) + cap(472, "Deadline next.", 58),
  pool: `<ellipse cx="256" cy="262" rx="206" ry="62" fill="#5b5553"/><ellipse cx="256" cy="262" rx="168" ry="42" fill="${TEAL}"/>
    <path d="M168 238 Q150 170 220 166 Q196 60 280 56 Q350 60 334 140 Q326 160 320 168 Q380 170 356 232 Q262 282 168 238Z" fill="${SUN}"/><path d="M332 104 q44 0 46 20 q-20 18 -50 12Z" fill="${CORAL}"/><circle cx="292" cy="98" r="9" fill="${K}"/><path d="M216 206 q36 30 76 0" fill="none"/>
    <path d="M110 268 q20 -12 40 0 t40 0 M320 276 q20 -12 40 0" fill="none" stroke="#fff" stroke-width="7"/>` + cap(398, "Pothole illa.", 64) + cap(462, "Swimming pool.", 58),
  auto: `<path d="M96 170 Q104 46 230 46 H330 Q392 50 404 170Z" fill="${SUN}"/><path d="M76 170 H424 Q444 172 440 270 H76Z" fill="#2f9e5b"/><path d="M136 160 Q144 84 216 80 V160Z M244 80 H320 Q358 86 366 160 H244Z" fill="${CREAM}"/>
    <g fill="#333"><circle cx="150" cy="278" r="38"/><circle cx="366" cy="278" r="38"/></g><g fill="${STEEL}"><circle cx="150" cy="278" r="14"/><circle cx="366" cy="278" r="14"/></g>${face(258, 206, "smug", 0.95)}<circle cx="424" cy="206" r="14" fill="#fff" stroke-width="7"/>` + cap(402, "Anna, meter", 66) + cap(466, "podunga!", 70),
  cooker: `<path d="M256 78 V40" fill="none"/><path d="M234 20 h44 v30 h-44Z" fill="${RED}"/><path d="M206 20 q-40 -4 -44 -14 M306 20 q40 -4 44 -14" fill="none"/><path d="M120 130 Q130 78 256 78 T392 130Z" fill="${STEEL}"/>
    <path d="M104 130 H408 V270 Q408 310 368 310 H144 Q104 310 104 270Z" fill="${STEEL}"/><path d="M408 150 H490 V186 H408Z M22 150 H104 V186 H22Z" fill="${K}"/>${face(256, 196, "yay", 1.3)}` + cap(396, "3 whistles.", 66) + cap(462, "Ship it!", 76),
};

// The picture for the sliding puzzle: a hot afternoon at the Marina.
const slide = `<rect width="512" height="512" fill="${CORAL}" stroke="none"/><circle cx="150" cy="130" r="70" fill="${SUN}"/>${face(150, 126, "smug", 0.85)}
  <path d="M0 250 H512 V350 H0Z" fill="${TEAL}"/><path d="M20 290 q22 -16 44 0 t44 0 t44 0 M250 316 q22 -16 44 0 t44 0" fill="none" stroke="#fff"/>
  <path d="M0 344 Q256 320 512 350 V512 H0Z" fill="#f3d9a0"/><path d="M372 344 L390 90 H450 L468 344Z" fill="#fff"/><path d="M387 140 H453 L457 190 H383Z M379 240 H461 L465 290 H375Z" fill="${RED}"/><path d="M380 90 H460 V60 L420 26 L380 60Z" fill="${SUN}"/>
  <path d="M60 400 H220 V470 H60Z" fill="${LAV}"/><path d="M40 400 Q60 350 140 344 Q220 350 240 400Z" fill="${RED}"/><g stroke="none"><circle cx="100" cy="500" r="1"/></g><text x="140" y="450" text-anchor="middle" font-size="44" font-weight="800" fill="${K}" stroke="none">Sundal</text>
  <circle cx="330" cy="440" r="36" fill="${GREEN}"/>${face(330, 436, "happy", 0.5)}<path d="M470 440 l20 -30 l18 34Z" fill="${CORAL}"/>`;

const names = Object.keys(art);
const svg = (body, cls = "") => `<svg class="${cls}" viewBox="0 0 512 512" width="512" height="512" stroke="${K}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const html = `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Baloo+Thambi+2:wght@800&display=block" rel="stylesheet">
<style>*{margin:0}body{width:2048px;display:flex;flex-wrap:wrap;font-family:"Baloo Thambi 2"}svg{display:block}</style>
<svg width="0" height="0" style="position:absolute"><filter id="cut" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></svg>
${names.map((n) => svg(`<g filter="url(#cut)"><g transform="translate(256 256) scale(.93) translate(-256 -250)">${art[n]}</g></g>`)).join("")}${svg(slide)}`;

const dir = mkdtempSync(join(tmpdir(), "stickers-"));
writeFileSync(join(dir, "sheet.html"), html);
const png = join(dir, "sheet.png");
execFileSync(process.env.BROWSER, ["--headless", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${join(dir, "profile")}`,
  "--default-background-color=00000000", "--virtual-time-budget=10000", "--window-size=2048,2048", `--screenshot=${png}`, pathToFileURL(join(dir, "sheet.html")).href], { stdio: "ignore" });
const out = fileURLToPath(new URL("../public/campaign/", import.meta.url));
await Promise.all([...names, "slide"].map((n, i) =>
  sharp(png).extract({ left: (i % 4) * 512, top: Math.floor(i / 4) * 512, width: 512, height: 512 }).webp({ quality: 90 }).toFile(join(out, `${n}.webp`))));
console.log(`${names.length} stickers and 1 puzzle picture saved. Contact sheet: ${png}`);
