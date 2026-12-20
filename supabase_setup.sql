-- FindLost database setup. Paste all of this into Supabase → SQL Editor → New query → Run.

create table if not exists cases (
  id text primary key,
  owner uuid references auth.users default auth.uid(),
  data jsonb not null,
  updated_at timestamptz default now()
);
create table if not exists ads (
  id text primary key,
  owner uuid references auth.users default auth.uid(),
  data jsonb not null,
  approved boolean default false,
  created_at timestamptz default now()
);
create table if not exists admins (email text primary key);

alter table cases  enable row level security;
alter table ads    enable row level security;
alter table admins enable row level security;

create or replace function is_admin() returns boolean
language sql security definer stable as $$
  select exists (select 1 from admins where email = auth.jwt()->>'email')
$$;

-- Cases: you see your own; the team sees all
create policy "read own cases or admin"   on cases for select using (owner = auth.uid() or is_admin());
create policy "insert own cases"          on cases for insert with check (owner = auth.uid());
create policy "update own cases or admin" on cases for update using (owner = auth.uid() or is_admin());

-- Ads: everyone sees approved posts; you see your own; the team sees and approves all
create policy "read approved ads"         on ads for select using (approved or owner = auth.uid() or is_admin());
create policy "signed-in users post ads"  on ads for insert with check (owner = auth.uid() and approved = false);
create policy "owner or admin update ads" on ads for update using (owner = auth.uid() or is_admin()) with check (is_admin() or approved = false);

-- Your team (add more emails the same way)
insert into admins (email) values ('agayali@gmail.com') on conflict do nothing;

-- Learning loop: outcome counts by item and place type (no personal data). The app reads this to improve its odds.
create or replace view outcome_stats as
  select data->'p'->>'category' as category,
         data->'p'->>'chan'     as chan,
         count(*) filter (where data->>'status' = 'found')               as found,
         count(*) filter (where data->>'status' in ('found','closed'))   as total
  from cases group by 1,2;
grant select on outcome_stats to anon, authenticated;

-- Tips: anyone who sees a poster can send a sighting; only the poster's owner and the team can read them
create table if not exists tips (
  id text primary key,
  ad_id text references ads(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz default now()
);
alter table tips enable row level security;
create policy "anyone can send a tip" on tips for insert with check (true);
create policy "ad owner or admin reads tips" on tips for select
  using (is_admin() or exists (select 1 from ads where ads.id = tips.ad_id and ads.owner = auth.uid()));
grant insert on tips to anon;

-- Feedback: anyone can send; only the team reads and updates it
create table if not exists feedback (
  id text primary key,
  data jsonb not null,
  status text default 'new',
  created_at timestamptz default now()
);
alter table feedback enable row level security;
create policy "anyone can send feedback" on feedback for insert with check (status = 'new');
create policy "team reads feedback"      on feedback for select using (is_admin());
create policy "team updates feedback"    on feedback for update using (is_admin());
grant insert on feedback to anon;
