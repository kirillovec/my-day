import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

let client;
export function cloudConfigured(){return Boolean(SUPABASE_URL&&SUPABASE_PUBLISHABLE_KEY)}
async function getClient(){
  if(!cloudConfigured())throw new Error("Supabase URL или publishable key не настроены");
  if(!client){
    const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2");
    client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true,storage:localStorage,storageKey:"my-day-auth"}});
  }
  return client;
}
export async function cloudSession(){const {data,error}=await (await getClient()).auth.getSession();if(error)throw error;return data.session}
export async function cloudSignIn(email,password){const {data,error}=await (await getClient()).auth.signInWithPassword({email,password});if(error)throw error;return data.session}
export async function cloudSignUp(email,password){const {data,error}=await (await getClient()).auth.signUp({email,password,options:{emailRedirectTo:window.location.href.split("#")[0]}});if(error)throw error;return data.session}
export async function cloudSignInGoogle(){const {data,error}=await (await getClient()).auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.href.split("#")[0],queryParams:{prompt:"select_account"}}});if(error)throw error;return data}
export async function cloudSignOut(){const {error}=await (await getClient()).auth.signOut();if(error)throw error}
export async function cloudLoad(session){const {data,error}=await (await getClient()).from("user_data").select("payload,updated_at").eq("user_id",session.user.id).maybeSingle();if(error)throw error;return data?{payload:data.payload,updatedAt:data.updated_at}:null}
export async function cloudSave(session,payload){const {error}=await (await getClient()).from("user_data").upsert({user_id:session.user.id,payload,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(error)throw error}
export async function cloudSubscribe(session,callback){
  const c=await getClient();
  const channel=c.channel("my-day-user-"+session.user.id).on("postgres_changes",{event:"*",schema:"public",table:"user_data",filter:"user_id=eq."+session.user.id},callback).subscribe();
  return ()=>c.removeChannel(channel);
}
export function onAuthChange(cb){let subscription;getClient().then(c=>{const result=c.auth.onAuthStateChange((_event,session)=>cb(session));subscription=result.data.subscription}).catch(error=>cb(null,error));return()=>subscription?.unsubscribe()}

export async function cloudCreateSpace(){const {data,error}=await (await getClient()).rpc("create_my_day_space");if(error)throw error;return data?.[0]||null}
export async function cloudJoinSpace(code){const {data,error}=await (await getClient()).rpc("join_my_day_space",{p_invite_code:code});if(error)throw error;return data?.[0]||null}
export async function cloudLoadSpace(spaceId){const {data,error}=await (await getClient()).from("shared_spaces").select("payload,updated_at,invite_code").eq("id",spaceId).single();if(error)throw error;return data}
export async function cloudSaveSpace(spaceId,payload){const {error}=await (await getClient()).from("shared_spaces").update({payload,updated_at:new Date().toISOString()}).eq("id",spaceId);if(error)throw error}
export async function cloudSubscribeSpace(spaceId,callback){const c=await getClient();const channel=c.channel("my-day-space-"+spaceId).on("postgres_changes",{event:"UPDATE",schema:"public",table:"shared_spaces",filter:"id=eq."+spaceId},callback).subscribe();return()=>c.removeChannel(channel)}
