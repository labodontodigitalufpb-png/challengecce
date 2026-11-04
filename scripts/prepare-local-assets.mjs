import { mkdir, readdir, writeFile } from 'node:fs/promises';
const folder=new URL('../public/clinical-images/',import.meta.url);
const names=await readdir(folder).catch(error=>{if(error.code==='ENOENT')return [];throw error;});
const paths=names.filter(name=>/\.(jpe?g|png|webp)$/i.test(name)).map(name=>`/clinical-images/${name}`).sort();
const target=new URL('../src/features/atlas/local-assets.generated.ts',import.meta.url);
await mkdir(new URL('../src/features/atlas/',import.meta.url),{recursive:true});
await writeFile(target,`// Generated locally; clinical photographs are not distributed in the repository.\nexport const localImagePaths = new Set<string>(${JSON.stringify(paths,null,2)});\n`);
console.log(`${paths.length} fotografias locais disponíveis. As imagens não são enviadas ao Git.`);
