import { beforeEach, afterEach, expect, it } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { setLanguage, tr } from '../src/i18n';
import { categories } from '../src/features/atlas/categories';
import { atlasImages } from '../src/features/atlas/images';
beforeEach(()=>{const stored=new Map<string,string>();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)}});});
afterEach(()=>act(()=>setLanguage('pt')));
it('traduz o atlas e a área do professor e preserva a foto ao alternar idioma',async()=>{
 const user=userEvent.setup();render(<App/>);
 await user.click(within(screen.getByRole('navigation')).getByRole('button',{name:'Aprender os padrões'}));
 const gallery=screen.getByRole('region',{name:'Todas as fotografias'});
 await user.click(within(gallery).getByRole('button',{name:'Próxima fotografia de Todas as fotografias'}));
 const src=within(gallery).getByRole('img').getAttribute('src');
 await user.selectOptions(screen.getByRole('combobox',{name:'Language'}),'es');
 expect(document.documentElement.lang).toBe('es');expect(window.localStorage.getItem('occ-language')).toBe('es');
 expect(screen.getByRole('heading',{name:'Aprender los patrones'})).toBeVisible();
 expect(within(screen.getByRole('region',{name:'Todas las fotografías'})).getByRole('img')).toHaveAttribute('src',src);
 await user.type(screen.getByRole('searchbox',{name:'Buscar patrón'}),'pliegue');
 expect(screen.getAllByRole('article')).toHaveLength(1);
 expect(screen.getByRole('heading',{name:'Tipo pliegue'})).toBeVisible();
 await user.click(screen.getByRole('button',{name:'Área del profesor'}));
 expect(screen.getByText('Inicia sesión con tu cuenta de profesor')).toBeVisible();
 await user.click(screen.getByRole('button',{name:'Entrar o registrarse'}));
 expect(screen.getByLabelText('Correo electrónico')).toBeVisible();
 expect(screen.getByLabelText('Contraseña')).toBeVisible();
 await user.selectOptions(screen.getByRole('combobox',{name:'Language'}),'pt');
 expect(screen.getByLabelText('Senha')).toBeVisible();
});
it('traduz os textos clínicos dos nove padrões, créditos e mensagens dinâmicas',()=>{
 act(()=>setLanguage('es'));
 for(const category of categories){for(const field of ['description','features','comparison'] as const)expect(tr(category[field])).not.toBe(category[field]);}
 expect(tr(atlasImages[0].source)).not.toContain('fornecido');
 expect(tr('Casos insuficientes: 3 disponíveis. São necessários 10 casos distintos.')).toBe('Casos insuficientes: 3 disponibles. Se necesitan 10 casos distintos.');
 expect(tr('Questão 2 de 10')).toBe('Pregunta 2 de 10');
});
it('oferece inglês em todas as telas e preserva a fotografia ao trocar idioma',async()=>{
 const user=userEvent.setup();render(<App/>);
 await user.click(within(screen.getByRole('navigation')).getByRole('button',{name:'Aprender os padrões'}));
 const source=within(screen.getByRole('region',{name:'Todas as fotografias'})).getByRole('img').getAttribute('src');
 await user.selectOptions(screen.getByRole('combobox',{name:'Language'}),'en');
 expect(document.documentElement.lang).toBe('en');
 expect(window.localStorage.getItem('occ-language')).toBe('en');
 expect(screen.getByRole('heading',{name:'Learn the patterns'})).toBeVisible();
 expect(within(screen.getByRole('region',{name:'All photographs'})).getByRole('img')).toHaveAttribute('src',source);
 await user.type(screen.getByRole('searchbox',{name:'Search patterns'}),'verrucous');
 expect(screen.getAllByRole('article')).toHaveLength(1);
 await user.click(screen.getByRole('button',{name:'Teacher area'}));
 expect(screen.getByText('Sign in with your teacher account')).toBeVisible();
 await user.click(screen.getByRole('button',{name:'Sign in or register'}));
 expect(screen.getByLabelText('Password')).toBeVisible();
 await user.selectOptions(screen.getByRole('combobox',{name:'Language'}),'pt');
 expect(screen.getByLabelText('Senha')).toBeVisible();
});
it('traduz em inglês todo o catálogo espanhol, conteúdo clínico e mensagens compostas',async()=>{
 const english=(await import('../src/i18n/en.json')).default;
 const spanish=(await import('../src/i18n/es.json')).default;
 expect(Object.keys(english)).toEqual(expect.arrayContaining(Object.keys(spanish)));
 act(()=>setLanguage('en'));
 for(const category of categories){for(const field of ['description','features','comparison'] as const)expect(tr(category[field])).not.toBe(category[field]);}
 expect(tr('Questão 2 de 10')).toBe('Question 2 of 10');
 expect(tr('Casos insuficientes: 3 disponíveis. São necessários 10 casos distintos.')).toBe('Insufficient cases: 3 available. You need 10 distinct cases.');
});
