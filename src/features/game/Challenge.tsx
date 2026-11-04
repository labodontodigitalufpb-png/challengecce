import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, XCircle } from 'lucide-react';
import { categories } from '../atlas/categories';
import { createQuestions, recordAnswer } from './engine';
import type { GameAnswer, GameResult } from './engine';
import type { CategoryId } from '../../types';
import { useCatalog } from '../atlas/CatalogProvider';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../../services/supabase';
import { startCloudGame, answerCloud } from '../../services/clinical';
import type { GameQuestion } from './engine';
import { QuestionPhoto } from './QuestionPhoto';
export function Challenge({onComplete}:{onComplete:(result:GameResult)=>void}) {
 const auth=useAuth();
 const catalog=useCatalog();
 const cloud=!!supabase&&!!auth.user;
 const [setup,setSetup]=useState<{questions:GameQuestion[];error:string|null}>(()=>{if(cloud)return {questions:[],error:null};try{return {questions:createQuestions(catalog.images),error:null};}catch(error){return {questions:[],error:(error as Error).message};}});
 const [busy,setBusy]=useState(false),[saveError,setSaveError]=useState('');
 const starting=useRef<Promise<GameQuestion[]>|null>(null);
 useEffect(()=>{if(!cloud)return;let cancelled=false;starting.current??=startCloudGame();void starting.current.then(questions=>{if(!cancelled){setSetup({questions,error:null});startedAt.current=Date.now();questionAt.current=performance.now();}}).catch(error=>{if(!cancelled)setSetup({questions:[],error:error.message||'Não foi possível carregar os casos.'});});return()=>{cancelled=true;};},[cloud]);
 const [index,setIndex]=useState(0),[selected,setSelected]=useState<CategoryId|null>(null),[answers,setAnswers]=useState<GameAnswer[]>([]),[failed,setFailed]=useState(false);
 const startedAt=useRef(Date.now()),questionAt=useRef(performance.now());
 const locked=useRef(false);
 const heading=useRef<HTMLHeadingElement>(null);
 if(setup.error)return <section className="page-section narrow"><h1>Desafio indisponível</h1><p role="alert">{setup.error}</p></section>;
 if(!setup.questions.length)return <section className="page-section narrow"><p role="status">Carregando os casos…</p></section>;
 const question=setup.questions[index];
 const answer=answers[index];
 const category=categories.find(c=>c.id===question.image.categoryId)!;
 const confirm=async()=>{if(!selected||locked.current||failed)return;locked.current=true;setBusy(true);setSaveError('');try{const elapsed=performance.now()-questionAt.current;const answer=cloud?await answerCloud(question,selected,elapsed):recordAnswer(question,selected,elapsed);setSelected(answer.selected);setAnswers(previous=>[...previous,answer]);}catch(error){locked.current=false;setSaveError(error instanceof Error?error.message:'Não foi possível registrar sua resposta. Tente novamente.');}finally{setBusy(false);}};
 const next=()=>{
  if(!answer)return;
  if(index===setup.questions.length-1){onComplete({answers,startedAt:startedAt.current,finishedAt:Date.now()});return;}
  locked.current=false;setIndex(index+1);setSelected(null);setFailed(false);questionAt.current=performance.now();heading.current?.focus();
 };
 return <section className="page-section narrow"><div className="page-heading"><span className="eyebrow">DESAFIO MORFOLÓGICO</span><h1>Reconheça o padrão.</h1><p>Dez fotografias, dez casos distintos. Observe a lesão e escolha o padrão predominante.</p></div><div className="notice"><span>{cloud?'Partida vinculada à sua conta. As respostas são validadas e registradas no servidor.':'Treino demonstrativo local como visitante. Para usar os casos do professor e salvar o desempenho, entre na sua conta.'}</span></div>
 <div className="game-layout"><section className="question-panel"><div className="question-top"><span>Questão {index+1} de {setup.questions.length}</span><span>{answers.filter(a=>a.correct).length*100} pontos</span></div><div className="progress-track" role="progressbar" aria-label="Questões respondidas" aria-valuemin={0} aria-valuemax={setup.questions.length} aria-valuenow={answers.length}><span style={{width:`${answers.length/setup.questions.length*100}%`}}/></div><QuestionPhoto key={question.image.id} src={question.image.src} caption={answer ? `${category.id} — ${category.name}` : undefined} onFailure={()=>setFailed(true)}/><p className="photo-source">Fotografia clínica fornecida para uso educacional. Sem alterações de cor ou morfologia.</p></section>
 <section className="answer-panel"><span className="eyebrow">OBSERVE ANTES DE RESPONDER</span><h2 ref={heading} tabIndex={-1}>Qual é o padrão morfológico predominante desta lesão?</h2><p className="muted">Selecione uma alternativa e confirme. O tempo não altera a pontuação.</p>{saveError&&<p role="alert" className="form-error">{saveError}</p>}<div className="answers">{question.options.map((id,i)=><button key={id} className={`answer ${selected===id?'chosen':''} ${answer&&id===category.id?'correct':''} ${answer&&selected===id&&!answer.correct?'incorrect':''}`} disabled={!!answer||failed||busy} aria-pressed={selected===id} onClick={()=>setSelected(id)}><span className="answer-letter">{'ABCD'[i]}</span>{categories.find(c=>c.id===id)!.name}{answer&&id===category.id&&<Check size={19}/>}</button>)}</div>
 {!answer?<button className="button primary full" disabled={!selected||failed||busy} onClick={()=>void confirm()}>{busy?'Registrando…':'Confirmar resposta'} <ArrowRight size={18}/></button>:<><div role="status" className={`feedback ${answer.correct?'success':'error'}`}>{answer.correct?<CheckCircle2 size={23}/>:<XCircle size={23}/>}<div><strong>{answer.correct?'Você acertou! +100 pontos':'Vamos observar novamente.'}</strong><p>Padrão correto: <b>{category.name}</b>.</p><p>{category.description}</p><p><b>O que observar:</b> {category.features}</p><p>Resposta em {(answer.elapsedMs/1000).toFixed(1)} s.</p></div></div><button className="button primary full" onClick={next}>{index===setup.questions.length-1?'Ver resultado':'Próxima questão'} <ArrowRight size={18}/></button></>}
 </section></div></section>;
}
