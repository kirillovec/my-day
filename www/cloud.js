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

export async function cloudResetPassword(email) {
  const c = await getClient();
  const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: appRedirectUrl() });
  if (error) throw error;
}

let nativeOAuthListener = null;
export async function cloudSignInGoogle() {
  const c = await getClient();
  let native = false;
  try { const { Capacitor } = await import("@capacitor/core"); native = Capacitor.isNativePlatform(); } catch {}
  const redirectTo = native ? "com.myday.planner://auth/callback" : appRedirectUrl();
  if (native && !nativeOAuthListener) {
    const [{ App }, { Browser }] = await Promise.all([import("@capacitor/app"), import("@capacitor/browser")]);
    nativeOAuthListener = await App.addListener("appUrlOpen", async ({ url }) => {
      if (!url || !url.startsWith("com.myday.planner://auth/callback")) return;
      try {
        const callback = new URL(url);
        const code = callback.searchParams.get("code");
        if (code) {
          const { error } = await c.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else {
          const fragment = new URLSearchParams(callback.hash.replace(/^#/, ""));
          const access_token = fragment.get("access_token"), refresh_token = fragment.get("refresh_token");
          if (access_token && refresh_token) {
            const { error } = await c.auth.setSession({ access_token, refresh_token });
            if (error) throw error;
          }
        }
        await Browser.close();
      } catch (error) { console.error("Native OAuth callback", error); }
    });
  }
  const { data, error } = await c.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true, queryParams: { access_type: "offline", prompt: "select_account" } }
  });
  if (error) throw error;
  if (data?.url) {
    if (native) {
      const { Browser } = await import("@capacitor/browser");
      await Browser.open({ url: data.url, presentationStyle: "popover" });
    } else window.location.assign(data.url);
  }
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


export async function cloudSubscribe(session, onChange) {
  const c = await getClient();
  const channel = c.channel("my-day-user-data-" + session.user.id)
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "user_data",
      filter: "user_id=eq." + session.user.id
    }, payload => onChange(payload))
    .subscribe();
  return () => c.removeChannel(channel);
}

export async function cloudCreateSpace() {
  const c = await getClient();
  const { data, error } = await c.rpc("create_my_day_space");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ? { space_id: row.space_id, invite_code: row.invite_code } : null;
}

export async function cloudJoinSpace(inviteCode) {
  const c = await getClient();
  const { data, error } = await c.rpc("join_my_day_space", { p_invite_code: inviteCode });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ? { space_id: row.space_id, invite_code: row.invite_code } : null;
}

export async function cloudLoadSpace(spaceId) {
  const { data, error } = await (await getClient())
    .from("shared_spaces")
    .select("payload, updated_at")
    .eq("id", spaceId)
    .maybeSingle();
  if (error) throw error;
  return data ? { payload: data.payload, updatedAt: data.updated_at } : null;
}

export async function cloudSaveSpace(spaceId, payload) {
  const { error } = await (await getClient())
    .from("shared_spaces")
    .update({ payload, updated_at: new Date().toISOString() })
    .eq("id", spaceId);
  if (error) throw error;
}

export async function cloudSubscribeSpace(spaceId, onChange) {
  const c = await getClient();
  const channel = c.channel("my-day-space-" + spaceId)
    .on("postgres_changes", {
      event: "UPDATE",
      schema: "public",
      table: "shared_spaces",
      filter: "id=eq." + spaceId
    }, payload => onChange(payload))
    .subscribe();
  return () => c.removeChannel(channel);
}
