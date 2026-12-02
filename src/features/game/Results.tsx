import { tr } from '../../i18n';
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
 return <section className="page-section narrow"><div className="result-hero"><span className="large-icon"><Trophy size={34}/></span><span className="eyebrow">{tr("DESAFIO CONCLUÍDO")}</span><h1>{tr("Um olhar que continua aprendendo.")}</h1><p>{tr("Resultado do treino atual. As respostas permanecem apenas nesta sessão do navegador.")}</p></div><div className="result-metrics"><div><strong>{tr(stats.score)}</strong><span>{tr("pontos / ")}{tr(result.answers.length*100)}</span></div><div><strong>{tr(stats.percentage)}{tr("%")}</strong><span>{tr(stats.correct)}{tr(" acertos · ")}{tr(stats.wrong)}{tr(" erros")}</span></div><div><strong>{tr(seconds(result.finishedAt-result.startedAt))}</strong><span>{tr("tempo total · média ")}{tr(seconds(stats.averageMs))}{tr(" por resposta")}</span></div></div>
 <div className="result-detail"><h2>{tr("Desempenho por padrão")}</h2><div className="performance-table-wrap"><table className="performance-table"><thead><tr><th>{tr("Padrão")}</th><th>{tr("Acertos / questões")}</th><th>{tr("Desempenho")}</th></tr></thead><tbody>{tr(categories.map(c=>{const answers=result.answers.filter(a=>a.question.image.categoryId===c.id);const s=summarize(answers);return <tr key={c.id}><th scope="row">{tr(c.name)}</th><td>{tr(s.correct)}{tr(" / ")}{tr(answers.length)}</td><td>{tr(answers.length?`${s.percentage}%`:'Não avaliado')}</td></tr>;}))}</tbody></table></div></div>
 <div className="group-results">{tr((['Convencional','Atípico'] as const).map(group=>{const answers=result.answers.filter(a=>categories.find(c=>c.id===a.question.image.categoryId)!.group===group);const s=summarize(answers);return <div key={group}><h2>{tr(group==='Convencional'?'Apresentações convencionais':'Apresentações atípicas')}</h2><strong>{tr(answers.length?`${s.percentage}%`:'Não avaliado')}</strong><p>{tr(s.correct)}{tr(" acertos em ")}{tr(answers.length)}{tr(" questões")}</p></div>;}))}</div>
 <div className="result-actions"><button className="button primary" onClick={onReplay}>{tr("Jogar novamente")}</button><button className="button secondary" aria-expanded={review} onClick={()=>setReview(!review)}>{tr(review?'Ocultar revisão':'Revisar meus erros')}</button><button className="button secondary" onClick={onStudy}>{tr("Estudar os padrões ")}<BookOpen size={18}/></button></div>
 {tr(review&&<section className="review-section"><h2>{tr("Revisão dos erros")}</h2>{tr(!errors.length?<p>{tr("Você acertou todas as questões desta partida.")}</p>:errors.map(answer=><article className="review-card" key={answer.question.caseId}><QuestionPhoto src={answer.question.image.src} caption={tr(`${answer.question.image.categoryId} — ${name(answer.question.image.categoryId)}`)}/><div><p>{tr("Sua resposta: ")}<strong>{tr(name(answer.selected))}</strong></p><p>{tr("Padrão correto: ")}<strong>{tr(name(answer.question.image.categoryId))}</strong></p><p>{tr(categories.find(c=>c.id===answer.question.image.categoryId)!.description)}</p><p className="muted">{tr(answer.question.image.id)}{tr(" · Gabarito v")}{tr(answer.question.answerVersion)}</p></div></article>))}</section>)}
 </section>;
}
