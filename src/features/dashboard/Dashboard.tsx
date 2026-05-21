import { useState, useEffect } from 'react';
import { Typography, Row, Col, Card, DatePicker, Select, Button, Space, Spin, Tooltip, Empty, theme } from 'antd';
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
  ClockCircleOutlined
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
  getUserGrowth
} from '@/features/analytics/services/analytics.services';
import type {
  DashboardSummaryDto,
  TimeSeriesChartDto
} from '@/features/analytics/types/analytics';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#3B82F6', '#06B6D4'];

const Dashboard = () => {
  const { token } = theme.useToken();
  const { isDarkMode } = useAppSelector((state) => state.theme);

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
        growthRes
      ] = await Promise.all([
        getDashboardOverview(filter),
        getRevenueTrend(filter),
        getWalletTopups(filter),
        getMembershipDistribution(filter),
        getUserGrowth(filter)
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

  return (
    <div style={{ padding: '4px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700 }}>Tổng quan hệ thống</Title>
          <Text type="secondary">Số liệu thống kê & phân tích hiệu năng của hệ thống sạc</Text>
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
              <Text strong style={{ marginRight: 8 }}>Khoảng thời gian:</Text>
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
              <Text strong style={{ marginRight: 8 }}>Trạm sạc:</Text>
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

      {/* Overview Cards Loading / Error / Display */}
      {loadingData && !summary ? (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin size="large" tip="Đang tải dữ liệu..." />
        </div>
      ) : (
        <>
          {/* Dashboard statistics KPI grid */}
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            {/* Net Revenue */}
            <Col xs={24} sm={12} lg={6}>
              <Card
                bordered={false}
                className="premium-card"
                style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  color: '#fff',
                  boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.4), 0 8px 10px -6px rgba(37, 99, 235, 0.4)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '13px' }}>Doanh thu sạc ròng</Text>
                    <Title level={3} style={{ color: '#fff', margin: '4px 0', fontWeight: 700 }}>
                      {formatCurrency(summary?.netChargingRevenue || 0)}
                    </Title>
                    <Tooltip title={`Doanh thu thô: ${formatCurrency(summary?.grossChargingRevenue || 0)} - Giảm giá: ${formatCurrency(summary?.totalDiscountAmount || 0)}`}>
                      <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', cursor: 'help' }}>
                        Khấu trừ: {formatCurrency(summary?.totalDiscountAmount || 0)}
                      </Text>
                    </Tooltip>
                  </div>
                  <div style={{ background: 'rgba(255, 255, 255, 0.2)', padding: '10px', borderRadius: '10px' }}>
                    <DollarOutlined style={{ fontSize: '24px', color: '#fff' }} />
                  </div>
                </div>
              </Card>
            </Col>

            {/* Wallet Topup */}
            <Col xs={24} sm={12} lg={6}>
              <Card
                bordered={false}
                className="premium-card"
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: '#fff',
                  boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4), 0 8px 10px -6px rgba(16, 185, 129, 0.4)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '13px' }}>Nạp ví tài khoản</Text>
                    <Title level={3} style={{ color: '#fff', margin: '4px 0', fontWeight: 700 }}>
                      {formatCurrency(summary?.totalWalletTopup || 0)}
                    </Title>
                    <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>
                      Doanh thu đặt lịch: {formatCurrency(summary?.bookingRevenue || 0)}
                    </Text>
                  </div>
                  <div style={{ background: 'rgba(255, 255, 255, 0.2)', padding: '10px', borderRadius: '10px' }}>
                    <WalletOutlined style={{ fontSize: '24px', color: '#fff' }} />
                  </div>
                </div>
              </Card>
            </Col>

            {/* Energy Kwh */}
            <Col xs={24} sm={12} lg={6}>
              <Card
                bordered={false}
                className={`premium-card kpi-card-accent-orange ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: '13px' }}>Năng lượng tiêu thụ</Text>
                    <Title level={3} style={{ margin: '4px 0', fontWeight: 700 }}>
                      {formatNumber(summary?.totalEnergyKwh || 0)} kWh
                    </Title>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      TG sạc TB: {formatNumber(summary?.avgChargingMinutes || 0)} phút
                    </Text>
                  </div>
                  <div style={{ background: isDarkMode ? '#2c2512' : '#fefaf0', padding: '10px', borderRadius: '10px' }}>
                    <ThunderboltOutlined style={{ fontSize: '24px', color: token.colorWarning }} />
                  </div>
                </div>
              </Card>
            </Col>

            {/* Sessions success */}
            <Col xs={24} sm={12} lg={6}>
              <Card
                bordered={false}
                className={`premium-card kpi-card-accent-green ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: '13px' }}>Tỷ lệ sạc thành công</Text>
                    <Title level={3} style={{ margin: '4px 0', fontWeight: 700 }}>
                      {formatNumber(summary?.sessionSuccessRate || 0)}%
                    </Title>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Phiên: {summary?.completedSessions}/{summary?.totalSessions} (Đang sạc: {summary?.runningSessions})
                    </Text>
                  </div>
                  <div style={{ background: isDarkMode ? '#122e1e' : '#f0faf3', padding: '10px', borderRadius: '10px' }}>
                    <CheckCircleOutlined style={{ fontSize: '24px', color: token.colorSuccess }} />
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Secondary stats row */}
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            {/* Bookings */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                bordered={false}
                className={`premium-card kpi-card-accent-blue ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                bodyStyle={{ padding: '16px' }}
              >
                <Space>
                  <CalendarOutlined style={{ fontSize: '20px', color: '#3B82F6', padding: '8px', background: isDarkMode ? '#1a273b' : '#eff6ff', borderRadius: '8px' }} />
                  <div>
                    <div style={{ color: '#8c8c8c', fontSize: '12px' }}>Đặt trước thành công</div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>
                      {formatNumber(summary?.successfulBookings || 0)} / {formatNumber((summary?.successfulBookings || 0) + (summary?.timeoutOrCancelledBookings || 0))}
                    </div>
                  </div>
                </Space>
              </Card>
            </Col>

            {/* Customers */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                bordered={false}
                className={`premium-card kpi-card-accent-purple ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                bodyStyle={{ padding: '16px' }}
              >
                <Space>
                  <UserOutlined style={{ fontSize: '20px', color: '#8B5CF6', padding: '8px', background: isDarkMode ? '#271b3b' : '#f5f3ff', borderRadius: '8px' }} />
                  <div>
                    <div style={{ color: '#8c8c8c', fontSize: '12px' }}>Khách hàng mới đăng ký</div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>+{formatNumber(summary?.newUsers || 0)} thành viên</div>
                  </div>
                </Space>
              </Card>
            </Col>

            {/* Vouchers */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                bordered={false}
                className={`premium-card kpi-card-accent-pink ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                bodyStyle={{ padding: '16px' }}
              >
                <Space>
                  <GiftOutlined style={{ fontSize: '20px', color: '#EC4899', padding: '8px', background: isDarkMode ? '#331726' : '#fdf2f8', borderRadius: '8px' }} />
                  <div>
                    <div style={{ color: '#8c8c8c', fontSize: '12px' }}>Voucher Đã dùng / Đã phát hành</div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>
                      {formatNumber(summary?.usedVouchers || 0)} / {formatNumber(summary?.issuedVouchers || 0)}
                    </div>
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>

          {/* Unpaid Invoice warning block */}
          {summary && summary.unpaidInvoiceCount > 0 && (
            <Card
              bordered={false}
              style={{
                marginBottom: 20,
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

          {/* Financial Charts block */}
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            <Col span={24}>
              <Card
                title={<span style={{ fontWeight: 650 }}>Xu hướng Tài chính & Doanh thu</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
              >
                {financialData.length === 0 ? (
                  <Empty description="Không có dữ liệu trong khoảng thời gian này" />
                ) : (
                  <div style={{ width: '100%', height: 350 }}>
                    <ResponsiveContainer>
                      <AreaChart
                        data={financialData}
                        margin={{ top: 10, right: 30, left: 20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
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
                          style={{ fontSize: 12 }}
                        />
                        <YAxis
                          stroke={isDarkMode ? '#888' : '#666'}
                          tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`}
                          style={{ fontSize: 12 }}
                        />
                        <ChartTooltip
                          formatter={(value, name) => [
                            formatCurrency(value),
                            name === 'revenue' ? 'Doanh thu sạc ròng' :
                            name === 'wallet_topup' ? 'Nạp ví tài khoản' : name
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
                          dataKey="revenue"
                          stroke="#2563EB"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                          name="revenue"
                        />
                        <Area
                          type="monotone"
                          dataKey="wallet_topup"
                          stroke="#10B981"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorTopup)"
                          name="wallet_topup"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* Bottom charts Row */}
          <Row gutter={[16, 16]}>
            {/* User Growth */}
            <Col xs={24} lg={14}>
              <Card
                title={<span style={{ fontWeight: 650 }}>Tăng trưởng Khách hàng mới</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ height: '100%' }}
              >
                {userGrowthData.length === 0 ? (
                  <Empty description="Không có dữ liệu trong khoảng thời gian này" />
                ) : (
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <BarChart
                        data={userGrowthData}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                        <XAxis
                          dataKey="periodDisplay"
                          stroke={isDarkMode ? '#888' : '#666'}
                          style={{ fontSize: 12 }}
                        />
                        <YAxis
                          stroke={isDarkMode ? '#888' : '#666'}
                          allowDecimals={false}
                          style={{ fontSize: 12 }}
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
                          dataKey="new_users"
                          fill="#8B5CF6"
                          radius={[4, 4, 0, 0]}
                          maxBarSize={40}
                          name="new_users"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </Col>

            {/* Membership tier distribution */}
            <Col xs={24} lg={10}>
              <Card
                title={<span style={{ fontWeight: 650 }}>Phân bố Hạng thành viên</span>}
                bordered={false}
                className={`premium-card ${isDarkMode ? 'premium-card-dark' : 'premium-card-light'}`}
                style={{ height: '100%' }}
              >
                {membershipData.length === 0 ? (
                  <Empty description="Không có dữ liệu phân bố" />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 300 }}>
                    <div style={{ width: '100%', height: 200 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={membershipData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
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

                    {/* Legend manually */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px', marginTop: '10px' }}>
                      {membershipData.map((item, index) => (
                        <div key={item.name} style={{ display: 'flex', alignItems: 'center' }}>
                          <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: CHART_COLORS[index % CHART_COLORS.length], marginRight: 6 }} />
                          <span style={{ fontSize: '13px' }}>
                            {item.name}: <Text strong>{item.value}</Text> ({item.percentage.toFixed(1)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default Dashboard;
