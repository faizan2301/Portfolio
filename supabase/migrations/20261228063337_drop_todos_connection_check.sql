-- Connection check succeeded; remove the temporary table.

drop policy if exists "public can read todos" on public.todos;
drop table if exists public.todos;
