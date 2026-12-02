import { tr, useLanguage, setLanguage } from './i18n';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Eye, FlaskConical, GraduationCap, LayoutGrid, LockKeyhole, Menu, ScanEye, ShieldCheck, Target, X } from 'lucide-react';
import type { Page } from './types';
import { categories } from './features/atlas/categories';
import { Challenge } from './features/game/Challenge';
import { Results } from './features/game/Results';
import type { GameResult } from './features/game/engine';
import { AuthPage } from './features/auth/AuthPage';
import { useAuth } from './features/auth/AuthProvider';
import { TeacherPanel } from './features/admin/TeacherPanel';
import { Performance } from './features/dashboard/Performance';
import { CatalogProvider, useCatalog } from './features/atlas/CatalogProvider';
import { passwordSetupToken } from './services/account-access';
import { supabase } from './services/supabase';
import { InstitutionalSection } from './components/InstitutionalSection';
import { ClinicalGallery } from './components/ClinicalGallery';

export default function App() {
 const auth=useAuth();
 const language=useLanguage();
 useEffect(()=>{document.documentElement.lang=language==='pt'?'pt-BR':language;},[language]);
 const [revision,setRevision]=useState(0);
 const [page,setPage] = useState<Page>(()=>passwordSetupToken()?'account':window.location.hash==='#professor'?'admin':'home');
 const [filter,setFilter] = useState('Todos');
 const [search,setSearch] = useState('');
 const [result,setResult] = useState<GameResult | null>(null);
 const [mobile,setMobile] = useState(false);
 const mainRef = useRef<HTMLElement>(null);
 const initial = useRef(true);
 const go = (next: Page) => { setPage(next); setMobile(false); window.history.replaceState(null,'',`${window.location.pathname}${window.location.search}${next==='admin'?'#professor':next==='account'?'#conta':''}`); };
 useEffect(() => { if(initial.current) {initial.current=false; return;} mainRef.current?.focus(); window.scrollTo({top:0,behavior:'instant'}); },[page]);
 useEffect(()=>{if(auth.recovery)setPage('account');},[auth.recovery]);
 useEffect(()=>{setResult(null);if(page==='game'||page==='results')setPage('home');},[auth.user?.id]);
 return <CatalogProvider revision={revision}><div className="app-shell">
  <a className="skip-link" href="#main">{tr("Ir para o conteúdo")}</a>
  <header className="site-header"><div className="header-inner">
   <button className="brand" onClick={()=>go('home')} aria-label={tr("Oral Cancer Challenge — início")}><span className="brand-icon"><ScanEye size={29}/></span><span>{tr("ORAL CANCER")}<span className="brand-second">{tr("CHALLENGE")}<span className="brand-dot">{tr(".")}</span></span></span></button>
   <button className="menu-toggle" aria-label={tr("Abrir navegação")} aria-expanded={mobile} aria-controls="primary-navigation" onClick={()=>setMobile(!mobile)}>{tr(mobile?<X/>:<Menu/>)}</button>
   <nav id="primary-navigation" className={mobile?'nav open':'nav'} aria-label={tr("Navegação principal")}>{tr(([['home','Início'],['atlas','Aprender os padrões'],['performance','Meu desempenho']] as const).map(([key,label])=><button key={key} className={page===key?'active':''} onClick={()=>go(key)} aria-current={page===key?'page':undefined}>{tr(label)}</button>))}</nav>
   <label className="language-picker">
    <span lang="en">Language</span>
    <select aria-label="Language" value={language} onChange={event=>setLanguage(event.target.value as typeof language)}>
     <option value="pt" lang="pt-BR">Português</option>
     <option value="es" lang="es">Español</option>
     <option value="en" lang="en">English</option>
    </select>
   </label>
   <button className="account-nav" aria-label={tr(auth.user?'Minha conta':'Entrar / cadastrar')} onClick={()=>go('account')}><GraduationCap size={18}/><span>{tr(auth.user?'Minha conta':'Entrar / cadastrar')}</span></button>
  </div></header>
  <main id="main" ref={mainRef} tabIndex={-1}>
  {tr(page==='home' && <>
   <section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="status-dot"/>{tr(" EDUCAÇÃO CIENTÍFICA EM ESTOMATOLOGIA")}</span><p className="hero-kicker">{tr("Recognize the Pattern")}</p><h1>{tr("Um olhar atento.")}<br/>{tr("Nove padrões.")}<br/><span>{tr("Um novo desafio.")}</span></h1><p className="hero-description">{tr("Você consegue reconhecer as diferentes apresentações clínicas do câncer de boca?")}</p><p className="hero-detail">{tr("Explore a morfologia do carcinoma espinocelular oral e prepare seu olhar para além das apresentações convencionais.")}</p><div className="hero-actions"><button className="button primary" onClick={()=>go('atlas')}><BookOpen size={18}/>{tr(" Aprender os padrões")}</button><button className="button secondary" onClick={()=>go('game')}>{tr("Iniciar desafio")}<ArrowRight size={19}/></button></div><div className="hero-note"><ShieldCheck size={16}/>{tr(" Gratuito · Educacional · Sem cadastro")}</div></div>
   <div className="hero-panel"><div className="panel-top"><span><span className="status-dot"/>{tr(" ATLAS MORFOLÓGICO")}</span><span>{tr("01 / 09")}</span></div><ClinicalGallery category={categories[0]}/><div className="panel-caption"><span className="code-badge">{tr("A1")}</span><div><small>{tr("APRESENTAÇÃO CONVENCIONAL")}</small><strong>{tr("Convencional não ulcerado")}</strong></div><button className="round-button" aria-label={tr("Explorar o atlas ")} onClick={()=>go('atlas')}><ArrowUpRight size={20}/></button></div><div className="panel-bottom"><span>{tr("Aprenda a observar. Aprenda a reconhecer.")}</span><span className="dots"><i/><i/><i/></span></div></div></section>
   <section className="stat-strip" aria-label={tr("Estrutura do atlas")}><div><strong>{tr("09")}</strong><span>{tr("Padrões morfológicos")}<small>{tr("Uma classificação para explorar")}</small></span></div><div><strong>{tr("02")}</strong><span>{tr("Apresentações convencionais")}<small>{tr("Conheça os padrões clássicos")}</small></span></div><div><strong>{tr("07")}</strong><span>{tr("Apresentações atípicas")}<small>{tr("Amplie seu repertório visual")}</small></span></div></section>
   <section className="learning-section"><div className="section-heading"><div><span className="eyebrow">{tr("OBSERVAR. COMPREENDER. RECONHECER.")}</span><h2>{tr("Seu próximo passo começa aqui.")}</h2></div><p>{tr("Uma experiência simples para transformar")}<br className="desktop-break"/>{tr(" conhecimento em reconhecimento.")}</p></div><div className="learning-grid">
    <button className="learning-card" onClick={()=>go('atlas')}><span className="tile-icon"><BookOpen/></span><span className="card-number">{tr("01")}</span><h3>{tr("Conheça os padrões")}</h3><p>{tr("Explore as nove apresentações, suas características e os pontos que as diferenciam.")}</p><span className="card-link">{tr("Explorar o atlas ")}<ArrowRight size={17}/></span></button>
    <button className="learning-card" onClick={()=>go('game')}><span className="tile-icon"><ScanEye/></span><span className="card-number">{tr("02")}</span><h3>{tr("Desafie seu olhar")}</h3><p>{tr("Reconheça os padrões em vinte fotografias clínicas e aprenda com o feedback.")}</p><span className="card-link">{tr("Conhecer o desafio ")}<ArrowRight size={17}/></span></button>
    <button className="learning-card" onClick={()=>go('performance')}><span className="tile-icon"><Target/></span><span className="card-number">{tr("03")}</span><h3>{tr("Acompanhe sua evolução")}</h3><p>{tr("Revise seus acertos e descubra os padrões que merecem mais atenção.")}</p><span className="card-link">{tr("Meu desempenho ")}<ArrowRight size={17}/></span></button>
   </div></section>
   <section className="about"><span className="about-icon"><FlaskConical size={28}/></span><div><span className="eyebrow">{tr("SOBRE O PROJETO")}</span><h2>{tr("Conhecimento com referência científica.")}</h2><p>{tr("Baseado na classificação morfológica proposta por Mendonca et al. (2026), o projeto apoia o estudo das apresentações clínicas do carcinoma espinocelular oral.")}</p><p className="fine-print">{tr("A classificação morfológica não equivale à histopatológica e necessita de validação adicional de reprodutibilidade e aplicabilidade clínica. Ferramenta educacional, sem finalidade diagnóstica.")}</p><a href="https://doi.org/10.1111/odi.70532" target="_blank" rel="noreferrer">{tr("Consultar referência científica ")}<ArrowUpRight size={15}/></a></div><span className="reference-year">{tr("2026")}<span>{tr("ORAL DISEASES")}</span></span></section>
  </>)}
  {tr(page==='atlas' && <section className="page-section"><PageHeading eyebrow={tr("ATLAS EDUCATIVO")} title={tr(" Aprender os padrões")} description={tr("Nove apresentações morfológicas. Observe as características predominantes e compare padrões semelhantes.")}/><div className="notice"><BookOpen size={20}/><span><CatalogNotice/>{tr(" Selecione Ampliar para observar os detalhes.")}</span></div><section className="atlas-slideshow" aria-label={tr("Todas as fotografias")}><h2>{tr("Navegue por todas as fotos")}</h2><p>{tr("Use Anterior e Próxima ou deslize a foto para percorrer o acervo completo.")}</p><ClinicalGallery category={categories[0]} all/></section><div className="atlas-toolbar"><div className="filter-tabs" aria-label={tr("Filtrar grupo")}>{tr(['Todos','Convencional','Atípico'].map(f=><button key={f} className={filter===f?'selected':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{tr(f==='Todos'?'Todos os padrões':f==='Convencional'?'Convencionais':'Atípicos')}</button>))}</div><input type="search" aria-label={tr("Buscar padrão")} placeholder={tr("Buscar padrão ou característica…")} value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="atlas-grid">{tr(categories.filter(c=>(filter==='Todos'||c.group===filter) && `${tr(c.name)} ${tr(c.description)} ${c.name} ${c.description} ${c.id}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))).map(c=><article className="atlas-card" key={c.id}><ClinicalGallery category={c}/><div className="atlas-content"><div className="category-meta"><span className="code-badge">{tr(c.id)}</span><span className={`group-tag ${c.group==='Atípico'?'atypical':''}`}>{tr(c.group)}</span></div><h2>{tr(c.name)}</h2><p>{tr(c.description)}</p><div className="feature-box"><strong>{tr("O que observar")}</strong><p>{tr(c.features)}</p></div><details><summary>{tr("Como diferenciar")}</summary><p>{tr(c.comparison)}</p></details></div></article>))}</div>{tr(categories.filter(c=>(filter==='Todos'||c.group===filter) && `${tr(c.name)} ${tr(c.description)} ${c.name} ${c.description} ${c.id}`.toLowerCase().includes(search.toLowerCase())).length===0 && <div className="empty-state"><LayoutGrid/><h2>{tr("Nenhum padrão encontrado")}</h2><p>{tr("Experimente outro termo ou selecione outro grupo.")}</p></div>)}<p className="scientific-note">{tr("Classificação pelo padrão predominante. Sobreposições exigem justificativa do responsável pela classificação. Os textos comparativos têm finalidade didática.")}</p></section>)}
  {tr(page==='game' && <Challenge key={auth.user?.id??'visitor'} onComplete={completed=>{setResult(completed);go('results');}}/>)}
  {tr(page==='results' && result && <Results result={result} onReplay={()=>go('game')} onStudy={()=>go('atlas')}/>)}
  {tr(page==='performance' && <section className="page-section narrow"><PageHeading eyebrow={tr("MEU DESEMPENHO")} title={tr("Cada olhar é um novo aprendizado.")} description={tr("Consulte suas partidas e acompanhe seu histórico de desempenho.")}/><>{tr(auth.user&&supabase&&<Performance/>)}<div className="empty-state"><span className="large-icon"><Target size={34}/></span><h2>{tr(result?'Seu último desafio está disponível':'Nenhuma partida concluída')}</h2><p>{tr(result?'Veja sua pontuação, os tempos e o desempenho por padrão morfológico.':'Inicie um desafio com vinte fotografias clínicas e acompanhe seu desempenho.')}</p>{tr(result && <button className="button primary" onClick={()=>go('results')}>{tr("Ver último resultado")}</button>)}<button className="button secondary" onClick={()=>go('game')}>{tr("Iniciar desafio")}</button></div></></section>)}
  {tr(page==='account' && <AuthPage onTeacher={()=>go('admin')}/>)}
  {tr(page==='admin' && <TeacherPanel onLogin={()=>go('account')} onChanged={()=>setRevision(r=>r+1)}/>)}
  </main>
  <footer><InstitutionalSection/><div className="footer-top"><span className="footer-brand"><Eye size={19}/>{tr(" ORAL CANCER CHALLENGE")}</span><span>{tr("Reconhecimento visual. Aprendizado contínuo.")}</span><button onClick={()=>go('admin')}><LockKeyhole size={13}/>{tr(" Área do professor")}</button></div><div className="footer-bottom"><span>{tr("Treino educacional local · Fotografias autorizadas")}</span><span>{tr("Mendonca et al. · Oral Diseases · 2026")}</span></div></footer>
 </div></CatalogProvider>;
}
function PageHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) { return <div className="page-heading"><span className="eyebrow">{tr(eyebrow)}</span><h1>{tr(title)}</h1><p>{tr(description)}</p></div>; }

function CatalogNotice(){const {demo}=useCatalog();const auth=useAuth();return <>{tr(demo?(auth.user?'Acervo educacional de treino. Partidas de participantes conectados ficam gravadas.':'Acervo demonstrativo local para visitantes. Entre na conta para acessar os casos do professor.'):'Fotografias de casos aprovados e ativos pelo professor.')}</>;}
