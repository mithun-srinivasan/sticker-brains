// Loads the starter stickers into your Supabase project.
// Run once:  SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
// The service role key is secret: keep it out of .env files that ship to the browser.
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const dir = new URL("./seed-stickers/", import.meta.url);

const stickers = [
  { file: "unga-vaai-uruttu.png", title: "Unga Vaai Unga Uruttu", tags: ["vadivelu", "comedy"],
    riddle: "I have cities but no houses, forests but no trees, and water but no fish. What am I?",
    answer: "Map", options: ["Map", "Painting", "Globe", "Video"], hint: "You use it to find your way." },
  { file: "manda-batharam.jpg", title: "Manda Batharam", tags: ["vadivelu", "reaction"],
    riddle: "What number comes next? 2, 4, 8, 16, …", answer: "32", accept: ["thirty two"],
    hint: "Each number is double the one before." },
  { file: "hello-dubai.jpg", title: "Hello? Dubai-ah?", tags: ["phone", "reaction"] },
  { file: "shock-aayitten.jpg", title: "Naa Apdiye Shock Aayitten", tags: ["shock", "reaction"],
    riddle: "I speak without a mouth and hear without ears. I come alive with sound. What am I?",
    answer: "Echo", accept: ["an echo"], hint: "Shout in a valley and I answer back." },
  { file: "serious-thoughts.jpg", title: "Serious Thoughts", tags: ["rajini", "mood"] },
  { file: "padupavi.jpg", title: "Padupavi", tags: ["rajini", "comedy"],
    riddle: "What has a head and a tail but no body?", answer: "Coin",
    options: ["Coin", "Snake", "Kite", "Arrow"], hint: "You flip it to settle arguments." },
];

// Seed stickers belong to a "Sticker Brains" account.
const email = "team@stickerbrains.local";
let { data: list } = await db.auth.admin.listUsers();
let owner = list.users.find((u) => u.email === email);
if (!owner) {
  const { data, error } = await db.auth.admin.createUser({
    email, email_confirm: true, user_metadata: { full_name: "Sticker Brains" },
  });
  if (error) throw error;
  owner = data.user;
}

for (const s of stickers) {
  const { count } = await db.from("stickers").select("id", { count: "exact", head: true }).eq("title", s.title);
  if (count) { console.log(`skip  ${s.title} (already there)`); continue; }

  const input = await readFile(new URL(s.file, dir));
  const full = await sharp(input).resize(512, 512, { fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer();
  const path = `${owner.id}/${s.file.replace(/\.\w+$/, "")}.webp`;

  if (s.riddle) {
    const blurred = await sharp(input).resize(128, 128, { fit: "inside" }).blur(6).webp({ quality: 60 }).toBuffer();
    await upload("locked", path, full);
    await upload("stickers", path, blurred);
  } else {
    await upload("stickers", path, full);
  }

  const { data: row, error } = await db.from("stickers").insert({
    user_id: owner.id, author_name: "Sticker Brains", title: s.title, tags: s.tags,
    image_path: path, locked: !!s.riddle, riddle: s.riddle ?? null, hint: s.hint ?? null, options: s.options ?? null,
  }).select("id").single();
  if (error) throw error;
  if (s.riddle) {
    const { error: e2 } = await db.from("sticker_secrets").insert({
      sticker_id: row.id, answer: s.answer, accept: s.accept ?? [], locked_path: path,
    });
    if (e2) throw e2;
  }
  console.log(`added ${s.title}`);
}

async function upload(bucket, path, body) {
  const { error } = await db.storage.from(bucket).upload(path, body, { contentType: "image/webp", upsert: true });
  if (error) throw new Error(`${bucket}/${path}: ${error.message}`);
}
