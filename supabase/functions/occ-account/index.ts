import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import { accountHandler } from './handler.ts';
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const client=createClient(Deno.env.get('SUPABASE_URL')!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const encoder=new TextEncoder();
const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
const hashSubject=async(subject:string)=>Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(subject))),n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(accountHandler({
 registrationAllowed:async(email)=>{const {data,error}=await client.rpc('occ_registration_allowed',{p_email:email});return {data:data===true,error};},
 attempt:async(subject,max,seconds)=>{const {data,error}=await client.rpc('occ_account_attempt',{p_subject:subject,p_max:max,p_seconds:seconds});return {data:data===true,error};},
 consume:async(hash)=>{const {data,error}=await client.rpc('occ_consume_password_setup',{p_hash:hash});return {data,error};},
 create:async(email,password,name,background)=>{const {error}=await client.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{display_name:name,app:'oral-cancer-challenge',...background}});return {error};},
 updatePassword:async(id,password)=>{const {data,error}=await client.auth.admin.updateUserById(id,{password});return {data:data.user?{email:data.user.email}:null,error};},
},hashSubject));
