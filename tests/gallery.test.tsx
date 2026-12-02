import { describe, expect, it } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClinicalGallery } from '../src/components/ClinicalGallery';
import { categories } from '../src/features/atlas/categories';
import { atlasImages } from '../src/features/atlas/images';

describe('Fotografias autorizadas do atlas',()=>{
 it('mapeia 113 fotografias com 11 exemplos A1 e 30 exemplos A2',()=>{
  expect(atlasImages).toHaveLength(113);
  expect(new Set(atlasImages.map(i=>i.id)).size).toBe(113);
  expect(atlasImages.every(i=>i.educationalUseAuthorized)).toBe(true);
  expect(atlasImages.filter(i=>i.categoryId==='A2')).toHaveLength(30);
  expect(atlasImages.filter(i=>i.categoryId==='A1')).toHaveLength(11);
  expect(atlasImages.filter(i=>i.categoryId==='B3')).toHaveLength(11);
  expect(atlasImages.filter(i=>i.categoryId==='B5')).toHaveLength(5);
  expect(atlasImages.filter(i=>i.categoryId==='B7')).toHaveLength(10);
  expect(atlasImages.filter(i=>i.categoryId==='B2')).toHaveLength(19);
  expect(atlasImages.filter(i=>i.categoryId==='B6')).toHaveLength(7);
  expect(atlasImages.filter(i=>i.categoryId==='B1')).toHaveLength(10);
  expect(atlasImages.filter(i=>i.categoryId==='B4')).toHaveLength(10);
  for(const category of categories.filter(c=>c.group==='Atípico')) expect(atlasImages.some(i=>i.categoryId===category.id)).toBe(true);
 });
 it('navega entre fotografias, amplia, aplica zoom e fecha a galeria',async()=>{
  const user=userEvent.setup();render(<ClinicalGallery category={categories[1]}/>);
  expect(screen.getByText('1 / 30 fotografias')).toBeVisible();
  await user.click(screen.getByRole('button',{name:'Próxima fotografia de Convencional ulcerado infiltrativo'}));
  expect(screen.getByText('2 / 30 fotografias')).toBeVisible();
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
 it('percorre todo o acervo a partir do padrão A1 e aceita teclado e toque',async()=>{
  const user=userEvent.setup();render(<ClinicalGallery category={categories[0]} all/>);
  const next=screen.getByRole('button',{name:'Próxima fotografia de Todas as fotografias'});
  expect(next).toBeEnabled();
  expect(screen.getByText('1 / 113 fotografias')).toBeVisible();
  const first=screen.getByRole('img').getAttribute('src');
  await user.click(next);
  expect(screen.getByText('2 / 113 fotografias')).toBeVisible();
  expect(screen.getByRole('img')).not.toHaveAttribute('src',first);
  fireEvent.keyDown(next,{key:'ArrowRight'});
  expect(screen.getByText('3 / 113 fotografias')).toBeVisible();
  fireEvent.touchStart(screen.getByRole('img'),{touches:[{clientX:200}]});
  fireEvent.touchEnd(screen.getByRole('img'),{changedTouches:[{clientX:100}]});
  expect(screen.getByText('4 / 113 fotografias')).toBeVisible();
  await user.click(screen.getByRole('button',{name:/Ampliar fotografia/}));
  const dialog=screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button',{name:'Próxima fotografia'}));
  expect(screen.getByText('5 / 113 fotografias')).toBeVisible();
  await user.click(within(dialog).getByRole('button',{name:'Fechar ampliação'}));
 });
 it('carrega a ampliação apenas enquanto o diálogo está aberto',async()=>{
  const user=userEvent.setup();
  const {container}=render(<ClinicalGallery category={categories[1]}/>);
  expect(container.querySelector('dialog img')).toBeNull();
  await user.click(screen.getByRole('button',{name:/Ampliar fotografia/}));
  expect(container.querySelector('dialog img')).not.toBeNull();
  await user.click(screen.getByRole('button',{name:'Fechar ampliação'}));
  expect(container.querySelector('dialog img')).toBeNull();
 });
 it('trata falha de carregamento com mensagem clara',()=>{
  render(<ClinicalGallery category={categories[2]}/>);
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByRole('status')).toHaveTextContent('Não foi possível carregar');
 });
});
