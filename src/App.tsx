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
import { CatalogProvider } from './features/atlas/CatalogProvider';
import { supabase } from './services/supabase';
import { InstitutionalSection } from './components/InstitutionalSection';
import { ClinicalGallery } from './components/ClinicalGallery';

export default function App() {
 const auth=useAuth();
 const [revision,setRevision]=useState(0);
 const [page,setPage] = useState<Page>('home');
 const [filter,setFilter] = useState('Todos');
 const [search,setSearch] = useState('');
 const [result,setResult] = useState<GameResult | null>(null);
 const [mobile,setMobile] = useState(false);
 const mainRef = useRef<HTMLElement>(null);
 const initial = useRef(true);
 const go = (next: Page) => { setPage(next); setMobile(false); };
 useEffect(() => { if(initial.current) {initial.current=false; return;} mainRef.current?.focus(); window.scrollTo({top:0,behavior:'instant'}); },[page]);
 useEffect(()=>{if(auth.recovery)setPage('account');},[auth.recovery]);
 useEffect(()=>{setResult(null);if(page==='game'||page==='results')setPage('home');},[auth.user?.id]);
 return <CatalogProvider revision={revision}><div className="app-shell">
  <a className="skip-link" href="#main">Ir para o conteúdo</a>
  <header className="site-header"><div className="header-inner">
   <button className="brand" onClick={()=>go('home')} aria-label="Oral Cancer Challenge — início"><span className="brand-icon"><ScanEye size={29}/></span><span>ORAL CANCER<span className="brand-second">CHALLENGE<span className="brand-dot">.</span></span></span></button>
   <button className="menu-toggle" aria-label="Abrir navegação" aria-expanded={mobile} aria-controls="primary-navigation" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button>
   <nav id="primary-navigation" className={mobile?'nav open':'nav'} aria-label="Navegação principal">{([['home','Início'],['atlas','Aprender os padrões'],['performance','Meu desempenho']] as const).map(([key,label])=><button key={key} className={page===key?'active':''} onClick={()=>go(key)} aria-current={page===key?'page':undefined}>{label}</button>)}</nav>
   <button className="account-nav" aria-label={auth.user?'Minha conta':'Entrar / cadastrar'} onClick={()=>go('account')}><GraduationCap size={18}/><span>{auth.user?'Minha conta':'Entrar / cadastrar'}</span></button>
  </div></header>
  <main id="main" ref={mainRef} tabIndex={-1}>
  {page==='home' && <>
   <section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="status-dot"/> EDUCAÇÃO CIENTÍFICA EM ESTOMATOLOGIA</span><p className="hero-kicker">Recognize the Pattern</p><h1>Um olhar atento.<br/>Nove padrões.<br/><span>Um novo desafio.</span></h1><p className="hero-description">Você consegue reconhecer as diferentes apresentações clínicas do câncer de boca?</p><p className="hero-detail">Explore a morfologia do carcinoma espinocelular oral e prepare seu olhar para além das apresentações convencionais.</p><div className="hero-actions"><button className="button primary" onClick={()=>go('atlas')}><BookOpen size={18}/> Aprender os padrões</button><button className="button secondary" onClick={()=>go('game')}>Iniciar desafio <ArrowRight size={19}/></button></div><div className="hero-note"><ShieldCheck size={16}/> Gratuito · Educacional · Sem cadastro</div></div>
   <div className="hero-panel"><div className="panel-top"><span><span className="status-dot"/> ATLAS MORFOLÓGICO</span><span>01 / 09</span></div><ClinicalGallery category={categories[0]}/><div className="panel-caption"><span className="code-badge">A1</span><div><small>APRESENTAÇÃO CONVENCIONAL</small><strong>Convencional não ulcerado</strong></div><button className="round-button" aria-label="Explorar o atlas" onClick={()=>go('atlas')}><ArrowUpRight size={20}/></button></div><div className="panel-bottom"><span>Aprenda a observar. Aprenda a reconhecer.</span><span className="dots"><i/><i/><i/></span></div></div></section>
   <section className="stat-strip" aria-label="Estrutura do atlas"><div><strong>09</strong><span>Padrões morfológicos<small>Uma classificação para explorar</small></span></div><div><strong>02</strong><span>Apresentações convencionais<small>Conheça os padrões clássicos</small></span></div><div><strong>07</strong><span>Apresentações atípicas<small>Amplie seu repertório visual</small></span></div></section>
   <section className="learning-section"><div className="section-heading"><div><span className="eyebrow">OBSERVAR. COMPREENDER. RECONHECER.</span><h2>Seu próximo passo começa aqui.</h2></div><p>Uma experiência simples para transformar<br className="desktop-break"/> conhecimento em reconhecimento.</p></div><div className="learning-grid">
    <button className="learning-card" onClick={()=>go('atlas')}><span className="tile-icon"><BookOpen/></span><span className="card-number">01</span><h3>Conheça os padrões</h3><p>Explore as nove apresentações, suas características e os pontos que as diferenciam.</p><span className="card-link">Explorar o atlas <ArrowRight size={17}/></span></button>
    <button className="learning-card" onClick={()=>go('game')}><span className="tile-icon"><ScanEye/></span><span className="card-number">02</span><h3>Desafie seu olhar</h3><p>Reconheça os padrões em dez fotografias clínicas e aprenda com o feedback.</p><span className="card-link">Conhecer o desafio <ArrowRight size={17}/></span></button>
    <button className="learning-card" onClick={()=>go('performance')}><span className="tile-icon"><Target/></span><span className="card-number">03</span><h3>Acompanhe sua evolução</h3><p>Revise seus acertos e descubra os padrões que merecem mais atenção.</p><span className="card-link">Meu desempenho <ArrowRight size={17}/></span></button>
   </div></section>
   <section className="about"><span className="about-icon"><FlaskConical size={28}/></span><div><span className="eyebrow">SOBRE O PROJETO</span><h2>Conhecimento com referência científica.</h2><p>Baseado na classificação morfológica proposta por Mendonca et al. (2026), o projeto apoia o estudo das apresentações clínicas do carcinoma espinocelular oral.</p><p className="fine-print">A classificação morfológica não equivale à histopatológica e necessita de validação adicional de reprodutibilidade e aplicabilidade clínica. Ferramenta educacional, sem finalidade diagnóstica.</p><a href="https://doi.org/10.1111/odi.70532" target="_blank" rel="noreferrer">Consultar referência científica <ArrowUpRight size={15}/></a></div><span className="reference-year">2026<span>ORAL DISEASES</span></span></section>
  </>}
  {page==='atlas' && <section className="page-section"><PageHeading eyebrow="ATLAS EDUCATIVO" title="Aprender os padrões" description="Nove apresentações morfológicas. Observe as características predominantes e compare padrões semelhantes."/><div className="notice"><BookOpen size={20}/><span>{auth.user?'Fotografias de casos aprovados e ativos pelo professor.':'Acervo demonstrativo local para visitantes. Entre na conta para acessar os casos do professor.'} Selecione Ampliar para observar os detalhes.</span></div><div className="atlas-toolbar"><div className="filter-tabs" aria-label="Filtrar grupo">{['Todos','Convencional','Atípico'].map(f=><button key={f} className={filter===f?'selected':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='Todos'?'Todos os padrões':f==='Convencional'?'Convencionais':'Atípicos'}</button>)}</div><input type="search" aria-label="Buscar padrão" placeholder="Buscar padrão ou característica…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="atlas-grid">{categories.filter(c=>(filter==='Todos'||c.group===filter) && `${c.name} ${c.description} ${c.id}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))).map(c=><article className="atlas-card" key={c.id}><ClinicalGallery category={c}/><div className="atlas-content"><div className="category-meta"><span className="code-badge">{c.id}</span><span className={`group-tag ${c.group==='Atípico'?'atypical':''}`}>{c.group}</span></div><h2>{c.name}</h2><p>{c.description}</p><div className="feature-box"><strong>O que observar</strong><p>{c.features}</p></div><details><summary>Como diferenciar</summary><p>{c.comparison}</p></details></div></article>)}</div>{categories.filter(c=>(filter==='Todos'||c.group===filter) && `${c.name} ${c.description} ${c.id}`.toLowerCase().includes(search.toLowerCase())).length===0 && <div className="empty-state"><LayoutGrid/><h2>Nenhum padrão encontrado</h2><p>Experimente outro termo ou selecione outro grupo.</p></div>}<p className="scientific-note">Classificação pelo padrão predominante. Sobreposições exigem justificativa do responsável pela classificação. Os textos comparativos têm finalidade didática.</p></section>}
  {page==='game' && <Challenge key={auth.user?.id??'visitor'} onComplete={completed=>{setResult(completed);go('results');}}/>}
  {page==='results' && result && <Results result={result} onReplay={()=>go('game')} onStudy={()=>go('atlas')}/>}
  {page==='performance' && <section className="page-section narrow"><PageHeading eyebrow="MEU DESEMPENHO" title="Cada olhar é um novo aprendizado." description="Consulte o resultado da sua última partida nesta sessão. O histórico permanente será implementado em uma etapa futura."/><>{auth.user&&supabase&&<Performance/>}<div className="empty-state"><span className="large-icon"><Target size={34}/></span><h2>{result?'Seu último desafio está disponível':'Nenhuma partida concluída'}</h2><p>{result?'Veja sua pontuação, os tempos e o desempenho por padrão morfológico.':'Inicie um desafio com dez fotografias clínicas e acompanhe seu desempenho.'}</p>{result && <button className="button primary" onClick={()=>go('results')}>Ver último resultado</button>}<button className="button secondary" onClick={()=>go('game')}>Iniciar desafio</button></div></></section>}
  {page==='account' && <AuthPage/>}
  {page==='admin' && <TeacherPanel onLogin={()=>go('account')} onChanged={()=>setRevision(r=>r+1)}/>}
  </main>
  <footer><InstitutionalSection/><div className="footer-top"><span className="footer-brand"><Eye size={19}/> ORAL CANCER CHALLENGE</span><span>Reconhecimento visual. Aprendizado contínuo.</span><button onClick={()=>go('admin')}><LockKeyhole size={13}/> Área do professor</button></div><div className="footer-bottom"><span>Treino educacional local · Fotografias autorizadas</span><span>Mendonca et al. · Oral Diseases · 2026</span></div></footer>
 </div></CatalogProvider>;
}
function PageHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) { return <div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>; }
