-- =========================================================
-- Akselera.Tech Chat - Supabase schema
-- Jalankan sekali di Supabase > SQL Editor > New query > Run
-- =========================================================

-- 1. TABEL ----------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (length(trim(content)) > 0 and length(content) <= 4000),
  created_at timestamptz not null default now()
);

create index on public.messages (conversation_id, created_at desc);
create index on public.conversation_members (user_id);

-- 2. PROFIL OTOMATIS SAAT USER BARU DIBUAT ------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 3. HELPER: apakah user login adalah member percakapan ------
-- security definer supaya policy tidak rekursif
create function public.is_member(conv uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = conv and user_id = auth.uid()
  );
$$;

-- 4. ROW LEVEL SECURITY --------------------------------------
alter table public.profiles             enable row level security;
alter table public.conversations        enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages             enable row level security;

-- Semua user login boleh lihat daftar profil (untuk pilih lawan chat)
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

-- Hanya lihat percakapan & member percakapan yang dia ikuti
create policy "conversations_select" on public.conversations
  for select to authenticated using (public.is_member(id));

create policy "members_select" on public.conversation_members
  for select to authenticated using (public.is_member(conversation_id));

-- Pesan: baca hanya di percakapan miliknya; kirim hanya sebagai dirinya sendiri
create policy "messages_select" on public.messages
  for select to authenticated using (public.is_member(conversation_id));

create policy "messages_insert" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.is_member(conversation_id));

-- Tidak ada policy INSERT/UPDATE/DELETE lain => otomatis ditolak.
-- Pembuatan percakapan hanya lewat fungsi start_chat() di bawah.

-- 5. RPC: mulai chat 1-on-1 -----------------------------------
create function public.start_chat(other_user uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  conv uuid;
begin
  if me is null then raise exception 'not authenticated'; end if;
  if other_user = me then raise exception 'cannot chat with yourself'; end if;
  if not exists (select 1 from public.profiles where id = other_user) then
    raise exception 'user not found';
  end if;

  -- pakai percakapan lama kalau sudah ada
  select a.conversation_id into conv
  from public.conversation_members a
  join public.conversation_members b on a.conversation_id = b.conversation_id
  where a.user_id = me and b.user_id = other_user
  limit 1;

  if conv is null then
    insert into public.conversations default values returning id into conv;
    insert into public.conversation_members (conversation_id, user_id)
    values (conv, me), (conv, other_user);
  end if;

  return conv;
end;
$$;

revoke execute on function public.start_chat(uuid) from public, anon;
grant  execute on function public.start_chat(uuid) to authenticated;

-- 6. REALTIME (bonus) -----------------------------------------
-- Realtime tetap menghormati RLS, jadi pesan orang lain tidak bocor
alter publication supabase_realtime add table public.messages;