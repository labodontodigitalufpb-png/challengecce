import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { atlasImages } from './images';
import { localImagePaths } from './local-assets.generated';
const localImages=atlasImages.filter(image=>localImagePaths.has(image.src));
import type { AtlasImage } from './images';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../../services/supabase';
import { listCases, caseToImage } from '../../services/clinical';
const Context=createContext({images:atlasImages,loading:false,error:'',demo:true});
export const useCatalog=()=>useContext(Context);
export function CatalogProvider({children,revision}:{children:ReactNode;revision:number}){
 const auth=useAuth();const [images,setImages]=useState<AtlasImage[]>(localImages),[loading,setLoading]=useState(false),[error,setError]=useState(''),[demo,setDemo]=useState(true);
 useEffect(()=>{let active=true;if(!supabase||!auth.user){setImages(localImages);setDemo(true);setError('');setLoading(false);return;}
  setImages([]);setLoading(true);setError('');
  void listCases().then(async cases=>{
   const available=cases.filter(c=>c.educational_authorized&&!c.archived);
   const published=available.filter(c=>c.published);
   const chosen=published.length>=20?published:available.filter(c=>c.training_only||c.published);
   return {images:await Promise.all(chosen.map(caseToImage)),demo:chosen.length===0||chosen.every(c=>c.training_only)};
  }).then(({images,demo})=>{if(active){setImages(images.length?images:localImages);setDemo(demo);}}).catch(()=>{if(active)setError('Não foi possível carregar as fotografias do atlas. Tente novamente.');}).finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[auth.user?.id,revision]);
 return <Context.Provider value={{images,loading,error,demo}}>{children}</Context.Provider>;
}
