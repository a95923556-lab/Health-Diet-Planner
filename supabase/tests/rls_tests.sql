-- pgTAP RLS test suite skeleton for Health Diet Planner
begin;
select plan(6);

-- 1. Verify RLS is enabled on sensitive health tables
select ok((select relrowsecurity from pg_class where relname = 'food_diary_entries'), 'food_diary_entries has RLS enabled');
select ok((select relrowsecurity from pg_class where relname = 'ai_conversations'), 'ai_conversations has RLS enabled');
select ok((select relrowsecurity from pg_class where relname = 'diet_plans'), 'diet_plans has RLS enabled');
select ok((select relrowsecurity from pg_class where relname = 'subscriptions'), 'subscriptions has RLS enabled');
select ok((select relrowsecurity from pg_class where relname = 'admin_audit_logs'), 'admin_audit_logs has RLS enabled');
select ok((select relrowsecurity from pg_class where relname = 'recipes'), 'recipes has RLS enabled');

select * from finish();
rollback;
