import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Row,
  Col,
  Card,
  DatePicker,
  Select,
  Button,
  Space,
  Spin,
  Tooltip,
  Empty,
  Switch,
  Form,
  Input,
  Modal,
  message,
  Radio,
  Progress,
  Badge,
  theme
} from 'antd';
import {
  DollarOutlined,
  ThunderboltOutlined,
  UserOutlined,
  CalendarOutlined,
  GiftOutlined,
  FilterOutlined,
  ReloadOutlined,
  WalletOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  NotificationOutlined,
  SettingOutlined,
  RiseOutlined,
  RightOutlined,
  PlusOutlined,
  TrophyOutlined
} from '@ant-design/icons';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import dayjs from 'dayjs';
import { useAppSelector } from '@/redux/hooks';
import { getListStation } from '@/features/stations/services/station.services';
import type { Station } from '@/features/stations/types/station';
import {
  getDashboardOverview,
  getRevenueTrend,
  getWalletTopups,
  getMembershipDistribution,
  getUserGrowth,
  getNotificationAnalytics
} from '@/features/analytics/services/analytics.services';
import { toggleStationDynamicPricing } from '@/features/pricing/services/pricing.services';
import { createVoucherTemplate } from '@/features/loyalty/services/loyalty.services';
import type {
  DashboardSummaryDto,
  TimeSeriesChartDto
} from '@/features/analytics/types/analytics';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const CHART_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#3B82F6', '#06B6D4'];

