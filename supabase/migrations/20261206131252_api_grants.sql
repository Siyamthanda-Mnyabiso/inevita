-- Table access for the API roles. Row level security still decides which rows.
grant usage on schema public to anon, authenticated;

grant select on public.services, public.projects, public.settings to anon, authenticated;
grant insert on public.consultations to anon, authenticated;

grant insert, update, delete on public.services, public.projects to authenticated;
grant select, update, delete on public.consultations to authenticated;
grant update on public.settings to authenticated;
grant select on public.admins to authenticated;
