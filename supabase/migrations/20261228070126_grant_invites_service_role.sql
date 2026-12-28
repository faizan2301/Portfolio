-- Server-only access: the secret/service role bypasses RLS, but still needs table privileges.
grant select, insert, delete on public.invites to service_role;
