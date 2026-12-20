// Checks a riddle answer. If it's right, returns a link to the real sticker
// that works for one hour, and keeps it in the signed-in person's collection.
// Someone who already has it in their collection can get a fresh link with no
// answer. Answers never leave the server.
import { createClient } from "npm:@supabase/supabase-js@2";
import { isCorrect } from "./answers.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  let id: unknown, guess: unknown;
  try {
    ({ id, guess } = await req.json());
  } catch {
    return json({ error: "Send JSON with id and guess" }, 400);
  }
  if (typeof id !== "string" || (guess !== undefined && (typeof guess !== "string" || guess.length > 200))) {
    return json({ error: "Send JSON with id and guess" }, 400);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Who's asking? Signed-out callers send the public key, which isn't a user.
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  const { data: who } = await admin.auth.getUser(token);
  const uid = who?.user?.id ?? null;

  // Stickers hidden by reports can't be unlocked until they're reviewed.
  const { data: secret } = await admin
    .from("sticker_secrets")
    .select("answer, accept, locked_path, stickers!inner(hidden)")
    .eq("sticker_id", id)
    .eq("stickers.hidden", false)
    .maybeSingle();
  if (!secret) return json({ error: "That sticker isn't locked or doesn't exist" }, 404);

  let correct = false;
  if (typeof guess === "string") {
    correct = isCorrect(guess, [secret.answer, ...secret.accept]);
  } else if (uid) {
    const { data: kept } = await admin.from("collection").select("sticker_id")
      .eq("user_id", uid).eq("sticker_id", id).maybeSingle();
    correct = !!kept;
  }
  if (!correct) return json({ correct: false });

  if (uid) await admin.from("collection").upsert({ user_id: uid, sticker_id: id }, { ignoreDuplicates: true });

  const { data: signed, error } = await admin.storage.from("locked").createSignedUrl(secret.locked_path, 3600);
  if (error) return json({ error: "Couldn't open the sticker file" }, 500);

  return json({ correct: true, url: signed.signedUrl, kept: !!uid });
});
