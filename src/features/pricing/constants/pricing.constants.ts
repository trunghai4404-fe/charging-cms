import type { PricingRuleType, PricingScopeType } from '../types/pricing';

export const RULE_TYPE_MAP: Record<PricingRuleType, { text: string; color: string }> = {
  TIME_BASED: { text: 'Theo khung giờ', color: 'blue' },
  OCCUPANCY_BASED: { text: 'Theo mật độ trạm', color: 'orange' },
  HOLIDAY: { text: 'Ngày lễ / Chiến dịch', color: 'magenta' },
  MANUAL_OVERRIDE: { text: 'Ghi đè thủ công', color: 'purple' },
};

export const SCOPE_TYPE_MAP: Record<PricingScopeType, { text: string; color: string }> = {
  GLOBAL: { text: 'Toàn hệ thống (Global)', color: 'cyan' },
  STATION: { text: 'Trạm sạc', color: 'geekblue' },
  CHARGER: { text: 'Trụ sạc cụ thể', color: 'green' },
};

export const DAY_OF_WEEK_MAP: Record<number, string> = {
  0: 'Chủ Nhật',
  1: 'Thứ Hai',
  2: 'Thứ Ba',
  3: 'Thứ Tư',
  4: 'Thứ Năm',
  5: 'Thứ Sáu',
  6: 'Thứ Bảy',
};
