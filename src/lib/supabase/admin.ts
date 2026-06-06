import { createClient } from "@supabase/supabase-js";

import { env } from "@/env";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export function createAdminSupabaseClient() {
  const config = getSupabaseConfig();
  const secretKey = env.SUPABASE_SECRET_KEY;

  if (!config || !secretKey) {
    return null;
  }

  return createClient<Database>(config.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
