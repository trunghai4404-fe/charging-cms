import { useState, useEffect } from 'react';
import {
  Typography,
  Row,
  Col,
  Card,
  Table,
  DatePicker,
  Select,
  Button,
  Space,
  Tabs,
  Spin,
  Empty,
  Badge,
  Dropdown,
  message,
  theme
} from 'antd';
import {
  FilterOutlined,
  ReloadOutlined,
  DashboardOutlined,
  CalendarOutlined,
  GiftOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  MailOutlined,
  RiseOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  UsergroupAddOutlined,
  TrophyOutlined,
  ExportOutlined
} from '@ant-design/icons';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import dayjs from 'dayjs';
import Cookies from 'js-cookie';
import { ACCESS_TOKEN } from '@/constants/cookies';
import { useAppSelector } from '@/redux/hooks';
import { getListStation } from '@/features/stations/services/station.services';
import { getListChargers } from '@/features/chargers/services/charger.services';
import type { Station } from '@/features/stations/types/station';
import type { Charger } from '@/features/chargers/types/chargers';
import {
  getDashboardOverview,
  getStationPerformance,
  getChargerUtilization,
  getOperationsTimeSeries,
  getBookingAnalytics,
  getVoucherPerformance,
  getRevenueSummary,
  getDynamicPricingAnalytics,
  getNotificationAnalytics,
  getExportReportUrl,
  getUserGrowth,
  getMembershipDistribution
} from '@/features/analytics/services/analytics.services';
import type {
  StationPerformanceItemDto,
  ChargerUtilizationItemDto,
  BookingAnalyticsItemDto,
  VoucherPerformanceItemDto,
  TimeSeriesChartDto,
  DashboardOverviewDto,
  RevenueSummaryResponse,
  DynamicPricingResponse,
  NotificationAnalyticsResponse,
  PieChartDto
} from '@/features/analytics/types/analytics';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const MEMBERSHIP_COLORS: { [key: string]: string } = {
  BRONZE: '#B45309', // Amber-700
  SILVER: '#64748B', // Slate-500
  GOLD: '#EAB308',   // Yellow-500
  PLATINUM: '#0EA5E9' // Sky-500
};

const NOTIFICATION_COLORS: { [key: string]: string } = {
  SYSTEM: '#3B82F6',     // Blue
  PROMOTION: '#EC4899',  // Pink
  SESSION: '#10B981',    // Green
  PAYMENT: '#F59E0B',    // Amber
  ALERT: '#EF4444',      // Red
  BOOKING: '#8B5CF6',    // Purple
  USER: '#6B7280',       // Grey
  NEARBY_AVAILABLE_STATION: '#6366F1' // Indigo
};

const NOTIFICATION_TYPE_LABELS: { [key: string]: string } = {
  SYSTEM: 'Hệ thống',
  PROMOTION: 'Khuyến mãi',
  SESSION: 'Phiên sạc',
  PAYMENT: 'Thanh toán',
  ALERT: 'Cảnh báo',
  BOOKING: 'Đặt chỗ',
  USER: 'Thành viên',
  NEARBY_AVAILABLE_STATION: 'Gợi ý trạm sạc'
};

