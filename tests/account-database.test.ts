// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, expect, it } from 'vitest';
let db:PGlite;
beforeAll(async()=>{
 db=new PGlite();await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema occ_private;create table auth.users(id uuid primary key);create table occ_private.teacher_emails(email text primary key);insert into auth.users values('10000000-0000-0000-0000-000000000001');`);
 await db.exec(readFileSync('supabase/migrations/20261107013843_occ_simple_accounts.sql','utf8'));
},30000);
afterAll(async()=>db.close());
it('nega leitura e execução das operações administrativas a visitantes e participantes',async()=>{
 for(const role of ['anon','authenticated']){
  await db.exec(`set role ${role}`);
  await expect(db.exec('select * from occ_private.password_setups')).rejects.toThrow();
  await expect(db.exec(`select public.occ_account_attempt(repeat('a',64),3,3600)`)).rejects.toThrow();
  await expect(db.exec(`select public.occ_consume_password_setup(repeat('a',64))`)).rejects.toThrow();
  await expect(db.exec("select public.occ_registration_allowed('teacher@example.test')")).rejects.toThrow();
  await db.exec('reset role');
 }
});
it('limita as tentativas atomicamente e permite recomeçar depois da janela',async()=>{
 await db.exec('set role service_role');
 const results=await Promise.all(Array.from({length:8},()=>db.query<{allowed:boolean}>(`select public.occ_account_attempt(repeat('b',64),3,3600) as allowed`)));
 expect(results.filter(r=>r.rows[0].allowed)).toHaveLength(3);
 await db.exec(`update occ_private.auth_limits set started_at=now()-interval '2 hours'`);
 expect((await db.query<{allowed:boolean}>(`select public.occ_account_attempt(repeat('b',64),3,3600) as allowed`)).rows[0].allowed).toBe(true);
 await db.exec('reset role');
});
it('consome token uma vez e rejeita token expirado',async()=>{
 await db.exec(`insert into occ_private.password_setups(token_hash,user_id,expires_at) values(repeat('c',64),'10000000-0000-0000-0000-000000000001',now()+interval '1 hour'),(repeat('d',64),'10000000-0000-0000-0000-000000000001',now()-interval '1 hour');set role service_role;`);
 const consume=async(token:string)=>(await db.query<{id:string|null}>(`select public.occ_consume_password_setup(repeat('${token}',64)) as id`)).rows[0].id;
 expect(await consume('c')).toBe('10000000-0000-0000-0000-000000000001');expect(await consume('c')).toBeNull();expect(await consume('d')).toBeNull();await db.exec('reset role');
});

it('reserva e-mails de professores para ativação individual',async()=>{
 await db.exec("insert into occ_private.teacher_emails values('teacher@example.test');set role service_role");
 expect((await db.query<{allowed:boolean}>("select public.occ_registration_allowed('Teacher@example.test') as allowed")).rows[0].allowed).toBe(false);
 expect((await db.query<{allowed:boolean}>("select public.occ_registration_allowed('student@example.test') as allowed")).rows[0].allowed).toBe(true);await db.exec('reset role');
});
