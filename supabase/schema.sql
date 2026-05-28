-- Pathly pilot-ready schema
-- Run in Supabase SQL Editor

create extension if not exists pgcrypto;
create extension if not exists postgis with schema extensions;

create table if not exists public.organizations (
  id text primary key,
  name text not null,
  code text not null unique,
  city text not null,
  contact_email text,
  contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text,
  role text not null check (
    role in ('student', 'teacher', 'parent', 'artisan', 'school_admin', 'staff_admin')
  ),
  phone text,
  avatar_url text,
  organization_id text references public.organizations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id text primary key,
  organization_id text not null references public.organizations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('teacher', 'school_admin', 'staff_admin')),
  title text,
  created_at timestamptz not null default now(),
  unique (organization_id, profile_id)
);

create table if not exists public.artisan_profiles (
  id text primary key,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  title text not null,
  category text not null check (
    category in ('craft', 'food', 'tech', 'art', 'education', 'service')
  ),
  bio text,
  address text,
  location geography(point, 4326),
  lat double precision,
  lng double precision,
  photo_url text,
  tags text[] not null default '{}',
  years_experience integer not null default 0,
  verified boolean not null default false,
  verification_status text not null default 'pending' check (
    verification_status in ('pending', 'approved', 'needs_review', 'suspended')
  ),
  age_range text,
  safety_notes text,
  accepts_group_booking boolean not null default true,
  requires_parent_consent boolean not null default false,
  max_group_size integer not null default 12,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists artisan_profiles_location_idx
  on public.artisan_profiles using gist (location);
create index if not exists artisan_profiles_category_idx
  on public.artisan_profiles (category);

create table if not exists public.artisan_verifications (
  id text primary key,
  artisan_id text not null references public.artisan_profiles(id) on delete cascade,
  status text not null check (
    status in ('pending', 'approved', 'needs_review', 'suspended')
  ),
  reviewer_id uuid references public.profiles(id) on delete set null,
  note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.time_slots (
  id text primary key,
  artisan_id text not null references public.artisan_profiles(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  max_capacity integer not null default 10,
  booked_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists time_slots_artisan_idx on public.time_slots (artisan_id);
create index if not exists time_slots_date_idx on public.time_slots (date);

create table if not exists public.bookings (
  id text primary key,
  slot_id text not null references public.time_slots(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  attendee_name text not null,
  contact text not null,
  group_size integer not null default 1,
  grade text,
  course_topic text,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'rejected', 'completed')
  ),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_slot_idx on public.bookings (slot_id);
create index if not exists bookings_user_idx on public.bookings (user_id);

create table if not exists public.visit_requests (
  id text primary key,
  organization_id text not null references public.organizations(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  artisan_id text not null references public.artisan_profiles(id) on delete cascade,
  slot_id text not null references public.time_slots(id) on delete cascade,
  class_name text not null,
  student_count integer not null,
  course_topic text,
  transport_notes text,
  safety_notes text,
  status text not null default 'pending_artisan' check (
    status in ('draft', 'pending_artisan', 'consent_pending', 'confirmed', 'rejected', 'completed', 'cancelled')
  ),
  consent_deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visit_participants (
  id text primary key,
  visit_request_id text not null references public.visit_requests(id) on delete cascade,
  student_name text not null,
  student_profile_id uuid references public.profiles(id) on delete set null,
  guardian_name text not null,
  guardian_contact text not null,
  grade_label text,
  created_at timestamptz not null default now()
);

create table if not exists public.consent_records (
  id text primary key,
  participant_id text not null references public.visit_participants(id) on delete cascade,
  parent_profile_id uuid references public.profiles(id) on delete set null,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'declined')
  ),
  responded_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id text primary key,
  booking_id text references public.bookings(id) on delete cascade,
  visit_request_id text references public.visit_requests(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  check (booking_id is not null or visit_request_id is not null)
);

create table if not exists public.notification_events (
  id text primary key,
  type text not null,
  title text not null,
  message text not null,
  target_profile_id uuid references public.profiles(id) on delete set null,
  related_id text,
  delivery_channel text not null default 'in_app' check (
    delivery_channel in ('in_app', 'email')
  ),
  sent_at timestamptz,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id text primary key,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  detail text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_profile_role()
returns text
language sql
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_organization_id()
returns text
language sql
stable
as $$
  select organization_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff_admin()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_profile_role() = 'staff_admin', false);
$$;

create or replace function public.owns_artisan(artisan_id_input text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.artisan_profiles ap
    where ap.id = artisan_id_input and ap.user_id = auth.uid()
  );
$$;

create or replace function public.parent_has_participant(participant_id_input text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.consent_records cr
    where cr.participant_id = participant_id_input and cr.parent_profile_id = auth.uid()
  );
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.artisan_profiles enable row level security;
alter table public.artisan_verifications enable row level security;
alter table public.time_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.visit_requests enable row level security;
alter table public.visit_participants enable row level security;
alter table public.consent_records enable row level security;
alter table public.reviews enable row level security;
alter table public.notification_events enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists organizations_select on public.organizations;
create policy organizations_select on public.organizations
for select using (
  public.is_staff_admin() or id = public.current_organization_id()
);

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
for select using (
  public.is_staff_admin() or id = auth.uid()
);

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
for update using (
  public.is_staff_admin() or id = auth.uid()
);

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
for insert with check (
  public.is_staff_admin() or id = auth.uid()
);

drop policy if exists organization_members_select on public.organization_members;
create policy organization_members_select on public.organization_members
for select using (
  public.is_staff_admin() or organization_id = public.current_organization_id()
);

drop policy if exists artisan_profiles_select on public.artisan_profiles;
create policy artisan_profiles_select on public.artisan_profiles
for select using (
  public.is_staff_admin() or user_id = auth.uid() or verification_status = 'approved'
);

drop policy if exists artisan_profiles_insert on public.artisan_profiles;
create policy artisan_profiles_insert on public.artisan_profiles
for insert with check (
  public.is_staff_admin() or user_id = auth.uid()
);

drop policy if exists artisan_profiles_update on public.artisan_profiles;
create policy artisan_profiles_update on public.artisan_profiles
for update using (
  public.is_staff_admin() or user_id = auth.uid()
);

drop policy if exists artisan_verifications_select on public.artisan_verifications;
create policy artisan_verifications_select on public.artisan_verifications
for select using (
  public.is_staff_admin() or public.owns_artisan(artisan_id)
);

drop policy if exists artisan_verifications_write on public.artisan_verifications;
create policy artisan_verifications_write on public.artisan_verifications
for all using (public.is_staff_admin())
with check (public.is_staff_admin());

drop policy if exists time_slots_select on public.time_slots;
create policy time_slots_select on public.time_slots
for select using (
  public.is_staff_admin()
  or public.owns_artisan(artisan_id)
  or (
    is_active = true
    and exists (
      select 1
      from public.artisan_profiles ap
      where ap.id = artisan_id and ap.verification_status = 'approved'
    )
  )
);

drop policy if exists time_slots_write on public.time_slots;
create policy time_slots_write on public.time_slots
for all using (
  public.is_staff_admin() or public.owns_artisan(artisan_id)
)
with check (
  public.is_staff_admin() or public.owns_artisan(artisan_id)
);

drop policy if exists bookings_select on public.bookings;
create policy bookings_select on public.bookings
for select using (
  public.is_staff_admin()
  or user_id = auth.uid()
  or exists (
    select 1
    from public.time_slots ts
    join public.artisan_profiles ap on ap.id = ts.artisan_id
    where ts.id = slot_id and ap.user_id = auth.uid()
  )
);

drop policy if exists bookings_insert on public.bookings;
create policy bookings_insert on public.bookings
for insert with check (
  public.is_staff_admin() or user_id = auth.uid()
);

drop policy if exists bookings_update on public.bookings;
create policy bookings_update on public.bookings
for update using (
  public.is_staff_admin()
  or user_id = auth.uid()
  or exists (
    select 1
    from public.time_slots ts
    join public.artisan_profiles ap on ap.id = ts.artisan_id
    where ts.id = slot_id and ap.user_id = auth.uid()
  )
);

drop policy if exists visit_requests_select on public.visit_requests;
create policy visit_requests_select on public.visit_requests
for select using (
  public.is_staff_admin()
  or teacher_id = auth.uid()
  or organization_id = public.current_organization_id()
  or public.owns_artisan(artisan_id)
  or exists (
    select 1
    from public.visit_participants vp
    where vp.visit_request_id = id and vp.student_profile_id = auth.uid()
  )
  or exists (
    select 1
    from public.visit_participants vp
    join public.consent_records cr on cr.participant_id = vp.id
    where vp.visit_request_id = id and cr.parent_profile_id = auth.uid()
  )
);

drop policy if exists visit_requests_insert on public.visit_requests;
create policy visit_requests_insert on public.visit_requests
for insert with check (
  public.is_staff_admin()
  or (
    teacher_id = auth.uid()
    and organization_id = public.current_organization_id()
    and public.current_profile_role() in ('teacher', 'school_admin')
  )
);

drop policy if exists visit_requests_update on public.visit_requests;
create policy visit_requests_update on public.visit_requests
for update using (
  public.is_staff_admin()
  or teacher_id = auth.uid()
  or organization_id = public.current_organization_id()
  or public.owns_artisan(artisan_id)
);

drop policy if exists visit_participants_select on public.visit_participants;
create policy visit_participants_select on public.visit_participants
for select using (
  public.is_staff_admin()
  or student_profile_id = auth.uid()
  or exists (
    select 1
    from public.visit_requests vr
    where vr.id = visit_request_id
      and (
        vr.teacher_id = auth.uid()
        or vr.organization_id = public.current_organization_id()
        or public.owns_artisan(vr.artisan_id)
      )
  )
  or public.parent_has_participant(id)
);

drop policy if exists visit_participants_write on public.visit_participants;
create policy visit_participants_write on public.visit_participants
for all using (
  public.is_staff_admin()
  or exists (
    select 1 from public.visit_requests vr
    where vr.id = visit_request_id
      and (
        vr.teacher_id = auth.uid()
        or vr.organization_id = public.current_organization_id()
      )
  )
)
with check (
  public.is_staff_admin()
  or exists (
    select 1 from public.visit_requests vr
    where vr.id = visit_request_id
      and (
        vr.teacher_id = auth.uid()
        or vr.organization_id = public.current_organization_id()
      )
  )
);

drop policy if exists consent_records_select on public.consent_records;
create policy consent_records_select on public.consent_records
for select using (
  public.is_staff_admin()
  or parent_profile_id = auth.uid()
  or exists (
    select 1
    from public.visit_participants vp
    join public.visit_requests vr on vr.id = vp.visit_request_id
    where vp.id = participant_id
      and (
        vp.student_profile_id = auth.uid()
        or vr.teacher_id = auth.uid()
        or vr.organization_id = public.current_organization_id()
        or public.owns_artisan(vr.artisan_id)
      )
  )
);

drop policy if exists consent_records_update on public.consent_records;
create policy consent_records_update on public.consent_records
for update using (
  public.is_staff_admin() or parent_profile_id = auth.uid()
);

drop policy if exists reviews_select on public.reviews;
create policy reviews_select on public.reviews
for select using (true);

drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews
for insert with check (
  reviewer_id = auth.uid()
);

drop policy if exists notification_events_select on public.notification_events;
create policy notification_events_select on public.notification_events
for select using (
  public.is_staff_admin() or target_profile_id = auth.uid()
);

drop policy if exists activity_logs_select on public.activity_logs;
create policy activity_logs_select on public.activity_logs
for select using (
  public.is_staff_admin() or actor_profile_id = auth.uid()
);
