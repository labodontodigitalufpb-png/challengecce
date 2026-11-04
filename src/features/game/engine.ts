import { categories } from '../atlas/categories';
import { atlasImages } from '../atlas/images';
import type { AtlasImage } from '../atlas/images';
import type { CategoryId } from '../../types';
export interface GameQuestion { image: AtlasImage; caseId: string; options: CategoryId[]; answerVersion: number; remoteId?: string }
export interface GameAnswer { question: GameQuestion; selected: CategoryId; correct: boolean; elapsedMs: number }
export interface GameResult { answers: GameAnswer[]; startedAt: number; finishedAt: number }
// Conjuntos propostos para revisão pelo administrador. O gabarito é sempre o rótulo fornecido pelo usuário.
export const distractors: Record<CategoryId, CategoryId[]> = {
 A1:['B3','B5','A2'], A2:['B2','B5','B7'], B1:['B4','B5','B6'], B2:['A2','B6','B3'],
 B3:['B4','B7','A1'], B4:['B1','B3','B7'], B5:['B1','B4','A1'], B6:['B1','B2','B4'], B7:['B4','B3','A2'],
};
export function shuffled<T>(values: readonly T[], random:()=>number = Math.random): T[] {
 const result=[...values]; for(let i=result.length-1;i>0;i--) {const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];} return result;
}
// Usuário confirmou que cada fotografia atual corresponde a um caso distinto.
// caseId precisa ser mantido separado da imagem ao adicionar fotografias do mesmo caso no futuro.
export const caseIds: Record<string,string> = Object.fromEntries(atlasImages.map(image=>[image.id,`CASE-${image.id}`]));
export function createQuestions(images: readonly AtlasImage[] = atlasImages, count=10, random:()=>number = Math.random, links:Record<string,string> = caseIds): GameQuestion[] {
 const seenCases=new Set<string>(), seenSources=new Set<string>();
 const eligible=shuffled(images.filter(image=>image.educationalUseAuthorized && links[image.id]),random).filter(image=>{
  if(seenCases.has(links[image.id])||seenSources.has(image.src)) return false;
  seenCases.add(links[image.id]);seenSources.add(image.src);return true;
 });
 if(eligible.length<count) throw new Error(`Casos insuficientes: ${eligible.length} disponíveis. São necessários ${count} casos distintos.`);
 const buckets=new Map(categories.map(category=>[category.id,shuffled(eligible.filter(image=>image.categoryId===category.id),random)]));
 const chosen:AtlasImage[]=[];
 while(chosen.length<count) {
  const available=shuffled([...buckets.keys()].filter(id=>buckets.get(id)!.length>0),random);
  for(const id of available) {chosen.push(buckets.get(id)!.pop()!);if(chosen.length===count)break;}
 }
 return shuffled(chosen,random).map(image=>({image,caseId:links[image.id],options:shuffled([image.categoryId,...distractors[image.categoryId]],random),answerVersion:1}));
}
export function recordAnswer(question:GameQuestion,selected:CategoryId,elapsedMs:number): GameAnswer {
 if(!question.options.includes(selected))throw new Error('Alternativa inválida.');
 return {question,selected,correct:selected===question.image.categoryId,elapsedMs:Math.max(0,elapsedMs)};
}
export function summarize(answers:readonly GameAnswer[]) {
 const correct=answers.filter(answer=>answer.correct).length;
 return {correct,wrong:answers.length-correct,score:correct*100,percentage:answers.length?Math.round(correct/answers.length*100):0,averageMs:answers.length?answers.reduce((sum,answer)=>sum+answer.elapsedMs,0)/answers.length:0};
}
