-- BungoPad Initial Schema
-- Run this in Supabase SQL editor

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ─── Profiles ─────────────────────────────────────────────────────────────────
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  handle          text unique not null check (handle ~ '^[a-z0-9_]{3,20}$'),
  display_name    text not null check (length(display_name) between 1 and 50),
  bio             text check (length(bio) <= 300),
  avatar_url      text,
  verified        boolean not null default false,
  is_author       boolean not null default false,
  is_moderator    boolean not null default false,
  unread_notifications integer not null default 0,
  follower_count  integer not null default 0,
  following_count integer not null default 0,
  story_count     integer not null default 0,
  total_reads     bigint not null default 0,
  joined_at       timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─── User preferences ─────────────────────────────────────────────────────────
create table public.user_preferences (
  user_id         uuid primary key references public.profiles(id) on delete cascade,
  app_theme       text not null default 'dark' check (app_theme in ('dark', 'light')),
  accent          text not null default 'emerald' check (accent in ('emerald','ocean','ember','orchid','rose','sand')),
  read_theme      text not null default 'dark' check (read_theme in ('dark','light','sepia','black')),
  read_font       text not null default 'serif' check (read_font in ('serif', 'sans')),
  read_size       smallint not null default 3 check (read_size between 1 and 5),
  read_spacing    smallint not null default 2 check (read_spacing between 1 and 3),
  tts_voice       text,
  tts_rate        numeric not null default 1.0,
  data_saver      boolean not null default false,
  track_history   boolean not null default true,
  show_mature     boolean not null default false,
  updated_at      timestamptz not null default now()
);

