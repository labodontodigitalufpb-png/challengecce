import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../../services/supabase';
interface AuthState {user:User|null;teacher:boolean;loading:boolean;recovery:boolean;error:string;clearRecovery:()=>void;signOut:()=>Promise<void>}
const Context=createContext<AuthState>({user:null,teacher:false,loading:false,recovery:false,error:'',clearRecovery:()=>{},signOut:async()=>{}});
export const useAuth=()=>useContext(Context);
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null),[teacher,setTeacher]=useState(false),[loading,setLoading]=useState(!!supabase),[recovery,setRecovery]=useState(false),[error,setError]=useState('');
 const generation=useRef(0);
 useEffect(()=>{
  if(!supabase)return;
  const client=supabase;
  const {data}=client.auth.onAuthStateChange((event,session)=>{
   const current=++generation.current;setUser(session?.user??null);setTeacher(false);setError('');setLoading(!!session);
   if(event==='PASSWORD_RECOVERY')setRecovery(true);
   if(!session){setLoading(false);return;}
   // Outside Auth callback's lock: database/network work never awaited in the callback.
   setTimeout(()=>{void (async()=>{try{const response=await client.rpc('occ_is_teacher');if(response.error)throw response.error;if(current===generation.current)setTeacher(response.data===true);}catch{if(current===generation.current)setError('Não foi possível verificar as permissões. Tente entrar novamente.');}finally{if(current===generation.current)setLoading(false);}})();},0);
  });
  return()=>{generation.current++;data.subscription.unsubscribe();};
 },[]);
 const signOut=async()=>{if(!supabase)return;const {error}=await supabase.auth.signOut();if(error)throw error;setRecovery(false);};
 return <Context.Provider value={{user,teacher,loading,recovery,error,clearRecovery:()=>setRecovery(false),signOut}}>{children}</Context.Provider>;
}
