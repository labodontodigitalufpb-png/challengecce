import { expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
vi.mock('../src/services/clinical',()=>({listPerformance:async()=>({
 profiles:[
  {id:'one',display_name:'Pessoa A',sex:'male',region:'brazil',professional_categories:['undergraduate'],professional_experience:'none'},
  {id:'two',display_name:'Pessoa B',sex:'female',region:'latin_america_except_brazil',professional_categories:['oral_diagnosis_specialist','other_specialist'],professional_experience:'21_plus'},
  {id:'three',display_name:'Pessoa C',sex:null,region:null,professional_categories:['general_dentist'],professional_experience:'up_to_5'},
 ],
 sessions:[{id:'s1',user_id:'one',started_at:'2026-11-26T12:00:00Z',finished_at:'2026-11-26T12:01:00Z'},{id:'s2',user_id:'two',started_at:'2026-11-26T12:00:00Z',finished_at:'2026-11-26T12:01:00Z'}],questions:[],answers:[],
})}));
import { Performance } from '../src/features/dashboard/Performance';
it('exibe cadastros sem partidas e filtra perfis e desempenho pela formação múltipla e experiência',async()=>{
 const user=userEvent.setup();render(<Performance teacher/>);
 await screen.findByRole('heading',{name:'Cadastro dos participantes'});
 const profiles=screen.getAllByRole('table')[0];
 expect(within(profiles).getByText('Pessoa C')).toBeVisible();
 expect(within(profiles).getByText('21 anos ou mais')).toBeVisible();
 await user.click(screen.getByLabelText('Aluno de graduação em odontologia'));
 expect(within(profiles).getByText('Pessoa A')).toBeVisible();
 expect(within(profiles).queryByText('Pessoa B')).not.toBeInTheDocument();
 await user.click(screen.getByLabelText('Cirurgião-dentista especialista em áreas não afins ao diagnóstico oral'));
 expect(within(profiles).getByText('Pessoa B')).toBeVisible();
 expect(within(profiles).queryByText('Pessoa C')).not.toBeInTheDocument();
 await user.selectOptions(screen.getByLabelText('Tempo de graduação'),'21_plus');
 expect(within(profiles).queryByText('Pessoa A')).not.toBeInTheDocument();
 expect(within(profiles).getByText('Pessoa B')).toBeVisible();
 const games=screen.getAllByRole('table')[2];
 expect(within(games).queryByText('Pessoa A')).not.toBeInTheDocument();
 expect(within(games).getByText('Pessoa B')).toBeVisible();
});
it('não apresenta o cadastro dos demais participantes no histórico pessoal',async()=>{
 render(<Performance/>);await screen.findByRole('heading',{name:'Meu histórico'});
 expect(screen.queryByRole('heading',{name:'Cadastro dos participantes'})).not.toBeInTheDocument();
 expect(screen.queryByRole('group',{name:'Filtrar por formação profissional'})).not.toBeInTheDocument();
});

it('combina sexo, região, formação e tempo de graduação e filtra as partidas',async()=>{
 const user=userEvent.setup();render(<Performance teacher/>);
 await screen.findByRole('heading',{name:'Cadastro dos participantes'});
 const profiles=screen.getAllByRole('table')[0];
 await user.selectOptions(screen.getByLabelText('Sexo'),'female');
 expect(within(profiles).getByText('Pessoa B')).toBeVisible();
 expect(within(profiles).queryByText('Pessoa A')).not.toBeInTheDocument();
 await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'brazil');
 expect(screen.getByText('Nenhum participante encontrado para os filtros selecionados.')).toBeVisible();
 expect(screen.getByText('Nenhuma partida registrada. Os resultados aparecem após iniciar um desafio com a conta conectada.')).toBeVisible();
 await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'latin_america_except_brazil');
 await user.click(screen.getByLabelText('Cirurgião-dentista especialista na área do diagnóstico oral'));
 await user.selectOptions(screen.getByLabelText('Tempo de graduação'),'21_plus');
 expect(within(profiles).getByText('Pessoa B')).toBeVisible();
 expect(within(screen.getAllByRole('table')[2]).getByText('Pessoa B')).toBeVisible();
 await user.selectOptions(screen.getByLabelText('Participante'),'one');
 expect(within(profiles).queryByText('Pessoa B')).not.toBeInTheDocument();
});
it('filtra dados não informados dos cadastros antigos',async()=>{
 const user=userEvent.setup();render(<Performance teacher/>);
 await screen.findByRole('heading',{name:'Cadastro dos participantes'});
 await user.selectOptions(screen.getByLabelText('Sexo'),'not_informed');
 await user.selectOptions(screen.getByLabelText('Região de formação profissional'),'not_informed');
 const profiles=screen.getAllByRole('table')[0];
 expect(within(profiles).getByText('Pessoa C')).toBeVisible();
 expect(within(profiles).queryByText('Pessoa A')).not.toBeInTheDocument();
 expect(within(profiles).queryByText('Pessoa B')).not.toBeInTheDocument();
});
