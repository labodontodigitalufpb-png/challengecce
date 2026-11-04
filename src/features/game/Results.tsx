import { useState } from 'react';
import { BookOpen, Trophy } from 'lucide-react';
import { categories } from '../atlas/categories';
import { summarize } from './engine';
import type { GameResult } from './engine';
import { QuestionPhoto } from './QuestionPhoto';
const name=(id:string)=>categories.find(c=>c.id===id)!.name;
const seconds=(ms:number)=>`${(ms/1000).toFixed(1)} s`;
export function Results({result,onReplay,onStudy}:{result:GameResult;onReplay:()=>void;onStudy:()=>void}) {
 const [review,setReview]=useState(false);
 const stats=summarize(result.answers);
 const errors=result.answers.filter(a=>!a.correct);
 return <section className="page-section narrow"><div className="result-hero"><span className="large-icon"><Trophy size={34}/></span><span className="eyebrow">DESAFIO CONCLUÍDO</span><h1>Um olhar que continua aprendendo.</h1><p>Resultado do treino atual. As respostas permanecem apenas nesta sessão do navegador.</p></div><div className="result-metrics"><div><strong>{stats.score}</strong><span>pontos / {result.answers.length*100}</span></div><div><strong>{stats.percentage}%</strong><span>{stats.correct} acertos · {stats.wrong} erros</span></div><div><strong>{seconds(result.finishedAt-result.startedAt)}</strong><span>tempo total · média {seconds(stats.averageMs)} por resposta</span></div></div>
 <div className="result-detail"><h2>Desempenho por padrão</h2><div className="performance-table-wrap"><table className="performance-table"><thead><tr><th>Padrão</th><th>Acertos / questões</th><th>Desempenho</th></tr></thead><tbody>{categories.map(c=>{const answers=result.answers.filter(a=>a.question.image.categoryId===c.id);const s=summarize(answers);return <tr key={c.id}><th scope="row">{c.name}</th><td>{s.correct} / {answers.length}</td><td>{answers.length?`${s.percentage}%`:'Não avaliado'}</td></tr>;})}</tbody></table></div></div>
 <div className="group-results">{(['Convencional','Atípico'] as const).map(group=>{const answers=result.answers.filter(a=>categories.find(c=>c.id===a.question.image.categoryId)!.group===group);const s=summarize(answers);return <div key={group}><h2>{group==='Convencional'?'Apresentações convencionais':'Apresentações atípicas'}</h2><strong>{answers.length?`${s.percentage}%`:'Não avaliado'}</strong><p>{s.correct} acertos em {answers.length} questões</p></div>;})}</div>
 <div className="result-actions"><button className="button primary" onClick={onReplay}>Jogar novamente</button><button className="button secondary" aria-expanded={review} onClick={()=>setReview(!review)}>{review?'Ocultar revisão':'Revisar meus erros'}</button><button className="button secondary" onClick={onStudy}>Estudar os padrões <BookOpen size={18}/></button></div>
 {review&&<section className="review-section"><h2>Revisão dos erros</h2>{!errors.length?<p>Você acertou todas as questões desta partida.</p>:errors.map(answer=><article className="review-card" key={answer.question.caseId}><QuestionPhoto src={answer.question.image.src} caption={`${answer.question.image.categoryId} — ${name(answer.question.image.categoryId)}`}/><div><p>Sua resposta: <strong>{name(answer.selected)}</strong></p><p>Padrão correto: <strong>{name(answer.question.image.categoryId)}</strong></p><p>{categories.find(c=>c.id===answer.question.image.categoryId)!.description}</p><p className="muted">{answer.question.image.id} · Gabarito v{answer.question.answerVersion}</p></div></article>)}</section>}
 </section>;
}
