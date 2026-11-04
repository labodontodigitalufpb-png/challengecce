import { useId, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
export function QuestionPhoto({src,caption,onFailure}:{src:string;caption?:string;onFailure?:()=>void}) {
 const captionId=useId();
 const dialog=useRef<HTMLDialogElement>(null);
 const [zoom,setZoom]=useState(false),[failed,setFailed]=useState(false);
 if(failed)return <div className="photo-error" role="alert">Não foi possível carregar a fotografia. Recarregue a página para tentar novamente.</div>;
 const photo=<img src={src} alt="Fotografia clínica da questão" aria-describedby={caption ? captionId : undefined} onError={()=>{setFailed(true);onFailure?.();}}/>;
 return <><figure className="question-figure"><button className="challenge-photo" aria-label="Ampliar fotografia da questão" onClick={()=>{setZoom(false);dialog.current?.showModal();}}>{photo}<span className="zoom-label"><ZoomIn size={15}/> Ampliar</span></button>{caption && <figcaption id={captionId} className="question-caption">{caption}</figcaption>}</figure>
 <dialog ref={dialog} className="photo-dialog" aria-label="Ampliação da fotografia da questão" onClose={()=>setZoom(false)}><div className="photo-dialog-header"><strong>{caption || 'Observe a morfologia da lesão'}</strong><button autoFocus aria-label="Fechar ampliação" onClick={()=>dialog.current?.close()}><X/></button></div><div className={`photo-viewport ${zoom?'is-zoomed':''}`}><img className={zoom?'zoomed':''} src={src} alt="Fotografia clínica ampliada da questão"/></div><div className="photo-dialog-actions"><button aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut size={18}/>:<ZoomIn size={18}/>} {zoom?'Ajustar imagem':'Zoom 2×'}</button></div></dialog></>;
}
