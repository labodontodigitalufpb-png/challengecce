import { createClient } from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase=url&&key?createClient(url,key,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}}):null;
export function requireSupabase(){if(!supabase)throw new Error('Conexão de contas ainda não configurada.');return supabase;}
export const authRedirect=()=>`${window.location.origin}${window.location.pathname}`;
