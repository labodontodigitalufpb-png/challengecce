import type { ParticipantRegion, ParticipantSex, ProfessionalCategory, ProfessionalExperience } from '../../supabase/functions/_shared/participant-profile';
import { requireSupabase } from './supabase';
import type { CategoryId } from '../types';
import { atlasImages } from '../features/atlas/images';
import type { AtlasImage } from '../features/atlas/images';
import type { GameQuestion } from '../features/game/engine';
export interface ClinicalCase { id:string;training_only?:boolean;code:string;category_id:CategoryId;description:string;justification:string;histopathology:string;histopath_confirmed:boolean;source:string;credit:string;educational_authorized:boolean;image_path:string;distractors:CategoryId[];published:boolean;archived:boolean;answer_version:number;created_at:string }
export async function signedImage(path:string){const {data,error}=await requireSupabase().storage.from('occ-clinical').createSignedUrl(path,3600);if(error)throw error;return data.signedUrl;}
export async function listCases(){const {data,error}=await requireSupabase().from('occ_cases').select('*').order('created_at',{ascending:false});if(error)throw error;return data as ClinicalCase[];}
export async function caseToImage(c:ClinicalCase):Promise<AtlasImage>{const local=c.training_only?atlasImages.find(image=>image.id===c.code&&image.src===c.image_path):undefined;if(c.training_only&&!local)throw new Error('Fotografia de treino indisponível.');return {id:c.id,categoryId:c.category_id,src:local?.src??await signedImage(c.image_path),source:c.source,credit:c.credit,educationalUseAuthorized:c.educational_authorized};}
export async function startCloudGame(){
 const client=requireSupabase();const {data,error}=await client.rpc('occ_start_game');if(error)throw error;
 const payload=data as {session_id:string;questions:{id:string;case:ClinicalCase;options:CategoryId[]}[]};
 const questions=await Promise.all(payload.questions.map(async q=>({image:await caseToImage(q.case),caseId:q.case.id,options:q.options,answerVersion:q.case.answer_version,remoteId:q.id} satisfies GameQuestion)));
 return questions;
}
export async function answerCloud(question:GameQuestion,selected:CategoryId,elapsedMs:number){
 const {data,error}=await requireSupabase().rpc('occ_answer_question',{p_question:question.remoteId,p_selected:selected,p_elapsed:Math.min(86400000,Math.max(0,Math.round(elapsedMs)))});if(error)throw error;
 return {question,selected:data.selected as CategoryId,correct:data.correct as boolean,elapsedMs:data.elapsed_ms as number};
}
export async function listPerformance(){
 const client=requireSupabase();const [sessions,questions,answers,profiles]=await Promise.all([
  client.from('occ_game_sessions').select('*').order('started_at',{ascending:false}).limit(500),
  client.from('occ_game_questions').select('*').limit(5000),client.from('occ_game_answers').select('*').limit(5000),client.from('occ_profiles').select('id,display_name,sex,region,professional_categories,professional_experience'),
 ]);for(const r of [sessions,questions,answers,profiles])if(r.error)throw r.error;
 return {sessions:sessions.data as {id:string;user_id:string;started_at:string;finished_at:string|null}[],questions:questions.data as {id:string;session_id:string;snapshot:ClinicalCase}[],answers:answers.data as {question_id:string;selected:CategoryId;correct:boolean;elapsed_ms:number}[],profiles:profiles.data as {id:string;display_name:string;sex:ParticipantSex|null;region:ParticipantRegion|null;professional_categories:ProfessionalCategory[];professional_experience:ProfessionalExperience|null}[]};
}
export async function uploadCase(file:File,input:Omit<ClinicalCase,'id'|'created_at'|'answer_version'|'image_path'>,userId:string){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024||file.size===0)throw new Error('Use JPG, PNG ou WebP de até 25 MB.');
 const signature=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const valid=file.type==='image/jpeg'?signature[0]===255&&signature[1]===216&&signature[2]===255:file.type==='image/png'?signature.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':String.fromCharCode(...signature.slice(0,4))==='RIFF'&&String.fromCharCode(...signature.slice(8,12))==='WEBP';
 if(!valid)throw new Error('O conteúdo do arquivo não corresponde ao formato indicado.');
 const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
 const path=`${userId}/${crypto.randomUUID()}.${ext}`,client=requireSupabase();
 const upload=await client.storage.from('occ-clinical').upload(path,file,{contentType:file.type,upsert:false});if(upload.error)throw upload.error;
 const {error}=await client.from('occ_cases').insert({...input,image_path:path,created_by:userId});if(error){await client.storage.from('occ-clinical').remove([path]);throw error;}
}
export async function setCaseStatus(id:string,change:{archived?:boolean;published?:boolean}){const {data,error}=await requireSupabase().from('occ_cases').update(change).eq('id',id).select('id');if(error)throw error;if(!data?.length)throw new Error('Caso não alterado. Verifique sua permissão.');}
