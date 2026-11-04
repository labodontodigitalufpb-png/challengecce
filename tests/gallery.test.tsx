import { describe, expect, it } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClinicalGallery } from '../src/components/ClinicalGallery';
import { categories } from '../src/features/atlas/categories';
import { atlasImages } from '../src/features/atlas/images';

describe('Fotografias autorizadas do atlas',()=>{
 it('mapeia 23 fotografias com um exemplo A1 e sete exemplos A2',()=>{
  expect(atlasImages).toHaveLength(23);
  expect(new Set(atlasImages.map(i=>i.id)).size).toBe(23);
  expect(atlasImages.every(i=>i.educationalUseAuthorized)).toBe(true);
  expect(atlasImages.filter(i=>i.categoryId==='A2')).toHaveLength(7);
  expect(atlasImages.filter(i=>i.categoryId==='A1')).toHaveLength(1);
  for(const category of categories.filter(c=>c.group==='Atípico')) expect(atlasImages.some(i=>i.categoryId===category.id)).toBe(true);
 });
 it('navega entre fotografias, amplia, aplica zoom e fecha a galeria',async()=>{
  const user=userEvent.setup();render(<ClinicalGallery category={categories[1]}/>);
  expect(screen.getByText('1 / 7 fotografias')).toBeVisible();
  await user.click(screen.getByRole('button',{name:'Próxima fotografia de Convencional ulcerado infiltrativo'}));
  expect(screen.getByText('2 / 7 fotografias')).toBeVisible();
  await user.click(screen.getByRole('button',{name:/Ampliar fotografia/}));
  const dialog=screen.getByRole('dialog');
  expect(within(dialog).getByText(/DOCX-17/)).toBeVisible();
  const zoom=within(dialog).getByRole('button',{name:'Zoom 2×'});
  await user.click(zoom);expect(zoom).toHaveAttribute('aria-pressed','true');
  await user.click(within(dialog).getByRole('button',{name:'Próxima fotografia'}));
  expect(within(dialog).getByText(/DOCX-18/)).toBeVisible();
  expect(within(dialog).getByRole('button',{name:'Zoom 2×'})).toHaveAttribute('aria-pressed','false');
  await user.click(within(dialog).getByRole('button',{name:'Fechar ampliação'}));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
 });
 it('trata falha de carregamento com mensagem clara',()=>{
  render(<ClinicalGallery category={categories[2]}/>);
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByRole('status')).toHaveTextContent('Não foi possível carregar');
 });
});
