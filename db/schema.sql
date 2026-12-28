create table if not exists bookings (
  id            bigserial primary key,
  code          text        not null unique,
  event_slug    text        not null,
  tier          text        not null check (tier in ('mehfil', 'baithak', 'jalsa')),
  quantity      integer     not null check (quantity between 1 and 50),
  promo_code    text        not null,
  full_name     text        not null,
  mobile        text        not null,
  email         text        not null,
  organisation  text,
  status        text        not null default 'confirmed'
                            check (status in ('confirmed', 'cancelled')),
  checked_in_count integer  not null default 0 check (checked_in_count >= 0),
  checked_in_at timestamptz,
  last_checked_in_at timestamptz,
  created_at    timestamptz not null default now()
);

-- A guest may book as often as they like, including the same tier twice,
-- and each booking is its own ticket. Dropped by name for databases
-- created while one booking per number per tier was the rule.
drop index if exists bookings_one_per_mobile_idx;

create index if not exists bookings_mobile_idx
  on bookings (event_slug, tier, mobile)
  where status = 'confirmed';

create index if not exists bookings_capacity_idx
  on bookings (event_slug, tier)
  where status = 'confirmed';

create index if not exists bookings_created_at_idx
  on bookings (created_at desc);

create index if not exists bookings_checkin_idx
  on bookings (event_slug, checked_in_at);

create table if not exists promo_codes (
  code        text        primary key,
  event_slug  text        not null,
  tier        text        not null check (tier in ('mehfil', 'baithak', 'jalsa')),
  max_tickets integer     not null check (max_tickets between 1 and 50),
  active      boolean     not null default true,
  note        text,
  created_at  timestamptz not null default now()
);

create index if not exists promo_codes_event_idx
  on promo_codes (event_slug)
  where active;

-- Widen the tier check on databases created before Mehfil existed.
-- Drop-then-add keeps this re-runnable.
alter table bookings drop constraint if exists bookings_tier_check;
alter table bookings add constraint bookings_tier_check
  check (tier in ('mehfil', 'baithak', 'jalsa'));

alter table promo_codes drop constraint if exists promo_codes_tier_check;
alter table promo_codes add constraint promo_codes_tier_check
  check (tier in ('mehfil', 'baithak', 'jalsa'));
