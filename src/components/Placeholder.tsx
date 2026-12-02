import { tr } from '../i18n';
import { ImageOff } from 'lucide-react';
export function Placeholder({ compact = false }: { compact?: boolean }) {
 return <div className={`placeholder ${compact ? 'compact' : ''}`}><span className="image-icon"><ImageOff size={compact ? 24 : 36} strokeWidth={1.3}/></span><strong>{tr("Exemplo clínico ainda não disponível")}</strong>{tr(!compact && <p>{tr("As fotografias serão adicionadas após autorização e revisão do administrador.")}</p>)}<span className="placeholder-label">{tr("SEM FOTOGRAFIA CLÍNICA")}</span></div>;
}
