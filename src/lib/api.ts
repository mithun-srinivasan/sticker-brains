import { supabase } from "./supabase";

export type Sticker = {
  id: string;
  user_id: string;
  author_name: string;
  title: string;
  tags: string[];
  image_path: string;
  locked: boolean;
  riddle: string | null;
  hint: string | null;
  options: string[] | null;
  downloads: number;
  hidden: boolean;
  created_at: string;
};

export type Filter = "all" | "free" | "riddles" | "mine";
export type Sort = "new" | "popular";

export const PAGE = 40;

export function publicUrl(path: string) { return "/mock/" + path; }

const files = ["unga-vaai-uruttu.png","manda-batharam.jpg","hello-dubai.jpg","shock-aayitten.jpg","serious-thoughts.jpg","padupavi.jpg"];
const names = ["Unga Vaai Unga Uruttu","Manda Batharam","Hello? Dubai-ah?","Naa Apdiye Shock Aayitten","Serious Thoughts","Padupavi"];
export const MOCK: Sticker[] = Array.from({length: 12}, (_, i) => ({ id: (i*37).toString(16).padStart(2,"0")+"x"+i, user_id:"u", author_name: i%3? "Mithun":"Sticker Brains", title: names[i%6], tags:["reaction"], image_path: files[i%6], locked: i%4===1, riddle: i%4===1?"What has a head and a tail but no body?":null, hint:"You flip it.", options: i%4===1?["Coin","Snake","Kite","Arrow"]:null, downloads: (i*17)%90, hidden:false, created_at: new Date().toISOString() }));
export async function listStickers(_o: any) { return MOCK; }
async function _unused(opts: {
  filter: Filter;
  sort: Sort;
  search: string;
  userId?: string;
  page: number;
}) {
  let q = supabase.from("stickers").select("*");
  if (opts.filter === "free") q = q.eq("locked", false);
  if (opts.filter === "riddles") q = q.eq("locked", true);
  if (opts.filter === "mine" && opts.userId) q = q.eq("user_id", opts.userId);
  const term = opts.search.trim().toLowerCase().replace(/[,()%{}"]/g, "");
  if (term) q = q.or(`title.ilike.%${term}%,tags.cs.{${term}}`);
  q = opts.sort === "popular"
    ? q.order("downloads", { ascending: false }).order("created_at", { ascending: false })
    : q.order("created_at", { ascending: false });
  const from = opts.page * PAGE;
  const { data, error } = await q.range(from, from + PAGE - 1);
  if (error) throw error;
  return data as Sticker[];
}

export async function getSticker(id: string) {
  const { data, error } = await supabase.from("stickers").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Sticker | null;
}

export async function unlock(id: string, guess: string): Promise<{ correct: boolean; url?: string }> {
  const { data, error } = await supabase.functions.invoke("unlock", { body: { id, guess } });
  if (error) throw new Error("Couldn't check that answer. Try again in a moment.");
  return data;
}

export async function download(sticker: Sticker, url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Couldn't fetch the sticker file.");
  const blob = await res.blob();
  const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") ?? "webp";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${sticker.title.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "") || "sticker"}.${ext}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  supabase.rpc("count_download", { p_id: sticker.id });
}

export async function postSticker(input: {
  userId: string;
  file: Blob;
  preview?: Blob;
  title: string;
  tags: string[];
  riddle?: { riddle: string; answer: string; accept: string[]; options: string[] | null; hint: string };
}) {
  const name = `${input.userId}/${crypto.randomUUID()}.webp`;
  const uploaded: { bucket: string; path: string }[] = [];
  const upload = async (bucket: string, blob: Blob) => {
    const { error } = await supabase.storage.from(bucket).upload(name, blob, { contentType: "image/webp" });
    if (error) throw new Error(error.message);
    uploaded.push({ bucket, path: name });
  };

  try {
    if (input.riddle) {
      await upload("locked", input.file);
      await upload("stickers", input.preview!);
    } else {
      await upload("stickers", input.file);
    }
    const r = input.riddle;
    const { data, error } = await supabase.rpc("post_sticker", {
      p_title: input.title,
      p_tags: input.tags,
      p_image_path: name,
      p_riddle: r?.riddle ?? null,
      p_hint: r?.hint || null,
      p_options: r?.options ?? null,
      p_answer: r?.answer ?? null,
      p_accept: r?.accept ?? [],
      p_locked_path: r ? name : null,
    });
    if (error) throw new Error(error.message);
    return data as string;
  } catch (e) {
    // Don't leave orphaned files behind if posting failed halfway.
    for (const f of uploaded) await supabase.storage.from(f.bucket).remove([f.path]);
    throw e;
  }
}

export async function deleteSticker(s: Sticker) {
  const { error } = await supabase.from("stickers").delete().eq("id", s.id);
  if (error) throw new Error(error.message);
  await supabase.storage.from("stickers").remove([s.image_path]);
  if (s.locked) await supabase.storage.from("locked").remove([s.image_path]);
}

export async function report(id: string, reason: string) {
  const { error } = await supabase.from("reports").insert({ sticker_id: id, reason });
  if (error && error.code !== "23505") throw new Error(error.message); // 23505 = already reported
}
