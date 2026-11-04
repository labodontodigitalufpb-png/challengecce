import { ImageOff } from 'lucide-react';
export function Placeholder({ compact = false }: { compact?: boolean }) {
 return <div className={`placeholder ${compact ? 'compact' : ''}`}><span className="image-icon"><ImageOff size={compact ? 24 : 36} strokeWidth={1.3}/></span><strong>Exemplo clínico ainda não disponível</strong>{!compact && <p>As fotografias serão adicionadas após autorização e revisão do administrador.</p>}<span className="placeholder-label">SEM FOTOGRAFIA CLÍNICA</span></div>;
}
