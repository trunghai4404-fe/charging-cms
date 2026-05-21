export interface AnalyticsFilterRequest {
  fromDate?: string;
  toDate?: string;
  groupBy?: 'day' | 'week' | 'month' | 'quarter';
  stationId?: string;
  chargerId?: string;
}

export interface AnalyticsRangeDto {
  fromDate: string;
  toDate: string;
  groupBy: string;
  stationId?: string;
  chargerId?: string;
}

export interface DashboardSummaryDto {
  netChargingRevenue: number;
  grossChargingRevenue: number;
  totalDiscountAmount: number;
  totalWalletTopup: number;
  totalUnpaidAmount: number;
  unpaidInvoiceCount: number;
  totalSessions: number;
  completedSessions: number;
  failedSessions: number;
  runningSessions: number;
  sessionSuccessRate: number;
  totalEnergyKwh: number;
  avgChargingMinutes: number;
  successfulBookings: number;
  timeoutOrCancelledBookings: number;
  bookingRevenue: number;
  newUsers: number;
  issuedVouchers: number;
  usedVouchers: number;
}

export interface DashboardOverviewDto {
  range: AnalyticsRangeDto;
  summary: DashboardSummaryDto;
}

export interface ChartPointDto {
  period: string;
  value: number;
}

export interface ChartSeriesDto {
  key: string;
  label: string;
  unit: string;
  data: ChartPointDto[];
}

export interface TimeSeriesChartDto {
  chartType: string;
  groupBy: string;
  series: ChartSeriesDto[];
}

export interface PieChartItemDto {
  key: string;
  label: string;
  value: number;
  percentage: number;
}

export interface PieChartDto {
  chartType: string;
  title: string;
  data: PieChartItemDto[];
}

export interface ChargerPerformanceItemDto {
  chargerId: string;
  chargerCode: string;
  displayName?: string;
  status: string;
  totalSessions: number;
  completedSessions: number;
  totalEnergyKwh: number;
  netRevenue: number;
  avgDurationMinutes: number;
  utilizationRate: number;
}

export interface StationPerformanceItemDto {
  stationId: string;
  stationName: string;
  totalChargers: number;
  totalSessions: number;
  completedSessions: number;
  totalEnergyKwh: number;
  netRevenue: number;
  avgDurationMinutes: number;
  utilizationRate: number;
  chargers: ChargerPerformanceItemDto[];
}

export interface StationPerformanceResponse {
  range: AnalyticsRangeDto;
  items: StationPerformanceItemDto[];
}

export interface ChargerUtilizationItemDto {
  stationId: string;
  stationName: string;
  chargerId: string;
  chargerCode: string;
  displayName?: string;
  activeSeconds: number;
  periodSeconds: number;
  utilizationRate: number;
}

export interface ChargerUtilizationResponse {
  range: AnalyticsRangeDto;
  items: ChargerUtilizationItemDto[];
}

export interface BookingAnalyticsItemDto {
  period: string;
  totalBookings: number;
  successfulBookings: number;
  pendingBookings: number;
  timeoutOrCancelledBookings: number;
  totalBookingFee: number;
}

export interface BookingAnalyticsResponse {
  range: AnalyticsRangeDto;
  items: BookingAnalyticsItemDto[];
}

export interface VoucherPerformanceItemDto {
  voucherTemplateId: string;
  voucherName: string;
  voucherCode: string;
  issuedCount: number;
  usedCount: number;
  availableCount: number;
  expiredCount: number;
  usageRate: number;
  totalDiscountCost: number;
}

export interface VoucherPerformanceResponse {
  range: AnalyticsRangeDto;
  items: VoucherPerformanceItemDto[];
}
