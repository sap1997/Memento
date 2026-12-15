-- Wishora core schema.
-- All access goes through the server using the service role. Row level security is
-- enabled on every table with NO policies, and anon/authenticated roles have no
-- privileges, so the public Supabase API cannot list or read anything.

create table public.gifts (
  id                uuid primary key default gen_random_uuid(),
  public_id         text not null unique check (public_id ~ '^[A-Za-z0-9_-]{16}$'),
  edit_token_hash   text not null check (edit_token_hash ~ '^[a-f0-9]{64}$'),
  occasion          text not null check (occasion in (
                      'birthday', 'anniversary', 'i-love-you', 'sorry', 'thank-you',
                      'friendship', 'proposal', 'missing-you', 'congratulations', 'just-because')),
  package           text not null check (package in ('mini', 'premium', 'ultimate')),
  reveal_style      text not null check (reveal_style in ('gift', 'letter')),
  sender_name       text not null,
  recipient_name    text not null,
  message           text not null,
  final_question    text,
  since_date        date,
  unlock_at         timestamptz,
  status            text not null default 'draft'
                      check (status in ('draft', 'pending_payment', 'paid', 'expired')),
  payment_id        text unique,
  razorpay_order_id text unique,
  amount_paise      integer not null check (amount_paise > 0),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  paid_at           timestamptz,
  expires_at        timestamptz not null,
  view_count        integer not null default 0 check (view_count >= 0),
  opened_at         timestamptz,
  answer            text check (answer in ('yes', 'no')),

  constraint gifts_content_lengths check (
    status = 'expired' or (
      char_length(sender_name) between 1 and 40
      and char_length(recipient_name) between 1 and 40
      and char_length(message) between 1 and 400
      and (final_question is null or char_length(final_question) between 3 and 120)
    )
  ),
  constraint gifts_final_question_letter_only check (final_question is null or reveal_style = 'letter'),
  constraint gifts_unlock_ultimate_only check (unlock_at is null or package = 'ultimate'),
  constraint gifts_since_date_range check (since_date is null or since_date >= date '1900-01-01'),
  constraint gifts_paid_has_payment check (status <> 'paid' or (payment_id is not null and paid_at is not null))
);

create index gifts_status_expires_idx on public.gifts (status, expires_at);

create table public.gift_photos (
  id         uuid primary key default gen_random_uuid(),
  gift_id    uuid not null references public.gifts (id) on delete cascade,
  r2_key     text not null unique check (r2_key ~ '^gifts/[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$'),
  width      integer not null check (width > 0 and width <= 4000),
  height     integer not null check (height > 0 and height <= 4000),
  position   smallint not null check (position between 0 and 4),
  created_at timestamptz not null default now(),
  unique (gift_id, position)
);

create index gift_photos_gift_idx on public.gift_photos (gift_id);

-- Razorpay webhook deliveries already processed (idempotency).
create table public.webhook_events (
  event_id    text primary key,
  event_type  text not null,
  received_at timestamptz not null default now()
);

-- Audit trail of payment state changes.
create table public.payment_events (
  id                  bigint generated always as identity primary key,
  gift_id             uuid references public.gifts (id) on delete set null,
  razorpay_order_id   text,
  razorpay_payment_id text,
  event               text not null,
  amount_paise        integer,
  detail              jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now()
);

create index payment_events_order_idx on public.payment_events (razorpay_order_id);

