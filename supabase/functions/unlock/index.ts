// Checks a riddle answer. If it's right, returns a link to the real sticker
// that works for one hour. Answers never leave the server.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  let id: unknown, guess: unknown;
  try {
    ({ id, guess } = await req.json());
  } catch {
    return json({ error: "Send JSON with id and guess" }, 400);
  }
  if (typeof id !== "string" || typeof guess !== "string" || guess.length > 200) {
    return json({ error: "Send JSON with id and guess" }, 400);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: secret } = await admin
    .from("sticker_secrets")
    .select("answer, accept, locked_path")
    .eq("sticker_id", id)
    .maybeSingle();
  if (!secret) return json({ error: "That sticker isn't locked or doesn't exist" }, 404);

  const correct = [secret.answer, ...secret.accept].some((a: string) => norm(a) === norm(guess as string));
  if (!correct) return json({ correct: false });

  const { data: signed, error } = await admin.storage.from("locked").createSignedUrl(secret.locked_path, 3600);
  if (error) return json({ error: "Couldn't open the sticker file" }, 500);

  return json({ correct: true, url: signed.signedUrl });
});
