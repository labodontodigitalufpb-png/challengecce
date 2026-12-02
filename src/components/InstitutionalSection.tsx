import { tr } from '../i18n';
export function InstitutionalSection() {
 return <section className="institutional-section" aria-label={tr("Identidade institucional e professores")}>
  <div className="institutional-identities"><span className="eyebrow">{tr("IDENTIDADE INSTITUCIONAL")}</span><div className="institutional-logos"><img className="camargo-logo" src="/logos/ac-camargo.jpg" alt={tr("A.C. Camargo Cancer Center")} width="344" height="82" loading="lazy"/><img className="usp-logo" src="/logos/usp.jpg" alt={tr("USP — Universidade de São Paulo")} width="882" height="464" loading="lazy"/><img className="labodigit-logo" src="/logos/labodigit.jpg" alt={tr("LABODIGIT — Laboratório de Odontologia Digital, PPGO/UFPB")} width="1024" height="1024" loading="lazy"/></div></div>
  <div className="professor-credit"><span className="eyebrow">{tr("PROFESSORES")}</span><div className="professor-entry"><h2>{tr("Prof. Fábio de Abreu Alves")}</h2><p>{tr("USP / A.C. Camargo Cancer Center")}</p></div><div className="professor-entry"><h2>{tr("Prof. Paulo Rogério Ferreti Bonan")}</h2><p>{tr("LABODIGIT / UFPB")}</p></div></div>
 </section>;
}
