import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
const mocks=vi.hoisted(()=>({signUp:vi.fn(),signInWithPassword:vi.fn(),resetPasswordForEmail:vi.fn(),updateUser:vi.fn(),recovery:false,clearRecovery:vi.fn()}));
vi.mock('../src/services/supabase',()=>({supabase:{auth:mocks},authRedirect:()=> 'http://localhost/'}));
vi.mock('../src/features/auth/AuthProvider',()=>({useAuth:()=>({user:null,recovery:mocks.recovery,error:'',clearRecovery:mocks.clearRecovery})}));
import { AuthPage } from '../src/features/auth/AuthPage';
beforeEach(()=>{vi.clearAllMocks();mocks.recovery=false;for(const f of [mocks.signUp,mocks.signInWithPassword,mocks.resetPasswordForEmail,mocks.updateUser])f.mockResolvedValue({data:{},error:null});});
describe('Contas e recuperação',()=>{
 it('cadastra participante sem permitir selecionar professor e exige confirmação de senha',async()=>{
  const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Criar conta'}));
  await user.type(screen.getByLabelText('Nome ou pseudônimo'),'Estudante');await user.type(screen.getByLabelText('E-mail'),'student@example.test');await user.type(screen.getByLabelText('Senha',{exact:true}),'uma-senha-forte-123');await user.type(screen.getByLabelText('Confirmar senha'),'outra-senha-123');await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(mocks.signUp).not.toHaveBeenCalled();
  await user.clear(screen.getByLabelText('Confirmar senha'));await user.type(screen.getByLabelText('Confirmar senha'),'uma-senha-forte-123');await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({options:expect.objectContaining({data:{display_name:'Estudante',app:'oral-cancer-challenge'}})}));
  expect(screen.getByRole('status')).toHaveTextContent('confirmar o cadastro');
 });
 it('solicita recuperação e não revela se uma conta existe',async()=>{
  const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Esqueci minha senha'}));await user.type(screen.getByLabelText('E-mail'),'student@example.test');await user.click(screen.getByRole('button',{name:'Enviar link de recuperação'}));
  expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith('student@example.test',{redirectTo:'http://localhost/'});expect(screen.getByRole('status')).toHaveTextContent('Se houver uma conta elegível');
 });
 it('permite salvar nova senha ao receber sessão de recuperação',async()=>{
  mocks.recovery=true;const user=userEvent.setup();render(<AuthPage/>);await user.type(screen.getByLabelText('Nova senha'),'senha-nova-segura-123');await user.type(screen.getByLabelText('Confirmar senha'),'senha-nova-segura-123');await user.click(screen.getByRole('button',{name:'Salvar nova senha'}));expect(mocks.updateUser).toHaveBeenCalledWith({password:'senha-nova-segura-123'});expect(mocks.clearRecovery).toHaveBeenCalled();
 });
});
