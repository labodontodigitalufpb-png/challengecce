import { tr } from '../i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCatalog } from '../features/atlas/CatalogProvider';
import type { Category } from '../types';
import { categories } from '../features/atlas/categories';
import { Placeholder } from './Placeholder';

export function ClinicalGallery({ category, all = false }: { category: Category; all?: boolean }) {
 const {images:catalog,loading,error}=useCatalog();
 const images = useMemo(() => catalog.filter(image => (all || image.categoryId === category.id) && image.educationalUseAuthorized), [catalog, all, category.id]);
 const [index, setIndex] = useState(0);
 const [expanded, setExpanded] = useState(false);
 const [zoomed, setZoomed] = useState(false);
 const [failed, setFailed] = useState<string[]>([]);
 const touchStart = useRef<number | null>(null);
 const dialog = useRef<HTMLDialogElement>(null);
 useEffect(()=>{setIndex(0);setZoomed(false);},[catalog,category.id,all]);
 const image = images[index]??images[0];
 useEffect(() => {
  if (loading || images.length < 2) return;
  const neighbors = new Set([images[(index + 1) % images.length]?.src, images[(index - 1 + images.length) % images.length]?.src]);
  for (const src of neighbors) {
   if (!src) continue;
   const next = new Image();
   next.decoding = 'async';
   next.src = src;
  }
 }, [images, index, loading]);
 if(loading)return <p role="status" className="photo-error">{tr("Carregando fotografias…")}</p>;
 if(error)return <p role="alert" className="photo-error">{tr(error)}</p>;
 if (!image) return <Placeholder compact/>;
 const currentCategory = all ? categories.find(c=>c.id===image.categoryId)! : category;
 const galleryName = all ? 'Todas as fotografias' : category.name;
 const change = (direction: number) => { setIndex(i => (i + direction + images.length) % images.length); setZoomed(false); };
 const photo = (large: boolean) => failed.includes(image.id)
  ? <p role="status" className="photo-error">{tr("Não foi possível carregar esta fotografia. Tente outra imagem ou recarregue a página.")}</p>
  : <img key={image.src} src={image.src} decoding="async" alt={tr(`${currentCategory.name} — fotografia clínica ${index + 1} de ${images.length}, ${image.id}`)} loading={large || all ? 'eager' : 'lazy'} className={large && zoomed ? 'zoomed' : ''} onError={() => setFailed(ids => [...ids, image.id])}/>;
 return <div className="clinical-gallery" onKeyDown={event=>{if(event.target instanceof HTMLButtonElement && (event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();change(event.key==='ArrowRight'?1:-1);}}} onTouchStart={event=>{touchStart.current=event.touches[0]?.clientX??null;}} onTouchEnd={event=>{const start=touchStart.current;touchStart.current=null;if(start===null||zoomed)return;const end=event.changedTouches[0]?.clientX;if(end!==undefined&&Math.abs(end-start)>50)change(end<start?1:-1);}}>
  <button className="clinical-preview" aria-label={tr(`Ampliar fotografia de ${currentCategory.name}`)} onClick={() => {setZoomed(false);setExpanded(true);dialog.current?.showModal();}}>{tr(photo(false))}<span className="zoom-label"><ZoomIn size={14}/>{tr(" Ampliar")}</span></button>
  <div className="gallery-controls"><button aria-label={tr(`Fotografia anterior de ${galleryName}`)} disabled={images.length < 2} onClick={()=>change(-1)}><ChevronLeft size={16}/><span>{tr(" Anterior")}</span></button><span aria-live="polite">{tr(index + 1)}{tr(" / ")}{tr(images.length)}{tr(" fotografias")}</span><button aria-label={tr(`Próxima fotografia de ${galleryName}`)} disabled={images.length < 2} onClick={()=>change(1)}><span>{tr("Próxima ")}</span><ChevronRight size={16}/></button></div>
  {tr(all&&<p className="gallery-pattern"><strong>{tr(currentCategory.id)}{tr(" · ")}{tr(currentCategory.name)}</strong></p>)}
  <dialog ref={dialog} className="photo-dialog" aria-label={tr(`Fotografias de ${currentCategory.name}`)} onClose={()=>{setZoomed(false);setExpanded(false);}}>
   <div className="photo-dialog-header"><div><strong>{tr(currentCategory.id)}{tr(" · ")}{tr(currentCategory.name)}</strong><small>{tr(image.id)}{tr(" · Fotografia ")}{tr(index + 1)}{tr(" de ")}{tr(images.length)}</small></div><button autoFocus aria-label={tr("Fechar ampliação")} onClick={()=>dialog.current?.close()}><X/></button></div>
   <div className={`photo-viewport ${zoomed ? 'is-zoomed' : ''}`}>{expanded && tr(photo(true))}</div>
   <div className="photo-dialog-actions"><button aria-label={tr("Fotografia anterior")} disabled={images.length < 2} onClick={()=>change(-1)}><ChevronLeft size={18}/>{tr(" Anterior")}</button><button aria-pressed={zoomed} onClick={()=>setZoomed(!zoomed)}>{tr(zoomed?<ZoomOut size={18}/>:<ZoomIn size={18}/>)} {tr(zoomed?'Ajustar imagem':'Zoom 2×')}</button><button aria-label={tr("Próxima fotografia")} disabled={images.length < 2} onClick={()=>change(1)}>{tr("Próxima ")}<ChevronRight size={18}/></button></div>
   <p className="photo-source">{tr("Fonte: ")}{tr(image.source)}{tr(". ")}{tr(image.credit)}{tr(". Uso educacional autorizado. ")}{tr(zoomed && 'Role a imagem para explorar os detalhes.')}</p>
  </dialog>
 </div>;
}
