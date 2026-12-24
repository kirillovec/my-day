import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

let client;

export function cloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

function appRedirectUrl() {
  try {
    const u = new URL(window.location.href);
    u.hash = "";
    u.search = "";
    if (!u.pathname || u.pathname.endsWith("/")) {
      // ok
    } else if (!u.pathname.endsWith(".html")) {
      u.pathname = u.pathname.replace(/\/?$/, "/");
    }
    return u.toString();
  } catch {
    return window.location.origin + "/";
  }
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
        flowType: "pkce",
        storage: localStorage,
        storageKey: "my-day-auth"
      }
    });
  }
  return client;
}

export async function cloudSession() {
  const c = await getClient();
  try {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (code) {
      const { error } = await c.auth.exchangeCodeForSession(code);
      if (!error) {
        url.searchParams.delete("code");
        url.searchParams.delete("state");
        window.history.replaceState({}, document.title, url.pathname + (url.search || ""));
      }
    }
  } catch (e) {
    console.warn("auth callback", e);
  }
  const { data, error } = await c.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function cloudSignIn(email, password) {
  const c = await getClient();
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function cloudSignInOrSignUp(email, password) {
  try {
    return await cloudSignIn(email, password);
  } catch (e) {
    const msg = String(e?.message || e);
    if (/invalid login|invalid credentials|user not found/i.test(msg)) {
      return await cloudSignUp(email, password);
    }
    throw e;
  }
}

export async function cloudSignUp(email, password) {
  const c = await getClient();
  const { data, error } = await c.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: appRedirectUrl() }
  });
  if (error) throw error;
  return data.session;
}

export async function cloudSignInGoogle() {
  const c = await getClient();
  const redirectTo = appRedirectUrl();
  const { data, error } = await c.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: false,
      queryParams: { access_type: "offline", prompt: "select_account" }
    }
  });
  if (error) throw error;
  if (data?.url) window.location.assign(data.url);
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
  getClient()
    .then(c => {
      c.auth.onAuthStateChange((_event, session) => cb(session));
    })
    .catch(() => {});
}
