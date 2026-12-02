// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
const sql=readFileSync('scripts/reset-participants-20261126.sql','utf8');
async function fixture(){
 const db=new PGlite();
 await db.exec(`create schema auth;create schema storage;create schema occ_private;
 create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
 create table public.profiles(id uuid references auth.users on delete cascade);
 create table public.occ_profiles(id uuid references auth.users on delete cascade,created_at timestamptz);
 create table occ_private.teacher_emails(email text);
 create table public.occ_cases(id uuid primary key,created_by uuid references auth.users);
 create table public.occ_game_sessions(id uuid primary key,user_id uuid references auth.users);
 create table public.occ_game_questions(id uuid primary key,session_id uuid references public.occ_game_sessions);
 create table public.occ_game_answers(question_id uuid references public.occ_game_questions);
 create table auth.sessions(user_id uuid references auth.users);
 create table auth.refresh_tokens(user_id text);
 create table storage.objects(owner uuid,owner_id text);
 insert into auth.users select md5(i::text)::uuid,'student'||i||'@example.test','{"app":"oral-cancer-challenge"}' from generate_series(1,64) i;
 insert into public.occ_profiles select id,'2026-11-26T12:00:00Z' from auth.users;
 update public.occ_profiles set created_at='2026-11-26T14:00:00Z' where id=md5('64')::uuid;
 insert into auth.users values(md5('teacher')::uuid,'teacher@example.test','{}'),(md5('other-app')::uuid,'other@example.test','{}');
 insert into occ_private.teacher_emails values('teacher@example.test');
 insert into public.occ_profiles values(md5('teacher')::uuid,'2026-11-26T12:00:00Z');
 insert into public.profiles values(md5('other-app')::uuid);
 insert into public.occ_cases values(md5('case')::uuid,md5('teacher')::uuid);
 insert into public.occ_game_sessions values(md5('game')::uuid,md5('1')::uuid),(md5('teacher-game')::uuid,md5('teacher')::uuid);
 insert into public.occ_game_questions values(md5('question')::uuid,md5('game')::uuid);
 insert into public.occ_game_answers values(md5('question')::uuid);
 insert into auth.sessions values(md5('1')::uuid);insert into auth.refresh_tokens values(md5('1')::uuid::text);`);
 return db;
}
it('limpa apenas os 63 participantes antigos e históricos, preservando professor, casos, outro app e novos cadastros',async()=>{
 const db=await fixture();try{
 await db.exec(sql);
 const {rows}=await db.query('select * from occ_reset_summary');expect(rows[0]).toMatchObject({participants:63,games:1,teachers:1,clinical_cases:1,other_app_profiles:1});
 expect((await db.query('select * from auth.users')).rows).toHaveLength(3);
 expect((await db.query('select * from public.occ_game_sessions')).rows).toHaveLength(1);
 expect((await db.query('select * from public.occ_game_answers')).rows).toHaveLength(0);
 expect((await db.query('select * from auth.refresh_tokens')).rows).toHaveLength(0);
 }finally{await db.close();}
},30000);
it('aborta antes de apagar se houver vínculo com o outro aplicativo',async()=>{
 const db=await fixture();try{
 await db.exec("insert into public.profiles values(md5('1')::uuid)");
 await expect(db.exec(sql)).rejects.toThrow('Target has links outside participant data');
 await db.exec('rollback');expect((await db.query('select * from auth.users')).rows).toHaveLength(66);
 }finally{await db.close();}
},30000);
