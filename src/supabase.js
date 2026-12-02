import { createClient } from "@supabase/supabase-js";

// Chaves públicas (publishable): podem ficar no navegador. A segurança vem das regras (RLS) no banco.
const url = import.meta.env.VITE_SUPABASE_URL || "https://jcqpuqhdfveleusjsxeo.supabase.co";
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_Kb5B22FeTpHR90AqZ3q3Fw_upK4MKiZ";

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "checkin-auth" },
});
