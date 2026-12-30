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
        detectSessionInUrl: false,
        flowType: "pkce",
        storage: localStorage,
        storageKey: "my-day-auth"
      }
    });
  }
  return client;
}

async function readLocalAttachment(id) {
  if (!id || !globalThis.indexedDB) return null;
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("my-day-attachments", 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("files")) req.result.createObjectStore("files"); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const value = await new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readonly"), req = tx.objectStore("files").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return value;
}

async function preparePayload(payload, folder) {
  const copy = JSON.parse(JSON.stringify(payload || {}));
  const c = await getClient();
  for (const entry of Object.values(copy.journal || {})) {
    for (const photo of entry.photos || []) {
      if (!photo.dataUrl || !photo.dataUrl.startsWith("data:image/")) continue;
      try {
        const blob = await fetch(photo.dataUrl).then(response => response.blob());
        const path = folder + "/" + photo.id + ".jpg";
        const { error } = await c.storage.from("my-day-photos").upload(path, blob, { contentType: "image/jpeg", upsert: true });
        if (error) throw error;
        photo.storagePath = path;
        delete photo.dataUrl;
      } catch (error) {
        console.warn("Photo cloud upload unavailable; keeping compressed local image", error);
      }
    }
  }
  const visit = async value => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { for (const item of value) await visit(item); return; }
    if (value.localId && value.id && !value.storagePath) {
      try {
        const blob = await readLocalAttachment(value.localId);
        if (!blob) throw new Error("Local attachment is missing");
        const safeName = String(value.name || "file").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100) || "file";
        const path = folder + "/attachments/" + value.id + "-" + safeName;
        const { error } = await c.storage.from("my-day-photos").upload(path, blob, { contentType: value.type || "application/octet-stream", upsert: true });
        if (error) throw error;
        value.storagePath = path;
        delete value.localId;
      } catch (error) {
        console.warn("Attachment cloud upload unavailable; keeping local copy", error);
      }
    }
    for (const [key, child] of Object.entries(value)) {
      if (key !== "dataUrl" && child && typeof child === "object") await visit(child);
    }
  };
  await visit(copy);
  return copy;
}

async function hydratePayload(payload) {
  if (!payload || typeof payload !== "object") return payload;
  const copy = JSON.parse(JSON.stringify(payload));
  const c = await getClient();
  const visit = async (value, parentKey = "") => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { for (const item of value) await visit(item, parentKey); return; }
    if (value.storagePath) {
      try {
        const { data, error } = await c.storage.from("my-day-photos").createSignedUrl(value.storagePath, 604800);
        if (!error && data?.signedUrl) {
          if (parentKey === "photos") value.dataUrl = data.signedUrl;
          else value.url = data.signedUrl;
        }
      } catch (error) { console.warn("Attachment download unavailable", error); }
    }
    for (const [key, child] of Object.entries(value)) {
      if (key !== "dataUrl" && child && typeof child === "object") await visit(child, key);
    }
  };
  await visit(copy);
  return copy;
}

export async function cloudSession() {
  const c = await getClient();
  await authRedirectUrl(c);
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  if (code) {
    // This module owns the PKCE callback exchange. Automatic URL detection is
    // disabled above so the SDK cannot race this explicit exchange.
    const { error } = await c.auth.exchangeCodeForSession(code);
    if (error) throw error;
    url.searchParams.delete("code");
    url.searchParams.delete("state");
    window.history.replaceState({}, document.title, url.pathname + (url.search || ""));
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
    options: { emailRedirectTo: await authRedirectUrl(c) }
  });
  if (error) throw error;
  return data.session;
}

export async function cloudResetPassword(email) {
  const c = await getClient();
  const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: await authRedirectUrl(c) });
  if (error) throw error;
}

let nativeOAuthListener = null;
async function authRedirectUrl(c) {
  let native = false;
  try { const { Capacitor } = await import("@capacitor/core"); native = Capacitor.isNativePlatform(); } catch {}
  if (!native) return appRedirectUrl();
  if (!nativeOAuthListener) {
    const [{ App }, { Browser }] = await Promise.all([import("@capacitor/app"), import("@capacitor/browser")]);
    nativeOAuthListener = await App.addListener("appUrlOpen", async ({ url }) => {
      if (!url || !url.startsWith("myday://auth/callback")) return;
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
      } catch (error) { console.error("Native auth callback", error); }
    });
  }
  return "myday://auth/callback";
}

export async function cloudUpdatePassword(password) {
  const { error } = await (await getClient()).auth.updateUser({ password });
  if (error) throw error;
}

export async function cloudSignInGoogle() {
  const c = await getClient();
  const redirectTo = await authRedirectUrl(c);
  const native = redirectTo.startsWith("myday:");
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
  return data ? { payload: await hydratePayload(data.payload), updatedAt: data.updated_at } : null;
}

export async function cloudSave(session, payload) {
  const storedPayload = await preparePayload(payload, session.user.id);
  const { error } = await (await getClient())
    .from("user_data")
    .upsert(
      {
        user_id: session.user.id,
        payload: storedPayload,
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
    }, async payload => { try { const hydrated = await hydratePayload(payload.new?.payload); onChange({ ...payload, new: { ...payload.new, payload: hydrated } }); } catch { onChange(payload); } })
    .subscribe();
  return () => c.removeChannel(channel);
}

export async function cloudSpaceMembers(spaceId){const {data,error}=await (await getClient()).rpc("get_my_day_space_members",{p_space_id:spaceId});if(error)throw error;return Array.isArray(data)?data:[]}export async function cloudSetSpaceName(spaceId,name){const {error}=await (await getClient()).rpc("set_my_space_name",{p_space_id:spaceId,p_display_name:name||""});if(error)throw error}export async function cloudSubscribeSpaceMembers(spaceId,onChange){const c=await getClient();const channel=c.channel("my-day-space-members-"+spaceId).on("postgres_changes",{event:"*",schema:"public",table:"shared_space_members",filter:"space_id=eq."+spaceId},async()=>{try{await onChange()}catch(e){console.warn("members realtime",e)}}).subscribe();return()=>c.removeChannel(channel)}export async function cloudCreateSpace() {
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
  return data ? { payload: await hydratePayload(data.payload), updatedAt: data.updated_at } : null;
}

export async function cloudSaveSpace(spaceId, payload) {
  const storedPayload = await preparePayload(payload, "spaces/" + spaceId);
  const { error } = await (await getClient())
    .from("shared_spaces")
    .update({ payload: storedPayload, updated_at: new Date().toISOString() })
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
    }, async payload => { try { const hydrated = await hydratePayload(payload.new?.payload); onChange({ ...payload, new: { ...payload.new, payload: hydrated } }); } catch { onChange(payload); } })
    .subscribe();
  return () => c.removeChannel(channel);
}