-- Lightweight product analytics. No names, messages, emails or IP addresses.
create table public.analytics_events (
  id         bigint generated always as identity primary key,
  name       text not null check (name in (
               'gift_created', 'package_selected', 'checkout_started', 'payment_succeeded',
               'payment_failed', 'gift_opened', 'gift_viewed', 'share_clicked', 'final_answer')),
  gift_id    uuid references public.gifts (id) on delete set null,
  props      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index analytics_events_name_created_idx on public.analytics_events (name, created_at);

-- One row per gift, visitor (salted hash) and day, so polling and refreshes don't inflate views.
create table public.gift_views (
  gift_id      uuid not null references public.gifts (id) on delete cascade,
  visitor_hash text not null check (visitor_hash ~ '^[a-f0-9]{64}$'),
  day          date not null,
  primary key (gift_id, visitor_hash, day)
);

create index gift_views_day_idx on public.gift_views (day);

create table public.rate_limits (
  key      text primary key,
  count    integer not null,
  reset_at timestamptz not null
);

create index rate_limits_reset_idx on public.rate_limits (reset_at);

-- Lock everything down.
alter table public.gifts            enable row level security;
alter table public.gift_photos      enable row level security;
alter table public.webhook_events   enable row level security;
alter table public.payment_events   enable row level security;
alter table public.analytics_events enable row level security;
alter table public.gift_views       enable row level security;
alter table public.rate_limits      enable row level security;

revoke all on public.gifts, public.gift_photos, public.webhook_events, public.payment_events,
  public.analytics_events, public.gift_views, public.rate_limits from anon, authenticated;

grant select, insert, update, delete on public.gifts, public.gift_photos, public.webhook_events,
  public.payment_events, public.analytics_events, public.gift_views, public.rate_limits to service_role;

-- Atomically marks a gift paid after a verified payment.
-- Returns: paid | already_paid | duplicate | amount_mismatch | not_found
create function public.wishora_mark_gift_paid(
  p_order_id text,
  p_payment_id text,
  p_amount_paise integer,
  p_retention_days integer
) returns text
language plpgsql
set search_path = public
as $$
declare
  g public.gifts%rowtype;
begin
  select * into g from public.gifts where razorpay_order_id = p_order_id for update;
  if not found or g.status = 'expired' then
    return 'not_found';
  end if;
  if g.status = 'paid' then
    return case when g.payment_id = p_payment_id then 'already_paid' else 'duplicate' end;
  end if;
  if g.amount_paise <> p_amount_paise then
    return 'amount_mismatch';
  end if;
  update public.gifts
     set status = 'paid',
         payment_id = p_payment_id,
         paid_at = now(),
         updated_at = now(),
         expires_at = greatest(now(), coalesce(unlock_at, now())) + make_interval(days => p_retention_days)
   where id = g.id;
  return 'paid';
end;
$$;

-- Adds a photo in the lowest free slot while enforcing the package limit under a row lock.
-- Returns: added | limit | not_editable | not_found
create function public.wishora_add_photo(
  p_gift_id uuid,
  p_photo_id uuid,
  p_r2_key text,
  p_width integer,
  p_height integer,
  p_max_photos integer
) returns table (result text, photo_position integer)
language plpgsql
set search_path = public
as $$
declare
  v_status text;
  v_count integer;
  v_position integer;
begin
  select status into v_status from public.gifts where id = p_gift_id for update;
  if not found then
    return query select 'not_found'::text, null::integer;
    return;
  end if;
  if v_status not in ('draft', 'pending_payment') then
    return query select 'not_editable'::text, null::integer;
    return;
  end if;
  select count(*) into v_count from public.gift_photos where gift_id = p_gift_id;
  if v_count >= p_max_photos then
    return query select 'limit'::text, null::integer;
    return;
  end if;
  select min(s) into v_position
    from generate_series(0, 4) as s
   where s not in (select position from public.gift_photos where gift_id = p_gift_id);
  insert into public.gift_photos (id, gift_id, r2_key, width, height, position)
  values (p_photo_id, p_gift_id, p_r2_key, p_width, p_height, v_position);
  return query select 'added'::text, v_position;
end;
$$;

-- Records a deduplicated view. Returns true only the first time a visitor is seen on a day.
create function public.wishora_record_view(
  p_gift_id uuid,
  p_visitor_hash text,
  p_day date
) returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_inserted integer;
begin
  insert into public.gift_views (gift_id, visitor_hash, day)
  values (p_gift_id, p_visitor_hash, p_day)
  on conflict do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted > 0 then
    update public.gifts set view_count = view_count + 1 where id = p_gift_id;
    return true;
  end if;
  return false;
end;
$$;

-- Fixed-window rate limiter.
create function public.wishora_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
) returns table (allowed boolean, remaining integer, reset_at timestamptz)
language plpgsql
set search_path = public
as $$
declare
  v_count integer;
  v_reset timestamptz;
begin
  insert into public.rate_limits as r (key, count, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set count = case when r.reset_at <= now() then 1 else r.count + 1 end,
        reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
  returning r.count, r.reset_at into v_count, v_reset;
  return query select v_count <= p_limit, greatest(p_limit - v_count, 0), v_reset;
end;
$$;

revoke execute on function public.wishora_mark_gift_paid(text, text, integer, integer) from public, anon, authenticated;
revoke execute on function public.wishora_add_photo(uuid, uuid, text, integer, integer, integer) from public, anon, authenticated;
revoke execute on function public.wishora_record_view(uuid, text, date) from public, anon, authenticated;
revoke execute on function public.wishora_rate_limit(text, integer, integer) from public, anon, authenticated;

grant execute on function public.wishora_mark_gift_paid(text, text, integer, integer) to service_role;
grant execute on function public.wishora_add_photo(uuid, uuid, text, integer, integer, integer) to service_role;
grant execute on function public.wishora_record_view(uuid, text, date) to service_role;
grant execute on function public.wishora_rate_limit(text, integer, integer) to service_role;
