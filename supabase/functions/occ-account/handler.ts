import { validRegion, validSex, validBackground, type ParticipantBackground } from '../_shared/participant-profile.ts';
interface Result<T> { data:T; error:unknown }
export interface AccountAdmin {
 registrationAllowed:(email:string)=>Promise<Result<boolean>>;
 attempt:(subject:string,max:number,seconds:number)=>Promise<Result<boolean>>;
 consume:(hash:string)=>Promise<Result<string|null>>;
 create:(email:string,password:string,name:string,background:ParticipantBackground)=>Promise<{error:unknown}>;
 updatePassword:(id:string,password:string)=>Promise<Result<{email?:string}|null>>;
}
const origins=new Set(['https://challengecce.vercel.app','http://127.0.0.1:5173','http://localhost:5173']);
const hex=(buffer:ArrayBuffer)=>Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
export async function hashToken(token:string){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));}
export function accountHandler(admin:AccountAdmin,hashSubject:(subject:string)=>Promise<string>){
 return async(req:Request):Promise<Response>=>{
  const origin=req.headers.get('origin')??'';
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':origins.has(origin)?origin:'https://challengecce.vercel.app','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'};
  const reply=(status:number,error?:string,email?:string)=>new Response(JSON.stringify(error?{error}:{ok:true,...(email?{email}:{})}),{status,headers});
  if(origin&&!origins.has(origin))return reply(403,'Origem não permitida.');
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return reply(405,'Método não permitido.');
  try {
   const raw=await req.text();if(raw.length>4096)return reply(413,'Dados inválidos.');
   let body:Record<string,unknown>;try{const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error();body=parsed;}catch{return reply(400,'Dados inválidos.');}
   const {action,password}=body;
   if(action!=='register'&&action!=='set-password')return reply(400,'Operação inválida.');
   if(typeof password!=='string'||password.length<12||password.length>128)return reply(400,'Use uma senha entre 12 e 128 caracteres.');
   const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
   const name=typeof body.name==='string'?body.name.trim():'';
   const token=typeof body.token==='string'?body.token:'';
   if(action==='register'&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||name.length<1||name.length>100))return reply(400,'Informe nome, e-mail e senha válidos.');
   if(action==='register'&&!validBackground(body.professional_categories,body.professional_experience))return reply(400,'Selecione sua formação e sua experiência profissional.');
   if(action==='register'&&body.region!==undefined&&!validRegion(body.region))return reply(400,'Selecione sua região.');
   if(action==='register'&&body.sex!==undefined&&!validSex(body.sex))return reply(400,'Selecione seu sexo.');
   if(action==='set-password'&&!/^[a-f0-9]{64}$/.test(token))return reply(400,'Link inválido ou expirado. Solicite um novo link ao responsável.');
   // Last forwarded address is the peer recorded by the gateway; missing addresses share a limit.
   const ip=req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'unknown';
   const limit=async(subject:string,max:number,seconds:number)=>{const result=await admin.attempt(await hashSubject(subject),max,seconds);if(result.error)throw Error('rate-limit');return result.data===true;};
   if(!await limit(`ip:${ip}`,20,3600)||!await limit(`${action}:${action==='register'?email:token}`,5,3600))return reply(429,'Muitas tentativas. Aguarde uma hora e tente novamente.');
   if(action==='register'){
    if(!await limit('registration-total',100,86400))return reply(429,'Limite diário de cadastros atingido. Tente amanhã.');
    const allowed=await admin.registrationAllowed(email);
    if(allowed.error)throw Error('registration-check');
    if(!allowed.data)return reply(409,'Este e-mail tem acesso reservado. Use Entrar ou solicite um link individual ao responsável.');
    const result=await admin.create(email,password,name,{...(body.region!==undefined?{region:body.region}:{}),...(body.sex!==undefined?{sex:body.sex}:{}),professional_categories:body.professional_categories,professional_experience:body.professional_experience} as ParticipantBackground);
    if(result.error)return reply(409,'Não foi possível criar a conta. Se já tem cadastro, use Entrar com sua senha anterior.');
    return reply(200,undefined,email);
   }
   const consumed=await admin.consume(await hashToken(token));
   if(consumed.error)throw Error('consume');
   if(!consumed.data)return reply(400,'Link inválido ou expirado. Solicite um novo link ao responsável.');
   // Identity comes only from the server-issued, single-use token, never from request email/user ID.
   const updated=await admin.updatePassword(consumed.data,password);
   if(updated.error||!updated.data?.email)return reply(503,'Não foi possível atualizar a senha. Solicite um novo link ao responsável.');
   return reply(200,undefined,updated.data.email);
  }catch{return reply(503,'Serviço de contas indisponível. Tente novamente mais tarde.');}
 };
}
