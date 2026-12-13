import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configured = Boolean(url && key);

// Placeholder values keep the app rendering a setup message instead of crashing.
export const supabase = createClient(url || "http://localhost:54321", key || "missing-key");
