import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";
let client;
export function cloudConfigured(){return Boolean(SUPABASE_URL&&SUPABASE_PUBLISHABLE_KEY)}
async function getClient(){if(!cloudConfigured())throw new Error("Supabase is not configured");if(!client){const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2");client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY)}return client}
export async function cloudSession(){const c=await getClient();const {data,error}=await c.auth.getSession();if(error)throw error;return data.session}
export async function cloudSignInOrSignUp(email,password){const c=await getClient();let {data,error}=await c.auth.signInWithPassword({email,password});if(error&&/invalid login credentials/i.test(error.message)){const r=await c.auth.signUp({email,password});if(r.error)throw r.error;if(!r.data.session)throw new Error("Check your email to confirm the account, then sign in.");return r.data.session}if(error)throw error;return data.session}
export async function cloudSignOut(){const {error}=await (await getClient()).auth.signOut();if(error)throw error}
export async function cloudLoad(session){const {data,error}=await (await getClient()).from("user_data").select("payload").eq("user_id",session.user.id).maybeSingle();if(error)throw error;return data?.payload??null}
export async function cloudSave(session,payload){const {error}=await (await getClient()).from("user_data").upsert({user_id:session.user.id,payload,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(error)throw error}