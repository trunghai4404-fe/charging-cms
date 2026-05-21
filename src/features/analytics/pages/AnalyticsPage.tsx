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
  theme
} from 'antd';
import {
  FilterOutlined,
  ReloadOutlined,
  DashboardOutlined,
  CalendarOutlined,
  GiftOutlined,
  ThunderboltOutlined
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
  Area
} from 'recharts';
import dayjs from 'dayjs';
import { useAppSelector } from '@/redux/hooks';
import { getListStation } from '@/features/stations/services/station.services';
import { getListChargers } from '@/features/chargers/services/charger.services';
import type { Station } from '@/features/stations/types/station';
import type { Charger } from '@/features/chargers/types/chargers';
import {
  getStationPerformance,
  getChargerUtilization,
  getOperationsTimeSeries,
  getBookingAnalytics,
  getVoucherPerformance
} from '@/features/analytics/services/analytics.services';
import type {
  StationPerformanceItemDto,
  ChargerUtilizationItemDto,
  BookingAnalyticsItemDto,
  VoucherPerformanceItemDto,
  TimeSeriesChartDto
} from '@/features/analytics/types/analytics';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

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
  const [stationPerformance, setStationPerformance] = useState<StationPerformanceItemDto[]>([]);
  const [chargerUtilization, setChargerUtilization] = useState<ChargerUtilizationItemDto[]>([]);
  const [operationsTimeSeries, setOperationsTimeSeries] = useState<any[]>([]);
  const [bookingAnalytics, setBookingAnalytics] = useState<BookingAnalyticsItemDto[]>([]);
  const [voucherPerformance, setVoucherPerformance] = useState<VoucherPerformanceItemDto[]>([]);

  // Loading States
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState('operations');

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

      if (activeTab === 'operations') {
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
        const voucherRes = await getVoucherPerformance(filter);
        if (voucherRes.success && voucherRes.data) {
          setVoucherPerformance(voucherRes.data.items || []);
        } else {
          setVoucherPerformance([]);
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

  // Reset Filters handler
  const handleResetFilters = () => {
    setDateRange([dayjs().startOf('month'), dayjs()]);
    setGroupBy('day');
    setStationId(undefined);
    setChargerId(undefined);
  };

  // Value formatting helpers
  const formatCurrency = (val: any) => `${Number(val).toLocaleString('vi-VN')} đ`;
  const formatNumber = (val: any) => Number(val).toLocaleString('vi-VN');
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
    { title: 'Tên trạm sạc', dataIndex: 'stationName', key: 'stationName', render: (text: string) => <Text strong style={{ color: '#2563EB' }}>{text}</Text> },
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

  return (
    <div style={{ padding: '4px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700 }}>Báo cáo & Thống kê</Title>
          <Text type="secondary">Phân tích chuyên sâu về trạm sạc, đặt trước, tài chính và tiếp thị</Text>
        </div>
        <Button
          type="primary"
          ghost
          icon={<ReloadOutlined />}
          onClick={loadAnalyticsData}
          loading={loadingData}
        >
          Tải lại báo cáo
        </Button>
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
            key: 'operations',
            label: (
              <span>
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
                        <div style={{ padding: '8px 24px', background: isDarkMode ? '#1f1f1f' : '#fafafa', borderRadius: '8px' }}>
                          <div style={{ marginBottom: 8 }}>
                            <Text strong><ThunderboltOutlined style={{ marginRight: 6 }} />Hiệu suất chi tiết từng trụ sạc thuộc trạm sạc: <Text style={{ color: token.colorPrimary }}>{record.stationName}</Text></Text>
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
                                style={{ fontSize: 12 }}
                                label={{ value: 'Mã trụ sạc', position: 'insideBottom', offset: -10, fill: isDarkMode ? '#888' : '#666' }}
                              />
                              <YAxis
                                stroke={isDarkMode ? '#888' : '#666'}
                                tickFormatter={formatPercentage}
                                style={{ fontSize: 12 }}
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
                                fill="#3B82F6"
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
                                style={{ fontSize: 12 }}
                              />
                              <YAxis
                                yAxisId="left"
                                stroke={isDarkMode ? '#888' : '#666'}
                                label={{ value: 'Số phiên sạc', angle: -90, position: 'insideLeft', offset: 0, fill: '#10B981' }}
                                style={{ fontSize: 12 }}
                              />
                              <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke={isDarkMode ? '#888' : '#666'}
                                label={{ value: 'Năng lượng (kWh)', angle: 90, position: 'insideRight', offset: 0, fill: '#F59E0B' }}
                                style={{ fontSize: 12 }}
                              />
                              <ChartTooltip
                                formatter={(value, name) => [
                                  name === 'sessions_count' ? `${formatNumber(value)} phiên` : `${formatNumber(value)} kWh`,
                                  name === 'sessions_count' ? 'Số phiên sạc' : 'Tổng điện năng tiêu thụ'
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
                                name="sessions_count"
                              />
                              <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="energy_kwh"
                                stroke="#F59E0B"
                                strokeWidth={2.5}
                                dot={{ r: 4 }}
                                name="energy_kwh"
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
              <span>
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
                          data={bookingAnalytics.map((b) => ({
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
                            style={{ fontSize: 12 }}
                          />
                          <YAxis
                            yAxisId="left"
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 12 }}
                            allowDecimals={false}
                            label={{ value: 'Lượt đặt (Booking)', angle: -90, position: 'insideLeft', fill: '#3B82F6' }}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke={isDarkMode ? '#888' : '#666'}
                            tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`}
                            style={{ fontSize: 12 }}
                            label={{ value: 'Doanh thu phí đặt (VNĐ)', angle: 90, position: 'insideRight', fill: '#10B981' }}
                          />
                          <ChartTooltip
                            formatter={(value, name) => [
                              name === 'totalBookingFee' ? formatCurrency(value) : `${formatNumber(value)} lượt`,
                              name === 'totalBookings' ? 'Tổng số đặt lịch' :
                              name === 'successfulBookings' ? 'Thành công' :
                              name === 'timeoutOrCancelledBookings' ? 'Quá hạn/Hủy' :
                              name === 'totalBookingFee' ? 'Phí đặt lịch' : name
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
                            name="totalBookingFee"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="totalBookings"
                            stroke="#3B82F6"
                            strokeWidth={2.5}
                            name="totalBookings"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="successfulBookings"
                            stroke="#10B981"
                            strokeWidth={2.5}
                            name="successfulBookings"
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="timeoutOrCancelledBookings"
                            stroke="#EF4444"
                            strokeWidth={2}
                            name="timeoutOrCancelledBookings"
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
              <span>
                <GiftOutlined />
                Tiếp thị & Voucher
              </span>
            ),
            children: (
              <Spin spinning={loadingData}>
                {/* Voucher template performance table */}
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
                    <div style={{ width: '100%', height: 350 }}>
                      <ResponsiveContainer>
                        <ComposedChart
                          data={voucherPerformance}
                          margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#333' : '#f0f0f0'} />
                          <XAxis
                            dataKey="voucherName"
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 12 }}
                          />
                          <YAxis
                            stroke={isDarkMode ? '#888' : '#666'}
                            style={{ fontSize: 12 }}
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
          }
        ]}
      />
    </div>
  );
};

export default AnalyticsPage;
