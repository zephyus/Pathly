import type {
  ArtisanCategory,
  ArtisanProfile,
  Booking,
  BookingStatus,
  DemoNotification,
  NearbyArtisan,
  Profile,
  Review,
  TimeSlot,
  UserRole,
} from './types';

export interface DemoState {
  profiles: Profile[];
  artisans: ArtisanProfile[];
  slots: TimeSlot[];
  bookings: Booking[];
  reviews: Review[];
  notifications: DemoNotification[];
}

export interface BookingDetail extends Booking {
  slot: TimeSlot;
  artisan: ArtisanProfile;
  artisanProfile: Profile;
  attendeeProfile: Profile;
}

export const DEMO_ROLE_PROFILE_IDS: Record<UserRole, string> = {
  student: 'demo-student',
  teacher: 'demo-teacher',
  parent: 'demo-parent',
  artisan: 'artisan-chen',
};

const nowIso = () => new Date().toISOString();

export function demoDate(offsetDays: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDemoState(): DemoState {
  const timestamp = nowIso();

  const profiles: Profile[] = [
    {
      id: 'artisan-chen',
      email: 'chen.woodcraft@example.com',
      name: '陳木匠',
      role: 'artisan',
      phone: '0912-345-001',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-lin',
      email: 'lin.bakery@example.com',
      name: '林麵包師',
      role: 'artisan',
      phone: '0912-345-002',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-wang',
      email: 'wang.dev@example.com',
      name: '王工程師',
      role: 'artisan',
      phone: '0912-345-003',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-chang',
      email: 'chang.paint@example.com',
      name: '張畫家',
      role: 'artisan',
      phone: '0912-345-004',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-li',
      email: 'li.edu@example.com',
      name: '李老師',
      role: 'artisan',
      phone: '0912-345-005',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-huang',
      email: 'huang.coffee@example.com',
      name: '黃咖啡師',
      role: 'artisan',
      phone: '0912-345-006',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-wu',
      email: 'wu.metal@example.com',
      name: '吳鐵匠',
      role: 'artisan',
      phone: '0912-345-007',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-hsu',
      email: 'hsu.photo@example.com',
      name: '許攝影師',
      role: 'artisan',
      phone: '0912-345-008',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-tsai',
      email: 'tsai.flower@example.com',
      name: '蔡花藝師',
      role: 'artisan',
      phone: '0912-345-009',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'artisan-yang',
      email: 'yang.car@example.com',
      name: '楊修車師',
      role: 'artisan',
      phone: '0912-345-010',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-teacher',
      email: 'teacher.demo@pathly.local',
      name: '王老師',
      role: 'teacher',
      phone: '0912-999-001',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-student',
      email: 'student.demo@pathly.local',
      name: '小明',
      role: 'student',
      phone: null,
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-parent',
      email: 'parent.demo@pathly.local',
      name: '林家長',
      role: 'parent',
      phone: '0912-999-003',
      avatar_url: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];

  const artisans: ArtisanProfile[] = [
    artisan('art-chen', 'artisan-chen', '木工藝術家', 'craft', 120.2815, 22.6225, '高雄市鹽埕區大勇路 64 號', 15, [
      '我從小跟著阿公學做木工，現在在鹽埕開了一間小工作室。來訪時你會認識木料、工具和設計圖，也能做一個小木盒帶回家。',
      ['親子友善', '提供材料', '可拍照'],
    ]),
    artisan('art-lin', 'artisan-lin', '烘焙師傅', 'food', 120.2845, 22.6198, '高雄市鹽埕區五福四路 234 號', 10, [
      '在鹽埕區開了 10 年麵包店。做麵包需要耐心、科學和手感，學生可以親手揉麵團，看見麵粉變成麵包的過程。',
      ['親子友善', '可問答', '提供材料'],
    ]),
    artisan('art-wang', 'artisan-wang', '軟體工程師', 'tech', 120.3102, 22.6278, '高雄市苓雅區中正一路 120 號', 8, [
      '在高雄軟體公司工作，專長是網站和手機 App。參訪會看到工程師如何討論問題、設計流程，最後一起改一個小互動頁面。',
      ['可問答', '中文', '英文'],
    ]),
    artisan('art-chang', 'artisan-chang', '水彩畫家', 'art', 120.2802, 22.6193, '高雄市鹽埕區大義街 2 號（駁二）', 20, [
      '駁二附近的水彩創作者，長期畫高雄港口和老房子。學生會練習觀察光影，畫一張屬於自己的高雄風景。',
      ['可問答', '可拍照', '親子友善'],
    ]),
    artisan('art-li', 'artisan-li', '自學教育工作者', 'education', 120.3156, 22.6312, '高雄市苓雅區光華一路 148 號', 12, [
      '做了 12 年實驗教育，相信每個孩子都有自己的學習節奏。很適合老師帶班來討論學習方法與職涯探索。',
      ['可問答', '中文', '台語'],
    ]),
    artisan('art-huang', 'artisan-huang', '精品咖啡師', 'food', 120.3089, 22.6255, '高雄市苓雅區四維三路 96 號', 6, [
      '從一杯拿鐵開始愛上咖啡，現在自己烘豆、自己開店。學生可以認識產地、烘焙、沖煮和服務現場。',
      ['可問答', '可拍照', '無障礙'],
    ]),
    artisan('art-wu', 'artisan-wu', '金屬工藝師', 'craft', 120.2798, 22.621, '高雄市鹽埕區大公路 38 號', 9, [
      '專做手工金屬飾品和生活器具。金屬看起來冷，但經過敲打、拋光和設計，會變成獨一無二的作品。',
      ['提供材料', '可拍照'],
    ]),
    artisan('art-hsu', 'artisan-hsu', '紀實攝影師', 'art', 120.3125, 22.6235, '高雄市苓雅區青年二路 75 號', 15, [
      '用相機記錄高雄故事。攝影不只是按快門，也是學會觀察世界；帶手機就能一起練習街區拍攝。',
      ['可問答', '可拍照', '中文', '英文'],
    ]),
    artisan('art-tsai', 'artisan-tsai', '花藝設計師', 'service', 120.3178, 22.629, '高雄市苓雅區林泉街 48 號', 7, [
      '每天跟花草打交道，也為婚禮和品牌活動做花藝。學生可以學會色彩搭配，完成一束想送給家人的花。',
      ['親子友善', '提供材料', '可拍照'],
    ]),
    artisan('art-yang', 'artisan-yang', '汽車維修技師', 'service', 120.3068, 22.6345, '高雄市苓雅區建國一路 256 號', 18, [
      '修車 18 年，像車子的醫生一樣找出問題。參訪會看見工具、診斷流程和安全規範，也能問職業養成路徑。',
      ['可問答', '台語', '中文'],
    ]),
  ];

  const slots: TimeSlot[] = [
    slot('slot-chen-1', 'art-chen', 3, '09:00', '11:00', 8, 3),
    slot('slot-chen-2', 'art-chen', 5, '14:00', '16:00', 8, 0),
    slot('slot-chen-3', 'art-chen', 10, '09:00', '11:00', 8, 6),
    slot('slot-lin-1', 'art-lin', 2, '08:00', '10:00', 6, 2),
    slot('slot-lin-2', 'art-lin', 7, '08:00', '10:00', 6, 5),
    slot('slot-wang-1', 'art-wang', 4, '13:00', '15:00', 10, 1),
    slot('slot-wang-2', 'art-wang', 8, '13:00', '15:00', 10, 0),
    slot('slot-chang-1', 'art-chang', 3, '10:00', '12:00', 6, 4),
    slot('slot-chang-2', 'art-chang', 6, '14:00', '16:00', 6, 0),
    slot('slot-li-1', 'art-li', 5, '10:00', '12:00', 15, 3),
    slot('slot-huang-1', 'art-huang', 2, '14:00', '16:00', 4, 3),
    slot('slot-huang-2', 'art-huang', 9, '14:00', '16:00', 4, 0),
    slot('slot-wu-1', 'art-wu', 4, '09:00', '11:00', 5, 5),
    slot('slot-wu-2', 'art-wu', 11, '09:00', '11:00', 5, 0),
    slot('slot-hsu-1', 'art-hsu', 3, '15:00', '17:00', 8, 2),
    slot('slot-tsai-1', 'art-tsai', 6, '10:00', '12:00', 6, 1),
    slot('slot-yang-1', 'art-yang', 7, '09:00', '11:00', 4, 0),
    slot('slot-chen-past', 'art-chen', -12, '09:00', '11:00', 8, 8, false),
    slot('slot-wang-past', 'art-wang', -8, '13:00', '15:00', 10, 10, false),
  ];

  const bookings: Booking[] = [
    booking('booking-1', 'slot-chen-1', 'demo-teacher', '王老師', '0912-999-001', 3, '八年三班', '生涯規劃', 'pending'),
    booking('booking-2', 'slot-lin-1', 'demo-parent', '林家長', 'parent.demo@pathly.local', 2, null, null, 'confirmed'),
    booking('booking-3', 'slot-chen-past', 'demo-student', '小明', 'student.demo@pathly.local', 8, null, null, 'completed'),
    booking('booking-4', 'slot-wang-past', 'demo-teacher', '王老師', '0912-999-001', 10, '九年一班', '科技與生活', 'completed'),
  ];

  const reviews: Review[] = [
    {
      id: 'review-1',
      booking_id: 'booking-3',
      reviewer_id: 'demo-student',
      rating: 5,
      comment: '第一次知道木工不是只有切木頭，還要畫圖、量尺寸和一直修正。我覺得做出成品很有成就感。',
      created_at: demoDate(-10),
    },
    {
      id: 'review-2',
      booking_id: 'booking-4',
      reviewer_id: 'demo-teacher',
      rating: 5,
      comment: '學生對工程師的日常工作有更具體的想像，回班上後還主動討論要如何做一個班級網站。',
      created_at: demoDate(-6),
    },
  ];

  const notifications: DemoNotification[] = [
    {
      id: 'notice-1',
      type: 'new_booking',
      title: '新的參訪申請',
      message: '王老師申請 3 位學生參訪陳木匠的木工工作室。',
      created_at: timestamp,
      read: false,
    },
  ];

  return { profiles, artisans, slots, bookings, reviews, notifications };
}

function artisan(
  id: string,
  userId: string,
  title: string,
  category: ArtisanCategory,
  lng: number,
  lat: number,
  address: string,
  years: number,
  detail: [string, string[]]
): ArtisanProfile {
  const timestamp = nowIso();
  return {
    id,
    user_id: userId,
    title,
    category,
    bio: detail[0],
    address,
    location: { lat, lng },
    lat,
    lng,
    photo_url: null,
    tags: detail[1],
    years_experience: years,
    verified: true,
    created_at: timestamp,
    updated_at: timestamp,
  };
}

function slot(
  id: string,
  artisanId: string,
  offsetDays: number,
  start: string,
  end: string,
  maxCapacity: number,
  bookedCount: number,
  active = true
): TimeSlot {
  return {
    id,
    artisan_id: artisanId,
    date: demoDate(offsetDays),
    start_time: start,
    end_time: end,
    max_capacity: maxCapacity,
    booked_count: bookedCount,
    is_active: active,
    created_at: nowIso(),
  };
}

function booking(
  id: string,
  slotId: string,
  userId: string,
  name: string,
  contact: string,
  groupSize: number,
  grade: string | null,
  courseTopic: string | null,
  status: BookingStatus
): Booking {
  return {
    id,
    slot_id: slotId,
    user_id: userId,
    attendee_name: name,
    contact,
    group_size: groupSize,
    grade,
    course_topic: courseTopic,
    status,
    note: null,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
}

export function cloneDemoState(state: DemoState): DemoState {
  return JSON.parse(JSON.stringify(state)) as DemoState;
}

export function getProfile(state: DemoState, id: string) {
  return state.profiles.find((profile) => profile.id === id) ?? null;
}

export function getArtisan(state: DemoState, id: string) {
  return state.artisans.find((artisan) => artisan.id === id) ?? null;
}

export function getSlotsForArtisan(state: DemoState, artisanId: string, includeInactive = false) {
  const today = demoDate(0);
  return state.slots
    .filter((slotItem) => slotItem.artisan_id === artisanId)
    .filter((slotItem) => includeInactive || (slotItem.is_active && slotItem.date >= today))
    .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`));
}

export function getBookingDetails(state: DemoState): BookingDetail[] {
  return state.bookings
    .map((bookingItem) => {
      const slotItem = state.slots.find((candidate) => candidate.id === bookingItem.slot_id);
      if (!slotItem) return null;
      const artisanProfile = state.artisans.find((candidate) => candidate.id === slotItem.artisan_id);
      if (!artisanProfile) return null;
      const owner = getProfile(state, artisanProfile.user_id);
      const attendee = getProfile(state, bookingItem.user_id);
      if (!owner || !attendee) return null;
      return {
        ...bookingItem,
        slot: slotItem,
        artisan: artisanProfile,
        artisanProfile: owner,
        attendeeProfile: attendee,
      };
    })
    .filter((item): item is BookingDetail => item !== null)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getReviewsForArtisan(state: DemoState, artisanId: string) {
  const slotIds = state.slots
    .filter((slotItem) => slotItem.artisan_id === artisanId)
    .map((slotItem) => slotItem.id);
  const bookingIds = state.bookings
    .filter((bookingItem) => slotIds.includes(bookingItem.slot_id))
    .map((bookingItem) => bookingItem.id);

  return state.reviews
    .filter((review) => bookingIds.includes(review.booking_id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getCompletedBookingsForArtisan(state: DemoState, artisanId: string) {
  const slotIds = state.slots
    .filter((slotItem) => slotItem.artisan_id === artisanId)
    .map((slotItem) => slotItem.id);
  return state.bookings.filter(
    (bookingItem) => slotIds.includes(bookingItem.slot_id) && bookingItem.status === 'completed'
  );
}

export function getNearbyArtisans(
  state: DemoState,
  latitude: number,
  longitude: number,
  category: ArtisanCategory | null = null,
  radiusMeters = 10000
): NearbyArtisan[] {
  return state.artisans
    .filter((artisanItem) => !category || artisanItem.category === category)
    .map((artisanItem) => {
      const profile = getProfile(state, artisanItem.user_id);
      const lat = artisanItem.lat ?? 22.6273;
      const lng = artisanItem.lng ?? 120.3014;
      const distMeters = distanceMeters(latitude, longitude, lat, lng);
      return {
        id: artisanItem.id,
        user_id: artisanItem.user_id,
        title: artisanItem.title,
        category: artisanItem.category,
        bio: artisanItem.bio,
        address: artisanItem.address,
        lat,
        lng,
        photo_url: artisanItem.photo_url,
        tags: artisanItem.tags,
        years_experience: artisanItem.years_experience,
        verified: artisanItem.verified,
        dist_meters: distMeters,
        artisan_name: profile?.name ?? '在地職人',
      };
    })
    .filter((artisanItem) => artisanItem.dist_meters <= radiusMeters)
    .sort((a, b) => a.dist_meters - b.dist_meters);
}

export function summarizeArtisanImpact(state: DemoState, artisanId: string) {
  const completedBookings = getCompletedBookingsForArtisan(state, artisanId);
  const reviews = getReviewsForArtisan(state, artisanId);
  const totalStudents = completedBookings.reduce((sum, bookingItem) => sum + bookingItem.group_size, 0);
  const avgRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null;

  return {
    totalVisits: completedBookings.length,
    totalStudents,
    avgRating,
    reviews,
  };
}

export function formatDateLabel(date: string) {
  return new Intl.DateTimeFormat('zh-TW', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(`${date}T12:00:00`));
}

export function formatTimeRange(slotItem: TimeSlot) {
  return `${slotItem.start_time.slice(0, 5)}-${slotItem.end_time.slice(0, 5)}`;
}

function distanceMeters(latA: number, lngA: number, latB: number, lngB: number) {
  const earthRadius = 6371000;
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(latB - latA);
  const dLng = toRad(lngB - lngA);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
