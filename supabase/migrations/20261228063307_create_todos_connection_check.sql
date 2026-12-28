-- Temporary connection-check table. Drop after verifying the app can read it.

create table public.todos (
  id bigint primary key generated always as identity,
  title text not null
);

insert into public.todos (title)
values ('Supabase connection check');

grant select on public.todos to anon;

alter table public.todos enable row level security;

create policy "public can read todos"
on public.todos
for select
to anon
using (true);
