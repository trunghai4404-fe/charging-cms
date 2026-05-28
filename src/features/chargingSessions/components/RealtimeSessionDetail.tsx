import { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Spin, Tag, Descriptions } from 'antd';
import { useChargingTelemetry } from '../hooks/useChargingTelemetry';
import { useAppSelector } from '@/redux/hooks';
import type { TelemetryData } from '../types/chargingSessions';
import { CHARGING_SESSION_STATUS_MAP } from '../types/chargingSessions';

// We'll use Recharts for beautiful live data visualization
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

const { Title, Text } = Typography;

interface RealtimeSessionDetailProps {
  sessionId: string;
}

// Giữ lại 30 điểm dữ liệu cuối cùng để vẽ chart mượt mà
const MAX_DATA_POINTS = 30;

export const RealtimeSessionDetail = ({ sessionId }: RealtimeSessionDetailProps) => {
  const { telemetry, connectionState } = useChargingTelemetry({ sessionId });
  const { isDarkMode } = useAppSelector((state) => state.theme);
  const [chartData, setChartData] = useState<TelemetryData[]>([]);

  useEffect(() => {
    if (telemetry) {
      setChartData((prev) => {
        const newData = [...prev, telemetry];
        if (newData.length > MAX_DATA_POINTS) {
          return newData.slice(newData.length - MAX_DATA_POINTS);
        }
        return newData;
      });
    }
  }, [telemetry]);

  // Reset chart khi đổi session
  useEffect(() => {
    setChartData([]);
  }, [sessionId]);

  const getStatusTag = (state: string) => {
    const config = CHARGING_SESSION_STATUS_MAP[state as keyof typeof CHARGING_SESSION_STATUS_MAP] || { text: state, color: 'default' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const connectionTag = {
    connecting: <Tag color="warning">Đang kết nối...</Tag>,
    connected: <Tag color="success">Đã kết nối Realtime</Tag>,
    disconnected: <Tag color="error">Mất kết nối</Tag>,
  }[connectionState];

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>Chi tiết phiên sạc: {sessionId.substring(0, 8)}...</Title>
        {connectionTag}
      </div>

      <Card
        title="Thông số hiện tại"
        bordered={false}
        style={{
          background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
          border: isDarkMode ? '1px solid #303030' : 'none',
          borderRadius: '12px'
        }}
      >
        {!telemetry && connectionState !== 'disconnected' ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin tip="Đang chờ dữ liệu Telemetry..." size="large" />
          </div>
        ) : !telemetry ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            Chưa có dữ liệu
          </div>
        ) : (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="Thiết bị">{telemetry.chargerCode}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{getStatusTag(telemetry.state)}</Descriptions.Item>
            <Descriptions.Item label="Chi phí hiện tại">
              <Text strong style={{ color: '#1677ff', fontSize: '16px' }}>
                {telemetry.cost?.toLocaleString('vi-VN') ?? '0'} VNĐ
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Điện áp (V)">{telemetry.voltage?.toFixed(2) || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Dòng điện (A)">{telemetry.current?.toFixed(2) || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Công suất (W)">{telemetry.powerW?.toFixed(2) || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Điện năng tiêu thụ (kWh)">
              <Text strong type="success">{telemetry.energyKwh?.toFixed(4) ?? '0.0000'}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Cập nhật lần cuối" span={2}>
              {telemetry.timestamp ? new Date(telemetry.timestamp).toLocaleString('vi-VN') : '—'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <Row gutter={[24, 24]}>
        <Col span={24} lg={12}>
          <Card
            title="Biểu đồ Công suất (W)"
            bordered={false}
            style={{
              background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
              border: isDarkMode ? '1px solid #303030' : 'none',
              borderRadius: '12px'
            }}
          >
            <div style={{ height: 300, width: '100%' }}>
              <ResponsiveContainer>
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#303030' : '#e8e8e8'} />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={formatTime}
                    tick={{ fontSize: 12 }}
                    tickMargin={10}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <RechartsTooltip
                    labelFormatter={(label) => formatTime(label as string)}
                    formatter={(value) => [`${Number(value).toFixed(2)} W`, 'Công suất']}
                  />
                  <Line
                    type="monotone"
                    dataKey="powerW"
                    stroke="#1677ff"
                    strokeWidth={3}
                    dot={false}
                    isAnimationActive={false} // Disable to avoid jitter on realtime push
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col span={24} lg={12}>
          <Card
            title="Biểu đồ Điện áp & Dòng điện"
            bordered={false}
            style={{
              background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
              border: isDarkMode ? '1px solid #303030' : 'none',
              borderRadius: '12px'
            }}
          >
            <div style={{ height: 300, width: '100%' }}>
              <ResponsiveContainer>
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#303030' : '#e8e8e8'} />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={formatTime}
                    tick={{ fontSize: 12 }}
                    tickMargin={10}
                  />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} stroke="#fa8c16" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} stroke="#52c41a" />
                  <RechartsTooltip
                    labelFormatter={(label) => formatTime(label as string)}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="voltage"
                    name="Điện áp (V)"
                    stroke="#fa8c16"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="current"
                    name="Dòng điện (A)"
                    stroke="#52c41a"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
