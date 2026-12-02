export const professionalCategories = [
 { value: 'undergraduate', label: 'Aluno de graduação em odontologia' },
 { value: 'general_dentist', label: 'Cirurgião-dentista sem especialização' },
 { value: 'oral_diagnosis_specialist', label: 'Cirurgião-dentista especialista na área do diagnóstico oral' },
 { value: 'other_specialist', label: 'Cirurgião-dentista especialista em áreas não afins ao diagnóstico oral' },
 { value: 'medical_undergraduate', label: 'Aluno de graduação em medicina' },
 { value: 'oral_health_technician', label: 'Técnico em saúde bucal' },
 { value: 'physician', label: 'Médico' },
 { value: 'head_neck_surgeon', label: 'Cirurgião de cabeça e pescoço' },
 { value: 'otolaryngologist', label: 'Otorrinolaringologista' },
] as const;
export const regionOptions = [
 { value: 'brazil', label: 'Brasil' },
 { value: 'latin_america_except_brazil', label: 'América Latina (excetuando o Brasil)' },
 { value: 'north_america', label: 'América do Norte' },
 { value: 'asia', label: 'Ásia' },
 { value: 'oceania', label: 'Oceania' },
] as const;
export type ParticipantRegion = typeof regionOptions[number]['value'];
export const validRegion = (value: unknown): value is ParticipantRegion => regionOptions.some(option => option.value === value);
export const sexOptions = [
 { value: 'male', label: 'Masculino' },
 { value: 'female', label: 'Feminino' },
 { value: 'other', label: 'Outros' },
] as const;
export type ParticipantSex = typeof sexOptions[number]['value'];
export const validSex = (value: unknown): value is ParticipantSex => sexOptions.some(option => option.value === value);
export const professionalExperience = [
 { value: 'undergraduate', label: 'Ainda graduando' },
 { value: 'none', label: 'Não tem' },
 { value: 'up_to_5', label: 'Até 5 anos' },
 { value: '6_to_10', label: 'Entre 6 e 10 anos' },
 { value: '11_to_20', label: 'De 11 a 20 anos' },
 { value: '21_plus', label: '21 anos ou mais' },
] as const;
export type ProfessionalCategory = typeof professionalCategories[number]['value'];
export type ProfessionalExperience = typeof professionalExperience[number]['value'];
export interface ParticipantBackground {
 sex?: ParticipantSex;
 region?: ParticipantRegion;
 professional_categories: ProfessionalCategory[];
 professional_experience: ProfessionalExperience;
}
export function validBackground(categories: unknown, experience: unknown): boolean {
 return Array.isArray(categories) && categories.length >= 1 && categories.length <= professionalCategories.length
  && new Set(categories).size === categories.length
  && categories.every(value => professionalCategories.some(option => option.value === value))
  && professionalExperience.some(option => option.value === experience);
}
