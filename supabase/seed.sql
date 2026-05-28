-- Pathly pilot seed
-- Replace the UUIDs below with auth.users IDs created in your Supabase project.

insert into public.organizations (id, name, code, city, contact_email, contact_phone)
values
  ('org-lingya-jh', '高雄市苓雅國中', 'LYJH', '高雄市', 'career@lingya-jh.example.tw', '07-123-4567')
on conflict (id) do update
set
  name = excluded.name,
  code = excluded.code,
  city = excluded.city,
  contact_email = excluded.contact_email,
  contact_phone = excluded.contact_phone;

-- Example profile rows. These UUIDs must exist in auth.users.
insert into public.profiles (id, email, name, role, phone, organization_id)
values
  ('11111111-1111-1111-1111-111111111111', 'teacher.demo@example.com', '王老師', 'teacher', '0912-999-001', 'org-lingya-jh'),
  ('22222222-2222-2222-2222-222222222222', 'artisan.chen@example.com', '陳木工', 'artisan', '0912-345-001', null),
  ('33333333-3333-3333-3333-333333333333', 'ops.demo@example.com', '平台營運', 'staff_admin', '0912-999-002', null)
on conflict (id) do update
set
  email = excluded.email,
  name = excluded.name,
  role = excluded.role,
  phone = excluded.phone,
  organization_id = excluded.organization_id;

insert into public.organization_members (id, organization_id, profile_id, role, title)
values
  ('member-teacher', 'org-lingya-jh', '11111111-1111-1111-1111-111111111111', 'teacher', '生涯探索老師')
on conflict (id) do update
set
  organization_id = excluded.organization_id,
  profile_id = excluded.profile_id,
  role = excluded.role,
  title = excluded.title;

insert into public.artisan_profiles (
  id,
  user_id,
  title,
  category,
  bio,
  address,
  location,
  lat,
  lng,
  tags,
  years_experience,
  verified,
  verification_status,
  age_range,
  safety_notes,
  accepts_group_booking,
  requires_parent_consent,
  max_group_size
)
values
  (
    'art-chen',
    '22222222-2222-2222-2222-222222222222',
    '木工體驗設計師',
    'craft',
    '擅長把木作、地方材料與職涯探索結合成國中班級可理解的參訪課程。',
    '高雄市鹽埕區大勇路 64 號',
    st_point(120.2815, 22.6225)::geography,
    22.6225,
    120.2815,
    array['可接待班級', '可動手體驗', '需家長同意'],
    15,
    true,
    'approved',
    '國中',
    '進入工具區需穿包鞋，現場提供護目鏡與雨備教室。',
    true,
    true,
    18
  )
on conflict (id) do update
set
  user_id = excluded.user_id,
  title = excluded.title,
  category = excluded.category,
  bio = excluded.bio,
  address = excluded.address,
  location = excluded.location,
  lat = excluded.lat,
  lng = excluded.lng,
  tags = excluded.tags,
  years_experience = excluded.years_experience,
  verified = excluded.verified,
  verification_status = excluded.verification_status,
  age_range = excluded.age_range,
  safety_notes = excluded.safety_notes,
  accepts_group_booking = excluded.accepts_group_booking,
  requires_parent_consent = excluded.requires_parent_consent,
  max_group_size = excluded.max_group_size;

insert into public.artisan_verifications (id, artisan_id, status, reviewer_id, note)
values
  ('verification-art-chen', 'art-chen', 'approved', '33333333-3333-3333-3333-333333333333', 'Initial pilot approval')
on conflict (id) do update
set
  artisan_id = excluded.artisan_id,
  status = excluded.status,
  reviewer_id = excluded.reviewer_id,
  note = excluded.note;

insert into public.time_slots (
  id,
  artisan_id,
  date,
  start_time,
  end_time,
  max_capacity,
  booked_count,
  is_active
)
values
  ('slot-chen-1', 'art-chen', current_date + interval '5 day', '09:00', '11:00', 18, 0, true),
  ('slot-chen-2', 'art-chen', current_date + interval '9 day', '14:00', '16:00', 18, 0, true)
on conflict (id) do update
set
  artisan_id = excluded.artisan_id,
  date = excluded.date,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  max_capacity = excluded.max_capacity,
  booked_count = excluded.booked_count,
  is_active = excluded.is_active;
