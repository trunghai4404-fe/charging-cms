import callApi from '@/apis/handleApi';
import { API_ROUTES } from '@/constants/api-routes';
import type { PaginatedResponse } from '@/types/types';
import type {
  PricingRule,
  PricingRuleQueryParams,
  TimeWindow,
  OccupancyRule,
  Holiday,
  PricingCalculationLog,
  PricingLogQueryParams,
  PricePreviewPayload,
  PricePreviewResult,
} from '../types/pricing';

// ==========================================
// PRICING RULES (CRUD)
// ==========================================
export const getPricingRules = async (params?: PricingRuleQueryParams) => {
  const URL = API_ROUTES.ADMIN.PRICING.RULES;
  return await callApi<PaginatedResponse<PricingRule>>(URL, params, 'get');
};

export const getPricingRuleById = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.RULE_DETAILS(id);
  return await callApi<PricingRule>(URL, null, 'get');
};

export const createPricingRule = async (data: Partial<PricingRule>) => {
  const URL = API_ROUTES.ADMIN.PRICING.RULES;
  return await callApi<PricingRule>(URL, data, 'post');
};

export const updatePricingRule = async (id: string, data: Partial<PricingRule>) => {
  const URL = API_ROUTES.ADMIN.PRICING.RULE_DETAILS(id);
  return await callApi<PricingRule>(URL, data, 'put');
};

export const deletePricingRule = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.RULE_DETAILS(id);
  return await callApi<null>(URL, null, 'delete');
};

export const togglePricingRuleActive = async (id: string, isActive: boolean) => {
  const URL = API_ROUTES.ADMIN.PRICING.TOGGLE_ACTIVE(id);
  return await callApi<{ isActive: boolean }>(URL, { isActive }, 'patch');
};

export const clonePricingRule = async (id: string, name: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.CLONE(id);
  return await callApi<PricingRule>(URL, { name }, 'post');
};

// ==========================================
// TIME WINDOWS (For TIME_BASED rules)
// ==========================================
export const getTimeWindows = async (ruleId: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.TIME_WINDOWS(ruleId);
  return await callApi<TimeWindow[]>(URL, null, 'get');
};

export const createTimeWindow = async (ruleId: string, data: Partial<TimeWindow>) => {
  const URL = API_ROUTES.ADMIN.PRICING.TIME_WINDOWS(ruleId);
  return await callApi<TimeWindow>(URL, data, 'post');
};

export const updateTimeWindow = async (id: string, data: Partial<TimeWindow>) => {
  const URL = API_ROUTES.ADMIN.PRICING.TIME_WINDOW_DETAILS(id);
  return await callApi<TimeWindow>(URL, data, 'put');
};

export const deleteTimeWindow = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.TIME_WINDOW_DETAILS(id);
  return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// OCCUPANCY RULES (For OCCUPANCY_BASED rules)
// ==========================================
export const getOccupancyRules = async (ruleId: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.OCCUPANCY_RULES(ruleId);
  return await callApi<OccupancyRule[]>(URL, null, 'get');
};

export const createOccupancyRule = async (ruleId: string, data: Partial<OccupancyRule>) => {
  const URL = API_ROUTES.ADMIN.PRICING.OCCUPANCY_RULES(ruleId);
  return await callApi<OccupancyRule>(URL, data, 'post');
};

export const updateOccupancyRule = async (id: string, data: Partial<OccupancyRule>) => {
  const URL = API_ROUTES.ADMIN.PRICING.OCCUPANCY_RULE_DETAILS(id);
  return await callApi<OccupancyRule>(URL, data, 'put');
};

export const deleteOccupancyRule = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.OCCUPANCY_RULE_DETAILS(id);
  return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// HOLIDAY RULES (For HOLIDAY rules)
// ==========================================
export const getHolidays = async (ruleId: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.HOLIDAYS(ruleId);
  return await callApi<Holiday[]>(URL, null, 'get');
};

export const createHoliday = async (ruleId: string, data: Partial<Holiday>) => {
  const URL = API_ROUTES.ADMIN.PRICING.HOLIDAYS(ruleId);
  return await callApi<Holiday>(URL, data, 'post');
};

export const updateHoliday = async (id: string, data: Partial<Holiday>) => {
  const URL = API_ROUTES.ADMIN.PRICING.HOLIDAY_DETAILS(id);
  return await callApi<Holiday>(URL, data, 'put');
};

export const deleteHoliday = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.HOLIDAY_DETAILS(id);
  return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// PREVIEW & LOGS
// ==========================================
export const previewPricing = async (payload: PricePreviewPayload) => {
  const URL = API_ROUTES.ADMIN.PRICING.PREVIEW;
  return await callApi<PricePreviewResult>(URL, payload, 'post');
};

export const getPricingLogs = async (params?: PricingLogQueryParams) => {
  const URL = API_ROUTES.ADMIN.PRICING.LOGS;
  return await callApi<PaginatedResponse<PricingCalculationLog>>(URL, params, 'get');
};

export const getPricingLogById = async (id: string) => {
  const URL = API_ROUTES.ADMIN.PRICING.LOG_DETAILS(id);
  return await callApi<PricingCalculationLog>(URL, null, 'get');
};

// ==========================================
// TOGGLES (STATION / CHARGER LEVEL)
// ==========================================
export const toggleStationDynamicPricing = async (stationId: string, enabled: boolean) => {
  const URL = API_ROUTES.ADMIN.PRICING.STATION_DYNAMIC(stationId);
  return await callApi<{ enabled: boolean }>(URL, { enabled }, 'patch');
};

export const toggleChargerDynamicPricing = async (chargerId: string, enabled: boolean) => {
  const URL = API_ROUTES.ADMIN.PRICING.CHARGER_DYNAMIC(chargerId);
  return await callApi<{ enabled: boolean }>(URL, { enabled }, 'patch');
};
