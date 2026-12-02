import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
const mocks=vi.hoisted(()=>({registerAccount:vi.fn(),setPasswordFromLink:vi.fn(),setupToken:'',clearPasswordSetupToken:vi.fn(),signUp:vi.fn(),signInWithPassword:vi.fn(),resetPasswordForEmail:vi.fn(),updateUser:vi.fn(),recovery:false,clearRecovery:vi.fn()}));
vi.mock('../src/services/account-access',()=>({registerAccount:mocks.registerAccount,setPasswordFromLink:mocks.setPasswordFromLink,passwordSetupToken:()=>mocks.setupToken,clearPasswordSetupToken:mocks.clearPasswordSetupToken}));
vi.mock('../src/services/supabase',()=>({supabase:{auth:mocks},authRedirect:()=> 'http://localhost/'}));
vi.mock('../src/features/auth/AuthProvider',()=>({useAuth:()=>({user:null,recovery:mocks.recovery,error:'',clearRecovery:mocks.clearRecovery})}));
import { AuthPage } from '../src/features/auth/AuthPage';
beforeEach(()=>{vi.clearAllMocks();mocks.recovery=false;mocks.setupToken='';mocks.registerAccount.mockResolvedValue('student@example.test');mocks.setPasswordFromLink.mockResolvedValue('teacher@example.test');for(const f of [mocks.signUp,mocks.signInWithPassword,mocks.resetPasswordForEmail,mocks.updateUser])f.mockResolvedValue({data:{},error:null});});
describe('Contas e recuperação',()=>{
 it('cadastra participante sem permitir selecionar professor e exige confirmação de senha',async()=>{
  const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Criar conta'}));await user.selectOptions(screen.getByLabelText('Sexo'),'female');await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'brazil');await user.click(screen.getByLabelText('Aluno de graduação em odontologia'));await user.selectOptions(screen.getByLabelText('Tempo de graduação'),'undergraduate');
  await user.type(screen.getByLabelText('Nome ou pseudônimo'),'Estudante');await user.type(screen.getByLabelText('E-mail'),'student@example.test');await user.type(screen.getByLabelText('Senha',{exact:true}),'uma-senha-forte-123');await user.type(screen.getByLabelText('Confirmar senha'),'outra-senha-123');await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(mocks.registerAccount).not.toHaveBeenCalled();
  await user.clear(screen.getByLabelText('Confirmar senha'));await user.type(screen.getByLabelText('Confirmar senha'),'uma-senha-forte-123');await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(mocks.registerAccount).toHaveBeenCalledWith('student@example.test','uma-senha-forte-123','Estudante',{sex:'female',region:'brazil',professional_categories:['undergraduate'],professional_experience:'undergraduate'});expect(mocks.signInWithPassword).toHaveBeenCalledWith({email:'student@example.test',password:'uma-senha-forte-123'});
  expect(screen.getByRole('status')).toHaveTextContent('Conta criada. Você já está conectado.');
 });
 it('define a senha pelo link individual sem depender de e-mail ou de sessão anterior',async()=>{
  mocks.setupToken='a'.repeat(64);const user=userEvent.setup();render(<AuthPage/>);
  await user.type(screen.getByLabelText('Nova senha'),'senha-nova-segura-123');await user.type(screen.getByLabelText('Confirmar senha'),'senha-nova-segura-123');
  await user.click(screen.getByRole('button',{name:'Salvar nova senha'}));
  expect(mocks.setPasswordFromLink).toHaveBeenCalledWith('a'.repeat(64),'senha-nova-segura-123');expect(mocks.updateUser).not.toHaveBeenCalled();
  expect(mocks.clearPasswordSetupToken).toHaveBeenCalled();expect(mocks.signInWithPassword).toHaveBeenCalledWith({email:'teacher@example.test',password:'senha-nova-segura-123'});
 });
 it('não apresenta cadastro concluído quando o servidor recusa conta existente',async()=>{
  mocks.registerAccount.mockRejectedValue(new Error('Não foi possível criar a conta. Se já tem cadastro, use Entrar com sua senha anterior.'));
  const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Criar conta'}));await user.selectOptions(screen.getByLabelText('Sexo'),'female');await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'brazil');await user.click(screen.getByLabelText('Aluno de graduação em odontologia'));await user.selectOptions(screen.getByLabelText('Tempo de graduação'),'undergraduate');
  await user.type(screen.getByLabelText('Nome ou pseudônimo'),'Estudante');await user.type(screen.getByLabelText('E-mail'),'student@example.test');
  await user.type(screen.getByLabelText('Senha',{exact:true}),'uma-senha-forte-123');await user.type(screen.getByLabelText('Confirmar senha'),'uma-senha-forte-123');
  await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(screen.getByRole('alert')).toHaveTextContent('use Entrar');expect(mocks.signInWithPassword).not.toHaveBeenCalled();
 });
 it('solicita recuperação e não revela se uma conta existe',async()=>{
  const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Esqueci minha senha'}));await user.type(screen.getByLabelText('E-mail'),'student@example.test');await user.click(screen.getByRole('button',{name:'Enviar link de recuperação'}));
  expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith('student@example.test',{redirectTo:'http://localhost/'});expect(screen.getByRole('status')).toHaveTextContent('Se houver uma conta elegível');
 });
 it('permite salvar nova senha ao receber sessão de recuperação',async()=>{
  mocks.recovery=true;const user=userEvent.setup();render(<AuthPage/>);await user.type(screen.getByLabelText('Nova senha'),'senha-nova-segura-123');await user.type(screen.getByLabelText('Confirmar senha'),'senha-nova-segura-123');await user.click(screen.getByRole('button',{name:'Salvar nova senha'}));expect(mocks.updateUser).toHaveBeenCalledWith({password:'senha-nova-segura-123'});expect(mocks.clearRecovery).toHaveBeenCalled();
 });
});
it('envia várias formações e exige ao menos uma opção antes de cadastrar',async()=>{
 const user=userEvent.setup();render(<AuthPage/>);await user.click(screen.getByRole('button',{name:'Criar conta'}));await user.selectOptions(screen.getByLabelText('Sexo'),'female');await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'brazil');
 await user.type(screen.getByLabelText('Nome ou pseudônimo'),'Dentista');await user.type(screen.getByLabelText('E-mail'),'student@example.test');
 await user.type(screen.getByLabelText('Senha',{exact:true}),'uma-senha-forte-123');await user.type(screen.getByLabelText('Confirmar senha'),'uma-senha-forte-123');
 await user.selectOptions(screen.getByLabelText('Tempo de graduação'),'21_plus');
 await user.click(screen.getByRole('button',{name:'Cadastrar'}));expect(mocks.registerAccount).not.toHaveBeenCalled();
 expect(screen.getByRole('alert')).toHaveTextContent('Selecione sua formação');
 await user.click(screen.getByLabelText('Cirurgião-dentista especialista na área do diagnóstico oral'));
 await user.click(screen.getByLabelText('Cirurgião-dentista especialista em áreas não afins ao diagnóstico oral'));
 await user.click(screen.getByRole('button',{name:'Cadastrar'}));
 expect(mocks.registerAccount).toHaveBeenCalledWith('student@example.test','uma-senha-forte-123','Dentista',{sex:'female',region:'brazil',professional_categories:['oral_diagnosis_specialist','other_specialist'],professional_experience:'21_plus'});
});
