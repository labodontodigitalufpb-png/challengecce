import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCatalog } from '../features/atlas/CatalogProvider';
import type { Category } from '../types';
import { Placeholder } from './Placeholder';

export function ClinicalGallery({ category }: { category: Category }) {
 const {images:catalog,loading,error}=useCatalog();
 const images = catalog.filter(image => image.categoryId === category.id && image.educationalUseAuthorized);
 const [index, setIndex] = useState(0);
 const [zoomed, setZoomed] = useState(false);
 const [failed, setFailed] = useState<string[]>([]);
 const dialog = useRef<HTMLDialogElement>(null);
 useEffect(()=>{setIndex(0);setZoomed(false);},[catalog,category.id]);
 const image = images[index]??images[0];
 if(loading)return <p role="status" className="photo-error">Carregando fotografias…</p>;
 if(error)return <p role="alert" className="photo-error">{error}</p>;
 if (!image) return <Placeholder compact/>;
 const change = (direction: number) => { setIndex(i => (i + direction + images.length) % images.length); setZoomed(false); };
 const photo = (large: boolean) => failed.includes(image.id)
  ? <p role="status" className="photo-error">Não foi possível carregar esta fotografia. Tente outra imagem ou recarregue a página.</p>
  : <img src={image.src} alt={`${category.name} — fotografia clínica ${index + 1} de ${images.length}, ${image.id}`} loading={large ? 'eager' : 'lazy'} className={large && zoomed ? 'zoomed' : ''} onError={() => setFailed(ids => [...ids, image.id])}/>;
 return <div className="clinical-gallery">
  <button className="clinical-preview" aria-label={`Ampliar fotografia de ${category.name}`} onClick={() => {setZoomed(false);dialog.current?.showModal();}}>{photo(false)}<span className="zoom-label"><ZoomIn size={14}/> Ampliar</span></button>
  <div className="gallery-controls"><button aria-label={`Fotografia anterior de ${category.name}`} disabled={images.length < 2} onClick={()=>change(-1)}><ChevronLeft size={16}/></button><span aria-live="polite">{index + 1} / {images.length} fotografias</span><button aria-label={`Próxima fotografia de ${category.name}`} disabled={images.length < 2} onClick={()=>change(1)}><ChevronRight size={16}/></button></div>
  <dialog ref={dialog} className="photo-dialog" aria-label={`Fotografias de ${category.name}`} onClose={()=>setZoomed(false)}>
   <div className="photo-dialog-header"><div><strong>{category.id} · {category.name}</strong><small>{image.id} · Fotografia {index + 1} de {images.length}</small></div><button autoFocus aria-label="Fechar ampliação" onClick={()=>dialog.current?.close()}><X/></button></div>
   <div className={`photo-viewport ${zoomed ? 'is-zoomed' : ''}`}>{photo(true)}</div>
   <div className="photo-dialog-actions"><button aria-label="Fotografia anterior" disabled={images.length < 2} onClick={()=>change(-1)}><ChevronLeft size={18}/> Anterior</button><button aria-pressed={zoomed} onClick={()=>setZoomed(!zoomed)}>{zoomed?<ZoomOut size={18}/>:<ZoomIn size={18}/>} {zoomed?'Ajustar imagem':'Zoom 2×'}</button><button aria-label="Próxima fotografia" disabled={images.length < 2} onClick={()=>change(1)}>Próxima <ChevronRight size={18}/></button></div>
   <p className="photo-source">Fonte: {image.source}. {image.credit}. Uso educacional autorizado. {zoomed && 'Role a imagem para explorar os detalhes.'}</p>
  </dialog>
 </div>;
}
