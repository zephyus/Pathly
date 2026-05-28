import type {
  ActivityLog,
  ArtisanCategory,
  ArtisanProfile,
  ArtisanVerification,
  Booking,
  BookingStatus,
  ConsentRecord,
  DashboardMetrics,
  NearbyArtisan,
  NotificationEvent,
  Organization,
  OrganizationMember,
  Profile,
  Review,
  TimeSlot,
  UserRole,
  VisitParticipant,
  VisitRequest,
  VisitRequestDetail,
} from './types';

export interface DemoState {
  profiles: Profile[];
  organizations: Organization[];
  organizationMembers: OrganizationMember[];
  artisans: ArtisanProfile[];
  artisanVerifications: ArtisanVerification[];
  slots: TimeSlot[];
  bookings: Booking[];
  visitRequests: VisitRequest[];
  visitParticipants: VisitParticipant[];
  consentRecords: ConsentRecord[];
  reviews: Review[];
  notificationEvents: NotificationEvent[];
  activityLogs: ActivityLog[];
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
  school_admin: 'demo-school-admin',
  staff_admin: 'demo-staff-admin',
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

  const organizations: Organization[] = [
    {
      id: 'org-lingya-jh',
      name: '高雄市苓雅國中',
      code: 'LYJH',
      city: '高雄市',
      contact_email: 'career@lingya-jh.example.tw',
      contact_phone: '07-123-4567',
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];

  const profiles: Profile[] = [
    {
      id: 'artisan-chen',
      email: 'chen.woodcraft@example.com',
      name: '陳木匠',
      role: 'artisan',
      phone: '0912-345-001',
      avatar_url: null,
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: null,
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
      organization_id: 'org-lingya-jh',
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-school-admin',
      email: 'principal.demo@pathly.local',
      name: '黃主任',
      role: 'school_admin',
      phone: '0912-999-002',
      avatar_url: null,
      organization_id: 'org-lingya-jh',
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
      organization_id: null,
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
      organization_id: 'org-lingya-jh',
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-parent-2',
      email: 'parent2.demo@pathly.local',
      name: '張家長',
      role: 'parent',
      phone: '0912-999-004',
      avatar_url: null,
      organization_id: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-student-2',
      email: 'student2.demo@pathly.local',
      name: '小涵',
      role: 'student',
      phone: null,
      avatar_url: null,
      organization_id: 'org-lingya-jh',
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 'demo-staff-admin',
      email: 'ops.demo@pathly.local',
      name: '平台營運',
      role: 'staff_admin',
      phone: '0912-999-005',
      avatar_url: null,
      organization_id: null,
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];

  const organizationMembers: OrganizationMember[] = [
    {
      id: 'member-teacher',
      organization_id: 'org-lingya-jh',
      profile_id: 'demo-teacher',
      role: 'teacher',
      title: '生涯規劃教師',
      created_at: timestamp,
    },
    {
      id: 'member-school-admin',
      organization_id: 'org-lingya-jh',
      profile_id: 'demo-school-admin',
      role: 'school_admin',
      title: '輔導主任',
      created_at: timestamp,
    },
  ];

  const artisans: ArtisanProfile[] = [
    artisan('art-chen', 'artisan-chen', '木工藝術家', 'craft', 120.2815, 22.6225, '高雄市鹽埕區大勇路 64 號', 15, {
      bio: '我從小跟著阿公學做木工，現在在鹽埕開了一間小工作室。來訪時你會認識木料、工具和設計圖，也能做一個小木盒帶回家。',
      tags: ['親子友善', '提供材料', '可拍照', '適合班級參訪'],
      age_range: '國中',
      safety_notes: '需穿包鞋，使用工具前有 15 分鐘安全說明。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 18,
      verification_status: 'approved',
    }),
    artisan('art-lin', 'artisan-lin', '烘焙師傅', 'food', 120.2845, 22.6198, '高雄市鹽埕區五福四路 234 號', 10, {
      bio: '在鹽埕區開了 10 年麵包店。做麵包需要耐心、科學和手感，學生可以親手揉麵團，看見麵粉變成麵包的過程。',
      tags: ['親子友善', '可問答', '提供材料', '需家長同意'],
      age_range: '國中到高中',
      safety_notes: '有烤箱與熱源，建議 10 人以下分組輪替。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 12,
      verification_status: 'approved',
    }),
    artisan('art-wang', 'artisan-wang', '軟體工程師', 'tech', 120.3102, 22.6278, '高雄市苓雅區中正一路 120 號', 8, {
      bio: '在高雄軟體公司工作，專長是網站和手機 App。參訪會看到工程師如何討論問題、設計流程，最後一起改一個小互動頁面。',
      tags: ['可問答', '中文', '英文', '適合班級參訪'],
      age_range: '國中到高中',
      safety_notes: '需先提供入館名單，辦公室內不可隨意拍攝白板內容。',
      accepts_group_booking: true,
      requires_parent_consent: false,
      max_group_size: 24,
      verification_status: 'approved',
    }),
    artisan('art-chang', 'artisan-chang', '水彩畫家', 'art', 120.2802, 22.6193, '高雄市鹽埕區大義街 2 號（駁二）', 20, {
      bio: '駁二附近的水彩創作者，長期畫高雄港口和老房子。學生會練習觀察光影，畫一張屬於自己的高雄風景。',
      tags: ['可問答', '可拍照', '親子友善'],
      age_range: '國中',
      safety_notes: '戶外寫生需自備水壺，雨天改室內講解。',
      accepts_group_booking: true,
      requires_parent_consent: false,
      max_group_size: 20,
      verification_status: 'approved',
    }),
    artisan('art-li', 'artisan-li', '自學教育工作者', 'education', 120.3156, 22.6312, '高雄市苓雅區光華一路 148 號', 12, {
      bio: '做了 12 年實驗教育，相信每個孩子都有自己的學習節奏。很適合老師帶班來討論學習方法與職涯探索。',
      tags: ['可問答', '中文', '台語'],
      age_range: '國中',
      safety_notes: '可搭配班級座談與問題卡活動。',
      accepts_group_booking: true,
      requires_parent_consent: false,
      max_group_size: 30,
      verification_status: 'approved',
    }),
    artisan('art-huang', 'artisan-huang', '精品咖啡師', 'food', 120.3089, 22.6255, '高雄市苓雅區四維三路 96 號', 6, {
      bio: '從一杯拿鐵開始愛上咖啡，現在自己烘豆、自己開店。學生可以認識產地、烘焙、沖煮和服務現場。',
      tags: ['可問答', '可拍照', '無障礙'],
      age_range: '國中到高中',
      safety_notes: '烘豆機運作時學生須站在黃線外。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 10,
      verification_status: 'approved',
    }),
    artisan('art-wu', 'artisan-wu', '金屬工藝師', 'craft', 120.2798, 22.621, '高雄市鹽埕區大公路 38 號', 9, {
      bio: '專做手工金屬飾品和生活器具。金屬看起來冷，但經過敲打、拋光和設計，會變成獨一無二的作品。',
      tags: ['提供材料', '可拍照'],
      age_range: '國中到高中',
      safety_notes: '需配戴護目鏡，現場提供。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 8,
      verification_status: 'needs_review',
    }),
    artisan('art-hsu', 'artisan-hsu', '紀實攝影師', 'art', 120.3125, 22.6235, '高雄市苓雅區青年二路 75 號', 15, {
      bio: '用相機記錄高雄故事。攝影不只是按快門，也是學會觀察世界；帶手機就能一起練習街區拍攝。',
      tags: ['可問答', '可拍照', '中文', '英文'],
      age_range: '國中',
      safety_notes: '街拍需遵守路口交通指引。',
      accepts_group_booking: true,
      requires_parent_consent: false,
      max_group_size: 16,
      verification_status: 'approved',
    }),
    artisan('art-tsai', 'artisan-tsai', '花藝設計師', 'service', 120.3178, 22.629, '高雄市苓雅區林泉街 48 號', 7, {
      bio: '每天跟花草打交道，也為婚禮和品牌活動做花藝。學生可以學會色彩搭配，完成一束想送給家人的花。',
      tags: ['親子友善', '提供材料', '可拍照'],
      age_range: '國中',
      safety_notes: '剪刀與花藝鐵絲使用前有操作示範。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 14,
      verification_status: 'approved',
    }),
    artisan('art-yang', 'artisan-yang', '汽車維修技師', 'service', 120.3068, 22.6345, '高雄市苓雅區建國一路 256 號', 18, {
      bio: '修車 18 年，像車子的醫生一樣找出問題。參訪會看見工具、診斷流程和安全規範，也能問職業養成路徑。',
      tags: ['可問答', '台語', '中文', '適合班級參訪'],
      age_range: '國中到高中',
      safety_notes: '工作區須穿長褲，不可站在頂車機下方。',
      accepts_group_booking: true,
      requires_parent_consent: true,
      max_group_size: 12,
      verification_status: 'approved',
    }),
  ];

  const artisanVerifications: ArtisanVerification[] = artisans.map((artisanProfile) => ({
    id: `verification-${artisanProfile.id}`,
    artisan_id: artisanProfile.id,
    status: artisanProfile.verification_status,
    reviewer_id: artisanProfile.verification_status === 'approved' ? 'demo-staff-admin' : null,
    note:
      artisanProfile.verification_status === 'needs_review'
        ? '請補上保險文件與接待風險說明。'
        : '已完成示範場域審核。',
    reviewed_at: artisanProfile.verification_status === 'approved' ? timestamp : null,
    created_at: timestamp,
  }));

  const slots: TimeSlot[] = [
    slot('slot-chen-1', 'art-chen', 3, '09:00', '11:00', 18, 8),
    slot('slot-chen-2', 'art-chen', 5, '14:00', '16:00', 18, 0),
    slot('slot-chen-3', 'art-chen', 10, '09:00', '11:00', 18, 6),
    slot('slot-lin-1', 'art-lin', 2, '08:00', '10:00', 12, 4),
    slot('slot-lin-2', 'art-lin', 7, '08:00', '10:00', 12, 7),
    slot('slot-wang-1', 'art-wang', 4, '13:00', '15:00', 24, 12),
    slot('slot-wang-2', 'art-wang', 8, '13:00', '15:00', 24, 0),
    slot('slot-chang-1', 'art-chang', 3, '10:00', '12:00', 20, 6),
    slot('slot-chang-2', 'art-chang', 6, '14:00', '16:00', 20, 0),
    slot('slot-li-1', 'art-li', 5, '10:00', '12:00', 30, 12),
    slot('slot-huang-1', 'art-huang', 2, '14:00', '16:00', 10, 6),
    slot('slot-huang-2', 'art-huang', 9, '14:00', '16:00', 10, 0),
    slot('slot-wu-1', 'art-wu', 4, '09:00', '11:00', 8, 8),
    slot('slot-wu-2', 'art-wu', 11, '09:00', '11:00', 8, 0),
    slot('slot-hsu-1', 'art-hsu', 3, '15:00', '17:00', 16, 4),
    slot('slot-tsai-1', 'art-tsai', 6, '10:00', '12:00', 14, 2),
    slot('slot-yang-1', 'art-yang', 7, '09:00', '11:00', 12, 0),
    slot('slot-chen-past', 'art-chen', -12, '09:00', '11:00', 18, 18, false),
    slot('slot-wang-past', 'art-wang', -8, '13:00', '15:00', 24, 22, false),
  ];

  const bookings: Booking[] = [
    booking('booking-1', 'slot-chen-1', 'demo-teacher', '王老師', '0912-999-001', 8, '八年三班', '生涯規劃', 'pending'),
    booking('booking-2', 'slot-lin-1', 'demo-parent', '林家長', 'parent.demo@pathly.local', 2, null, null, 'confirmed'),
    booking('booking-3', 'slot-chen-past', 'demo-student', '小明', 'student.demo@pathly.local', 8, null, null, 'completed'),
    booking('booking-4', 'slot-wang-past', 'demo-teacher', '王老師', '0912-999-001', 22, '九年一班', '科技與生活', 'completed'),
  ];

  const visitRequests: VisitRequest[] = [
    visitRequest('visit-chen-class', 'org-lingya-jh', 'demo-teacher', 'art-chen', 'slot-chen-1', {
      class_name: '八年三班',
      student_count: 12,
      course_topic: '生涯規劃與手作體驗',
      transport_notes: '步行到捷運站後轉搭校車。',
      safety_notes: '需穿包鞋並簽署木工安全同意。',
      status: 'consent_pending',
      consent_deadline: `${demoDate(2)}T18:00:00.000Z`,
    }),
    visitRequest('visit-lin-class', 'org-lingya-jh', 'demo-teacher', 'art-lin', 'slot-lin-2', {
      class_name: '七年二班',
      student_count: 9,
      course_topic: '餐飲與服務工作認識',
      transport_notes: '家長接送回校。',
      safety_notes: '避免靠近烤箱，分兩批進場。',
      status: 'pending_artisan',
      consent_deadline: `${demoDate(5)}T18:00:00.000Z`,
    }),
    visitRequest('visit-wang-completed', 'org-lingya-jh', 'demo-teacher', 'art-wang', 'slot-wang-past', {
      class_name: '九年一班',
      student_count: 22,
      course_topic: '科技與生活',
      transport_notes: '捷運往返。',
      safety_notes: '辦公室區域不得錄影。',
      status: 'completed',
      consent_deadline: `${demoDate(-10)}T18:00:00.000Z`,
    }),
  ];

  const visitParticipants: VisitParticipant[] = [
    participant('participant-1', 'visit-chen-class', '小明', 'demo-student', '林家長', 'parent.demo@pathly.local', '八年三班'),
    participant('participant-2', 'visit-chen-class', '小涵', 'demo-student-2', '張家長', 'parent2.demo@pathly.local', '八年三班'),
    participant('participant-3', 'visit-lin-class', '陳小杰', null, '陳家長', '0911-100-100', '七年二班'),
    participant('participant-4', 'visit-wang-completed', '小明', 'demo-student', '林家長', 'parent.demo@pathly.local', '九年一班'),
  ];

  const consentRecords: ConsentRecord[] = [
    consent('consent-1', 'participant-1', 'demo-parent', 'approved', demoDate(1)),
    consent('consent-2', 'participant-2', 'demo-parent-2', 'pending', null),
    consent('consent-3', 'participant-3', null, 'pending', null),
    consent('consent-4', 'participant-4', 'demo-parent', 'approved', demoDate(-9)),
  ];

  const reviews: Review[] = [
    {
      id: 'review-1',
      booking_id: 'booking-3',
      visit_request_id: 'visit-chen-class',
      reviewer_id: 'demo-student',
      rating: 5,
      comment: '第一次知道木工不是只有切木頭，還要畫圖、量尺寸和一直修正。我覺得做出成品很有成就感。',
      created_at: demoDate(-10),
    },
    {
      id: 'review-2',
      booking_id: 'booking-4',
      visit_request_id: 'visit-wang-completed',
      reviewer_id: 'demo-teacher',
      rating: 5,
      comment: '學生對工程師的日常工作有更具體的想像，回班上後還主動討論要如何做一個班級網站。',
      created_at: demoDate(-6),
    },
  ];

  const notificationEvents: NotificationEvent[] = [
    notification('notice-1', 'visit_requested', '新的班級參訪案', '王老師已送出八年三班木工參訪案。', 'artisan-chen', 'visit-chen-class'),
    notification('notice-2', 'consent_requested', '家長同意待回覆', '八年三班尚有 1 位家長未完成同意。', 'demo-teacher', 'visit-chen-class'),
    notification('notice-3', 'booking_confirmed', '家長個人參訪已確認', '林家長的烘焙參訪已由職人確認。', 'demo-parent', 'booking-2'),
    notification('notice-4', 'review_reminder', '請完成參訪心得', '九年一班的科技參訪已完成，請提醒學生填寫心得。', 'demo-school-admin', 'visit-wang-completed'),
  ];

  const activityLogs: ActivityLog[] = [
    activity('log-1', 'demo-teacher', 'visit_request.created', 'visit_request', 'visit-chen-class', '建立八年三班木工參訪案'),
    activity('log-2', 'demo-parent', 'consent.approved', 'consent', 'consent-1', '林家長已完成同意'),
    activity('log-3', 'demo-staff-admin', 'artisan.reviewed', 'artisan_verification', 'verification-art-wu', '提醒補上安全文件'),
  ];

  const organizationOverrides: Record<string, Partial<Organization>> = {
    'org-lingya-jh': {
      name: '高雄市苓雅國中',
      city: '高雄市',
    },
  };

  const profileOverrides: Record<string, Partial<Profile>> = {
    'artisan-chen': { name: '陳木工' },
    'artisan-lin': { name: '林烘焙' },
    'artisan-wang': { name: '王開發' },
    'artisan-chang': { name: '張畫室' },
    'artisan-li': { name: '李教育' },
    'artisan-huang': { name: '黃咖啡' },
    'artisan-wu': { name: '吳金工' },
    'artisan-hsu': { name: '許攝影' },
    'artisan-tsai': { name: '蔡花藝' },
    'artisan-yang': { name: '楊修車' },
    'demo-teacher': { name: '王老師' },
    'demo-school-admin': { name: '林主任' },
    'demo-parent': { name: '林家長' },
    'demo-parent-2': { name: '張家長' },
    'demo-student': { name: '王小明' },
    'demo-student-2': { name: '張小涵' },
    'demo-staff-admin': { name: '平台營運' },
  };

  const artisanOverrides: Record<string, Partial<ArtisanProfile>> = {
    'art-chen': {
      title: '木工體驗設計師',
      bio: '擅長把木作、地方材料與職涯探索結合成國中班級可理解的參訪課程。',
      address: '高雄市鹽埕區大勇路 64 號',
      tags: ['可接待班級', '可動手體驗', '需家長同意'],
      age_range: '國中',
      safety_notes: '進入工具區需穿包鞋，現場提供護目鏡與雨備教室。',
    },
    'art-lin': {
      title: '烘焙體驗主理人',
      bio: '以麵包發酵與前台營運拆解飲食職人的工作日常，適合班級半日參訪。',
      address: '高雄市鹽埕區五福四路 234 號',
      tags: ['可接待班級', '需家長同意', '交通友善'],
      age_range: '國中',
      safety_notes: '進入烘焙區需綁髮與洗手，最多同時接待 12 人。',
    },
    'art-wang': {
      title: '軟體產品工程師',
      bio: '帶學生理解軟體團隊如何從問題拆解、設計到測試與上線。',
      address: '高雄市新興區中山一路 120 號',
      tags: ['可接待班級', '可提供講義', '可雙語導覽'],
      age_range: '國中',
      safety_notes: '室內參訪為主，可提供投影與分組討論桌。',
    },
    'art-chang': {
      title: '繪畫工作室主理人',
      bio: '透過真實接案流程與創作討論，讓學生理解藝術工作不只畫畫本身。',
      address: '高雄市鹽埕區駁二大義街 2 號',
      tags: ['可動手體驗', '可接待班級', '雨備空間'],
      age_range: '國中',
      safety_notes: '可提供簡易畫材，水性顏料為主。',
    },
    'art-li': {
      title: '教育工作坊設計師',
      bio: '專長是把抽象職涯議題變成學生看得懂、能討論的活動設計。',
      address: '高雄市苓雅區和平一路 148 號',
      tags: ['可接待班級', '可提供講義', '交通友善'],
      age_range: '國中',
      safety_notes: '教室型空間，可容納 30 人。',
    },
    'art-huang': {
      title: '咖啡職人與店務教練',
      bio: '把前台服務、飲品製作與營運節奏整合成有觀察重點的參訪流程。',
      address: '高雄市前金區自強二路 96 號',
      tags: ['可動手體驗', '需家長同意', '交通友善'],
      age_range: '國中',
      safety_notes: '飲品區有熱源，需由職人分批帶領。',
    },
    'art-wu': {
      title: '金工與金屬修復師',
      bio: '結合金工工序與器物修復，適合作為手作與技職探索的現場示範。',
      address: '高雄市鹽埕區七賢三路 38 號',
      tags: ['可動手體驗', '需家長同意'],
      age_range: '國中',
      safety_notes: '目前需補件更新安全文件，正式上架前僅供管理端檢視。',
    },
    'art-hsu': {
      title: '攝影敘事工作者',
      bio: '從拍攝、訪談到編輯，帶學生看見影像如何成為一種工作方法。',
      address: '高雄市苓雅區青年一路 75 號',
      tags: ['可接待班級', '可雙語導覽', '可提供講義'],
      age_range: '國中',
      safety_notes: '室內外移動拍攝，建議輕便穿著。',
    },
    'art-tsai': {
      title: '花藝空間設計師',
      bio: '介紹花材供應、陳列與商業案場如何串成完整的服務流程。',
      address: '高雄市左營區至聖路 48 號',
      tags: ['可接待班級', '需家長同意', '雨備空間'],
      age_range: '國中',
      safety_notes: '有剪具與鐵絲，需由職人帶領操作。',
    },
    'art-yang': {
      title: '汽修廠技師',
      bio: '從檢修接待、故障判讀到維修記錄，呈現技術服務現場的節奏。',
      address: '高雄市三民區建工路 256 號',
      tags: ['可接待班級', '需家長同意', '可提供講義'],
      age_range: '國中',
      safety_notes: '場內有升降機與油污區，需全程團進團出。',
    },
  };

  const visitOverrides: Record<string, Partial<VisitRequest>> = {
    'visit-chen-class': {
      class_name: '八年三班',
      course_topic: '地方工藝與生涯探索',
      transport_notes: '遊覽車一台，09:10 抵達，11:20 離開。',
      safety_notes: '全班需穿包鞋，進工具區前先完成安全說明。',
    },
    'visit-lin-class': {
      class_name: '七年二班',
      course_topic: '烘焙工作與門市營運',
      transport_notes: '步行前往，08:00 集合出發。',
      safety_notes: '進烘焙區需綁髮與洗手。',
    },
    'visit-wang-completed': {
      class_name: '九年一班',
      course_topic: '軟體產品與團隊協作',
      transport_notes: '捷運轉步行前往。',
      safety_notes: '分組入座，使用筆電與白板討論。',
    },
  };

  const participantOverrides: Record<string, Partial<VisitParticipant>> = {
    'participant-1': {
      student_name: '王小明',
      guardian_name: '林家長',
      guardian_contact: 'parent.demo@pathly.local',
      grade_label: '八年三班',
    },
    'participant-2': {
      student_name: '張小涵',
      guardian_name: '張家長',
      guardian_contact: 'parent2.demo@pathly.local',
      grade_label: '八年三班',
    },
    'participant-3': {
      student_name: '陳小杰',
      guardian_name: '陳家長',
      guardian_contact: '0911-100-100',
      grade_label: '七年二班',
    },
    'participant-4': {
      student_name: '王小明',
      guardian_name: '林家長',
      guardian_contact: 'parent.demo@pathly.local',
      grade_label: '九年一班',
    },
  };

  const reviewOverrides: Record<string, Partial<Review>> = {
    'review-1': {
      comment: '老師把木作和地方文化串在一起，讓我第一次知道手作也能變成一份工作。',
    },
    'review-2': {
      comment: '學生對工程師如何分工與上線特別有感，回校後還延伸做了小組提案。',
    },
  };

  const notificationOverrides: Record<string, Partial<NotificationEvent>> = {
    'notice-1': {
      title: '新的班級參訪申請',
      message: '王老師送出了八年三班的木工參訪申請。',
    },
    'notice-2': {
      title: '待發送家長同意',
      message: '八年三班還有 1 份家長同意尚未完成。',
    },
    'notice-3': {
      title: '個人預約已確認',
      message: '林家長的烘焙體驗預約已由職人確認。',
    },
    'notice-4': {
      title: '請完成參訪心得',
      message: '九年一班的科技參訪已完成，請提醒學生提交心得。',
    },
  };

  return {
    profiles: profiles.map((item) => ({ ...item, ...profileOverrides[item.id] })),
    organizations: organizations.map((item) => ({
      ...item,
      ...organizationOverrides[item.id],
    })),
    organizationMembers,
    artisans: artisans.map((item) => ({ ...item, ...artisanOverrides[item.id] })),
    artisanVerifications,
    slots,
    bookings,
    visitRequests: visitRequests.map((item) => ({
      ...item,
      ...visitOverrides[item.id],
    })),
    visitParticipants: visitParticipants.map((item) => ({
      ...item,
      ...participantOverrides[item.id],
    })),
    consentRecords,
    reviews: reviews.map((item) => ({ ...item, ...reviewOverrides[item.id] })),
    notificationEvents: notificationEvents.map((item) => ({
      ...item,
      ...notificationOverrides[item.id],
    })),
    activityLogs,
  };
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
  detail: {
    bio: string;
    tags: string[];
    age_range: string;
    safety_notes: string;
    accepts_group_booking: boolean;
    requires_parent_consent: boolean;
    max_group_size: number;
    verification_status: ArtisanProfile['verification_status'];
  }
): ArtisanProfile {
  const timestamp = nowIso();
  return {
    id,
    user_id: userId,
    title,
    category,
    bio: detail.bio,
    address,
    location: { lat, lng },
    lat,
    lng,
    photo_url: null,
    tags: detail.tags,
    years_experience: years,
    verified: detail.verification_status === 'approved',
    verification_status: detail.verification_status,
    age_range: detail.age_range,
    safety_notes: detail.safety_notes,
    accepts_group_booking: detail.accepts_group_booking,
    requires_parent_consent: detail.requires_parent_consent,
    max_group_size: detail.max_group_size,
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

function visitRequest(
  id: string,
  organizationId: string,
  teacherId: string,
  artisanId: string,
  slotId: string,
  input: Omit<VisitRequest, 'id' | 'organization_id' | 'teacher_id' | 'artisan_id' | 'slot_id' | 'created_at' | 'updated_at'>
): VisitRequest {
  return {
    id,
    organization_id: organizationId,
    teacher_id: teacherId,
    artisan_id: artisanId,
    slot_id: slotId,
    ...input,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
}

function participant(
  id: string,
  visitRequestId: string,
  studentName: string,
  studentProfileId: string | null,
  guardianName: string,
  guardianContact: string,
  gradeLabel: string | null
): VisitParticipant {
  return {
    id,
    visit_request_id: visitRequestId,
    student_name: studentName,
    student_profile_id: studentProfileId,
    guardian_name: guardianName,
    guardian_contact: guardianContact,
    grade_label: gradeLabel,
    created_at: nowIso(),
  };
}

function consent(
  id: string,
  participantId: string,
  parentProfileId: string | null,
  status: ConsentRecord['status'],
  respondedDate: string | null
): ConsentRecord {
  return {
    id,
    participant_id: participantId,
    parent_profile_id: parentProfileId,
    status,
    responded_at: respondedDate ? `${respondedDate}T10:00:00.000Z` : null,
    note: status === 'declined' ? '家長行程衝突' : null,
    created_at: nowIso(),
  };
}

function notification(
  id: string,
  type: NotificationEvent['type'],
  title: string,
  message: string,
  targetProfileId: string | null,
  relatedId: string | null
): NotificationEvent {
  return {
    id,
    type,
    title,
    message,
    target_profile_id: targetProfileId,
    related_id: relatedId,
    delivery_channel: 'in_app',
    sent_at: nowIso(),
    read: false,
    created_at: nowIso(),
  };
}

function activity(
  id: string,
  actorProfileId: string | null,
  action: string,
  targetType: string,
  targetId: string | null,
  detail: string | null
): ActivityLog {
  return {
    id,
    actor_profile_id: actorProfileId,
    action,
    target_type: targetType,
    target_id: targetId,
    detail,
    created_at: nowIso(),
  };
}

export function cloneDemoState(state: DemoState): DemoState {
  return JSON.parse(JSON.stringify(state)) as DemoState;
}

export function getProfile(state: DemoState, id: string) {
  return state.profiles.find((profile) => profile.id === id) ?? null;
}

export function getOrganization(state: DemoState, id: string) {
  return state.organizations.find((organization) => organization.id === id) ?? null;
}

export function getArtisan(state: DemoState, id: string) {
  return state.artisans.find((artisanProfile) => artisanProfile.id === id) ?? null;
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
  const visitIds = state.visitRequests
    .filter((visitRequestItem) => visitRequestItem.artisan_id === artisanId)
    .map((visitRequestItem) => visitRequestItem.id);

  return state.reviews
    .filter(
      (review) =>
        (review.booking_id ? bookingIds.includes(review.booking_id) : false) ||
        (review.visit_request_id ? visitIds.includes(review.visit_request_id) : false)
    )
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

export function getVisitRequestsForProfile(state: DemoState, profileId: string) {
  const profile = getProfile(state, profileId);
  if (!profile) return [];

  return state.visitRequests
    .filter((visitRequestItem) => {
      if (profile.role === 'teacher' || profile.role === 'school_admin') {
        return visitRequestItem.organization_id === profile.organization_id;
      }
      if (profile.role === 'artisan') {
        return visitRequestItem.artisan_id === state.artisans.find((artisanProfile) => artisanProfile.user_id === profile.id)?.id;
      }
      if (profile.role === 'parent') {
        const participantIds = state.consentRecords
          .filter((consentItem) => consentItem.parent_profile_id === profile.id)
          .map((consentItem) => consentItem.participant_id);
        return state.visitParticipants.some(
          (participantItem) =>
            participantItem.visit_request_id === visitRequestItem.id && participantIds.includes(participantItem.id)
        );
      }
      if (profile.role === 'student') {
        return state.visitParticipants.some(
          (participantItem) =>
            participantItem.visit_request_id === visitRequestItem.id && participantItem.student_profile_id === profile.id
        );
      }
      if (profile.role === 'staff_admin') return true;
      return false;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getVisitRequestDetail(state: DemoState, visitRequestId: string): VisitRequestDetail | null {
  const visitRequestItem = state.visitRequests.find((item) => item.id === visitRequestId);
  if (!visitRequestItem) return null;

  const participants = state.visitParticipants.filter((item) => item.visit_request_id === visitRequestId);
  const consents = state.consentRecords.filter((item) =>
    participants.some((participantItem) => participantItem.id === item.participant_id)
  );
  const detail: VisitRequestDetail = {
    ...visitRequestItem,
    organization: getOrganization(state, visitRequestItem.organization_id),
    teacher_profile: getProfile(state, visitRequestItem.teacher_id),
    artisan: getArtisan(state, visitRequestItem.artisan_id),
    artisan_profile: getProfile(state, getArtisan(state, visitRequestItem.artisan_id)?.user_id ?? ''),
    slot: state.slots.find((item) => item.id === visitRequestItem.slot_id) ?? null,
    participants,
    consents,
    review_count: state.reviews.filter((item) => item.visit_request_id === visitRequestId).length,
    approved_count: consents.filter((item) => item.status === 'approved').length,
  };
  return detail;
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
        verification_status: artisanItem.verification_status,
        age_range: artisanItem.age_range,
        safety_notes: artisanItem.safety_notes,
        accepts_group_booking: artisanItem.accepts_group_booking,
        requires_parent_consent: artisanItem.requires_parent_consent,
        max_group_size: artisanItem.max_group_size,
        dist_meters: distMeters,
        artisan_name: profile?.name ?? '在地職人',
        earliest_slot_date: getSlotsForArtisan(state, artisanItem.id)[0]?.date ?? null,
      };
    })
    .filter((artisanItem) => artisanItem.dist_meters <= radiusMeters)
    .sort((a, b) => a.dist_meters - b.dist_meters);
}

export function summarizeArtisanImpact(state: DemoState, artisanId: string) {
  const completedBookings = getCompletedBookingsForArtisan(state, artisanId);
  const completedVisits = state.visitRequests.filter(
    (visitRequestItem) => visitRequestItem.artisan_id === artisanId && visitRequestItem.status === 'completed'
  );
  const reviews = getReviewsForArtisan(state, artisanId);
  const totalStudents =
    completedBookings.reduce((sum, bookingItem) => sum + bookingItem.group_size, 0) +
    completedVisits.reduce((sum, visitRequestItem) => sum + visitRequestItem.student_count, 0);
  const avgRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null;

  return {
    totalVisits: completedBookings.length + completedVisits.length,
    totalStudents,
    avgRating,
    reviews,
  };
}

export function summarizeDashboardMetrics(state: DemoState): DashboardMetrics {
  const completedVisits = state.visitRequests.filter((item) => item.status === 'completed');
  const activeArtisans = state.artisans.filter((item) => item.verification_status === 'approved').length;
  const reviewCompletionRate =
    completedVisits.length > 0
      ? state.reviews.filter((item) => item.visit_request_id).length / completedVisits.length
      : 0;

  return {
    total_completed_visits: completedVisits.length,
    total_students: completedVisits.reduce((sum, item) => sum + item.student_count, 0),
    consent_pending_count: state.consentRecords.filter((item) => item.status === 'pending').length,
    active_artisans: activeArtisans,
    review_completion_rate: Number(reviewCompletionRate.toFixed(2)),
  };
}

export function getNotificationsForProfile(state: DemoState, profileId: string) {
  const profile = getProfile(state, profileId);
  if (!profile) return [];
  return state.notificationEvents
    .filter((item) => item.target_profile_id === null || item.target_profile_id === profileId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function listPendingVerifications(state: DemoState) {
  return state.artisanVerifications.filter((item) => item.status !== 'approved');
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
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
