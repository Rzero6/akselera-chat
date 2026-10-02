-- =========================================================
-- Chat list, unread counts, mark-as-read
-- Run AFTER schema.sql: SQL Editor > New query > Run
-- security invoker on get_my_chats => RLS still applies
-- =========================================================

-- 1. Track when each member last read their side of a conversation
alter table public.conversation_members
  add column if not exists last_read_at timestamptz not null default '-infinity';

-- 2. RPC to mark a conversation as read.
--    security definer + fixed search_path, same pattern as start_chat, so a user
--    can only stamp now() on their OWN membership row, never anyone else's,
--    and can't set an arbitrary timestamp to fake "already read".
create function public.mark_read(conv uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversation_members
  set last_read_at = now()
  where conversation_id = conv and user_id = auth.uid();
end;
$$;

revoke execute on function public.mark_read(uuid) from public, anon;
grant  execute on function public.mark_read(uuid) to authenticated;

-- 3. Chat list for the sidebar: partner info, last message, unread count.
--    Only conversations that have at least one message are returned
--    (an empty conversation just started isn't shown as a "chat" yet).
create function public.get_my_chats()
returns table (
  conversation_id uuid,
  partner_id uuid,
  partner_name text,
  partner_email text,
  last_message text,
  last_message_at timestamptz,
  unread_count bigint
)
language sql
security invoker
stable
set search_path = ''
as $$
  select
    me.conversation_id,
    p.id,
    p.name,
    p.email,
    lm.content,
    lm.created_at,
    (
      select count(*) from public.messages m
      where m.conversation_id = me.conversation_id
        and m.sender_id <> me.user_id
        and m.created_at > me.last_read_at
    )
  from public.conversation_members me
  join public.conversations c on c.id = me.conversation_id
  join public.conversation_members other
    on other.conversation_id = me.conversation_id
   and other.user_id <> me.user_id
  join public.profiles p on p.id = other.user_id
  join lateral (
    select m.content, m.created_at
    from public.messages m
    where m.conversation_id = me.conversation_id
    order by m.created_at desc
    limit 1
  ) lm on true
  where me.user_id = auth.uid()
  order by lm.created_at desc;
$$;

revoke execute on function public.get_my_chats() from public, anon;
grant  execute on function public.get_my_chats() to authenticated;