import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { atlasImages } from '../src/features/atlas/images';
import { localImagePaths } from '../src/features/atlas/local-assets.generated';
import { categories } from '../src/features/atlas/categories';

describe('Etapa 1 — interface educacional', () => {
 it('mantém exatamente dois padrões convencionais e sete atípicos, com códigos únicos',()=>{
  expect(categories).toHaveLength(9);
  expect(new Set(categories.map(c=>c.id)).size).toBe(9);
  expect(categories.filter(c=>c.group==='Convencional')).toHaveLength(2);
  expect(categories.filter(c=>c.group==='Atípico')).toHaveLength(7);
  expect(categories.map(c=>c.id)).toEqual(['A1','A2','B1','B2','B3','B4','B5','B6','B7']);
 });
 it('abre atlas com fotografias autorizadas e filtra padrões', async()=>{
  const user=userEvent.setup(); render(<App/>);
  await user.click(within(screen.getByRole('navigation')).getByRole('button',{name:'Aprender os padrões'}));
  expect(screen.getAllByRole('article')).toHaveLength(9);
  const availableCategories=new Set(atlasImages.filter(image=>localImagePaths.has(image.src)).map(image=>image.categoryId));
  expect(within(screen.getByRole('main')).queryAllByRole('img')).toHaveLength(availableCategories.size+(localImagePaths.size?1:0));
  expect(screen.queryAllByText('Exemplo clínico ainda não disponível')).toHaveLength(9-availableCategories.size);
  await user.click(screen.getByRole('button',{name:'Atípicos'}));
  expect(screen.getAllByRole('article')).toHaveLength(7);
  await user.type(screen.getByRole('searchbox'),'Nodular');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('heading',{name:'Nodular'})).toBeVisible();
  await user.clear(screen.getByRole('searchbox'));
  await user.type(screen.getByRole('searchbox'),'inexistente');
  expect(screen.getByText('Nenhum padrão encontrado')).toBeVisible();
 });
 it('apresenta estado de desempenho vazio e não expõe administração insegura',async()=>{
  const user=userEvent.setup(); render(<App/>);
  const nav=screen.getByRole('navigation');
  await user.click(within(nav).getByRole('button',{name:'Meu desempenho'}));
  expect(screen.getByText('Nenhuma partida concluída')).toBeVisible();
  await user.click(screen.getByRole('button',{name:'Área do professor'}));
  expect(screen.getByText('Entre com sua conta de professor')).toBeVisible();
  expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument();
 });
});
