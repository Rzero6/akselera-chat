# Akselera Chat

A WhatsApp Web-style 1-on-1 chat app. UI text is in Indonesian.

## 1. Stack and infrastructure

| Piece                                           | Why                                                                                                                                                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js (App Router)**                        | Server Components and Server Actions for data fetching and auth, client components only where interactivity is needed.                                                                                    |
| **Supabase** (Postgres + Auth + RLS + Realtime) | One free service for database, login and live updates. Row Level Security is enforced in the database, so data stays protected even if someone calls the API directly and skips the UI.                   |
| **Vercel**                                      | Free tier and the smoothest hosting for Next.js.                                                                                                                                                          |
| **Tailwind CSS v4**                             | Utility styling with a black/white/gray brand palette.                                                                                                                                                    |
| **Light/dark theme**                            | Small custom implementation (`ThemeProvider`, `ThemeToggle`, an inline script in `src/lib/theme-script.ts` that sets the theme before first paint). It replaced `next-themes`, which is not a dependency. |
| **Keep-alive cron**                             | `vercel.json` calls `/api/health` daily. It runs a trivial `select` on `profiles`, which prevents the free Supabase project from pausing after inactivity.                                                |

## 2. Run locally

1. Clone the repo and run `npm install`.
2. Create a project at [supabase.com](https://supabase.com).
3. In **SQL Editor**, run these files **in this order**:
   1. `sql/schema.sql`
   2. `sql/chat_list.sql`
4. In **Authentication > Providers > Email**, turn **off** "Confirm email".
5. In **Authentication > Users**, create a few users (a profile row is created automatically by a trigger).
6. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`: the base project URL, e.g. `https://<project-ref>.supabase.co` (without `/rest/v1`).
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the publishable (anon) key.
7. `npm run dev`, then open <http://localhost:3000>.

## 3. Database structure

### Tables (`sql/schema.sql`, plus one column from `sql/chat_list.sql`)

**`profiles`**: one row per user, created by a trigger.

- `id` uuid PK, references `auth.users(id)` (cascade delete)
- `name` text, defaults to `raw_user_meta_data.name` or the part of the email before `@`
- `email` text
- `created_at` timestamptz

**`conversations`**: a 1-on-1 chat.

- `id` uuid PK
- `created_at` timestamptz

**`conversation_members`**: who is in which conversation.

- `conversation_id` uuid, references `conversations` (cascade)
- `user_id` uuid, references `profiles` (cascade)
- PK `(conversation_id, user_id)`
- `last_read_at` timestamptz, default `-infinity` (added by `chat_list.sql`). Messages from the other user newer than this count as unread.

**`messages`**

- `id` uuid PK
- `conversation_id` uuid, references `conversations` (cascade)
- `sender_id` uuid, references `profiles` (cascade)
- `content` text, not blank and at most 4000 characters (check constraint)
- `created_at` timestamptz
- Indexes: `messages(conversation_id, created_at desc)` and `conversation_members(user_id)`.

### Functions

| Function                 | Security            | What it does                                                                                                                                                                                                                        |
| ------------------------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `handle_new_user()`      | trigger, definer    | Inserts the `profiles` row when an `auth.users` row is created.                                                                                                                                                                     |
| `is_member(conv)`        | definer, stable     | True if the current user is a member of `conv`. Used by RLS policies; definer avoids recursive policies.                                                                                                                            |
| `start_chat(other_user)` | definer             | Returns the existing 1-on-1 conversation with `other_user`, or creates the conversation and both memberships. Rejects unauthenticated calls, chatting with yourself, and unknown users.                                             |
| `mark_read(conv)`        | definer             | Sets `last_read_at = now()` on the caller's own membership row.                                                                                                                                                                     |
| `get_my_chats()`         | **invoker**, stable | Returns for each of my conversations: `conversation_id`, `partner_id`, `partner_name`, `partner_email`, `last_message`, `last_message_at`, `unread_count`, newest first. Only conversations with at least one message are returned. |

`messages` is added to the `supabase_realtime` publication.

## 4. Security

**RLS is enabled on all four tables.**

- `profiles`: any logged-in user can `select` (needed for the new-chat picker).
- `conversations` and `conversation_members`: `select` only if `is_member(...)`.
- `messages`: `select` only in conversations you belong to; `insert` only with `sender_id = auth.uid()` and `is_member(conversation_id)`.
- There are no `insert`/`update`/`delete` policies for the other cases, so those are denied by default. Messages cannot be edited or deleted, and conversations/memberships cannot be written directly.

**Why `start_chat` and `mark_read` are `security definer` RPCs.**

- Creating a conversation needs to write to several tables that clients cannot write to. `start_chat` does that in one controlled step, so a user can only create conversations they are part of.
- `mark_read` updates only the row where `user_id = auth.uid()` and always uses `now()`. A user cannot mark someone else's membership as read or set an arbitrary timestamp to fake read status.
- Both use `set search_path = ''`, and `execute` is revoked from `public` and `anon` and granted to `authenticated` only.

**Keys.** Only the publishable key is used in the browser and on the server. No service-role key is used anywhere. Never commit `.env.local`.

**Testing RLS** in the SQL Editor (replace the UUID with a user who is _not_ in the conversation):

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<other-user-uuid>","role":"authenticated"}', true);
select * from public.messages;   -- returns 0 rows
rollback;
```

## 5. Design decisions

- **All logged-in users can see all profiles.** Required for the new-chat picker.
- **Chat search is client-side.** It filters the chats already loaded in the sidebar; it does not run a new query.
- **A conversation appears in the sidebar only after its first message.** Starting a chat with nobody-said-anything-yet does not create an empty entry.
- **Unread counts are derived**, not stored per message: the count of messages from the other user with `created_at > last_read_at`.
- **Realtime is implemented.** The open chat subscribes to new `messages` inserts (filtered by conversation) and the sidebar subscribes to inserts to refresh the list and badges. Realtime respects RLS. When a message arrives in the chat that is open, `mark_read` is called so no badge appears.
- **Fast chat switching.** Sidebar items are `next/link` links (client-side navigation and prefetching). Clicking one highlights it immediately via `useTransition` + `useOptimistic`, and `chat/[id]/loading.tsx` shows a skeleton while messages load. `mark_read` is fire-and-forget from an effect after the chat mounts, so it never blocks opening a chat.
- **Login form.** Pill-style inputs with a clear (x) button per field and a show/hide password toggle. The "Masuk" button is disabled with a spinner while the request is in flight (`useFormStatus`). After a failed login the typed email and password are kept and only "Email atau password salah" is shown.
- **Self-registration.** `/register` (name, email, password, confirm password) calls `supabase.auth.signUp()` and redirects to `/` on success; the `handle_new_user` trigger creates the profile. The password must be at least 8 characters, a mismatch shows "Konfirmasi password tidak cocok" without sending a request, and a duplicate email shows "Email sudah terdaftar". `/login` and `/register` are the public routes (the middleware redirects logged-in users away from both) and link to each other.
- **Logout confirmation.** "Keluar" in the user menu opens a "Yakin ingin keluar?" dialog (Batal / Keluar); the existing logout action only runs on confirm.
- **New chat dialog.** Opening "+ Chat baru" loads all other users right away (RLS already lets any logged-in user read profiles). The search box filters that list client-side; each row has an avatar, name, email and a radio button, and "Mulai chat" calls `start_chat`.

## 6. AI tools used

- **Claude (chat)**: used to design the database schema and RLS policies, plan the feature breakdown into build steps, write the prompts given to GitHub Copilot, and debug issues along the way.
- **GitHub Copilot (VS Code)**: used to generate and edit the actual Next.js/TypeScript code from the prompts above, one feature at a time (auth, chat logic, chat list, styling, header, unread badges).

## 7. Unfinished / not built

- No rate limiting (message sending, login, `start_chat`).
- No automated tests and no CI.
- No versioned migrations: the schema is two plain SQL files run by hand.
- No online/typing status and no delivery/read receipts shown to the sender (read state is tracked per conversation only).
- No file or image messages, only text.
- No group chats, and no message edit/delete.
- No email confirmation or password reset: sign-up relies on email confirmation being off in Supabase.
- No pagination: all messages in a conversation are loaded at once.