-- ─── Subscriptions (Premium) ──────────────────────────────────────────────────
create table public.subscriptions (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  plan                text not null check (plan in ('monthly', 'annual')),
  status              text not null check (status in ('active', 'cancelled', 'lapsed', 'trialing')),
  current_period_end  timestamptz not null,
  paystack_sub_code   text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index on public.subscriptions(user_id, status);

-- ─── Follows ──────────────────────────────────────────────────────────────────
create table public.follows (
  follower_id  uuid not null references public.profiles(id) on delete cascade,
  followed_id  uuid not null references public.profiles(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);

-- ─── Stories ──────────────────────────────────────────────────────────────────
create table public.stories (
  id              uuid primary key default uuid_generate_v4(),
  author_id       uuid not null references public.profiles(id) on delete cascade,
  slug            text unique not null,
  title           text not null check (length(title) between 1 and 120),
  description     text not null check (length(description) between 50 and 2000),
  cover_url       text,
  language        text not null default 'en',
  story_type      text not null check (story_type in ('fiction','nonfiction','fanfic','poetry')),
  genres          text[] not null default '{}',
  tags            text[] not null default '{}',
  copyright       text not null default 'all_rights',
  audience        text not null default 'everyone' check (audience in ('everyone','teen','mature')),
  status          text not null default 'draft' check (status in ('draft','ongoing','completed','hiatus')),
  views           bigint not null default 0,
  snaps           bigint not null default 0,
  comment_count   integer not null default 0,
  season_count    integer not null default 0,
  part_count      integer not null default 0,
  published_at    timestamptz,
  updated_at      timestamptz not null default now(),
  created_at      timestamptz not null default now()
);
create index on public.stories(author_id);
create index on public.stories(status, updated_at desc);
create index on public.stories using gin(tags);

-- ─── Main characters (author-private — NOT in public story payload) ────────────
create table public.main_characters (
  id          uuid primary key default uuid_generate_v4(),
  story_id    uuid not null references public.stories(id) on delete cascade,
  name        text not null,
  role        text not null check (role in ('protagonist','antagonist','supporting')),
  notes       text check (length(notes) <= 1000),
  sort_order  integer not null default 0
);
create index on public.main_characters(story_id);

-- ─── Seasons ──────────────────────────────────────────────────────────────────
create table public.seasons (
  id          uuid primary key default uuid_generate_v4(),
  story_id    uuid not null references public.stories(id) on delete cascade,
  number      integer not null,
  title       text,
  part_count  integer not null default 0,
  unique (story_id, number)
);

-- ─── Parts (chapters) ─────────────────────────────────────────────────────────
create table public.parts (
  id              uuid primary key default uuid_generate_v4(),
  story_id        uuid not null references public.stories(id) on delete cascade,
  season_id       uuid references public.seasons(id) on delete set null,
  number          integer not null,
  title           text not null check (length(title) between 1 and 120),
  insight         text check (length(insight) <= 500),
  body_json       jsonb,           -- TipTap document JSON with paragraph IDs
  status          text not null default 'draft' check (status in ('draft','scheduled','published')),
  is_locked       boolean not null default false,
  unlock_cost     integer,         -- coins
  word_count      integer not null default 0,
  page_count      integer not null default 0,
  views           bigint not null default 0,
  snaps           bigint not null default 0,
  comment_count   integer not null default 0,
  scheduled_at    timestamptz,
  published_at    timestamptz,
  updated_at      timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  unique (story_id, number)
);
create index on public.parts(story_id, status, number);

-- ─── Pages (frozen at publish) ────────────────────────────────────────────────
create table public.pages (
  id              uuid primary key default uuid_generate_v4(),
  part_id         uuid not null references public.parts(id) on delete cascade,
  number          integer not null,
  word_count      integer not null,
  views           bigint not null default 0,
  snaps           bigint not null default 0,
  comment_count   integer not null default 0,
  unique (part_id, number)
);
create index on public.pages(part_id);

-- ─── Paragraphs (stable IDs) ──────────────────────────────────────────────────
create table public.paragraphs (
  id            text primary key,  -- 'p-a8f3c1k9' — stable forever
  page_id       uuid not null references public.pages(id) on delete cascade,
  part_id       uuid not null references public.parts(id) on delete cascade,
  kind          text not null check (kind in ('text','quote','heading2','heading3','list','scene_break','image','poll')),
  html          text,              -- sanitised inline markup
  items         text[],            -- list items
  image_url     text,
  image_alt     text,
  poll_id       uuid,
  sort_order    integer not null,
  comment_count integer not null default 0
);
create index on public.paragraphs(page_id, sort_order);
create index on public.paragraphs(part_id);

-- ─── Reactions ────────────────────────────────────────────────────────────────
create table public.reactions (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('story','part','page','comment')),
  target_id   uuid not null,
  kind        text not null check (kind in ('snap','fire','eyes')),
  created_at  timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);

-- ─── Comments ─────────────────────────────────────────────────────────────────
create table public.comments (
  id              uuid primary key default uuid_generate_v4(),
  target_type     text not null check (target_type in ('page','paragraph')),
  target_id       text not null,   -- pageId or paragraphId (text for paragraph IDs)
  author_id       uuid not null references public.profiles(id) on delete cascade,
  story_id        uuid not null references public.stories(id) on delete cascade,
  body            text not null check (length(body) <= 2000),
  quoted_text     text check (length(quoted_text) <= 200),
  parent_id       uuid references public.comments(id) on delete cascade,
  snaps           integer not null default 0,
  is_author_reply boolean not null default false,
  is_pinned       boolean not null default false,
  status          text not null default 'visible' check (status in ('visible','hidden_by_author','orphaned','deleted')),
  created_at      timestamptz not null default now(),
  edited_at       timestamptz
);
create index on public.comments(story_id, created_at desc);
create index on public.comments(target_type, target_id);

-- ─── Bookmarks ────────────────────────────────────────────────────────────────
create table public.bookmarks (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  kind          text not null check (kind in ('story','part','paragraph')),
  story_id      uuid not null references public.stories(id) on delete cascade,
  part_id       uuid references public.parts(id) on delete cascade,
  paragraph_id  text,
  quoted_text   text check (length(quoted_text) <= 300),
  created_at    timestamptz not null default now(),
  unique (user_id, kind, story_id, coalesce(part_id::text, ''), coalesce(paragraph_id, ''))
);
create index on public.bookmarks(user_id, kind);

-- ─── Reading progress ─────────────────────────────────────────────────────────
create table public.reading_progress (
  user_id         uuid not null references public.profiles(id) on delete cascade,
  story_id        uuid not null references public.stories(id) on delete cascade,
  part_id         uuid not null references public.parts(id) on delete cascade,
  paragraph_id    text not null,
  page_number     integer not null,
  percent_into_part numeric not null default 0 check (percent_into_part between 0 and 1),
  device_id       text not null,
  updated_at      timestamptz not null default now(),
  primary key (user_id, story_id)
);

-- ─── Read-time batches (Premium payout input) ─────────────────────────────────
create table public.read_time_entries (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  part_id     uuid not null references public.parts(id) on delete cascade,
  page_number integer not null,
  seconds     integer not null check (seconds > 0),
  via_tts     boolean not null default false,
  device_id   text not null,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index on public.read_time_entries(user_id, occurred_at);
create index on public.read_time_entries(part_id);

-- ─── Coin wallet ──────────────────────────────────────────────────────────────
create table public.coin_balances (
  user_id   uuid primary key references public.profiles(id) on delete cascade,
  balance   integer not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table public.coin_transactions (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  kind            text not null check (kind in ('purchase','unlock','refund','bonus')),
  coin_delta      integer not null,
  balance_after   integer not null,
  naira_amount    bigint,          -- kobo
  description     text not null,
  related_part_id uuid references public.parts(id) on delete set null,
  idempotency_key text unique,
  created_at      timestamptz not null default now()
);
create index on public.coin_transactions(user_id, created_at desc);

-- ─── Unlocks ──────────────────────────────────────────────────────────────────
create table public.unlocks (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  part_id     uuid not null references public.parts(id) on delete cascade,
  coins_spent integer not null,
  created_at  timestamptz not null default now(),
  unique (user_id, part_id)
);

-- ─── Author earnings ──────────────────────────────────────────────────────────
create table public.author_earnings (
  id              uuid primary key default uuid_generate_v4(),
  author_id       uuid not null references public.profiles(id) on delete cascade,
  channel         text not null check (channel in ('ads','unlocks','read_time')),
  amount_kobo     bigint not null,    -- integer kobo — NEVER floats
  period_start    date not null,
  period_end      date not null,
  story_id        uuid references public.stories(id) on delete set null,
  part_id         uuid references public.parts(id) on delete set null,
  impressions     integer,            -- ads only
  unlock_count    integer,            -- unlocks only
  read_minutes    integer,            -- read_time only
  pool_minutes    integer,            -- read_time only
  pool_size_kobo  bigint,             -- read_time only
  created_at      timestamptz not null default now()
);
create index on public.author_earnings(author_id, period_start desc);

-- ─── Payout requests ──────────────────────────────────────────────────────────
create table public.payout_requests (
  id                  uuid primary key default uuid_generate_v4(),
  author_id           uuid not null references public.profiles(id) on delete cascade,
  reference           text unique not null,
  amount_kobo         bigint not null,
  fee_kobo            bigint not null default 0,
  net_kobo            bigint not null,
  bank_name           text not null,
  account_number_mask text not null,
  account_name        text not null,
  status              text not null default 'pending' check (status in ('pending','processing','paid','failed','reversed')),
  failure_reason      text,
  idempotency_key     text unique,
  requested_at        timestamptz not null default now(),
  completed_at        timestamptz,
  expected_arrival    timestamptz
);
create index on public.payout_requests(author_id, requested_at desc);

-- ─── Publication records (SHA-256 stamps) ─────────────────────────────────────
create table public.publication_records (
  id              uuid primary key default uuid_generate_v4(),
  version         integer not null default 1,
  digest          char(64) not null unique,  -- SHA-256 hex
  content_hash    char(64) not null,
  story_id        uuid not null references public.stories(id) on delete cascade,
  part_id         uuid not null references public.parts(id) on delete cascade,
  author_id       uuid not null references public.profiles(id) on delete cascade,
  word_count      integer not null,
  published_at    timestamptz not null,
  recorded_at     timestamptz not null default now(),
  superseded_by   uuid references public.publication_records(id)
);
create index on public.publication_records(part_id);
create index on public.publication_records(digest);

-- ─── Notifications ────────────────────────────────────────────────────────────
create table public.notifications (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  type            text not null,
  title           text not null,
  body            text not null,
  href            text not null,
  actor_id        uuid references public.profiles(id) on delete set null,
  grouped_count   integer not null default 1,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);
create index on public.notifications(user_id, is_read, created_at desc);

-- ─── Polls ────────────────────────────────────────────────────────────────────
create table public.polls (
  id              uuid primary key default uuid_generate_v4(),
  part_id         uuid not null references public.parts(id) on delete cascade,
  question        text not null check (length(question) <= 200),
  multiple_choice boolean not null default false,
  closes_at       timestamptz,
  is_closed       boolean not null default false,
  total_votes     integer not null default 0,
  created_at      timestamptz not null default now()
);

create table public.poll_options (
  id        uuid primary key default uuid_generate_v4(),
  poll_id   uuid not null references public.polls(id) on delete cascade,
  text      text not null check (length(text) <= 80),
  votes     integer not null default 0,
  sort_order integer not null
);

create table public.poll_votes (
  user_id   uuid not null references public.profiles(id) on delete cascade,
  poll_id   uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, poll_id)
);

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.subscriptions enable row level security;
alter table public.stories enable row level security;
alter table public.main_characters enable row level security;
alter table public.parts enable row level security;
alter table public.pages enable row level security;
alter table public.paragraphs enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;
alter table public.bookmarks enable row level security;
alter table public.reading_progress enable row level security;
alter table public.coin_balances enable row level security;
alter table public.coin_transactions enable row level security;
alter table public.unlocks enable row level security;
alter table public.notifications enable row level security;
alter table public.publication_records enable row level security;

-- Profiles: public read, own write
create policy "profiles_public_read" on public.profiles for select using (true);
create policy "profiles_own_update" on public.profiles for update using (auth.uid() = id);

-- Stories: public read for published, author full access
create policy "stories_public_read" on public.stories for select using (status <> 'draft' or author_id = auth.uid());
create policy "stories_author_write" on public.stories for all using (author_id = auth.uid());

-- Main characters: author only — NEVER public
create policy "main_chars_author_only" on public.main_characters for all using (
  exists (select 1 from public.stories where id = main_characters.story_id and author_id = auth.uid())
);

-- Parts: public read for published, author full
create policy "parts_public_read" on public.parts for select using (status = 'published' or
  exists (select 1 from public.stories where id = parts.story_id and author_id = auth.uid())
);
create policy "parts_author_write" on public.parts for all using (
  exists (select 1 from public.stories where id = parts.story_id and author_id = auth.uid())
);

-- Pages/paragraphs: public read
create policy "pages_public_read" on public.pages for select using (true);
create policy "paragraphs_public_read" on public.paragraphs for select using (true);

-- Reactions: authenticated users
create policy "reactions_auth" on public.reactions for all using (auth.uid() = user_id);

-- Comments: public read, auth write
create policy "comments_public_read" on public.comments for select using (status = 'visible');
create policy "comments_auth_insert" on public.comments for insert with check (auth.uid() = author_id);
create policy "comments_own_update" on public.comments for update using (auth.uid() = author_id);

-- Bookmarks: own only
create policy "bookmarks_own" on public.bookmarks for all using (auth.uid() = user_id);

-- Reading progress: own only
create policy "progress_own" on public.reading_progress for all using (auth.uid() = user_id);

-- Coin data: own only
create policy "coins_own" on public.coin_balances for all using (auth.uid() = user_id);
create policy "coin_tx_own" on public.coin_transactions for select using (auth.uid() = user_id);

-- Unlocks: own read, server insert
create policy "unlocks_own_read" on public.unlocks for select using (auth.uid() = user_id);

-- Notifications: own only
create policy "notifications_own" on public.notifications for all using (auth.uid() = user_id);

-- Publication records: public read (for verification)
create policy "pub_records_public_read" on public.publication_records for select using (true);

-- User preferences: own only
create policy "prefs_own" on public.user_preferences for all using (auth.uid() = user_id);

-- Subscriptions: own read
create policy "subs_own_read" on public.subscriptions for select using (auth.uid() = user_id);
