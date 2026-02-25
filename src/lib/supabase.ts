import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
const supabaseAppId = import.meta.env.VITE_SUPABASE_APP_ID;

export const isCloudSyncEnabled = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseAppId,
);

export const cloudAppId = supabaseAppId ?? "";

export const supabase = isCloudSyncEnabled
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
