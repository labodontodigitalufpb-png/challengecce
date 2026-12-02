// @vitest-environment node
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { accountHandler, hashToken, type AccountAdmin } from '../supabase/functions/occ-account/handler';
const background={professional_categories:['undergraduate'],professional_experience:'none'};
const token='a'.repeat(64),password='nova-senha-forte-123';
let admin: { [K in keyof AccountAdmin]: Mock<AccountAdmin[K]> };
beforeEach(()=>{admin={registrationAllowed:vi.fn().mockResolvedValue({data:true,error:null}),attempt:vi.fn().mockResolvedValue({data:true,error:null}),consume:vi.fn().mockResolvedValue({data:'server-user-id',error:null}),create:vi.fn().mockResolvedValue({error:null}),updatePassword:vi.fn().mockResolvedValue({data:{email:'teacher@example.test'},error:null})};});
const request=(body:unknown,origin='https://challengecce.vercel.app')=>new Request('https://example.test/occ-account',{method:'POST',headers:{origin,'content-type':'application/json','x-forwarded-for':'127.0.0.1'},body:JSON.stringify(body)});
const run=(body:unknown,origin?:string)=>accountHandler(admin,hashToken)(request(body,origin));
describe('Cadastro imediato e senha individual',()=>{
 it('cria conta sem enviar e-mail e ignora campos de privilégio recebidos',async()=>{
  const response=await run({action:'register',...background,email:' Student@example.test ',password,name:'Estudante',role:'teacher'});
  expect(response.status).toBe(200);expect(admin.create).toHaveBeenCalledWith('student@example.test',password,'Estudante',background);expect(admin.updatePassword).not.toHaveBeenCalled();
 });
 it('protege e-mails reservados ao professor do cadastro público sem confirmação',async()=>{
  admin.registrationAllowed.mockResolvedValue({data:false,error:null});
  expect((await run({action:'register',...background,email:'teacher@example.test',password,name:'Professor'})).status).toBe(409);expect(admin.create).not.toHaveBeenCalled();
 });
 it('não altera contas existentes se houver novo cadastro com o mesmo e-mail',async()=>{
  admin.create.mockResolvedValue({error:new Error('already exists')});
  const response=await run({action:'register',...background,email:'student@example.test',password,name:'Estudante'});
  expect(response.status).toBe(409);expect(admin.updatePassword).not.toHaveBeenCalled();
 });
 it('altera somente a conta vinculada ao hash do token, ignorando e-mail e ID recebidos',async()=>{
  const response=await run({action:'set-password',token,password,email:'victim@example.test',user_id:'another'});
  expect(response.status).toBe(200);expect(admin.consume).toHaveBeenCalledWith(await hashToken(token));expect(admin.updatePassword).toHaveBeenCalledWith('server-user-id',password);
 });
 it('não troca senha com token ausente, inválido, expirado ou já usado',async()=>{
  for(const supplied of ['', 'short']){expect((await run({action:'set-password',token:supplied,password})).status).toBe(400);}
  admin.consume.mockResolvedValue({data:null,error:null});expect((await run({action:'set-password',token,password})).status).toBe(400);expect(admin.updatePassword).not.toHaveBeenCalled();
 });
 it('bloqueia abuso e falha fechada se não conseguir verificar o limite',async()=>{
  admin.attempt.mockResolvedValue({data:false,error:null});expect((await run({action:'set-password',token,password})).status).toBe(429);
  admin.attempt.mockResolvedValue({data:false,error:new Error('offline')});expect((await run({action:'set-password',token,password})).status).toBe(503);expect(admin.updatePassword).not.toHaveBeenCalled();
 });
 it('rejeita origem externa, dados inválidos e senha curta',async()=>{
  expect((await run({action:'set-password',token,password},'https://other.test')).status).toBe(403);
  expect((await run({action:'register',...background,email:'invalid',name:'X',password})).status).toBe(400);
  expect((await run({action:'set-password',token,password:'short'})).status).toBe(400);expect(admin.create).not.toHaveBeenCalled();expect(admin.updatePassword).not.toHaveBeenCalled();
 });
});

it('rejeita formação ausente, desconhecida ou repetida e experiência inválida',async()=>{
 for(const fields of [{},{professional_categories:[],professional_experience:'none'},{professional_categories:['teacher'],professional_experience:'none'},{professional_categories:['undergraduate','undergraduate'],professional_experience:'none'},{professional_categories:['undergraduate'],professional_experience:'invalid'}]){
  expect((await run({action:'register',email:'student@example.test',password,name:'Estudante',...fields})).status).toBe(400);
 }
 expect(admin.create).not.toHaveBeenCalled();
});
it('aceita várias formações e não usa formação como permissão de professor',async()=>{
 const fields={professional_categories:['oral_diagnosis_specialist','other_specialist'],professional_experience:'11_to_20'};
 expect((await run({action:'register',email:'student@example.test',password,name:'Estudante',role:'teacher',...fields})).status).toBe(200);
 expect(admin.create).toHaveBeenCalledWith('student@example.test',password,'Estudante',fields);
});
it('aceita as novas profissões, inclusive mais de quatro marcações no mesmo cadastro',async()=>{
 const fields={professional_categories:['undergraduate','medical_undergraduate','oral_health_technician','physician','head_neck_surgeon','otolaryngologist'],professional_experience:'none'};
 expect((await run({action:'register',email:'student@example.test',password,name:'Participante',...fields})).status).toBe(200);
 expect(admin.create).toHaveBeenCalledWith('student@example.test',password,'Participante',fields);
});

it('valida sexo e aceita ainda graduando sem conceder privilégios',async()=>{
 const fields={...background,professional_experience:'undergraduate',sex:'other'};
 expect((await run({action:'register',...fields,email:'student@example.test',password,name:'Estudante'})).status).toBe(200);
 expect(admin.create).toHaveBeenCalledWith('student@example.test',password,'Estudante',fields);
 admin.create.mockClear();
 for(const sex of ['invalid',['male','female'],null]){
  expect((await run({action:'register',...fields,sex,email:'student@example.test',password,name:'Estudante'})).status).toBe(400);
 }
 expect(admin.create).not.toHaveBeenCalled();
});

it('valida a região e encaminha as cinco opções para o perfil',async()=>{
 for(const region of ['brazil','latin_america_except_brazil','north_america','asia','oceania']){
  admin.attempt.mockResolvedValue({data:true,error:null});
  const fields={...background,region};
  expect((await run({action:'register',...fields,email:'region@example.test',password,name:'Participante'})).status).toBe(200);
  expect(admin.create).toHaveBeenLastCalledWith('region@example.test',password,'Participante',fields);
 }
 admin.create.mockClear();
 for(const region of ['invalid',null,['brazil','asia']]){
  expect((await run({action:'register',...background,region,email:'region@example.test',password,name:'Participante'})).status).toBe(400);
 }
 expect(admin.create).not.toHaveBeenCalled();
});
