import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

let client;

export function cloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

async function getClient() {
  if (!cloudConfigured()) throw new Error("Supabase is not configured");

  if (!client) {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");

    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        autoRefreshToken: true,   // автоматически обновляет access token
        persistSession: true,     // сохраняет сессию между перезагрузками
        detectSessionInUrl: true, // нужно для OAuth (Google)
        storage: localStorage,    // явно используем localStorage
        storageKey: "my-day-auth" // отдельный ключ, чтобы не конфликтовать с другими проектами
      }
    });
  }

  return client;
}

export async function cloudSession() {
  const c = await getClient();
  const { data, error } = await c.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function cloudSignInOrSignUp(email, password) {
  const { data, error } = await (await getClient()).auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;
  return data.session;
}

export async function cloudSignUp(email, password) {
  const { data, error } = await (await getClient()).auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.href.split("#")[0]
    }
  });
  if (error) throw error;
  return data.session;
}

export async function cloudGoogleSignIn() {
  const { error } = await (await getClient()).auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.href.split("#")[0]
    }
  });
  if (error) throw error;
}

export async function cloudSignOut() {
  const { error } = await (await getClient()).auth.signOut();
  if (error) throw error;
}

export async function cloudLoad(session) {
  const { data, error } = await (await getClient())
    .from("user_data")
    .select("payload")
    .eq("user_id", session.user.id)
    .maybeSingle();

  if (error) throw error;
  return data?.payload ?? null;
}

export async function cloudSave(session, payload) {
  const { error } = await (await getClient())
    .from("user_data")
    .upsert(
      {
        user_id: session.user.id,
        payload,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    );

  if (error) throw error;
}
