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
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: localStorage,
        storageKey: "my-day-auth"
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
  const c = await getClient();
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (!error) return data.session;
  // if user not found / invalid — try sign up
  const { data: up, error: upErr } = await c.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.href.split("#")[0] }
  });
  if (upErr) throw upErr;
  return up.session;
}

export async function cloudSignUp(email, password) {
  const { data, error } = await (await getClient()).auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.href.split("#")[0] }
  });
  if (error) throw error;
  return data.session;
}

export async function cloudSignInGoogle() {
  const c = await getClient();
  const redirectTo = window.location.href.split("#")[0];
  const { data, error } = await c.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, queryParams: { access_type: "offline", prompt: "consent" } }
  });
  if (error) throw error;
  return data;
}

export async function cloudSignOut() {
  const { error } = await (await getClient()).auth.signOut();
  if (error) throw error;
}

export async function cloudLoad(session) {
  const { data, error } = await (await getClient())
    .from("user_data")
    .select("payload, updated_at")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (error) throw error;
  return data ? { payload: data.payload, updatedAt: data.updated_at } : null;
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

export function onAuthChange(cb) {
  getClient().then(c => {
    c.auth.onAuthStateChange((_event, session) => cb(session));
  }).catch(() => {});
}