const Dashboard = () => {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { isDarkMode } = useAppSelector((state) => state.theme);
  const [voucherForm] = Form.useForm();

  // Filter States
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'),
    dayjs()
  ]);
  const [stationId, setStationId] = useState<string | undefined>(undefined);
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month' | 'quarter'>('day');

  // Data States
  const [stations, setStations] = useState<Station[]>([]);
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [financialData, setFinancialData] = useState<any[]>([]);
  const [membershipData, setMembershipData] = useState<any[]>([]);
  const [userGrowthData, setUserGrowthData] = useState<any[]>([]);
  const [notificationSummary, setNotificationSummary] = useState<any | null>(null);
  
  // Custom states for switches and modals
  const [stationDPStates, setStationDPStates] = useState<{ [key: string]: boolean }>({});
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [submittingVoucher, setSubmittingVoucher] = useState(false);

  // Loading States
  const [loadingStations, setLoadingStations] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Load Station Dropdown
  useEffect(() => {
    const fetchStations = async () => {
      setLoadingStations(true);
      try {
        const response = await getListStation({ page: 1, pageSize: 100, search: '' });
        if (response.success && response.data) {
          setStations(response.data.items || []);
        }
      } catch (error) {
        console.error('Failed to load stations', error);
      } finally {
        setLoadingStations(false);
      }
    };
    fetchStations();
  }, []);

  // Sync Station Dynamic Pricing local states once stations load
  useEffect(() => {
    if (stations.length > 0) {
      const initialStates: { [key: string]: boolean } = {};
      stations.forEach((s) => {
        const stored = localStorage.getItem(`station_dp_${s.id}`);
        // Default to true if not stored, as configured on the backend entity
        initialStates[s.id] = stored !== null ? stored === 'true' : true;
      });
      setStationDPStates(initialStates);
    }
  }, [stations]);

  // Fetch Dashboard Analytics Data
  const fetchAnalytics = async () => {
    setLoadingData(true);
    try {
      const fromDate = dateRange[0].toISOString();
      const toDate = dateRange[1].toISOString();
      const filter = {
        fromDate,
        toDate,
        stationId,
        groupBy
      };

      // Call API endpoints
      const [
        overviewRes,
        revenueRes,
        topupRes,
        membershipRes,
        growthRes,
        notifRes
      ] = await Promise.all([
        getDashboardOverview(filter),
        getRevenueTrend(filter),
        getWalletTopups(filter),
        getMembershipDistribution(filter),
        getUserGrowth(filter),
        getNotificationAnalytics({ fromDate, toDate, groupBy })
      ]);

      if (overviewRes.success && overviewRes.data) {
        setSummary(overviewRes.data.summary);
      } else {
        setSummary(null);
      }

      // Merge revenue trend and wallet topups trend
      const mergedFinancial = mergeFinancialTrends(revenueRes.data, topupRes.data);
      setFinancialData(mergedFinancial);

      // Map Membership Distribution Pie Chart
      if (membershipRes.success && membershipRes.data) {
        const mappedPie = (membershipRes.data.data || []).map((item) => ({
          name: item.label,
          value: item.value,
          percentage: item.percentage
        }));
        setMembershipData(mappedPie);
      } else {
        setMembershipData([]);
      }

      // Map User Growth Chart
      const formattedGrowth = formatTimeSeries(growthRes.data);
      setUserGrowthData(formattedGrowth);

      // Map notification read rate statistics
      if (notifRes.success && notifRes.data) {
        setNotificationSummary(notifRes.data.summary);
      } else {
        setNotificationSummary(null);
      }

    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, stationId, groupBy]);

  // Format Helper for a single TimeSeriesChartDto
  const formatTimeSeries = (chartDto?: TimeSeriesChartDto) => {
    if (!chartDto || !chartDto.series || chartDto.series.length === 0) return [];
    const periodsMap: { [key: string]: any } = {};

    chartDto.series.forEach((s) => {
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

  // Merge revenue and topup charts helper
  const mergeFinancialTrends = (revChart?: TimeSeriesChartDto, topupChart?: TimeSeriesChartDto) => {
    const mergedData: { [key: string]: any } = {};

    const processChart = (chart?: TimeSeriesChartDto) => {
      if (!chart || !chart.series) return;
      chart.series.forEach((s) => {
        s.data.forEach((p) => {
          const periodKey = p.period;
          const displayLabel = dayjs(p.period).format(
            chart.groupBy === 'day' ? 'DD/MM' :
            chart.groupBy === 'week' ? '[Tuần] w' :
            chart.groupBy === 'month' ? 'MM/YYYY' : 'Q[ /]YYYY'
          );
          if (!mergedData[periodKey]) {
            mergedData[periodKey] = {
              rawPeriod: periodKey,
              periodDisplay: displayLabel
            };
          }
          mergedData[periodKey][s.key] = Number(p.value);
        });
      });
    };

    processChart(revChart);
    processChart(topupChart);

    return Object.values(mergedData).sort((a, b) => new Date(a.rawPeriod).getTime() - new Date(b.rawPeriod).getTime());
  };

  // Custom tooltips for Recharts
  const formatCurrency = (val: any) => `${Number(val).toLocaleString('vi-VN')} đ`;
  const formatNumber = (val: any) => Number(val).toLocaleString('vi-VN');

  const handleResetFilters = () => {
    setDateRange([dayjs().startOf('month'), dayjs()]);
    setStationId(undefined);
    setGroupBy('day');
  };

  // Toggle Dynamic pricing action
  const handleToggleDP = async (stationId: string, enabled: boolean, stationName: string) => {
    try {
      await toggleStationDynamicPricing(stationId, enabled);
      localStorage.setItem(`station_dp_${stationId}`, String(enabled));
      setStationDPStates((prev) => ({ ...prev, [stationId]: enabled }));
      message.success(`Đã ${enabled ? 'bật' : 'tắt'} thành công trạng thái Giá động tại ${stationName}`);
    } catch (error) {
      message.error(`Không thể cập nhật trạng thái Giá động: ` + (error as Error).message);
    }
  };

  // Quick Voucher creation handler
  const handleCreateVoucherSubmit = async (values: any) => {
    setSubmittingVoucher(true);
    try {
      const res = await createVoucherTemplate({
        code: values.code.trim().toUpperCase(),
        name: values.name.trim(),
        description: values.description || '',
        discountType: values.discountType,
        discountValue: Number(values.discountValue),
        minInvoiceAmount: Number(values.minInvoiceAmount || 0),
        applicableType: values.applicableType,
        isActive: true
      });
      if (res.success) {
        message.success(`Đã tạo thành công Voucher: ${values.name}`);
        setIsVoucherModalOpen(false);
        voucherForm.resetFields();
        fetchAnalytics(); // Refresh summary numbers
      } else {
        message.error(res.message || 'Lỗi khi tạo Voucher.');
      }
    } catch (error) {
      message.error('Lỗi: ' + (error as Error).message);
    } finally {
      setSubmittingVoucher(false);
    }
  };

  return (
    <div style={{ padding: '4px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700 }}>Tổng quan hệ thống</Title>
          <Text type="secondary" style={{ fontSize: '14.5px' }}>Số liệu thống kê & phân tích hiệu năng của hệ thống sạc</Text>
        </div>
        <Button
          type="primary"
          ghost
          icon={<ReloadOutlined />}
          onClick={fetchAnalytics}
          loading={loadingData}
        >
          Làm mới
        </Button>
      </div>

      {/* Filter Card */}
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
              <Text strong style={{ marginRight: 8, fontSize: '13.5px' }}>Khoảng thời gian:</Text>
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
              <Text strong style={{ marginRight: 8, fontSize: '13.5px' }}>Nhóm theo:</Text>
              <Select
                value={groupBy}
                onChange={(val) => setGroupBy(val)}
                style={{ width: 120 }}
                options={[
                  { label: 'Ngày', value: 'day' },
                  { label: 'Tuần', value: 'week' },
                  { label: 'Tháng', value: 'month' },
                  { label: 'Quý', value: 'quarter' }
                ]}
              />
            </div>

            <div>
              <Text strong style={{ marginRight: 8, fontSize: '13.5px' }}>Trạm sạc:</Text>
              <Select
                value={stationId}
                onChange={(val) => setStationId(val)}
                placeholder="Tất cả các trạm"
                style={{ width: 200 }}
                allowClear
                loading={loadingStations}
                options={stations.map((s) => ({ label: s.name, value: s.id }))}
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

      {/* Overview Cards Loading / Display */}
      {loadingData && !summary ? (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin size="large" tip="Đang tải dữ liệu..." />
        </div>
      ) : (
        <>
          {summary && summary.unpaidInvoiceCount > 0 && (
            <Card
              bordered={false}
              style={{
                marginBottom: 16,
                borderRadius: '12px',
                background: isDarkMode ? '#2e1919' : '#fff1f0',
                borderLeft: '5px solid #ff4d4f',
                boxShadow: '0 4px 12px 0 rgba(0,0,0,0.02)'
              }}
              bodyStyle={{ padding: '12px 24px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <ClockCircleOutlined style={{ color: '#ff4d4f', fontSize: '18px', marginRight: 12 }} />
                  <span>
                    Hệ thống có <Text strong style={{ color: '#ff4d4f' }}>{summary.unpaidInvoiceCount}</Text> hóa đơn chưa thanh toán với tổng giá trị là <Text strong style={{ color: '#ff4d4f' }}>{formatCurrency(summary.totalUnpaidAmount)}</Text>.
                  </span>
                </div>
              </div>
            </Card>
          )}

          <Row gutter={[16, 16]}>
            {/* LEFT COLUMN: TRENDS & CHARTS */}
            <Col xs={24} lg={16}>
              {/* Grid 2x2 of Key KPIs */}
              <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                {/* Net Revenue */}
                <Col xs={12} sm={12} md={12}>
                  <Card
                    bordered={false}
                    className="premium-card"
                    style={{
                      background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
                      color: '#fff',
                      boxShadow: '0 8px 20px -5px rgba(14, 165, 233, 0.3)'
                    }}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px', fontWeight: 550 }}>Doanh thu sạc ròng</Text>
                        <Title level={4} style={{ color: '#fff', margin: '4px 0 6px', fontWeight: 800, fontSize: '24px' }}>
                          {formatCurrency(summary?.netChargingRevenue || 0)}
                        </Title>
                        <Tooltip title={`Doanh thu thô: ${formatCurrency(summary?.grossChargingRevenue || 0)} - Giảm giá: ${formatCurrency(summary?.totalDiscountAmount || 0)}`}>
                          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12.5px', cursor: 'help' }}>
                            Khấu trừ: {formatCurrency(summary?.totalDiscountAmount || 0)}
                          </Text>
                        </Tooltip>
                      </div>
                      <div style={{ background: 'rgba(255, 255, 255, 0.2)', padding: '6px', borderRadius: '8px' }}>
                        <DollarOutlined style={{ fontSize: '18px', color: '#fff' }} />
                      </div>
                    </div>
                  </Card>
                </Col>

                {/* Wallet Topup */}
                <Col xs={12} sm={12} md={12}>
                  <Card
                    bordered={false}
                    className="premium-card"
                    style={{
                      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                      color: '#fff',
                      boxShadow: '0 8px 20px -5px rgba(16, 185, 129, 0.3)'
                    }}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px', fontWeight: 550 }}>Nạp ví tài khoản</Text>
                        <Title level={4} style={{ color: '#fff', margin: '4px 0 6px', fontWeight: 800, fontSize: '24px' }}>
                          {formatCurrency(summary?.totalWalletTopup || 0)}
                        </Title>
                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12.5px' }}>
                          Doanh thu đặt lịch: {formatCurrency(summary?.bookingRevenue || 0)}
                        </Text>
                      </div>
                      <div style={{ background: 'rgba(255, 255, 255, 0.2)', padding: '6px', borderRadius: '8px' }}>
                        <WalletOutlined style={{ fontSize: '18px', color: '#fff' }} />
                      </div>
                    </div>
                  </Card>
                </Col>

                {/* Energy Kwh */}
                <Col xs={12} sm={12} md={12}>
                  <Card
                    bordered={false}
                    className={`premium-card kpi-card-accent-orange ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Năng lượng tiêu thụ</Text>
                        <Title level={4} style={{ margin: '4px 0 6px', fontWeight: 800, fontSize: '24px' }}>
                          {formatNumber(summary?.totalEnergyKwh || 0)} kWh
                        </Title>
                        <Text type="secondary" style={{ fontSize: '12.5px' }}>
                          TG sạc TB: {formatNumber(summary?.avgChargingMinutes || 0)} phút
                        </Text>
                      </div>
                      <div style={{ background: isDarkMode ? '#2c2512' : '#fefaf0', padding: '6px', borderRadius: '8px' }}>
                        <ThunderboltOutlined style={{ fontSize: '18px', color: token.colorWarning }} />
                      </div>
                    </div>
                  </Card>
                </Col>

                {/* Sessions success */}
                <Col xs={12} sm={12} md={12}>
                  <Card
                    bordered={false}
                    className={`premium-card kpi-card-accent-green ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <Text type="secondary" style={{ fontSize: '14px', fontWeight: 550 }}>Tỷ lệ sạc thành công</Text>
                        <Title level={4} style={{ margin: '4px 0 6px', fontWeight: 800, fontSize: '24px' }}>
                          {formatNumber(summary?.sessionSuccessRate || 0)}%
                        </Title>
                        <Text type="secondary" style={{ fontSize: '12.5px' }}>
                          Phiên: {summary?.completedSessions}/{summary?.totalSessions} (Đang sạc: {summary?.runningSessions})
                        </Text>
                      </div>
                      <div style={{ background: isDarkMode ? '#122e1e' : '#f0faf3', padding: '6px', borderRadius: '8px' }}>
                        <CheckCircleOutlined style={{ fontSize: '18px', color: token.colorSuccess }} />
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>

              {/* Secondary Stats Row */}
              <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                {/* Bookings */}
                <Col xs={8} sm={8} md={8}>
                  <Card
                    bordered={false}
                    className={`premium-card kpi-card-accent-blue ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    bodyStyle={{ padding: '12px' }}
                  >
                    <Space size={8}>
                      <CalendarOutlined style={{ fontSize: '16px', color: '#0EA5E9', padding: '6px', background: isDarkMode ? '#1a273b' : '#eff6ff', borderRadius: '6px' }} />
                      <div>
                        <div style={{ color: '#8c8c8c', fontSize: '13px' }}>Đặt trước</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, marginTop: 2 }}>
                          {formatNumber(summary?.successfulBookings || 0)}
                        </div>
                      </div>
                    </Space>
                  </Card>
                </Col>

                {/* Customers */}
                <Col xs={8} sm={8} md={8}>
                  <Card
                    bordered={false}
                    className={`premium-card kpi-card-accent-purple ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    bodyStyle={{ padding: '12px' }}
                  >
                    <Space size={8}>
                      <UserOutlined style={{ fontSize: '16px', color: '#8B5CF6', padding: '6px', background: isDarkMode ? '#271b3b' : '#f5f3ff', borderRadius: '6px' }} />
                      <div>
                        <div style={{ color: '#8c8c8c', fontSize: '13px' }}>Khách mới</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, marginTop: 2 }}>+{formatNumber(summary?.newUsers || 0)}</div>
                      </div>
                    </Space>
                  </Card>
                </Col>

                {/* Vouchers */}
                <Col xs={8} sm={8} md={8}>
                  <Card
                    bordered={false}
                    className={`premium-card kpi-card-accent-pink ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                    bodyStyle={{ padding: '12px' }}
                  >
                    <Space size={8}>
                      <GiftOutlined style={{ fontSize: '16px', color: '#EC4899', padding: '6px', background: isDarkMode ? '#331726' : '#fdf2f8', borderRadius: '6px' }} />
                      <div>
                        <div style={{ color: '#8c8c8c', fontSize: '13px' }}>Voucher</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, marginTop: 2 }}>
                          {formatNumber(summary?.usedVouchers || 0)}/{formatNumber(summary?.issuedVouchers || 0)}
                        </div>
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>

              {/* Financial Charts block */}
              <Card
                title={<span style={{ fontWeight: 650 }}>Xu hướng Tài chính & Doanh thu</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ marginBottom: 16 }}
              >
                {financialData.length === 0 ? (
                  <Empty description="Không có dữ liệu trong khoảng thời gian này" />
                ) : (
                  <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer>
                      <AreaChart
                        data={financialData}
                        margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorTopup" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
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
                          stroke={isDarkMode ? '#888' : '#666'}
                          tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`}
                          style={{ fontSize: 13, fontWeight: 500 }}
                        />
                        <ChartTooltip
                          formatter={(value, name) => [
                            formatCurrency(value),
                            name === 'netRevenue' || name === 'Doanh thu sạc ròng' ? 'Doanh thu sạc ròng' :
                            name === 'topupAmount' || name === 'Nạp ví tài khoản' ? 'Nạp ví tài khoản' : name
                          ]}
                          contentStyle={{
                            backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                            borderColor: isDarkMode ? '#444' : '#e8e8e8',
                            color: isDarkMode ? '#fff' : '#000',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend wrapperStyle={{ paddingTop: 10 }} />
                        <Area
                          type="monotone"
                          dataKey="netRevenue"
                          stroke="#0EA5E9"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                          name="Doanh thu sạc ròng"
                        />
                        <Area
                          type="monotone"
                          dataKey="topupAmount"
                          stroke="#10B981"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorTopup)"
                          name="Nạp ví tài khoản"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              {/* User Growth Chart */}
              <Card
                title={<span style={{ fontWeight: 650 }}>Tăng trưởng Khách hàng mới</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
              >
                {userGrowthData.length === 0 ? (
                  <Empty description="Không có dữ liệu trong khoảng thời gian này" />
                ) : (
                  <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                      <BarChart
                        data={userGrowthData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                        <XAxis
                          dataKey="periodDisplay"
                          stroke={isDarkMode ? '#888' : '#666'}
                          style={{ fontSize: 13, fontWeight: 500 }}
                        />
                        <YAxis
                          stroke={isDarkMode ? '#888' : '#666'}
                          allowDecimals={false}
                          style={{ fontSize: 13, fontWeight: 500 }}
                        />
                        <ChartTooltip
                          formatter={(value) => [formatNumber(value) + ' thành viên', 'Khách hàng mới']}
                          contentStyle={{
                            backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                            borderColor: isDarkMode ? '#444' : '#e8e8e8',
                            color: isDarkMode ? '#fff' : '#000',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar
                          dataKey="newUsers"
                          fill="#8B5CF6"
                          radius={[4, 4, 0, 0]}
                          maxBarSize={40}
                          name="newUsers"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </Col>

            {/* RIGHT COLUMN: MANAGEMENT CONTROLS & PIE DISTRIBUTION */}
            <Col xs={24} lg={8}>
              {/* Quick Actions Panel */}
              <Card
                title={<span style={{ fontWeight: 650 }}><SettingOutlined style={{ marginRight: 6, color: '#8B5CF6' }} />Phím tắt Quản trị nhanh</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ marginBottom: 16 }}
                bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setIsVoucherModalOpen(true)}
                    style={{ background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)', border: 'none', height: 40 }}
                  >
                    Tạo Voucher
                  </Button>
                  <Button
                    icon={<RiseOutlined />}
                    onClick={() => navigate('/pricing')}
                    style={{ height: 40 }}
                  >
                    Cài đặt Giá
                  </Button>
                  <Button
                    icon={<NotificationOutlined />}
                    onClick={() => navigate('/notifications')}
                    style={{ height: 40 }}
                  >
                    Gửi Thông Báo
                  </Button>
                  <Button
                    icon={<WalletOutlined />}
                    onClick={() => navigate('/analytics')}
                    style={{ height: 40 }}
                  >
                    Xem Báo Cáo
                  </Button>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: isDarkMode ? '#222' : '#f8fafc',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onClick={() => navigate('/loyalty')}
                >
                  <Space>
                    <GiftOutlined style={{ color: '#EC4899', fontSize: '16px' }} />
                    <Text strong style={{ fontSize: '14px' }}>Chiến dịch Loyalty & Thành viên</Text>
                  </Space>
                  <RightOutlined style={{ fontSize: '10px' }} />
                </div>
              </Card>

              {/* Switches for Dynamic Pricing */}
              <Card
                title={<span style={{ fontWeight: 650 }}><RiseOutlined style={{ marginRight: 6, color: '#EB5E25' }} />Bật/Tắt Giá Động nhanh</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ marginBottom: 16 }}
                bodyStyle={{ maxHeight: 250, overflowY: 'auto' }}
              >
                {stations.length === 0 ? (
                  <Empty description="Không có trạm sạc" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {stations.slice(0, 4).map((station) => {
                      const isEnabled = stationDPStates[station.id] ?? true;
                      return (
                        <div key={station.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottom: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0' }}>
                          <Space direction="vertical" size={0} style={{ maxWidth: '75%' }}>
                            <Text strong style={{ fontSize: 14.5 }} ellipsis>{station.name}</Text>
                            <Space size={4}>
                              <Badge status={isEnabled ? 'success' : 'default'} />
                              <Text type="secondary" style={{ fontSize: 12.5 }}>
                                {isEnabled ? 'Bật' : 'Tắt'}
                              </Text>
                            </Space>
                          </Space>
                          <Switch
                            size="small"
                            checked={isEnabled}
                            onChange={(checked) => handleToggleDP(station.id, checked, station.name)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>

              {/* Notification Read Rates progress */}
              <Card
                title={<span style={{ fontWeight: 650 }}><NotificationOutlined style={{ marginRight: 6, color: '#0EA5E9' }} />Tỉ lệ đọc Thông báo</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ marginBottom: 16 }}
                bodyStyle={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {notificationSummary ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', width: '100%' }}>
                    <Progress
                      type="circle"
                      percent={Number(notificationSummary.readRate.toFixed(1))}
                      width={90}
                      strokeColor={{
                        '0%': '#10B981',
                        '100%': '#0EA5E9',
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div>
                        <Text type="secondary" style={{ fontSize: 12.5 }}>Tổng gửi</Text>
                        <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>
                          {formatNumber(notificationSummary.totalNotifications)} tin
                        </div>
                      </div>
                      <div>
                        <Text type="secondary" style={{ fontSize: 12.5 }}>Đã đọc / Chưa</Text>
                        <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                          <span style={{ color: '#10B981' }}>{formatNumber(notificationSummary.readCount)}</span>
                          {' / '}
                          <span style={{ color: isDarkMode ? '#888' : '#94A3B8' }}>{formatNumber(notificationSummary.unreadCount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Empty description="Không có số liệu thông báo" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </Card>

              {/* Membership Tier Distribution Donut */}
              <Card
                title={<span style={{ fontWeight: 650 }}><TrophyOutlined style={{ marginRight: 6, color: '#F59E0B' }} />Phân bố Hạng thành viên</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                bodyStyle={{ padding: '16px' }}
              >
                {membershipData.length === 0 ? (
                  <Empty description="Không có dữ liệu phân bố" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '100%', height: 160 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={membershipData}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={65}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {membershipData.map((_entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <ChartTooltip
                            formatter={(value, name, props) => [
                              `${value} thành viên (${props.payload.percentage.toFixed(1)}%)`,
                              name
                            ]}
                            contentStyle={{
                              backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
                              borderColor: isDarkMode ? '#444' : '#e8e8e8',
                              color: isDarkMode ? '#fff' : '#000',
                              borderRadius: '8px'
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Compact legends */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%', marginTop: '8px' }}>
                      {membershipData.map((item, index) => (
                        <div key={item.name} style={{ display: 'flex', alignItems: 'center', fontSize: '12.5px' }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: CHART_COLORS[index % CHART_COLORS.length], marginRight: 6, flexShrink: 0 }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {item.name}: <Text strong style={{ fontSize: '12.5px' }}>{item.value}</Text>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* Quick Create Voucher template Modal */}
          <Modal
            title={<Text strong style={{ fontSize: 16 }}><PlusOutlined style={{ color: '#EC4899', marginRight: 6 }} />Tạo nhanh Voucher mới</Text>}
            open={isVoucherModalOpen}
            onCancel={() => setIsVoucherModalOpen(false)}
            footer={null}
            destroyOnClose
            className={isDarkMode ? 'dark-modal' : ''}
          >
            <Form
              form={voucherForm}
              layout="vertical"
              onFinish={handleCreateVoucherSubmit}
              initialValues={{
                discountType: 'FIXED_AMOUNT',
                applicableType: 'CHARGING_INVOICE',
                minInvoiceAmount: 0
              }}
              style={{ marginTop: 12 }}
            >
              <Form.Item
                name="code"
                label="Mã Voucher"
                rules={[
                  { required: true, message: 'Vui lòng nhập mã voucher!' },
                  { pattern: /^[A-Z0-9_-]+$/, message: 'Mã chỉ bao gồm chữ in hoa, số và ký tự gạch dưới!' }
                ]}
              >
                <Input placeholder="Ví dụ: SUMMER50K" />
              </Form.Item>

              <Form.Item
                name="name"
                label="Tên Voucher"
                rules={[{ required: true, message: 'Vui lòng nhập tên voucher!' }]}
              >
                <Input placeholder="Ví dụ: Khuyến mãi hè 50.000đ" />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="discountType" label="Loại giảm giá">
                    <Radio.Group>
                      <Radio value="FIXED_AMOUNT">Số tiền (đ)</Radio>
                      <Radio value="PERCENTAGE">Phần trăm (%)</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="discountValue"
                    label="Giá trị giảm"
                    rules={[{ required: true, message: 'Nhập giá trị giảm!' }]}
                  >
                    <Input type="number" placeholder="Ví dụ: 50000 hoặc 10" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="minInvoiceAmount" label="Giá trị hóa đơn tối thiểu (đ)">
                    <Input type="number" placeholder="Ví dụ: 100000" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="applicableType" label="Phạm vi áp dụng">
                    <Select options={[
                      { label: 'Hóa đơn sạc điện', value: 'CHARGING_INVOICE' },
                      { label: 'Phí đặt chỗ sạc', value: 'BOOKING' },
                      { label: 'Giao dịch nạp ví', value: 'TOPUP' }
                    ]} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="description" label="Mô tả chiến dịch">
                <Input.TextArea rows={2} placeholder="Chi tiết điều kiện áp dụng voucher..." />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => setIsVoucherModalOpen(false)}>Hủy</Button>
                  <Button type="primary" htmlType="submit" loading={submittingVoucher} style={{ background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)', border: 'none' }}>
                    Tạo & Kích hoạt
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Modal>
        </>
      )}
    </div>
  );
};

export default Dashboard;
