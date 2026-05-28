// ============================================
// Pathly — Constants & Configuration
// ============================================

import { ArtisanCategory, UserRole } from './types';

// --- Category Colors & Labels ---

export const CATEGORY_CONFIG: Record<ArtisanCategory, {
  label: string;
  color: string;
  bgColor: string;
  icon: string;
}> = {
  craft:     { label: '工藝', color: '#A66A1F', bgColor: '#FFF4DD', icon: '工' },
  food:      { label: '餐飲', color: '#B5533D', bgColor: '#FFF0EA', icon: '餐' },
  tech:      { label: '科技', color: '#2764C7', bgColor: '#EEF4FF', icon: '科' },
  art:       { label: '藝術', color: '#7654C7', bgColor: '#F4F0FF', icon: '藝' },
  education: { label: '教育', color: '#2C7A5A', bgColor: '#EAF7F0', icon: '教' },
  service:   { label: '服務業', color: '#A54870', bgColor: '#FFF0F6', icon: '服' },
};

export const ALL_CATEGORIES: ArtisanCategory[] = [
  'craft', 'food', 'tech', 'art', 'education', 'service'
];

// --- Role Labels ---

export const ROLE_CONFIG: Record<UserRole, {
  label: string;
  description: string;
  icon: string;
}> = {
  student: { label: '學生', description: '探索不同職業，找到你的興趣', icon: '學' },
  teacher: { label: '老師', description: '為學生安排職涯探索課程', icon: '師' },
  parent:  { label: '家長', description: '陪伴孩子認識真實職業世界', icon: '親' },
  artisan: { label: '職人', description: '分享你的專業，回饋在地社區', icon: '匠' },
};

// --- Tags ---

export const ARTISAN_TAGS = [
  { value: '親子友善', icon: '家' },
  { value: '可問答', icon: '問' },
  { value: '無障礙', icon: '通' },
  { value: '中文', icon: '中' },
  { value: '英文', icon: 'EN' },
  { value: '台語', icon: '台' },
  { value: '提供材料', icon: '材' },
  { value: '可拍照', icon: '照' },
] as const;

// --- Map Defaults ---

export const MAP_CONFIG = {
  defaultCenter: [120.3014, 22.6273] as [number, number], // 高雄市
  defaultZoom: 13,
  maxZoom: 18,
  minZoom: 8,
  style: 'mapbox://styles/mapbox/light-v11',
  searchRadiusMeters: 10000, // 10km
};

// --- Status Badge ---

export const STATUS_CONFIG: Record<string, {
  label: string;
  color: string;
  bgColor: string;
}> = {
  available: { label: '名額充足', color: '#1C7C54', bgColor: '#EAF7F0' },
  filling:   { label: '即將額滿', color: '#A66A1F', bgColor: '#FFF4DD' },
  full:      { label: '已額滿',   color: '#737373', bgColor: '#F2F2F3' },
};

export const BOOKING_STATUS_CONFIG: Record<string, {
  label: string;
  color: string;
  bgColor: string;
}> = {
  pending:   { label: '待確認', color: '#A66A1F', bgColor: '#FFF4DD' },
  confirmed: { label: '已確認', color: '#1C7C54', bgColor: '#EAF7F0' },
  rejected:  { label: '已婉拒', color: '#B5533D', bgColor: '#FFF0EA' },
  completed: { label: '已完成', color: '#737373', bgColor: '#F2F2F3' },
};
