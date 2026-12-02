import type { ParticipantBackground } from '../../supabase/functions/_shared/participant-profile';
let setupToken: string | undefined;
export function passwordSetupToken() {
 if(setupToken!==undefined)return setupToken;
 const params=new URLSearchParams(window.location.hash.slice(1));
 setupToken=params.get('definir-senha')??'';
 if(params.has('definir-senha'))window.history.replaceState(null,'',`${window.location.pathname}${window.location.search}#conta`);
 return setupToken;
}
export function clearPasswordSetupToken(){setupToken='';}
async function accountRequest(body:Record<string,unknown>){
 const response=await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/occ-account`,{
  method:'POST',headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(body),referrerPolicy:'no-referrer',
 });
 const result=await response.json() as {email?:string;error?:string};
 if(!response.ok||!result.email)throw new Error(result.error||'Não foi possível concluir o acesso. Tente novamente.');
 return result.email;
}
export const registerAccount=(email:string,password:string,name:string,background:ParticipantBackground)=>accountRequest({action:'register',email,password,name,...background});
export const setPasswordFromLink=(token:string,password:string)=>accountRequest({action:'set-password',token,password});
