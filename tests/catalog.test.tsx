import { beforeEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
const mocks=vi.hoisted(()=>({listCases:vi.fn(),caseToImage:vi.fn()}));
vi.mock('../src/services/supabase',()=>({supabase:{}}));
vi.mock('../src/features/auth/AuthProvider',()=>({useAuth:()=>({user:{id:'participant'}})}));
vi.mock('../src/services/clinical',()=>mocks);
import { CatalogProvider, useCatalog } from '../src/features/atlas/CatalogProvider';
function Probe(){const catalog=useCatalog();return <div>{catalog.loading?'loading':catalog.error||`${catalog.demo?'demo':'cloud'}:${catalog.images.length}`}</div>;}
beforeEach(()=>vi.clearAllMocks());
it('mantém o acervo demonstrativo para participante quando o banco está vazio',async()=>{
 mocks.listCases.mockResolvedValue([]);
 render(<CatalogProvider revision={0}><Probe/></CatalogProvider>);
 expect(await screen.findByText('demo:113')).toBeInTheDocument();
});
it('usa os casos publicados quando disponíveis',async()=>{
 mocks.listCases.mockResolvedValue([{id:'remote',published:true,educational_authorized:true,archived:false}]);
 mocks.caseToImage.mockResolvedValue({id:'remote',src:'signed-url',categoryId:'A1'});
 render(<CatalogProvider revision={0}><Probe/></CatalogProvider>);
 expect(await screen.findByText('cloud:1')).toBeInTheDocument();
});
it('informa falha de acesso sem disfarçá-la como banco vazio',async()=>{
 mocks.listCases.mockRejectedValue(new Error('network'));
 render(<CatalogProvider revision={0}><Probe/></CatalogProvider>);
 expect(await screen.findByText(/Não foi possível carregar/)).toBeInTheDocument();
});