const AnalyticsPage = () => {
  const { token } = theme.useToken();
  const { isDarkMode } = useAppSelector((state) => state.theme);

  // Global Filter States
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'),
    dayjs()
  ]);
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month' | 'quarter'>('day');
  const [stationId, setStationId] = useState<string | undefined>(undefined);
  const [chargerId, setChargerId] = useState<string | undefined>(undefined);

  // Lists for Dropdowns
  const [stations, setStations] = useState<Station[]>([]);
  const [chargers, setChargers] = useState<Charger[]>([]);

  // Analytics Data States
  const [dashboardOverview, setDashboardOverview] = useState<DashboardOverviewDto | null>(null);
  const [revenueSummary, setRevenueSummary] = useState<RevenueSummaryResponse | null>(null);
  const [stationPerformance, setStationPerformance] = useState<StationPerformanceItemDto[]>([]);
  const [chargerUtilization, setChargerUtilization] = useState<ChargerUtilizationItemDto[]>([]);
  const [operationsTimeSeries, setOperationsTimeSeries] = useState<any[]>([]);
  const [bookingAnalytics, setBookingAnalytics] = useState<BookingAnalyticsItemDto[]>([]);
  const [voucherPerformance, setVoucherPerformance] = useState<VoucherPerformanceItemDto[]>([]);
  const [userGrowth, setUserGrowth] = useState<any[]>([]);
  const [membershipDistribution, setMembershipDistribution] = useState<PieChartDto | null>(null);
  const [dynamicPricing, setDynamicPricing] = useState<DynamicPricingResponse | null>(null);
  const [notificationAnalytics, setNotificationAnalytics] = useState<NotificationAnalyticsResponse | null>(null);

  // Loading States
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState('financial');

  // Fetch Station List on Mount
  useEffect(() => {
    const fetchStations = async () => {
      setLoadingFilters(true);
      try {
        const response = await getListStation({ page: 1, pageSize: 100, search: '' });
        if (response.success && response.data) {
          setStations(response.data.items || []);
        }
      } catch (error) {
        console.error('Failed to load stations', error);
      } finally {
        setLoadingFilters(false);
      }
    };
    fetchStations();
  }, []);

  // Fetch Chargers whenever selected Station changes
  useEffect(() => {
    const fetchChargers = async () => {
      setChargerId(undefined); // Reset selected charger
      if (!stationId) {
        setChargers([]);
        return;
      }
      setLoadingFilters(true);
      try {
        const response = await getListChargers({ stationId, page: 1, pageSize: 100 });
        if (response.success && response.data) {
          setChargers(response.data.items || []);
        }
      } catch (error) {
        console.error('Failed to load chargers', error);
      } finally {
        setLoadingFilters(false);
      }
    };
    fetchChargers();
  }, [stationId]);

  // Load data based on selected tab and filters
  const loadAnalyticsData = async () => {
    setLoadingData(true);
    try {
      const fromDate = dateRange[0].toISOString();
      const toDate = dateRange[1].toISOString();
      const filter = {
        fromDate,
        toDate,
        groupBy,
        stationId,
        chargerId
      };

      if (activeTab === 'financial') {
        const [dashboardRes, summaryRes] = await Promise.all([
          getDashboardOverview(filter),
          getRevenueSummary(filter)
        ]);

        if (dashboardRes.success && dashboardRes.data) {
          setDashboardOverview(dashboardRes.data);
        } else {
          setDashboardOverview(null);
        }

        if (summaryRes.success && summaryRes.data) {
          setRevenueSummary(summaryRes.data);
        } else {
          setRevenueSummary(null);
        }
      } else if (activeTab === 'operations') {
        const [stationRes, utilizationRes, timeSeriesRes] = await Promise.all([
          getStationPerformance(filter),
          getChargerUtilization(filter),
          getOperationsTimeSeries(filter)
        ]);

        if (stationRes.success && stationRes.data) {
          setStationPerformance(stationRes.data.items || []);
        } else {
          setStationPerformance([]);
        }

        if (utilizationRes.success && utilizationRes.data) {
          setChargerUtilization(utilizationRes.data.items || []);
        } else {
          setChargerUtilization([]);
        }

        const formattedTimeSeries = formatTimeSeries(timeSeriesRes.data);
        setOperationsTimeSeries(formattedTimeSeries);
      } else if (activeTab === 'bookings') {
        const bookingRes = await getBookingAnalytics(filter);
        if (bookingRes.success && bookingRes.data) {
          setBookingAnalytics(bookingRes.data.items || []);
        } else {
          setBookingAnalytics([]);
        }
      } else if (activeTab === 'marketing') {
        const [voucherRes, growthRes, membershipRes] = await Promise.all([
          getVoucherPerformance(filter),
          getUserGrowth(filter),
          getMembershipDistribution(filter)
        ]);

        if (voucherRes.success && voucherRes.data) {
          setVoucherPerformance(voucherRes.data.items || []);
        } else {
          setVoucherPerformance([]);
        }

        const formattedGrowth = formatTimeSeries(growthRes.data);
        setUserGrowth(formattedGrowth);

        if (membershipRes.success && membershipRes.data) {
          setMembershipDistribution(membershipRes.data);
        } else {
          setMembershipDistribution(null);
        }
      } else if (activeTab === 'pricing') {
        const pricingRes = await getDynamicPricingAnalytics(filter);
        if (pricingRes.success && pricingRes.data) {
          setDynamicPricing(pricingRes.data);
        } else {
          setDynamicPricing(null);
        }
      } else if (activeTab === 'notifications') {
        const notifRes = await getNotificationAnalytics(filter);
        if (notifRes.success && notifRes.data) {
          setNotificationAnalytics(notifRes.data);
        } else {
          setNotificationAnalytics(null);
        }
      }
    } catch (error) {
      console.error('Failed to load analytics data', error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange, groupBy, stationId, chargerId, activeTab]);

  // Format Helper for TimeSeriesChartDto
  const formatTimeSeries = (chartDto?: TimeSeriesChartDto) => {
    if (!chartDto || !chartDto.series || chartDto.series.length === 0) return [];
    const periodsMap: { [key: string]: any } = {};

    chartDto.series.forEach((s) => {
      if (!s.data) return;
      s.data.forEach((p) => {
        const dateStr = dayjs(p.period).format(
          chartDto.groupBy === 'day' ? 'DD/MM' :
          chartDto.groupBy === 'week' ? '[Tuần] w' :
          chartDto.groupBy === 'month' ? 'MM/YYYY' : 'Q[ /]YYYY'
        );
        if (!periodsMap[p.period]) {
          periodsMap[p.period] = {
            rawPeriod: p.period,
            periodDisplay: dateStr
          };
        }
        periodsMap[p.period][s.key] = Number(p.value);
      });
    });

    return Object.values(periodsMap).sort((a, b) => new Date(a.rawPeriod).getTime() - new Date(b.rawPeriod).getTime());
  };

  // Helper to extract series configurations from ChartDto
  const getTrendSeries = (chartDto?: TimeSeriesChartDto) => {
    if (!chartDto || !chartDto.series) return [];
    return chartDto.series;
  };

  // Reset Filters handler
  const handleResetFilters = () => {
    setDateRange([dayjs().startOf('month'), dayjs()]);
    setGroupBy('day');
    setStationId(undefined);
    setChargerId(undefined);
  };

  // Export handler
  const handleDownloadReport = async (reportType: string, format: 'csv' | 'pdf') => {
    let hideLoading;
    try {
      const fromDate = dateRange[0].toISOString();
      const toDate = dateRange[1].toISOString();
      const filter = {
        fromDate,
        toDate,
        groupBy,
        stationId,
        chargerId
      };
      
      const exportUrl = getExportReportUrl({ ...filter, reportType, format });
      const token = Cookies.get(ACCESS_TOKEN);

      hideLoading = message.loading('Đang chuẩn bị tệp báo cáo...', 0);

      const response = await fetch(exportUrl, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Lỗi máy chủ khi tạo báo cáo hoặc không tìm thấy dữ liệu.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const extension = format === 'pdf' ? 'pdf' : 'csv';
      const labelMap: { [key: string]: string } = {
        revenue: 'Bao_Cao_Doanh_Thu_Xu_Huong',
        revenue_summary: 'Bao_Cao_Doanh_Thu_Tong_Hop',
        pricing: 'Bao_Cao_Gia_Dong',
        notifications: 'Bao_Cao_Thong_Bao',
        stations: 'Bao_Cao_Hieu_Suat_Tram'
      };
      
      link.setAttribute('download', `${labelMap[reportType] || 'Bao_Cao'}_${dayjs().format('YYYYMMDD')}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      if (hideLoading) hideLoading();
      message.success('Tải báo cáo thành công!');
    } catch (error) {
      if (hideLoading) hideLoading();
      message.error("Tải báo cáo thất bại: " + (error as Error).message);
    }
  };

  const exportMenuItems = [
    {
      type: 'group' as const,
      label: 'Doanh thu tổng hợp',
      children: [
        { key: 'revenue_summary:csv', label: 'Tải file Excel (CSV)', icon: <FileExcelOutlined /> },
        { key: 'revenue_summary:pdf', label: 'Tải file PDF', icon: <FilePdfOutlined /> }
      ]
    },
    {
      type: 'group' as const,
      label: 'Xu hướng doanh thu',
      children: [
        { key: 'revenue:csv', label: 'Tải file Excel (CSV)', icon: <FileExcelOutlined /> },
        { key: 'revenue:pdf', label: 'Tải file PDF', icon: <FilePdfOutlined /> }
      ]
    },
    {
      type: 'group' as const,
      label: 'Hiệu suất trạm sạc',
      children: [
        { key: 'stations:csv', label: 'Tải file Excel (CSV)', icon: <FileExcelOutlined /> },
        { key: 'stations:pdf', label: 'Tải file PDF', icon: <FilePdfOutlined /> }
      ]
    },
    {
      type: 'group' as const,
      label: 'Phân tích Giá động',
      children: [
        { key: 'pricing:csv', label: 'Tải file Excel (CSV)', icon: <FileExcelOutlined /> },
        { key: 'pricing:pdf', label: 'Tải file PDF', icon: <FilePdfOutlined /> }
      ]
    },
    {
      type: 'group' as const,
      label: 'Phân tích Thông báo',
      children: [
        { key: 'notifications:csv', label: 'Tải file Excel (CSV)', icon: <FileExcelOutlined /> },
        { key: 'notifications:pdf', label: 'Tải file PDF', icon: <FilePdfOutlined /> }
      ]
    }
  ];

  // Value formatting helpers
  const formatCurrency = (val: any) => `${Number(val || 0).toLocaleString('vi-VN')} đ`;
  const formatNumber = (val: any) => Number(val || 0).toLocaleString('vi-VN');
  const formatPercentage = (val: number) => {
    const formatted = val > 1 ? val : val * 100;
    return `${formatted.toFixed(1)}%`;
  };

  // ----------------------------------------------------
  // TABLE COLUMNS CONFIGURATIONS
  // ----------------------------------------------------

  // Nested Charger performance table inside expandable Station performance
  const chargerColumns = [
    { title: 'Mã thiết bị', dataIndex: 'chargerCode', key: 'chargerCode', render: (text: string) => <Text strong>{text}</Text> },
    { title: 'Tên hiển thị', dataIndex: 'displayName', key: 'displayName', render: (text: string) => text || '-' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          AVAILABLE: 'success',
          OCCUPIED: 'processing',
          OFFLINE: 'default',
          FAULT: 'error',
          MAINTENANCE: 'warning',
          RESERVED: 'warning'
        };
        const labels: { [key: string]: string } = {
          AVAILABLE: 'Hoạt động',
          OCCUPIED: 'Đang sạc',
          OFFLINE: 'Ngoại tuyến',
          FAULT: 'Lỗi',
          MAINTENANCE: 'Bảo trì',
          RESERVED: 'Đã đặt'
        };
        return <Badge status={colors[status] as any || 'default'} text={labels[status] || status} />;
      }
    },
    { title: 'Tổng phiên', dataIndex: 'totalSessions', key: 'totalSessions', align: 'right' as const, render: formatNumber },
    { title: 'Thành công', dataIndex: 'completedSessions', key: 'completedSessions', align: 'right' as const, render: formatNumber },
    { title: 'Điện năng (kWh)', dataIndex: 'totalEnergyKwh', key: 'totalEnergyKwh', align: 'right' as const, render: formatNumber },
    { title: 'Doanh thu ròng', dataIndex: 'netRevenue', key: 'netRevenue', align: 'right' as const, render: formatCurrency },
    { title: 'TG sạc TB (phút)', dataIndex: 'avgDurationMinutes', key: 'avgDurationMinutes', align: 'right' as const, render: formatNumber },
    { title: 'Hiệu suất sử dụng', dataIndex: 'utilizationRate', key: 'utilizationRate', align: 'right' as const, render: formatPercentage }
  ];

  // Main Station Performance Columns
  const stationColumns = [
    { title: 'Tên trạm sạc', dataIndex: 'stationName', key: 'stationName', render: (text: string) => <Text strong style={{ color: '#0EA5E9' }}>{text}</Text> },
    { title: 'Số thiết bị sạc', dataIndex: 'totalChargers', key: 'totalChargers', align: 'right' as const, render: formatNumber },
    { title: 'Tổng số phiên', dataIndex: 'totalSessions', key: 'totalSessions', align: 'right' as const, render: formatNumber },
    { title: 'Hoàn thành', dataIndex: 'completedSessions', key: 'completedSessions', align: 'right' as const, render: formatNumber },
    { title: 'Tổng điện năng (kWh)', dataIndex: 'totalEnergyKwh', key: 'totalEnergyKwh', align: 'right' as const, render: formatNumber },
    { title: 'Doanh thu ròng', dataIndex: 'netRevenue', key: 'netRevenue', align: 'right' as const, render: formatCurrency },
    { title: 'TG sạc TB (phút)', dataIndex: 'avgDurationMinutes', key: 'avgDurationMinutes', align: 'right' as const, render: formatNumber },
    { title: 'Hiệu suất sử dụng', dataIndex: 'utilizationRate', key: 'utilizationRate', align: 'right' as const, render: formatPercentage }
  ];

  // Booking statistics table columns
  const bookingColumns = [
    {
      title: 'Khoảng thời gian',
      dataIndex: 'period',
      key: 'period',
      render: (text: string) => dayjs(text).format(
        groupBy === 'day' ? 'DD/MM/YYYY' :
        groupBy === 'week' ? '[Tuần] w / YYYY' :
        groupBy === 'month' ? 'MM/YYYY' : 'Q[ / ]YYYY'
      )
    },
    { title: 'Tổng lượt đặt', dataIndex: 'totalBookings', key: 'totalBookings', align: 'right' as const, render: formatNumber },
    { title: 'Đặt thành công', dataIndex: 'successfulBookings', key: 'successfulBookings', align: 'right' as const, render: (val: number) => <Text style={{ color: '#10B981', fontWeight: 600 }}>{formatNumber(val)}</Text> },
    { title: 'Chờ xử lý', dataIndex: 'pendingBookings', key: 'pendingBookings', align: 'right' as const, render: formatNumber },
    { title: 'Hủy/Quá hạn', dataIndex: 'timeoutOrCancelledBookings', key: 'timeoutOrCancelledBookings', align: 'right' as const, render: (val: number) => <Text style={{ color: '#EF4444' }}>{formatNumber(val)}</Text> },
    { title: 'Tổng phí đặt lịch', dataIndex: 'totalBookingFee', key: 'totalBookingFee', align: 'right' as const, render: formatCurrency }
  ];

  // Voucher performance table columns
  const voucherColumns = [
    { title: 'Tên chiến dịch/Voucher', dataIndex: 'voucherName', key: 'voucherName', render: (text: string) => <Text strong>{text}</Text> },
    { title: 'Mã voucher', dataIndex: 'voucherCode', key: 'voucherCode', render: (text: string) => <Badge color="#EC4899" text={text} /> },
    { title: 'Đã phát hành', dataIndex: 'issuedCount', key: 'issuedCount', align: 'right' as const, render: formatNumber },
    { title: 'Đã sử dụng', dataIndex: 'usedCount', key: 'usedCount', align: 'right' as const, render: (val: number) => <Text style={{ color: '#10B981', fontWeight: 600 }}>{formatNumber(val)}</Text> },
    { title: 'Còn lại', dataIndex: 'availableCount', key: 'availableCount', align: 'right' as const, render: formatNumber },
    { title: 'Đã hết hạn', dataIndex: 'expiredCount', key: 'expiredCount', align: 'right' as const, render: formatNumber },
    { title: 'Tỷ lệ sử dụng', dataIndex: 'usageRate', key: 'usageRate', align: 'right' as const, render: formatPercentage },
    { title: 'Tổng chi phí giảm giá', dataIndex: 'totalDiscountCost', key: 'totalDiscountCost', align: 'right' as const, render: formatCurrency }
  ];

  // Dynamic Pricing Table Columns
  const pricingStationColumns = [
    { title: 'Tên trạm sạc', dataIndex: 'stationName', key: 'stationName', render: (text: string) => <Text strong>{text}</Text> },
    { title: 'Số lượt tính toán', dataIndex: 'totalCalculations', key: 'totalCalculations', align: 'right' as const, render: formatNumber },
    { title: 'Giá cơ bản TB', dataIndex: 'avgBasePrice', key: 'avgBasePrice', align: 'right' as const, render: (val: number) => `${formatNumber(val)} đ/kWh` },
    { title: 'Giá thực tế TB', dataIndex: 'avgFinalPrice', key: 'avgFinalPrice', align: 'right' as const, render: (val: number) => <Text strong style={{ color: '#EB5E25' }}>{formatNumber(val)} đ/kWh</Text> },
    { title: 'Hệ số giờ TB', dataIndex: 'avgTimeMultiplier', key: 'avgTimeMultiplier', align: 'right' as const, render: (val: number) => `${val.toFixed(2)}x` },
    { title: 'Hệ số lấp đầy TB', dataIndex: 'avgOccupancyMultiplier', key: 'avgOccupancyMultiplier', align: 'right' as const, render: (val: number) => `${val.toFixed(2)}x` },
    { title: 'Hệ số ngày lễ TB', dataIndex: 'avgHolidayMultiplier', key: 'avgHolidayMultiplier', align: 'right' as const, render: (val: number) => `${val.toFixed(2)}x` },
    { title: 'Tỷ lệ lấp đầy TB', dataIndex: 'avgOccupancyRate', key: 'avgOccupancyRate', align: 'right' as const, render: formatPercentage }
  ];

  return (
    <div style={{ padding: '4px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700 }}>Báo cáo & Thống kê</Title>
          <Text type="secondary" style={{ fontSize: '14.5px' }}>Phân tích chuyên sâu về trạm sạc, đặt trước, tài chính, giá động và tiếp thị</Text>
        </div>
        <Space>
          <Dropdown
            menu={{
              items: exportMenuItems,
              onClick: ({ key }) => {
                const parts = key.split(':');
                if (parts.length === 2) {
                  handleDownloadReport(parts[0], parts[1] as 'csv' | 'pdf');
                }
              }
            }}
            trigger={['click']}
          >
            <Button
              type="primary"
              icon={<ExportOutlined />}
              style={{ background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)', border: 'none' }}
            >
              Xuất tệp báo cáo
            </Button>
          </Dropdown>
          <Button
            icon={<ReloadOutlined />}
            onClick={loadAnalyticsData}
            loading={loadingData}
          >
            Tải lại
          </Button>
        </Space>
      </div>

      {/* Global Filter Panel */}
      <Card
        bordered={false}
        className={isDarkMode ? 'glass-panel-dark' : 'glass-panel-light'}
        style={{
          marginBottom: 20
        }}
        bodyStyle={{ padding: '16px 24px' }}
      >
        <Space size="middle" wrap style={{ width: '100%', justifyContent: 'space-between' }}>
          <Space size="middle" wrap>
            <div>
              <Text strong style={{ marginRight: 8 }}>Thời gian:</Text>
              <RangePicker
                value={dateRange}
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    setDateRange([dates[0], dates[1]]);
                  }
                }}
                allowClear={false}
                style={{ width: 280 }}
              />
            </div>

            <div>
              <Text strong style={{ marginRight: 8 }}>Nhóm theo:</Text>
              <Select
                value={groupBy}
                onChange={(val) => setGroupBy(val)}
                style={{ width: 110 }}
                options={[
                  { label: 'Ngày', value: 'day' },
                  { label: 'Tuần', value: 'week' },
                  { label: 'Tháng', value: 'month' },
                  { label: 'Quý', value: 'quarter' }
                ]}
              />
            </div>

            <div>
              <Text strong style={{ marginRight: 8 }}>Trạm sạc:</Text>
              <Select
                value={stationId}
                onChange={(val) => setStationId(val)}
                placeholder="Tất cả các trạm"
                style={{ width: 200 }}
                allowClear
                loading={loadingFilters}
                options={stations.map((s) => ({ label: s.name, value: s.id }))}
              />
            </div>

            <div>
              <Text strong style={{ marginRight: 8 }}>Trụ sạc:</Text>
              <Select
                value={chargerId}
                onChange={(val) => setChargerId(val)}
                placeholder="Tất cả trụ sạc"
                style={{ width: 180 }}
                allowClear
                disabled={!stationId}
                loading={loadingFilters}
                options={chargers.map((c) => ({ label: c.displayName || c.chargerCode, value: c.id }))}
              />
            </div>
          </Space>

          <Button
            icon={<FilterOutlined />}
            onClick={handleResetFilters}
          >
            Đặt lại bộ lọc
          </Button>
        </Space>
      </Card>

      {/* Main Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key)}
        type="card"
        style={{ marginBottom: 20 }}
        items={[
          {
            key: 'financial',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <DollarOutlined />
                Tổng quan Tài chính
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* 1. Dashboard Overview Stats Cards */}
                {dashboardOverview && (
                  <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                    <Col xs={12} sm={12} md={6}>
                      <Card
                        bordered={false}
                        className={`premium-card kpi-card-accent-blue ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                      >
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Doanh thu sạc (Thuần)</Text>
                          <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#0EA5E9', fontSize: '24px' }}>
                            {formatCurrency(dashboardOverview.summary.netChargingRevenue)}
                          </Title>
                          <Text type="secondary" style={{ fontSize: '12.5px' }}>
                            Tổng gốc: {formatCurrency(dashboardOverview.summary.grossChargingRevenue)}
                          </Text>
                        </Space>
                      </Card>
                    </Col>
                    <Col xs={12} sm={12} md={6}>
                      <Card
                        bordered={false}
                        className={`premium-card kpi-card-accent-green ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                      >
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Tổng phiên sạc</Text>
                          <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#10B981', fontSize: '24px' }}>
                            {formatNumber(dashboardOverview.summary.totalSessions)}
                          </Title>
                          <Text type="secondary" style={{ fontSize: '12.5px' }}>
                            Tỉ lệ thành công: {formatPercentage(dashboardOverview.summary.sessionSuccessRate)}
                          </Text>
                        </Space>
                      </Card>
                    </Col>
                    <Col xs={12} sm={12} md={6}>
                      <Card
                        bordered={false}
                        className={`premium-card kpi-card-accent-orange ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                      >
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Năng lượng tiêu thụ</Text>
                          <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#EB5E25', fontSize: '24px' }}>
                            {formatNumber(dashboardOverview.summary.totalEnergyKwh)} kWh
                          </Title>
                          <Text type="secondary" style={{ fontSize: '12.5px' }}>
                            Thời gian sạc TB: {dashboardOverview.summary.avgChargingMinutes.toFixed(1)} phút
                          </Text>
                        </Space>
                      </Card>
                    </Col>
                    <Col xs={12} sm={12} md={6}>
                      <Card
                        bordered={false}
                        className={`premium-card kpi-card-accent-purple ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                      >
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Khách hàng đăng ký mới</Text>
                          <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#8B5CF6', fontSize: '24px' }}>
                            +{formatNumber(dashboardOverview.summary.newUsers)}
                          </Title>
                          <Text type="secondary" style={{ fontSize: '12.5px' }}>
                            Đặt trước thành công: {formatNumber(dashboardOverview.summary.successfulBookings)} lượt
                          </Text>
                        </Space>
                      </Card>
                    </Col>
                  </Row>
                )}

                {/* 2. Detailed Revenue Summary Info */}
                {revenueSummary && (
                  <>
                    <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                      <Col xs={24} md={8}>
                        <Card
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                          title={<span style={{ fontWeight: 650 }}>Dòng tiền Nạp ví & Hoạt động</span>}
                        >
                          <Row gutter={[16, 16]}>
                            <Col span={12}>
                              <Text type="secondary" style={{ fontSize: '13.5px', fontWeight: 550 }}>Tổng tiền nạp ví</Text>
                              <Title level={4} style={{ margin: '4px 0 0', fontWeight: 700, fontSize: '20px' }}>
                                {formatCurrency(revenueSummary.totalTopupAmount)}
                              </Title>
                              <Text type="secondary" style={{ fontSize: '12.5px' }}>
                                {formatNumber(revenueSummary.topupCount)} lượt nạp thành công
                              </Text>
                            </Col>
                            <Col span={12}>
                              <Text type="secondary" style={{ fontSize: '13.5px', fontWeight: 550 }}>Doanh thu đặt chỗ</Text>
                              <Title level={4} style={{ margin: '4px 0 0', fontWeight: 700, fontSize: '20px' }}>
                                {formatCurrency(revenueSummary.totalBookingRevenue)}
                              </Title>
                              <Text type="secondary" style={{ fontSize: '12.5px' }}>
                                Phí giữ chỗ trạm sạc
                              </Text>
                            </Col>
                            <Col span={12} style={{ marginTop: 12 }}>
                              <Text type="secondary" style={{ fontSize: '13.5px', fontWeight: 550 }}>Số hóa đơn sạc</Text>
                              <Title level={4} style={{ margin: '4px 0 0', fontWeight: 700, fontSize: '20px' }}>
                                {formatNumber(revenueSummary.paidInvoiceCount)} HĐ
                              </Title>
                              <Text type="secondary" style={{ fontSize: '12.5px' }}>
                                Đã hoàn thành thanh toán
                              </Text>
                            </Col>
                            <Col span={12} style={{ marginTop: 12 }}>
                              <Text type="secondary" style={{ fontSize: '13.5px', fontWeight: 550 }}>Tổng giảm trừ voucher</Text>
                              <Title level={4} style={{ margin: '4px 0 0', color: '#EC4899', fontWeight: 700, fontSize: '20px' }}>
                                -{formatCurrency(revenueSummary.totalChargingDiscount)}
                              </Title>
                              <Text type="secondary" style={{ fontSize: '12.5px' }}>
                                Chi phí khuyến mãi áp dụng
                              </Text>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      {/* Revenue Trend Chart */}
                      <Col xs={24} md={16}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Xu hướng doanh thu tổng hợp</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <div style={{ width: '100%', height: 232 }}>
                            <ResponsiveContainer>
                              <ComposedChart
                                data={formatTimeSeries(revenueSummary.combinedRevenueTrend)}
                                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                                <XAxis dataKey="periodDisplay" stroke={isDarkMode ? '#888' : '#666'} style={{ fontSize: 13, fontWeight: 500 }} />
                                <YAxis stroke={isDarkMode ? '#888' : '#666'} tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`} style={{ fontSize: 13, fontWeight: 500 }} />
                                <ChartTooltip
                                  formatter={(value, name) => [formatCurrency(value), name]}
                                  contentStyle={{
                                    backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                    borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                    color: isDarkMode ? '#fff' : '#000',
                                    borderRadius: '8px'
                                  }}
                                />
                                <Legend />
                                {getTrendSeries(revenueSummary.combinedRevenueTrend).map((s) => (
                                  <Line
                                    key={s.key}
                                    type="monotone"
                                    dataKey={s.key}
                                    name={s.label}
                                    stroke={
                                      s.key === 'totalRevenue' ? '#0EA5E9' :
                                      s.key === 'chargingNetRevenue' ? '#10B981' :
                                      s.key === 'bookingRevenue' ? '#EB5E25' :
                                      s.key === 'topupAmount' ? '#8B5CF6' : '#EC4899'
                                    }
                                    strokeWidth={s.key === 'totalRevenue' ? 3 : 2}
                                    dot={{ r: 3 }}
                                  />
                                ))}
                              </ComposedChart>
                            </ResponsiveContainer>
                          </div>
                        </Card>
                      </Col>
                    </Row>

                    {/* Top Users & Station revenues breakdown */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} lg={10}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}><TrophyOutlined style={{ marginRight: 6, color: '#F59E0B' }} />Top 5 Khách hàng chi tiêu nhiều nhất</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <Table
                            dataSource={revenueSummary.topUsers}
                            rowKey="userId"
                            pagination={false}
                            size="middle"
                            columns={[
                              {
                                title: '#',
                                key: 'index',
                                width: 45,
                                render: (_text, _record, index) => <Text strong>{index + 1}</Text>
                              },
                              {
                                title: 'Khách hàng',
                                dataIndex: 'userFullName',
                                key: 'userFullName',
                                render: (text, record) => (
                                  <Space direction="vertical" size={0}>
                                    <Text strong>{text || 'Chưa cập nhật'}</Text>
                                    <Text type="secondary" style={{ fontSize: '13px' }}>{record.userPhone}</Text>
                                  </Space>
                                )
                              },
                              {
                                title: 'Tổng chi tiêu',
                                dataIndex: 'totalSpent',
                                key: 'totalSpent',
                                align: 'right',
                                render: (val) => <Text strong style={{ color: '#10B981' }}>{formatCurrency(val)}</Text>
                              }
                            ]}
                            locale={{ emptyText: <Empty description="Chưa có dữ liệu chi tiêu" /> }}
                          />
                        </Card>
                      </Col>

                      <Col xs={24} lg={14}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Phân bổ doanh thu theo từng Trạm sạc</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <Table
                            dataSource={revenueSummary.stationRevenues}
                            rowKey="stationId"
                            pagination={{ pageSize: 5 }}
                            size="middle"
                            columns={[
                              { title: 'Tên trạm sạc', dataIndex: 'stationName', key: 'stationName', render: (text: string) => <Text strong style={{ color: '#0EA5E9' }}>{text}</Text> },
                              { title: 'Doanh thu sạc (Gốc)', dataIndex: 'chargingGrossRevenue', key: 'chargingGrossRevenue', align: 'right' as const, render: formatCurrency },
                              { title: 'Khuyến mãi', dataIndex: 'chargingDiscount', key: 'chargingDiscount', align: 'right' as const, render: (val) => <Text style={{ color: '#EC4899' }}>-{formatCurrency(val)}</Text> },
                              { title: 'Sạc (Thuần)', dataIndex: 'chargingNetRevenue', key: 'chargingNetRevenue', align: 'right' as const, render: formatCurrency },
                              { title: 'Phí đặt chỗ', dataIndex: 'bookingRevenue', key: 'bookingRevenue', align: 'right' as const, render: formatCurrency },
                              { title: 'Tổng cộng', dataIndex: 'totalRevenue', key: 'totalRevenue', align: 'right' as const, render: (val) => <Text strong style={{ color: '#10B981' }}>{formatCurrency(val)}</Text> }
                            ]}
                            locale={{ emptyText: <Empty description="Chưa có dữ liệu phân bổ trạm sạc" /> }}
                          />
                        </Card>
                      </Col>
                    </Row>
                  </>
                )}
              </Spin>
            )
          },
          {
            key: 'operations',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <DashboardOutlined />
                Hiệu suất Vận hành
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* Station Performance Section */}
                <Card
                  title={<span style={{ fontWeight: 650 }}>Hiệu suất Trạm sạc & Thiết bị sạc</span>}
                  bordered={false}
                  className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                  style={{ marginBottom: 20 }}
                >
                  <Table
                    columns={stationColumns}
                    dataSource={stationPerformance}
                    rowKey="stationId"
                    pagination={{ pageSize: 10 }}
                    expandable={{
                      expandedRowRender: (record) => (
                        <div style={{ padding: '8px 24px', background: isDarkMode ? '#1a1a1f' : '#fafafa', borderRadius: '8px' }}>
                          <div style={{ marginBottom: 8 }}>
                            <Text strong><ThunderboltOutlined style={{ marginRight: 6, color: '#0EA5E9' }} />Hiệu suất chi tiết từng trụ sạc thuộc trạm sạc: <Text style={{ color: token.colorPrimary }}>{record.stationName}</Text></Text>
                          </div>
                          <Table
                            columns={chargerColumns}
                            dataSource={record.chargers}
                            rowKey="chargerId"
                            pagination={false}
                            size="small"
                            bordered
                          />
                        </div>
                      )
                    }}
                    locale={{ emptyText: <Empty description="Không tìm thấy dữ liệu vận hành" /> }}
                  />
                </Card>

                {/* Charger Utilization Chart */}
                <Row gutter={[16, 16]}>
                  {/* Charger utilization rates bar chart */}
                  <Col xs={24} lg={12}>
                    <Card
                      title={<span style={{ fontWeight: 650 }}>Tỷ lệ sử dụng Thiết bị sạc (%)</span>}
                      bordered={false}
                      className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    >
                      {chargerUtilization.length === 0 ? (
                        <Empty description="Không có dữ liệu tỷ lệ sử dụng sạc" />
                      ) : (
                        <div style={{ width: '100%', height: 320 }}>
                          <ResponsiveContainer>
                            <ComposedChart
                              data={chargerUtilization}
                              margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                              <XAxis
                                dataKey="chargerCode"
                                stroke={isDarkMode ? '#888' : '#666'}
                                style={{ fontSize: 13, fontWeight: 500 }}
                                label={{ value: 'Mã trụ sạc', position: 'insideBottom', offset: -10, fill: isDarkMode ? '#888' : '#666', fontSize: 13 }}
                              />
                              <YAxis
                                stroke={isDarkMode ? '#888' : '#666'}
                                tickFormatter={formatPercentage}
                                style={{ fontSize: 13, fontWeight: 500 }}
                              />
                              <ChartTooltip
                                formatter={(value, _name, props) => [
                                  `${formatPercentage(Number(value))} (Hoạt động: ${formatNumber(Number(props.payload.activeSeconds) / 3600)} giờ)`,
                                  'Tỷ lệ sử dụng'
                                ]}
                                contentStyle={{
                                  backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                  borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                  color: isDarkMode ? '#fff' : '#000',
                                  borderRadius: '8px'
                                }}
                              />
                              <Bar
                                dataKey="utilizationRate"
                                fill="#0EA5E9"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={50}
                                name="Tỷ lệ sử dụng"
                              />
                            </ComposedChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </Card>
                  </Col>

                  {/* Operations Time Series Chart */}
                  <Col xs={24} lg={12}>
                    <Card
                      title={<span style={{ fontWeight: 650 }}>Xu hướng Phiên sạc & Điện năng tiêu thụ</span>}
                      bordered={false}
                      className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    >
                      {operationsTimeSeries.length === 0 ? (
                        <Empty description="Không có dữ liệu xu hướng vận hành" />
                      ) : (
                        <div style={{ width: '100%', height: 320 }}>
                          <ResponsiveContainer>
                            <ComposedChart
                              data={operationsTimeSeries}
                              margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                              <XAxis
                                dataKey="periodDisplay"
                                stroke={isDarkMode ? '#888' : '#666'}
                                style={{ fontSize: 13, fontWeight: 500 }}
                              />
                              <YAxis
                                yAxisId="left"
                                stroke={isDarkMode ? '#888' : '#666'}
                                label={{ value: 'Số phiên sạc', angle: -90, position: 'insideLeft', offset: 0, fill: '#10B981', fontSize: 13 }}
                                style={{ fontSize: 13, fontWeight: 500 }}
                              />
                              <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke={isDarkMode ? '#888' : '#666'}
                                label={{ value: 'Năng lượng (kWh)', angle: 90, position: 'insideRight', offset: 0, fill: '#EB5E25', fontSize: 13 }}
                                style={{ fontSize: 13, fontWeight: 500 }}
                              />
                              <ChartTooltip
                                formatter={(value, name) => [
                                  name === 'sessions_count' || name === 'Số phiên sạc' ? `${formatNumber(value)} phiên` : `${formatNumber(value)} kWh`,
                                  name === 'sessions_count' || name === 'Số phiên sạc' ? 'Số phiên sạc' : 'Tổng điện năng tiêu thụ'
                                ]}
                                contentStyle={{
                                  backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                  borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                  color: isDarkMode ? '#fff' : '#000',
                                  borderRadius: '8px'
                                }}
                              />
                              <Legend />
                              <Bar
                                yAxisId="left"
                                dataKey="sessions_count"
                                fill="#10B981"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={40}
                                name="Số phiên sạc"
                              />
                              <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="energy_kwh"
                                stroke="#EB5E25"
                                strokeWidth={2.5}
                                dot={{ r: 4 }}
                                name="Tổng điện năng tiêu thụ"
                              />
                            </ComposedChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </Card>
                  </Col>
                </Row>
              </Spin>
            )
          },
          {
            key: 'bookings',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <CalendarOutlined />
                Đặt trước & Lượng đặt
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* Booking Trends Chart */}
                <Card
                  title={<span style={{ fontWeight: 650 }}>Xu hướng và Thống kê Đặt lịch sạc</span>}
                  bordered={false}
                  className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                  style={{ marginBottom: 20 }}
                >
                  {bookingAnalytics.length === 0 ? (
                     <Empty description="Không có dữ liệu xu hướng đặt lịch" />
                  ) : (
                    <div style={{ width: '100%', height: 350, marginBottom: 20 }}>
                      <ResponsiveContainer>
                        <AreaChart
                          data={[...bookingAnalytics].map((b) => ({
                            ...b,
                            periodDisplay: dayjs(b.period).format(
                              groupBy === 'day' ? 'DD/MM' :
                              groupBy === 'week' ? '[Tuần] w' :
                              groupBy === 'month' ? 'MM/YYYY' : 'Q[ /]YYYY'
                            )
                          })).reverse()}
                          margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorBookingFee" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                          <XAxis
                            dataKey="periodDisplay"
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 13, fontWeight: 500 }}
                          />
                          <YAxis
                            yAxisId="left"
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 13, fontWeight: 500 }}
                            allowDecimals={false}
                            label={{ value: 'Lượt đặt (Booking)', angle: -90, position: 'insideLeft', fill: '#0EA5E9', fontSize: 13 }}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke={isDarkMode ? '#888' : '#666'}
                            tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`}
                            style={{ fontSize: 13, fontWeight: 500 }}
                            label={{ value: 'Doanh thu phí đặt (VNĐ)', angle: 90, position: 'insideRight', fill: '#10B981', fontSize: 13 }}
                          />
                          <ChartTooltip
                            formatter={(value, name) => [
                              name === 'totalBookingFee' || name === 'Phí đặt lịch' ? formatCurrency(value) : `${formatNumber(value)} lượt`,
                              name === 'totalBookings' || name === 'Tổng số đặt lịch' ? 'Tổng số đặt lịch' :
                              name === 'successfulBookings' || name === 'Thành công' ? 'Thành công' :
                              name === 'timeoutOrCancelledBookings' || name === 'Quá hạn/Hủy' ? 'Quá hạn/Hủy' :
                              name === 'totalBookingFee' || name === 'Phí đặt lịch' ? 'Phí đặt lịch' : name
                            ]}
                            contentStyle={{
                              backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                              borderColor: isDarkMode ? '#444' : '#e8e8e8',
                              color: isDarkMode ? '#fff' : '#000',
                              borderRadius: '8px'
                            }}
                          />
                          <Legend />
                          <Area
                            yAxisId="right"
                            type="monotone"
                            dataKey="totalBookingFee"
                            stroke="#10B981"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorBookingFee)"
                            name="Phí đặt lịch"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="totalBookings"
                            stroke="#0EA5E9"
                            strokeWidth={2.5}
                            name="Tổng số đặt lịch"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="successfulBookings"
                            stroke="#10B981"
                            strokeWidth={2.5}
                            name="Thành công"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="timeoutOrCancelledBookings"
                            stroke="#EF4444"
                            strokeWidth={2}
                            name="Quá hạn/Hủy"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Booking Details Table */}
                  <Table
                    columns={bookingColumns}
                    dataSource={[...bookingAnalytics].reverse()}
                    rowKey="period"
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="Không tìm thấy lịch sử đặt trước" /> }}
                  />
                </Card>
              </Spin>
            )
          },
          {
            key: 'marketing',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <GiftOutlined />
                Khách hàng & Khuyến mãi
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* 1. Customer Distribution (Membership Tiers & User growth) */}
                <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                  <Col xs={24} md={10}>
                    <Card
                      title={<span style={{ fontWeight: 650 }}><TrophyOutlined style={{ marginRight: 6, color: '#EB5E25' }} />Cơ cấu Hạng Thành viên</span>}
                      bordered={false}
                      className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    >
                      {membershipDistribution && membershipDistribution.data.length > 0 ? (
                        <div style={{ width: '100%', height: 260 }}>
                          <ResponsiveContainer>
                            <PieChart>
                              <Pie
                                data={membershipDistribution.data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={85}
                                paddingAngle={5}
                                dataKey="value"
                                nameKey="label"
                              >
                                {membershipDistribution.data.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={MEMBERSHIP_COLORS[entry.key] || '#8884d8'} />
                                ))}
                              </Pie>
                              <ChartTooltip
                                formatter={(value, name, props) => [
                                  `${formatNumber(value)} thành viên (${formatPercentage(props.payload.percentage)})`,
                                  name
                                ]}
                                contentStyle={{
                                  backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                  borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                  color: isDarkMode ? '#fff' : '#000',
                                  borderRadius: '8px'
                                }}
                              />
                              <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <Empty description="Không có dữ liệu phân bổ thành viên" />
                      )}
                    </Card>
                  </Col>

                  <Col xs={24} md={14}>
                    <Card
                      title={<span style={{ fontWeight: 650 }}><UsergroupAddOutlined style={{ marginRight: 6, color: '#8B5CF6' }} />Tăng trưởng Khách hàng Mới</span>}
                      bordered={false}
                      className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    >
                      {userGrowth.length > 0 ? (
                        <div style={{ width: '100%', height: 260 }}>
                          <ResponsiveContainer>
                            <ComposedChart
                              data={userGrowth}
                              margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                              <XAxis dataKey="periodDisplay" stroke={isDarkMode ? '#888' : '#666'} style={{ fontSize: 11 }} />
                              <YAxis stroke={isDarkMode ? '#888' : '#666'} allowDecimals={false} style={{ fontSize: 11 }} />
                              <ChartTooltip
                                formatter={(value) => [`${formatNumber(value)} đăng ký mới`, 'Khách hàng']}
                                contentStyle={{
                                  backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                  borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                  color: isDarkMode ? '#fff' : '#000',
                                  borderRadius: '8px'
                                }}
                              />
                              <Bar dataKey="newUsers" fill="#8B5CF6" radius={[4, 4, 0, 0]} maxBarSize={45} name="Khách hàng mới" />
                            </ComposedChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <Empty description="Không có dữ liệu tăng trưởng người dùng" />
                      )}
                    </Card>
                  </Col>
                </Row>

                {/* 2. Voucher template performance table */}
                <Card
                  title={<span style={{ fontWeight: 650 }}>Hiệu suất Sử dụng Voucher</span>}
                  bordered={false}
                  className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                  style={{ marginBottom: 20 }}
                >
                  <Table
                    columns={voucherColumns}
                    dataSource={voucherPerformance}
                    rowKey="voucherTemplateId"
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="Không tìm thấy dữ liệu voucher" /> }}
                  />
                </Card>

                {/* Voucher templates Issued vs Used Chart */}
                <Card
                  title={<span style={{ fontWeight: 650 }}>Biểu đồ so sánh lượng Phát hành & Sử dụng Voucher</span>}
                  bordered={false}
                  className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                >
                  {voucherPerformance.length === 0 ? (
                    <Empty description="Không có dữ liệu voucher để hiển thị biểu đồ" />
                  ) : (
                    <div style={{ width: '100%', height: 320 }}>
                      <ResponsiveContainer>
                        <ComposedChart
                          data={voucherPerformance}
                          margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                          <XAxis
                            dataKey="voucherName"
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 13, fontWeight: 500 }}
                          />
                          <YAxis
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 13, fontWeight: 500 }}
                            allowDecimals={false}
                          />
                          <ChartTooltip
                            formatter={(value, name) => [
                              `${formatNumber(value)} voucher`,
                              name === 'issuedCount' ? 'Đã phát hành' : 'Đã sử dụng'
                            ]}
                            contentStyle={{
                              backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                              borderColor: isDarkMode ? '#444' : '#e8e8e8',
                              color: isDarkMode ? '#fff' : '#000',
                              borderRadius: '8px'
                            }}
                          />
                          <Legend />
                          <Bar
                            dataKey="issuedCount"
                            fill="#8B5CF6"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={45}
                            name="issuedCount"
                          />
                          <Bar
                            dataKey="usedCount"
                            fill="#EC4899"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={45}
                            name="usedCount"
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>
              </Spin>
            )
          },
          {
            key: 'pricing',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <RiseOutlined />
                Giá Động
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* Dynamic Pricing Content */}
                {dynamicPricing && (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <Title level={5} style={{ margin: 0, fontWeight: 700 }}>Phân tích Thuật toán Giá Động (Dynamic Pricing)</Title>
                      <Text type="secondary" style={{ fontSize: '14.5px' }}>Hiệu quả của việc nhân hệ số giá sạc theo khung giờ và tỷ lệ lấp đầy</Text>
                    </div>
                    
                    <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-orange ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Tổng lượt tính giá động</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#EB5E25', fontSize: '24px' }}>
                              {formatNumber(dynamicPricing.summary.totalCalculations)} lượt
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Cập nhật theo thay đổi tải
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-blue ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Chênh lệch Giá trung bình</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#0EA5E9', fontSize: '24px' }}>
                              {formatNumber(dynamicPricing.summary.avgFinalPrice)} đ
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Giá cơ bản TB: {formatNumber(dynamicPricing.summary.avgBasePrice)} đ/kWh
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-green ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Hệ số Multiplier TB</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#10B981', fontSize: '24px' }}>
                              {(dynamicPricing.summary.avgFinalPrice / (dynamicPricing.summary.avgBasePrice || 1)).toFixed(2)}x
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Giờ TB: {dynamicPricing.summary.avgTimeMultiplier.toFixed(2)}x | Lấp đầy TB: {dynamicPricing.summary.avgOccupancyMultiplier.toFixed(2)}x
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-purple ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Số lượt áp dụng Multiplier</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#8B5CF6', fontSize: '24px' }}>
                              {formatNumber(dynamicPricing.summary.appliedTimeMultiplierCount + dynamicPricing.summary.appliedOccupancyMultiplierCount)} lượt
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Khung giờ: {formatNumber(dynamicPricing.summary.appliedTimeMultiplierCount)} | Lấp đầy: {formatNumber(dynamicPricing.summary.appliedOccupancyMultiplierCount)}
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                    </Row>

                    {/* Price Trend Chart & Pricing Station Performance */}
                    <Row gutter={[16, 16]}>
                      <Col span={24}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Xu hướng so sánh Giá cơ sở vs Giá thực tế (đ/kWh)</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                              <ComposedChart
                                data={formatTimeSeries(dynamicPricing.priceTrend)}
                                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                                <XAxis dataKey="periodDisplay" stroke={isDarkMode ? '#888' : '#666'} style={{ fontSize: 13, fontWeight: 500 }} />
                                <YAxis stroke={isDarkMode ? '#888' : '#666'} style={{ fontSize: 13, fontWeight: 500 }} />
                                <ChartTooltip
                                  formatter={(value, name) => [`${formatNumber(value)} đ/kWh`, name]}
                                  contentStyle={{
                                    backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                    borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                    color: isDarkMode ? '#fff' : '#000',
                                    borderRadius: '8px'
                                  }}
                                />
                                <Legend />
                                {getTrendSeries(dynamicPricing.priceTrend).map((s) => (
                                  <Line
                                    key={s.key}
                                    type="monotone"
                                    dataKey={s.key}
                                    name={s.label}
                                    stroke={s.key === 'finalPrice' ? '#EB5E25' : '#94A3B8'}
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                  />
                                ))}
                              </ComposedChart>
                            </ResponsiveContainer>
                          </div>
                        </Card>
                      </Col>

                      <Col span={24}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Hiệu quả Giá động tại từng Trạm sạc</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <Table
                            dataSource={dynamicPricing.stationItems}
                            rowKey="stationId"
                            pagination={{ pageSize: 5 }}
                            size="middle"
                            columns={pricingStationColumns}
                            locale={{ emptyText: <Empty description="Chưa có dữ liệu giá động theo trạm sạc" /> }}
                          />
                        </Card>
                      </Col>
                    </Row>
                  </>
                )}
              </Spin>
            )
          },
          {
            key: 'notifications',
            label: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MailOutlined />
                Thông Báo
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* Notification Analytics Content */}
                {notificationAnalytics && (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <Title level={5} style={{ margin: 0, fontWeight: 700 }}>Đo lường & Tương tác Thông Báo (Notification Analytics)</Title>
                      <Text type="secondary" style={{ fontSize: '14.5px' }}>Hiệu suất gửi tin truyền thông và tỷ lệ người dùng bấm xem thông báo trên ứng dụng</Text>
                    </div>

                    <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-purple ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Tổng thông báo phát hành</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#8B5CF6', fontSize: '24px' }}>
                              {formatNumber(notificationAnalytics.summary.totalNotifications)}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Gửi thành công: {formatNumber(notificationAnalytics.summary.sentCount)} | Chờ: {formatNumber(notificationAnalytics.summary.pendingCount)}
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                      <Col xs={12} sm={12} md={6}>
                        <Card bordered={false} className={`premium-card kpi-card-accent-green ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}>
                          <Space direction="vertical" size={2}>
                            <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Tỷ lệ xem thông báo</Text>
                            <Title level={4} style={{ margin: 0, fontWeight: 800, color: '#10B981', fontSize: '24px' }}>
                              {formatPercentage(notificationAnalytics.summary.readRate)}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12.5px' }}>
                              Đã đọc: {formatNumber(notificationAnalytics.summary.readCount)} | Chưa đọc: {formatNumber(notificationAnalytics.summary.unreadCount)}
                            </Text>
                          </Space>
                        </Card>
                      </Col>
                      <Col xs={24} sm={24} md={12}>
                        <Card bordered={false} className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`} bodyStyle={{ padding: '12px 24px' }}>
                          <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550, display: 'block', marginBottom: 8 }}>Hiệu suất xem theo loại thông báo</Text>
                          <Space wrap size="large">
                            {notificationAnalytics.typeBreakdown.slice(0, 4).map((item) => (
                              <div key={item.type} style={{ minWidth: 90 }}>
                                <Badge color={NOTIFICATION_COLORS[item.type] || '#888'} text={NOTIFICATION_TYPE_LABELS[item.type] || item.type} />
                                <div style={{ fontSize: 15, fontWeight: 700, margin: '2px 0' }}>{formatNumber(item.total)} tin</div>
                                <Text type="secondary" style={{ fontSize: '12.5px' }}>Đã xem: {formatPercentage(item.readRate)}</Text>
                              </div>
                            ))}
                          </Space>
                        </Card>
                      </Col>
                    </Row>

                    {/* Notification charts */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} lg={10}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Cơ cấu Phân bổ loại Thông báo</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <div style={{ width: '100%', height: 260 }}>
                            <ResponsiveContainer>
                              <PieChart>
                                <Pie
                                  data={notificationAnalytics.typeBreakdown.map((item) => ({
                                    ...item,
                                    displayName: NOTIFICATION_TYPE_LABELS[item.type] || item.type
                                  }))}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={85}
                                  paddingAngle={4}
                                  dataKey="total"
                                  nameKey="displayName"
                                >
                                  {notificationAnalytics.typeBreakdown.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={NOTIFICATION_COLORS[entry.type] || '#8884d8'} />
                                  ))}
                                </Pie>
                                <ChartTooltip
                                  formatter={(value, name, props) => [
                                    `${formatNumber(value)} thông báo (Xem: ${formatPercentage(props.payload.readRate)})`,
                                    name
                                  ]}
                                  contentStyle={{
                                    backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                    borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                    color: isDarkMode ? '#fff' : '#000',
                                    borderRadius: '8px'
                                  }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        </Card>
                      </Col>

                      <Col xs={24} lg={14}>
                        <Card
                          title={<span style={{ fontWeight: 650 }}>Xu hướng phát hành tin Thông báo</span>}
                          bordered={false}
                          className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                        >
                          <div style={{ width: '100%', height: 260 }}>
                            <ResponsiveContainer>
                              <ComposedChart
                                data={formatTimeSeries(notificationAnalytics.notificationVolumeTrend)}
                                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                                <XAxis dataKey="periodDisplay" stroke={isDarkMode ? '#888' : '#666'} style={{ fontSize: 11 }} />
                                <YAxis stroke={isDarkMode ? '#888' : '#666'} allowDecimals={false} style={{ fontSize: 11 }} />
                                <ChartTooltip
                                  formatter={(value, name) => [`${formatNumber(value)} tin`, name]}
                                  contentStyle={{
                                    backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                                    borderColor: isDarkMode ? '#444' : '#e8e8e8',
                                    color: isDarkMode ? '#fff' : '#000',
                                    borderRadius: '8px'
                                  }}
                                />
                                <Legend />
                                {getTrendSeries(notificationAnalytics.notificationVolumeTrend).map((s) => (
                                  <Line
                                    key={s.key}
                                    type="monotone"
                                    dataKey={s.key}
                                    name={
                                      s.key === 'notificationCount' ? 'Số thông báo phát hành' :
                                      s.key === 'readCount' ? 'Số lượt đọc' :
                                      s.label
                                    }
                                    stroke={s.key === 'notificationCount' ? '#8B5CF6' : '#10B981'}
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                  />
                                ))}
                              </ComposedChart>
                            </ResponsiveContainer>
                          </div>
                        </Card>
                      </Col>
                    </Row>
                  </>
                )}
              </Spin>
            )
          }
        ]}
      />
    </div>
  );
};

export default AnalyticsPage;
