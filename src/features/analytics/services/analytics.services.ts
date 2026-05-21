import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type {
  AnalyticsFilterRequest,
  DashboardOverviewDto,
  TimeSeriesChartDto,
  StationPerformanceResponse,
  ChargerUtilizationResponse,
  BookingAnalyticsResponse,
  PieChartDto,
  VoucherPerformanceResponse
} from "../types/analytics";

export const getDashboardOverview = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.DASHBOARD;
  return await callApi<DashboardOverviewDto>(URL, params, 'get');
};

export const getRevenueTrend = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.REVENUE_TREND;
  return await callApi<TimeSeriesChartDto>(URL, params, 'get');
};

export const getWalletTopups = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.WALLET_TOPUPS;
  return await callApi<TimeSeriesChartDto>(URL, params, 'get');
};

export const getStationPerformance = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.STATION_PERFORMANCE;
  return await callApi<StationPerformanceResponse>(URL, params, 'get');
};

export const getChargerUtilization = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.CHARGER_UTILIZATION;
  return await callApi<ChargerUtilizationResponse>(URL, params, 'get');
};

export const getOperationsTimeSeries = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.TIME_SERIES;
  return await callApi<TimeSeriesChartDto>(URL, params, 'get');
};

export const getBookingAnalytics = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.BOOKINGS;
  return await callApi<BookingAnalyticsResponse>(URL, params, 'get');
};

export const getUserGrowth = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.USER_GROWTH;
  return await callApi<TimeSeriesChartDto>(URL, params, 'get');
};

export const getMembershipDistribution = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.MEMBERSHIP_DISTRIBUTION;
  return await callApi<PieChartDto>(URL, params, 'get');
};

export const getVoucherPerformance = async (params?: AnalyticsFilterRequest) => {
  const URL = API_ROUTES.ADMIN.ANALYTICS.VOUCHER_PERFORMANCE;
  return await callApi<VoucherPerformanceResponse>(URL, params, 'get');
};
