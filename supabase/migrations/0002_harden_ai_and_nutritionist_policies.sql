-- Tighten assistant message authorship and allow assigned nutritionists to review incoming requests.
drop policy if exists ai_messages_owner_all on public.ai_messages;
create policy ai_messages_owner_read on public.ai_messages
for select to authenticated
using (exists (
  select 1 from public.ai_conversations c
  where c.id = conversation_id and c.user_id = auth.uid()
));
create policy ai_messages_user_insert on public.ai_messages
for insert to authenticated
with check (
  role = 'user'
  and exists (
    select 1 from public.ai_conversations c
    where c.id = conversation_id and c.user_id = auth.uid()
  )
);

create policy consultation_target_nutritionist_read on public.consultation_requests
for select to authenticated
using (
  nutritionist_id = auth.uid()
  and public.current_app_role() = 'nutritionist'
);

create policy nutritionist_profiles_admin_manage on public.nutritionist_profiles
for all to authenticated
using (public.is_admin())
with check (public.is_admin());
