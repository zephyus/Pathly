import type {
  ArtisanCategory,
  BookingStatus,
  ConsentStatus,
  UserRole,
  VerificationStatus,
  VisitRequestStatus,
} from './types';

export const CATEGORY_CONFIG: Record<
  ArtisanCategory,
  {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
  }
> = {
  craft: { label: '工藝', color: '#A66A1F', bgColor: '#FFF4DD', icon: '木' },
  food: { label: '飲食', color: '#B5533D', bgColor: '#FFF0EA', icon: '食' },
  tech: { label: '科技', color: '#2764C7', bgColor: '#EEF4FF', icon: '技' },
  art: { label: '藝術', color: '#7654C7', bgColor: '#F4F0FF', icon: '藝' },
  education: { label: '教育', color: '#2C7A5A', bgColor: '#EAF7F0', icon: '教' },
  service: { label: '服務', color: '#A54870', bgColor: '#FFF0F6', icon: '服' },
};

export const ALL_CATEGORIES: ArtisanCategory[] = [
  'craft',
  'food',
  'tech',
  'art',
  'education',
  'service',
];

export const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    description: string;
    icon: string;
  }
> = {
  student: { label: '學生', description: '查看參訪資訊、繳交心得與回饋。', icon: '學' },
  teacher: { label: '老師', description: '建立班級參訪案、管理名單與成果匯出。', icon: '師' },
  parent: { label: '家長', description: '查看同意書、回覆是否同意孩子參與。', icon: '家' },
  artisan: { label: '職人', description: '管理公開頁、收件匣與可接待時段。', icon: '職' },
  school_admin: { label: '校方管理', description: '統整校內參訪進度、回收率與成果。', icon: '校' },
  staff_admin: { label: '平台管理', description: '審核職人、監控供給與輸出聚合報表。', icon: '營' },
};

export const ARTISAN_TAGS = [
  { value: '可接待班級', icon: '班' },
  { value: '可雙語導覽', icon: '雙' },
  { value: '可動手體驗', icon: '作' },
  { value: '交通友善', icon: '交' },
  { value: '雨備空間', icon: '雨' },
  { value: '無障礙動線', icon: '無' },
  { value: '需家長同意', icon: '同' },
  { value: '適合國中', icon: '國' },
  { value: '適合國小高年級', icon: '小' },
  { value: '可提供講義', icon: '講' },
] as const;

export const MAP_CONFIG = {
  defaultCenter: [120.3014, 22.6273] as [number, number],
  defaultZoom: 13,
  maxZoom: 18,
  minZoom: 8,
  style: 'mapbox://styles/mapbox/light-v11',
  searchRadiusMeters: 10000,
};

export const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  available: { label: '可預約', color: '#1C7C54', bgColor: '#EAF7F0' },
  filling: { label: '接近額滿', color: '#A66A1F', bgColor: '#FFF4DD' },
  full: { label: '已額滿', color: '#737373', bgColor: '#F2F2F3' },
};

export const BOOKING_STATUS_CONFIG: Record<
  BookingStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  pending: { label: '待確認', color: '#A66A1F', bgColor: '#FFF4DD' },
  confirmed: { label: '已確認', color: '#1C7C54', bgColor: '#EAF7F0' },
  rejected: { label: '已婉拒', color: '#B5533D', bgColor: '#FFF0EA' },
  completed: { label: '已完成', color: '#737373', bgColor: '#F2F2F3' },
};

export const VISIT_REQUEST_STATUS_CONFIG: Record<
  VisitRequestStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  draft: { label: '草稿', color: '#737373', bgColor: '#F2F2F3' },
  pending_artisan: { label: '待職人確認', color: '#A66A1F', bgColor: '#FFF4DD' },
  consent_pending: { label: '待家長同意', color: '#2764C7', bgColor: '#EEF4FF' },
  confirmed: { label: '已確認', color: '#1C7C54', bgColor: '#EAF7F0' },
  rejected: { label: '已婉拒', color: '#B5533D', bgColor: '#FFF0EA' },
  completed: { label: '已完成', color: '#2C7A5A', bgColor: '#EAF7F0' },
  cancelled: { label: '已取消', color: '#737373', bgColor: '#F2F2F3' },
};

export const CONSENT_STATUS_CONFIG: Record<
  ConsentStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  pending: { label: '待回覆', color: '#A66A1F', bgColor: '#FFF4DD' },
  approved: { label: '已同意', color: '#1C7C54', bgColor: '#EAF7F0' },
  declined: { label: '不同意', color: '#B5533D', bgColor: '#FFF0EA' },
};

export const VERIFICATION_STATUS_CONFIG: Record<
  VerificationStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  pending: { label: '待審核', color: '#A66A1F', bgColor: '#FFF4DD' },
  approved: { label: '已通過', color: '#1C7C54', bgColor: '#EAF7F0' },
  needs_review: { label: '需補件', color: '#2764C7', bgColor: '#EEF4FF' },
  suspended: { label: '已停權', color: '#B5533D', bgColor: '#FFF0EA' },
};

export const AGE_RANGE_OPTIONS = ['國小高年級', '國中', '高中', '不限'] as const;
