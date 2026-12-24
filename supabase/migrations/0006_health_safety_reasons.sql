alter table public.health_profiles
add column if not exists safety_flag_reasons text[] not null default '{}';
