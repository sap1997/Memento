-- Site-wide visit tracking for the private /admin/stats page.
-- Stores only a daily HMAC of IP+UA (visitor_hash), never raw IPs.

create table public.site_visits (
  visitor_hash text not null check (visitor_hash ~ '^[a-f0-9]{64}$'),
  day          date not null,
  path         text not null check (char_length(path) between 1 and 512),
  created_at   timestamptz not null default now(),
  primary key (visitor_hash, day, path)
);

create index site_visits_day_idx on public.site_visits (day);
create index site_visits_path_day_idx on public.site_visits (path, day);

alter table public.site_visits enable row level security;

revoke all on public.site_visits from anon, authenticated;
grant select, insert, update, delete on public.site_visits to service_role;

-- Insert-once helper (refresh / duplicate beacons do not inflate counts).
create function public.wishora_record_site_visit(
  p_visitor_hash text,
  p_day date,
  p_path text
) returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_inserted integer;
begin
  insert into public.site_visits (visitor_hash, day, path)
  values (p_visitor_hash, p_day, p_path)
  on conflict do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted > 0;
end;
$$;

revoke execute on function public.wishora_record_site_visit(text, date, text) from public, anon, authenticated;
grant execute on function public.wishora_record_site_visit(text, date, text) to service_role;
