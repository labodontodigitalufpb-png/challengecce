import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { atlasImages } from './images';
import { localImagePaths } from './local-assets.generated';
const localImages=atlasImages.filter(image=>localImagePaths.has(image.src));
import type { AtlasImage } from './images';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../../services/supabase';
import { listCases, caseToImage } from '../../services/clinical';
const Context=createContext({images:atlasImages,loading:false,error:''});
export const useCatalog=()=>useContext(Context);
export function CatalogProvider({children,revision}:{children:ReactNode;revision:number}){
 const auth=useAuth();const [images,setImages]=useState<AtlasImage[]>(localImages),[loading,setLoading]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let active=true;if(!supabase||!auth.user){setImages(localImages);setError('');setLoading(false);return;}
  setImages([]);setLoading(true);setError('');
  void listCases().then(cases=>Promise.all(cases.filter(c=>c.published&&c.educational_authorized&&!c.archived).map(caseToImage))).then(images=>{if(active)setImages(images);}).catch(()=>{if(active)setError('Não foi possível carregar as fotografias do atlas. Tente novamente.');}).finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[auth.user?.id,revision]);
 return <Context.Provider value={{images,loading,error}}>{children}</Context.Provider>;
}
