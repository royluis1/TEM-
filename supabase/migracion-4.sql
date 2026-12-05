alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists dni text;

alter table public.profiles drop constraint if exists profiles_username_check;
alter table public.profiles add constraint profiles_username_check
  check (username is null or char_length(btrim(username)) between 1 and 50);

alter table public.profiles drop constraint if exists profiles_dni_check;
alter table public.profiles add constraint profiles_dni_check
  check (dni is null or dni ~ '^[0-9]{7,8}$');

create unique index if not exists profiles_dni_unique_idx
  on public.profiles (dni) where dni is not null;

grant update (username, dni) on public.profiles to authenticated;
