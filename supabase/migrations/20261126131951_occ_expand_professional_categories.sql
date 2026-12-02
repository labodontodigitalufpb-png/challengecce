-- Expand descriptive background options; preserve existing codes and access policies.
-- 'undergraduate' now displays as undergraduate dental student.
alter table public.occ_profiles
 drop constraint occ_profile_categories_valid,
 add constraint occ_profile_categories_valid check (
  cardinality(professional_categories) <= 9
  and array_position(professional_categories,null) is null
  and professional_categories <@ array[
   'undergraduate','general_dentist','oral_diagnosis_specialist','other_specialist',
   'medical_undergraduate','oral_health_technician','physician','head_neck_surgeon','otolaryngologist'
  ]::text[]
 );
