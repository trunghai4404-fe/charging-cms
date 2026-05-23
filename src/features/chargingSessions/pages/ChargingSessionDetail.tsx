import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { getChargingSessionById } from '../services/chargingSessions.services';
import type { SessionDetail } from '@/features/chargingSessions/types/chargingSessions';
import { CHARGING_SESSION_STATUS_MAP } from '../types/chargingSessions';
import { Spin, Card, Tag, Button, Typography, Row, Col, Space, Divider, message, Statistic, Progress, Badge, Descriptions } from 'antd';
import { useAppSelector } from '@/redux/hooks';
import {
    ArrowLeftOutlined,
    CopyOutlined,
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    ThunderboltOutlined,
    EnvironmentOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    WalletOutlined,
    CarOutlined,
    FileTextOutlined,
    CreditCardOutlined,
    GlobalOutlined,
    HistoryOutlined,
    BankOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

export default function ChargingSessionDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [sessionDetail, setSessionDetail] = useState<SessionDetail | null>(null);
    const [loading, setLoading] = useState(false);

    const handleCopyId = async (id: string, label?: string) => {
        try {
            await navigator.clipboard.writeText(id);
            message.success(`Đã sao chép ${label || 'ID'}`);
        } catch (error) {
            message.error('Không thể sao chép ID');
        }
    };

    const loadSessionDetail = async () => {
        if (id) {
            setLoading(true);
            try {
                const res = await getChargingSessionById(id);
                if (res.success && res.data) {
                    setSessionDetail(res.data);
                }
            } catch (error) {
                console.error('Failed to load session detail', error);
                message.error('Không thể tải thông tin phiên sạc');
            } finally {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        loadSessionDetail();
    }, [id])

    const getStatusTag = (state: string) => {
        const config = CHARGING_SESSION_STATUS_MAP[state as keyof typeof CHARGING_SESSION_STATUS_MAP] || { text: state, color: 'default' };
        return <Tag color={config.color} style={{ fontSize: '14px', padding: '6px 16px', fontWeight: 500 }}>{config.text}</Tag>;
    };

    const formatCurrency = (amount: number | null | undefined, currency: string = 'VND') => {
        if (amount == null) return '—';
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency }).format(amount);
    };

    const formatDateTime = (dateString: string | null | undefined) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '—';
        return date.toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const calculateProgress = () => {
        if (!sessionDetail) return 0;
        const { cost, targetAmount } = sessionDetail;
        if (targetAmount <= 0) return 0;
        return Math.min(Math.round((cost / targetAmount) * 100), 100);
    };

    if (loading && !sessionDetail) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <Spin size="large" tip="Đang tải chi tiết phiên sạc..." />
            </div>
        );
    }

    if (!sessionDetail) return null;

    const progress = calculateProgress();

    return (
        <div style={{ padding: '0px' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Space>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/sessions')}
                        type="text"
                        size="large"
                    />
                    <div>
                        <Title level={3} style={{ margin: 0 }}>Chi tiết phiên sạc</Title>
                        <Text type="secondary" style={{ fontSize: '14px' }}>
                            {formatDateTime(sessionDetail.startAt)}
                        </Text>
                    </div>
                </Space>
                <Space>
                    {getStatusTag(sessionDetail.state)}
                </Space>
            </div>

            {/* Main Stats Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Statistic
                            title="Tổng điện năng"
                            value={sessionDetail.energyKwh?.toFixed(3) ?? '0.000'}
                            suffix="kWh"
                            prefix={<ThunderboltOutlined style={{ color: isDarkMode ? '#4ade80' : '#52c41a' }} />}
                            valueStyle={{ color: isDarkMode ? '#4ade80' : '#52c41a', fontSize: '24px', fontWeight: 600 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Statistic
                            title="Tổng chi phí"
                            value={sessionDetail.cost?.toLocaleString('vi-VN') ?? '0'}
                            suffix="VNĐ"
                            prefix={<WalletOutlined style={{ color: isDarkMode ? '#40a9ff' : '#1677ff' }} />}
                            valueStyle={{ color: isDarkMode ? '#40a9ff' : '#1677ff', fontSize: '24px', fontWeight: 600 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Statistic
                            title="Định mức tối đa"
                            value={sessionDetail.targetAmount?.toLocaleString('vi-VN') ?? '0'}
                            suffix="VNĐ"
                            prefix={<BankOutlined style={{ color: isDarkMode ? '#b37feb' : '#722ed1' }} />}
                            valueStyle={{ color: isDarkMode ? '#b37feb' : '#722ed1', fontSize: '24px', fontWeight: 600 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <div style={{ marginBottom: '8px' }}>
                            <Text type="secondary" style={{ fontSize: '14px' }}>Tiến độ sạc</Text>
                        </div>
                        <Progress
                            percent={progress}
                            strokeColor={{
                                '0%': '#1677ff',
                                '100%': '#52c41a',
                            }}
                            trailColor={isDarkMode ? '#303030' : '#f0f0f0'}
                            showInfo={false}
                            size="small"
                        />
                        <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
                            {progress}% định mức
                        </Text>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                {/* Left Column - Session Info & Charger */}
                <Col span={24} lg={14}>
                    {/* Session Information */}
                    <Card
                        title={
                            <Space>
                                <ClockCircleOutlined />
                                <span>Thông tin phiên sạc</span>
                            </Space>
                        }
                        className="shadow-sm"
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            marginBottom: '24px',
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Mã phiên sạc">
                                <Space>
                                    <Text strong style={{ fontFamily: 'monospace' }}>{sessionDetail.id}</Text>
                                    <Button
                                        size="small"
                                        type="text"
                                        icon={<CopyOutlined />}
                                        onClick={() => handleCopyId(sessionDetail.id, 'Mã phiên sạc')}
                                    />
                                </Space>
                            </Descriptions.Item>
                            <Descriptions.Item label="Thời gian bắt đầu">
                                <Space>
                                    <ClockCircleOutlined />
                                    {formatDateTime(sessionDetail.startAt)}
                                </Space>
                            </Descriptions.Item>
                            <Descriptions.Item label="Thời gian kết thúc">
                                <Space>
                                    <CheckCircleOutlined />
                                    {sessionDetail.endAt ? formatDateTime(sessionDetail.endAt) : '-'}
                                </Space>
                            </Descriptions.Item>
                            <Descriptions.Item label="Thời lượng">
                                <Space>
                                    <HistoryOutlined />
                                    <Text strong>{sessionDetail.duration}</Text>
                                </Space>
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngày tạo">
                                {formatDateTime(sessionDetail.createdAt)}
                            </Descriptions.Item>
                            <Descriptions.Item label="Cập nhật lần cuối">
                                {formatDateTime(sessionDetail.updatedAt)}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>

                    {/* Charger Information */}
                    <Card
                        title={
                            <Space>
                                <ThunderboltOutlined />
                                <span>Thông tin thiết bị sạc</span>
                            </Space>
                        }
                        className="shadow-sm"
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <div>
                                        <Title level={5} style={{ margin: '0 0 4px 0' }}>{sessionDetail.charger.displayName}</Title>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>Mã: {sessionDetail.charger.chargerCode}</Text>
                                    </div>
                                    <Badge
                                        status={sessionDetail.charger.status === 'ONLINE' ? 'success' : 'error'}
                                        text={sessionDetail.charger.status}
                                    />
                                </div>
                                <Divider style={{ margin: '12px 0' }} />
                                <Row gutter={[16, 16]}>
                                    <Col span={12}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>Công suất tối đa</Text>
                                        <div><Text strong>{sessionDetail.charger.maxPowerW} W</Text></div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>Đơn giá</Text>
                                        <div><Text strong>{formatCurrency(sessionDetail.charger.pricePerKwh)}</Text></div>
                                    </Col>
                                </Row>
                                <div style={{ marginTop: '12px' }}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>ID Thiết bị</Text>
                                    <Space>
                                        <Text code style={{ fontSize: '12px' }}>{sessionDetail.charger.chargerId}</Text>
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<CopyOutlined />}
                                            onClick={() => handleCopyId(sessionDetail.charger.chargerId, 'Charger ID')}
                                        />
                                    </Space>
                                </div>
                            </Col>
                        </Row>
                    </Card>

                    {/* Station Information */}
                    <Card
                        title={
                            <Space>
                                <EnvironmentOutlined />
                                <span>Thông tin trạm sạc</span>
                            </Space>
                        }
                        className="shadow-sm"
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            marginTop: '24px',
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Tên trạm">
                                <Text strong>{sessionDetail.charger.station.stationName}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Địa chỉ">
                                <Paragraph ellipsis={{ rows: 2 }} style={{ margin: 0 }}>
                                    <EnvironmentOutlined /> {sessionDetail.charger.station.stationAddress}
                                </Paragraph>
                            </Descriptions.Item>
                            <Descriptions.Item label="Tọa độ">
                                <Space>
                                    <GlobalOutlined />
                                    <Text code>{sessionDetail.charger.station.lat?.toFixed(6) ?? '0.000000'}, {sessionDetail.charger.station.lng?.toFixed(6) ?? '0.000000'}</Text>
                                </Space>
                            </Descriptions.Item>
                            <Descriptions.Item label="Trạng thái">
                                <Badge
                                    status="success"
                                    text={sessionDetail.charger.station.status}
                                />
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Right Column - User, Invoice, Payment, Booking */}
                <Col span={24} lg={10}>
                    {/* User Information */}
                    <Card
                        title={
                            <Space>
                                <UserOutlined />
                                <span>Thông tin khách hàng</span>
                            </Space>
                        }
                        className="shadow-sm"
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '12px',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                            <div style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontSize: '28px'
                            }}>
                                <UserOutlined />
                            </div>
                            <div style={{ flex: 1 }}>
                                <Title level={5} style={{ margin: '0 0 4px 0' }}>{sessionDetail.user.fullName}</Title>
                                <Space>
                                    <Tag color={sessionDetail.user.isVerified ? 'green' : 'default'}>
                                        {sessionDetail.user.isVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                                    </Tag>
                                    {sessionDetail.user.roles.includes('ADMIN') && (
                                        <Tag color="gold">ADMIN</Tag>
                                    )}
                                </Space>
                            </div>
                        </div>

                        <Divider style={{ margin: '16px 0' }} />

                        <Space direction="vertical" size={12} style={{ width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <MailOutlined style={{ color: '#8c8c8c', fontSize: '16px' }} />
                                <Text>{sessionDetail.user.email}</Text>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <PhoneOutlined style={{ color: '#8c8c8c', fontSize: '16px' }} />
                                <Text>{sessionDetail.user.phone}</Text>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <CarOutlined style={{ color: '#8c8c8c', fontSize: '16px' }} />
                                <div>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Vehicle Model ID</Text>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Text code style={{ fontSize: '11px' }}>{sessionDetail.user.vehicleModelId}</Text>
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<CopyOutlined />}
                                            onClick={() => handleCopyId(sessionDetail.user.vehicleModelId, 'Vehicle Model ID')}
                                        />
                                    </div>
                                </div>
                            </div>
                        </Space>

                        <Divider style={{ margin: '16px 0' }} />

                        <div>
                            <Text type="secondary" style={{ fontSize: '12px' }}>Lần đăng nhập cuối</Text>
                            <div><Text strong>{formatDateTime(sessionDetail.user.lastLoginAt)}</Text></div>
                        </div>
                    </Card>

                    {/* Invoice Information */}
                    {sessionDetail.invoice && (
                        <Card
                            title={
                                <Space>
                                    <FileTextOutlined />
                                    <span>Hóa đơn</span>
                                </Space>
                            }
                            className="shadow-sm"
                            styles={{ body: { padding: '20px' } }}
                            style={{
                                marginTop: '24px',
                                borderRadius: '12px',
                                borderLeft: '4px solid #52c41a',
                                background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                border: isDarkMode ? '1px solid #303030' : 'none',
                                borderLeftColor: '#52c41a'
                            }}
                        >
                            <div style={{
                                textAlign: 'center',
                                padding: '16px',
                                background: isDarkMode ? 'rgba(82, 196, 26, 0.15)' : '#f6ffed',
                                borderRadius: '8px',
                                marginBottom: '16px'
                            }}>
                                <Text type="secondary" style={{ fontSize: '12px' }}>Tổng thanh toán</Text>
                                <Title level={3} style={{ margin: '8px 0 0 0', color: isDarkMode ? '#4ade80' : '#52c41a' }}>
                                    {formatCurrency(sessionDetail.invoice.amount)}
                                </Title>
                            </div>

                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Mã hóa đơn">
                                    <Space>
                                        <Text code style={{ fontSize: '11px' }}>{sessionDetail.invoice.invoiceId}</Text>
                                        <Button
                                            size="small"
                                            type="text"
                                            icon={<CopyOutlined />}
                                            onClick={() => handleCopyId(sessionDetail.invoice?.invoiceId || '', 'Invoice ID')}
                                        />
                                    </Space>
                                </Descriptions.Item>
                                <Descriptions.Item label="Trạng thái">
                                    <Tag color={sessionDetail.invoice.status === 'PAID' ? 'green' : 'blue'}>
                                        {sessionDetail.invoice.status === 'PAID' ? 'ĐÃ THANH TOÁN' : sessionDetail.invoice.status}
                                    </Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label="Ngày thanh toán">
                                    {sessionDetail.invoice.paidAt ? formatDateTime(sessionDetail.invoice.paidAt) : '-'}
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    )}

                    {/* Payment Information */}
                    {sessionDetail.payment && (
                        <Card
                            title={
                                <Space>
                                    <CreditCardOutlined />
                                    <span>Thanh toán</span>
                                </Space>
                            }
                            className="shadow-sm"
                            styles={{ body: { padding: '20px' } }}
                            style={{
                                marginTop: '16px',
                                borderRadius: '12px',
                                background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                border: isDarkMode ? '1px solid #303030' : 'none'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <div>
                                    <Text strong style={{ fontSize: '16px' }}>{sessionDetail.payment.paymentMethod}</Text>
                                    <div><Text type="secondary" style={{ fontSize: '12px' }}>Phương thức thanh toán</Text></div>
                                </div>
                                <Tag color={sessionDetail.payment.paymentStatus === 'SUCCESS' ? 'green' : 'red'} style={{ margin: 0, fontWeight: 600 }}>
                                    {sessionDetail.payment.paymentStatus}
                                </Tag>
                            </div>

                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Số tiền">
                                    <Text strong>{formatCurrency(sessionDetail.payment.amount)}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Mã GD">
                                    <Text code style={{ fontSize: '11px' }}>{sessionDetail.payment.providerTransactionId}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Ngày GD">
                                    {formatDateTime(sessionDetail.payment.transactionDate)}
                                </Descriptions.Item>
                                <Descriptions.Item label="Mô tả">
                                    <Text type="secondary" style={{ fontSize: '12px' }}>{sessionDetail.payment.description}</Text>
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    )}

                    {/* Booking Information */}
                    {sessionDetail.booking && (
                        <Card
                            title={
                                <Space>
                                    <ClockCircleOutlined />
                                    <span>Đặt chỗ</span>
                                </Space>
                            }
                            className="shadow-sm"
                            styles={{ body: { padding: '20px' } }}
                            style={{
                                marginTop: '16px',
                                borderRadius: '12px',
                                background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                border: isDarkMode ? '1px solid #303030' : 'none'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <div>
                                    <Text strong style={{ fontSize: '16px' }}>{sessionDetail.booking.bookingCode}</Text>
                                    <div><Text type="secondary" style={{ fontSize: '12px' }}>Mã đặt chỗ</Text></div>
                                </div>
                                <Tag color={sessionDetail.booking.status === 'Completed' ? 'green' : 'blue'} style={{ margin: 0, fontWeight: 600 }}>
                                    {sessionDetail.booking.status}
                                </Tag>
                            </div>

                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Phí đặt chỗ">
                                    <Text strong>{formatCurrency(sessionDetail.booking.bookingFee)}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Khoảng cách">
                                    <Text strong>{sessionDetail.booking.distanceKm?.toFixed(2) ?? '0.00'} km</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Thời gian bắt đầu">
                                    {formatDateTime(sessionDetail.booking.startTime)}
                                </Descriptions.Item>
                                <Descriptions.Item label="Hết hạn">
                                    {formatDateTime(sessionDetail.booking.expiryTime)}
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    )}
                </Col>
            </Row>
        </div>
    )
}
