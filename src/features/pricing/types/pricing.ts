export type PricingRuleType = 'TIME_BASED' | 'OCCUPANCY_BASED' | 'HOLIDAY' | 'MANUAL_OVERRIDE';
export type PricingScopeType = 'GLOBAL' | 'STATION' | 'CHARGER';

export interface PricingRule {
  id: string;
  name: string;
  description: string | null;
  ruleType: PricingRuleType;
  scopeType: PricingScopeType;
  stationId: string | null;
  chargerId: string | null;
  priority: number;
  multiplier: number | null;
  fixedPricePerKwh: number | null;
  minPricePerKwh: number | null;
  maxPricePerKwh: number | null;
  startAt: string | null;
  endAt: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string | null;
  timeWindows?: TimeWindow[];
  occupancyRules?: OccupancyRule[];
  holidays?: Holiday[];
}

export interface TimeWindow {
  id: string;
  pricingRuleId: string;
  dayOfWeek: number | null; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday, null = all days
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  multiplier: number;
  fixedPricePerKwh: number | null;
  label: string | null;
}

export interface OccupancyRule {
  id: string;
  pricingRuleId: string;
  minOccupancyRate: number;
  maxOccupancyRate: number;
  multiplier: number;
  label: string | null;
}

export interface Holiday {
  id: string;
  pricingRuleId: string;
  name: string;
  holidayDate: string; // YYYY-MM-DD
  startTime: string | null;
  endTime: string | null;
  multiplier: number;
  fixedPricePerKwh: number | null;
}

export interface PricingCalculationLog {
  id: string;
  userId: string;
  stationId: string;
  chargerId: string;
  sessionId: string | null;
  basePricePerKwh: number;
  timeMultiplier: number;
  occupancyMultiplier: number;
  holidayMultiplier: number;
  finalPricePerKwh: number;
  occupancyRate: number;
  appliedRulesJson: string; // serialized JSON of AppliedRule[]
  calculatedAt: string;
}

export interface AppliedRule {
  ruleId: string;
  type: PricingRuleType;
  label: string | null;
  multiplier: number;
  fixedPricePerKwh: number | null;
  reason: string;
}

export interface PricePreviewPayload {
  chargerId: string;
  stationId?: string | null;
  at?: string | null;
  userId?: string | null;
}

export interface PricePreviewResult {
  logId?: string;
  stationId: string;
  chargerId: string;
  basePricePerKwh: number;
  finalPricePerKwh: number;
  currency: string;
  isDynamicPricing: boolean;
  occupancyRate: number;
  timeMultiplier: number;
  occupancyMultiplier: number;
  holidayMultiplier: number;
  priceLabel: string | null;
  message: string | null;
  appliedRules: AppliedRule[];
  pricingSnapshotJson: string;
}

export interface PricingRuleQueryParams {
  ruleType?: PricingRuleType | null;
  scopeType?: PricingScopeType | null;
  stationId?: string | null;
  chargerId?: string | null;
  isActive?: boolean | null;
  page?: number;
  pageSize?: number;
}

export interface PricingLogQueryParams {
  stationId?: string | null;
  chargerId?: string | null;
  userId?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  page?: number;
  pageSize?: number;
}
