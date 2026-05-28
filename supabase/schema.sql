-- ============================================
-- Pathly 職涯地圖 — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

-- ===========================================
-- PROFILES（Supabase Auth 的延伸資料）
-- ===========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'parent', 'artisan')),
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 自動建立 profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===========================================
-- 職人資料
-- ===========================================
CREATE TABLE public.artisan_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('craft', 'food', 'tech', 'art', 'education', 'service')),
  bio TEXT,
  address TEXT,
  location GEOGRAPHY(POINT, 4326),
  photo_url TEXT,
  tags TEXT[] DEFAULT '{}',
  years_experience INTEGER DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 地理索引
CREATE INDEX artisan_profiles_location_idx
  ON public.artisan_profiles USING GIST (location);
CREATE INDEX artisan_profiles_category_idx
  ON public.artisan_profiles (category);

-- ===========================================
-- 開放時段
-- ===========================================
CREATE TABLE public.time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artisan_id UUID NOT NULL REFERENCES public.artisan_profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_capacity INTEGER NOT NULL DEFAULT 10,
  booked_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX time_slots_artisan_idx ON public.time_slots (artisan_id);
CREATE INDEX time_slots_date_idx ON public.time_slots (date);

-- ===========================================
-- 報名預約
-- ===========================================
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id UUID NOT NULL REFERENCES public.time_slots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attendee_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  group_size INTEGER NOT NULL DEFAULT 1,
  grade TEXT,
  course_topic TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'completed')),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX bookings_slot_idx ON public.bookings (slot_id);
CREATE INDEX bookings_user_idx ON public.bookings (user_id);
CREATE INDEX bookings_status_idx ON public.bookings (status);

-- ===========================================
-- 心得評價
-- ===========================================
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(booking_id, reviewer_id)
);

-- ===========================================
-- PostGIS 地理查詢函數
-- ===========================================

-- 查詢附近職人（依距離排序）
CREATE OR REPLACE FUNCTION public.nearby_artisans(
  user_lat FLOAT,
  user_lng FLOAT,
  radius_meters FLOAT DEFAULT 10000,
  category_filter TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  title TEXT,
  category TEXT,
  bio TEXT,
  address TEXT,
  lat FLOAT,
  lng FLOAT,
  photo_url TEXT,
  tags TEXT[],
  years_experience INTEGER,
  verified BOOLEAN,
  dist_meters FLOAT,
  artisan_name TEXT
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    ap.id,
    ap.user_id,
    ap.title,
    ap.category,
    ap.bio,
    ap.address,
    ST_Y(ap.location::geometry) AS lat,
    ST_X(ap.location::geometry) AS lng,
    ap.photo_url,
    ap.tags,
    ap.years_experience,
    ap.verified,
    ST_Distance(ap.location, ST_Point(user_lng, user_lat)::geography) AS dist_meters,
    p.name AS artisan_name
  FROM public.artisan_profiles ap
  JOIN public.profiles p ON p.id = ap.user_id
  WHERE ap.location IS NOT NULL
    AND ST_DWithin(ap.location, ST_Point(user_lng, user_lat)::geography, radius_meters)
    AND (category_filter IS NULL OR ap.category = category_filter)
  ORDER BY ap.location <-> ST_Point(user_lng, user_lat)::geography;
$$;

-- ===========================================
-- Row Level Security (RLS)
-- ===========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artisan_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Artisan profiles
CREATE POLICY "Artisan profiles are viewable by everyone"
  ON public.artisan_profiles FOR SELECT USING (true);
CREATE POLICY "Artisans can insert own profile"
  ON public.artisan_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Artisans can update own profile"
  ON public.artisan_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Artisans can delete own profile"
  ON public.artisan_profiles FOR DELETE USING (auth.uid() = user_id);

-- Time slots
CREATE POLICY "Active slots are viewable by everyone"
  ON public.time_slots FOR SELECT USING (is_active = true);
CREATE POLICY "Artisans can insert own slots"
  ON public.time_slots FOR INSERT WITH CHECK (
    artisan_id IN (SELECT ap.id FROM public.artisan_profiles ap WHERE ap.user_id = auth.uid())
  );
CREATE POLICY "Artisans can update own slots"
  ON public.time_slots FOR UPDATE USING (
    artisan_id IN (SELECT ap.id FROM public.artisan_profiles ap WHERE ap.user_id = auth.uid())
  );
CREATE POLICY "Artisans can delete own slots"
  ON public.time_slots FOR DELETE USING (
    artisan_id IN (SELECT ap.id FROM public.artisan_profiles ap WHERE ap.user_id = auth.uid())
  );

-- Bookings
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT USING (
    auth.uid() = user_id OR
    slot_id IN (
      SELECT ts.id FROM public.time_slots ts
      JOIN public.artisan_profiles ap ON ap.id = ts.artisan_id
      WHERE ap.user_id = auth.uid()
    )
  );
CREATE POLICY "Authenticated users can create bookings"
  ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Booking parties can update bookings"
  ON public.bookings FOR UPDATE USING (
    auth.uid() = user_id OR
    slot_id IN (
      SELECT ts.id FROM public.time_slots ts
      JOIN public.artisan_profiles ap ON ap.id = ts.artisan_id
      WHERE ap.user_id = auth.uid()
    )
  );

-- Reviews
CREATE POLICY "Reviews are viewable by everyone"
  ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews for completed bookings"
  ON public.reviews FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND
    booking_id IN (
      SELECT b.id FROM public.bookings b WHERE b.user_id = auth.uid() AND b.status = 'completed'
    )
  );
