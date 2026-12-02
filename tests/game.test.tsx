import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { atlasImages } from '../src/features/atlas/images';
import { categories } from '../src/features/atlas/categories';
import { Challenge } from '../src/features/game/Challenge';
import { Results } from '../src/features/game/Results';
import { createQuestions, recordAnswer, summarize } from '../src/features/game/engine';

describe('Desafio com fotografias clínicas',()=>{
 it('sorteia vinte casos únicos e equilibra as nove categorias disponíveis',()=>{
  for(let run=0;run<100;run++){
   const questions=createQuestions();
   expect(questions).toHaveLength(20);
   expect(new Set(questions.map(q=>q.caseId)).size).toBe(20);
   expect(new Set(questions.map(q=>q.image.src)).size).toBe(20);
   expect(new Set(questions.map(q=>q.image.categoryId)).size).toBe(9);
   for(const q of questions){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(id=>id===q.image.categoryId)).toHaveLength(1);}
  }
 });
 it('não repete casos com fotos diferentes, exclui não autorizados e bloqueia banco insuficiente',()=>{
  const shared=Object.fromEntries(atlasImages.map(i=>[i.id,'MESMO-CASO']));
  expect(()=>createQuestions(atlasImages,10,Math.random,shared)).toThrow('Casos insuficientes');
  expect(()=>createQuestions(atlasImages.slice(0,9))).toThrow('Casos insuficientes');
  expect(()=>createQuestions(atlasImages.map(i=>({...i,educationalUseAuthorized:false})))).toThrow('Casos insuficientes');
  const partial=Object.fromEntries(atlasImages.map(i=>[i.id,i.id==='DOCX-02'?'DOCX-01':i.id]));
  const questions=createQuestions(atlasImages,10,Math.random,partial);
  expect(questions.filter(q=>['DOCX-01','DOCX-02'].includes(q.image.id)).length).toBeLessThanOrEqual(1);
 });
 it('valida alternativas e calcula pontos sem influência do tempo',()=>{
  const q=createQuestions()[0];const right=recordAnswer(q,q.image.categoryId,5000);
  const wrong=recordAnswer(q,q.options.find(id=>id!==q.image.categoryId)!,1000);
  expect(summarize([right,wrong])).toEqual({score:100,correct:1,wrong:1,percentage:50,averageMs:3000});
  const invalid=categories.find(c=>!q.options.includes(c.id))!.id;
  expect(()=>recordAnswer(q,invalid,0)).toThrow('Alternativa inválida');
  expect(summarize([]).percentage).toBe(0);
 });
 it('exibe fotografias sem gabarito visível antes da confirmação e conclui vinte questões',async()=>{
  const user=userEvent.setup(),onComplete=vi.fn();render(<Challenge onComplete={onComplete}/>);
  const photos=new Set<string>();
  for(let i=0;i<20;i++){
   expect(screen.getByText(`Questão ${i+1} de 20`)).toBeVisible();
   const photo=screen.getByRole('img');expect(photo).toHaveAttribute('alt','Fotografia clínica da questão');
   photos.add(photo.getAttribute('src')!);
   expect(screen.queryByRole('status')).not.toBeInTheDocument();
   expect(document.querySelector('figcaption')).toBeNull();
   expect(screen.getByRole('button',{name:/Confirmar resposta/})).toBeDisabled();
   const image=atlasImages.find(image=>image.src===photo.getAttribute('src'))!;
   const correctName=categories.find(c=>c.id===image.categoryId)!.name;
   await user.click(screen.getByRole('button',{name:new RegExp(correctName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))}));
   await user.click(screen.getByRole('button',{name:/Confirmar resposta/}));
   expect(screen.getByRole('status')).toHaveTextContent('Você acertou! +100 pontos');
   expect(document.querySelector('figcaption')).toHaveTextContent(`${image.categoryId} — ${correctName}`);
   expect(screen.getByRole('button',{name:new RegExp(correctName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))})).toBeDisabled();
   await user.click(screen.getByRole('button',{name:i===19?'Ver resultado':'Próxima questão'}));
  }
  expect(photos.size).toBe(20);expect(onComplete).toHaveBeenCalledTimes(1);
  const result=onComplete.mock.calls[0][0];expect(summarize(result.answers).score).toBe(2000);
 });
 it('mantém a legenda oculta na ampliação antes de confirmar e a revela depois',async()=>{
  const user=userEvent.setup();render(<Challenge onComplete={()=>{}}/>);
  await user.click(screen.getByRole('button',{name:'Ampliar fotografia da questão'}));
  expect(within(screen.getByRole('dialog')).getByText('Observe a morfologia da lesão')).toBeVisible();
  await user.click(screen.getByRole('button',{name:'Fechar ampliação'}));
  await user.click(document.querySelector<HTMLButtonElement>('.answers button')!);
  await user.click(screen.getByRole('button',{name:/Confirmar resposta/}));
  const caption=document.querySelector('figcaption')!.textContent!;
  await user.click(screen.getByRole('button',{name:'Ampliar fotografia da questão'}));
  expect(within(screen.getByRole('dialog')).getByText(caption)).toBeVisible();
 });
 it('resultados mostram não avaliado e revisam a imagem e a resposta errada',async()=>{
  const user=userEvent.setup(),q=createQuestions()[0];
  const wrong=recordAnswer(q,q.options.find(id=>id!==q.image.categoryId)!,1000);
  render(<Results result={{answers:[wrong],startedAt:0,finishedAt:2000}} onReplay={()=>{}} onStudy={()=>{}}/>);
  expect(screen.getAllByText('Não avaliado').length).toBeGreaterThan(0);
  await user.click(screen.getByRole('button',{name:'Revisar meus erros'}));
  const review=screen.getByRole('article');expect(within(review).getByRole('img')).toHaveAttribute('src',q.image.src);
  expect(review.querySelector('figcaption')).toHaveTextContent(`${q.image.categoryId} — ${categories.find(c=>c.id===q.image.categoryId)!.name}`);
  expect(review).toHaveTextContent('Sua resposta:');expect(review).toHaveTextContent('Padrão correto:');
 });
});
