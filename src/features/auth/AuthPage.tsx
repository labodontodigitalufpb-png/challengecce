import { useState } from 'react';
import type { FormEvent } from 'react';
import { authRedirect, supabase } from '../../services/supabase';
import { useAuth } from './AuthProvider';
export function AuthPage(){
 const auth=useAuth();const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login');
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirmation,setConfirmation]=useState(''),[name,setName]=useState('');
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 const recovery=auth.recovery;
 const change=(next:typeof mode)=>{setMode(next);setMessage('');setError('');setPassword('');setConfirmation('');};
 const submit=async(event:FormEvent)=>{event.preventDefault();if(!supabase)return;setBusy(true);setError('');setMessage('');try{
  if((recovery||mode==='signup')&&password!==confirmation)throw new Error('As senhas precisam ser iguais.');
  if(recovery){const r=await supabase.auth.updateUser({password});if(r.error)throw r.error;auth.clearRecovery();setPassword('');setConfirmation('');setMessage('Senha atualizada. Você já pode acessar sua conta.');}
  else if(mode==='forgot'){const r=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:authRedirect()});if(r.error)throw r.error;setMessage('Se houver uma conta elegível para esse e-mail, você receberá um link para redefinir a senha. Abra o link neste navegador.');}
  else if(mode==='signup'){const r=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:authRedirect(),data:{display_name:name.trim(),app:'oral-cancer-challenge'}}});if(r.error)throw r.error;setMessage('Confira seu e-mail para confirmar o cadastro. Se a conta já existir, use a opção de entrar ou recuperar senha.');}
  else {const r=await supabase.auth.signInWithPassword({email:email.trim(),password});if(r.error)throw new Error('Não foi possível entrar. Verifique o e-mail, a senha e a confirmação do cadastro.');setPassword('');}
 }catch(e){setError(e instanceof Error?e.message:'Falha de conexão. Tente novamente.');}finally{setBusy(false);}};
 return <section className="page-section account-page"><div className="page-heading"><span className="eyebrow">SUA CONTA</span><h1>{recovery?'Criar nova senha':mode==='signup'?'Criar conta':mode==='forgot'?'Recuperar senha':'Acessar sua conta'}</h1><p>Participantes acompanham o próprio histórico. Professores autorizados gerenciam os casos e consultam o desempenho.</p></div>{!supabase&&<div className="notice warning">Contas ainda não configuradas neste ambiente. O treino local continua disponível.</div>}{auth.error&&<p role="alert" className="form-error">{auth.error}</p>}
 {auth.user&&!recovery?<div className="account-card"><h2>Você está conectado</h2><p>{auth.user.email}</p><p>Perfil: {auth.loading?'Verificando…':auth.teacher?'Professor':'Participante'}</p><button className="button secondary" disabled={busy} onClick={()=>{setBusy(true);void auth.signOut().catch(()=>setError('Não foi possível sair. Tente novamente.')).finally(()=>setBusy(false));}}>Sair da conta</button></div>:<form className="account-card form-grid" onSubmit={submit}>
 {mode==='signup'&&!recovery&&<label>Nome ou pseudônimo<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} autoComplete="nickname"/></label>}
 {!recovery&&<label>E-mail<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>}
 {(recovery||mode!=='forgot')&&<label>{recovery?'Nova senha':'Senha'}<input aria-label={recovery?'Nova senha':'Senha'} required type="password" minLength={recovery||mode==='signup'?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={recovery||mode==='signup'?'new-password':'current-password'}/>{(recovery||mode==='signup')&&<small>Use pelo menos 12 caracteres.</small>}</label>}
 {(recovery||mode==='signup')&&<label>Confirmar senha<input required type="password" minLength={12} value={confirmation} onChange={e=>setConfirmation(e.target.value)} autoComplete="new-password"/></label>}
 <button className="button primary" disabled={busy||!supabase}>{busy?'Aguarde…':recovery?'Salvar nova senha':mode==='signup'?'Cadastrar':mode==='forgot'?'Enviar link de recuperação':'Entrar'}</button>
 {!recovery&&<div className="auth-links">{mode!=='login'&&<button type="button" onClick={()=>change('login')}>Já tenho conta</button>}{mode!=='signup'&&<button type="button" onClick={()=>change('signup')}>Criar conta</button>}{mode!=='forgot'&&<button type="button" onClick={()=>change('forgot')}>Esqueci minha senha</button>}</div>}
 </form>}{message&&<p role="status" className="notice">{message}</p>}{error&&<p role="alert" className="form-error">{error}</p>}</section>;
}
