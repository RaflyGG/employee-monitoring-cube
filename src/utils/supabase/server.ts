import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

async function supabaseFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const method = (init?.method || "GET").toUpperCase();
  const canRetry =
    method === "GET" || method === "HEAD" || url.includes("/auth/v1/");

  try {
    return await fetch(input, init);
  } catch (err) {
    if (!canRetry) {
      console.error("[Supabase fetch failed]", method, url, err);
      throw err;
    }

    // Retry once for transient Node.js undici socket/keep-alive resets
    await new Promise((r) => setTimeout(r, 250));
    try {
      return await fetch(input, init);
    } catch (retryErr) {
      console.error("[Supabase fetch failed after retry]", method, url, retryErr);
      throw retryErr;
    }
  }
}

export async function createClient() {
  const cookieStore = await cookies();
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY kosong)."
    );
  }

  return createServerClient(supabaseUrl, supabaseKey, {
    global: {
      fetch: supabaseFetch,
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Invoked from Server Component. Handled by proxy/middleware.
        }
      },
    },
  });
}

