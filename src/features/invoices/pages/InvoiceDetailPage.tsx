import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spin, Card, Tag, Button, Typography, Row, Col, Space, Divider, message, Avatar } from 'antd';
import { useAppSelector } from '@/redux/hooks';
import {
    ArrowLeftOutlined,
    PrinterOutlined,
    CopyOutlined,
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    ThunderboltOutlined,
    EnvironmentOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    CreditCardOutlined,
    InfoCircleOutlined,
    BookOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getInvoiceById } from '../services/invoice.services';
import type { InvoiceDetailResponse } from '../types/invoices';

const { Title, Text } = Typography;

export default function InvoiceDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [invoice, setInvoice] = useState<InvoiceDetailResponse | null>(null);
    const [loading, setLoading] = useState(false);

    const loadInvoiceDetail = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const res = await getInvoiceById(id);
            if (res.success && res.data) {
                setInvoice(res.data);
            } else {
                message.error(res.message || 'Lỗi khi tải thông tin chi tiết hóa đơn');
            }
        } catch (error) {
            console.error('Failed to load invoice detail:', error);
            message.error('Không thể kết nối đến máy chủ');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInvoiceDetail();
    }, [id]);

    const handleCopyId = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text);
            message.success(`Đã sao chép ${label}`);
        } catch (error) {
            message.error('Không thể sao chép');
        }
    };

    const formatCurrency = (amount: number, currency: string = 'VND') => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: currency === 'VND' ? 'VND' : currency
        }).format(amount);
    };

    const formatDateTime = (dateString: string) => {
        if (!dateString) return '—';
        return dayjs(dateString).format('DD/MM/YYYY HH:mm:ss');
    };

    const getStatusConfig = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'PAID':
                return {
                    color: 'green',
                    text: 'ĐÃ THANH TOÁN',
                    icon: <CheckCircleOutlined />,
                    themeColor: '#52c41a'
                };
            case 'UNPAID':
            case 'PENDING':
                return {
                    color: 'orange',
                    text: 'CHỜ THANH TOÁN',
                    icon: <ClockCircleOutlined />,
                    themeColor: '#fa8c16'
                };
            case 'CANCELLED':
            case 'CANCELED':
                return {
                    color: 'red',
                    text: 'ĐÃ HỦY',
                    icon: <CloseCircleOutlined />,
                    themeColor: '#f5222d'
                };
            default:
                return {
                    color: 'blue',
                    text: status || 'CHƯA RÕ',
                    icon: <InfoCircleOutlined />,
                    themeColor: '#1890ff'
                };
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading && !invoice) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <Spin size="large" tip="Đang tải chi tiết hóa đơn..." />
            </div>
        );
    }

    if (!invoice) {
        return (
            <div style={{ padding: '24px', textAlign: 'center' }}>
                <Text type="danger">Không thể tìm thấy thông tin hóa đơn hoặc hóa đơn không tồn tại.</Text>
                <div style={{ marginTop: '16px' }}>
                    <Button onClick={() => navigate('/invoices')} icon={<ArrowLeftOutlined />}>
                        Quay lại danh sách
                    </Button>
                </div>
            </div>
        );
    }

    const statusInfo = getStatusConfig(invoice.invoiceStatus);

    return (
        <div style={{ padding: '0px' }}>
            {/* Style override specifically for printing */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #printable-receipt-card, #printable-receipt-card * {
                        visibility: visible;
                    }
                    #printable-receipt-card {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100% !important;
                        border: none !important;
                        box-shadow: none !important;
                        background: #fff !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

            {/* Header Block */}
            <div className="no-print" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <Space>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/invoices')}
                        type="text"
                        size="large"
                    />
                    <div>
                        <Title level={3} style={{ margin: 0 }}>Chi tiết hóa đơn</Title>
                        <Text type="secondary" style={{ fontSize: '13px' }}>
                            Mã hóa đơn: {invoice.invoiceId}
                            <Button
                                size="small"
                                type="text"
                                icon={<CopyOutlined style={{ fontSize: '11px' }} />}
                                onClick={() => handleCopyId(invoice.invoiceId, 'Mã hóa đơn')}
                            />
                        </Text>
                    </div>
                </Space>
                <Space>
                    <Tag color={statusInfo.color} style={{ fontSize: '14px', padding: '6px 16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {statusInfo.icon}
                        {statusInfo.text}
                    </Tag>
                    <Button
                        type="primary"
                        icon={<PrinterOutlined />}
                        onClick={handlePrint}
                        style={{ backgroundColor: '#2563EB', borderColor: '#2563EB' }}
                    >
                        In hóa đơn
                    </Button>
                </Space>
            </div>

            <Row gutter={[24, 24]}>
                {/* LEFT COLUMN: Receipt Preview (Hóa đơn điện tử) & Payment Details */}
                <Col xs={24} lg={10}>
                    {/* Receipt Card */}
                    <Card
                        id="printable-receipt-card"
                        bordered={true}
                        style={{
                            borderRadius: '16px',
                            boxShadow: isDarkMode ? '0 10px 25px rgba(0,0,0,0.3)' : '0 10px 25px rgba(0,0,0,0.05)',
                            background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                            border: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0',
                            borderTop: `6px solid ${statusInfo.themeColor}`,
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Receipt Inner Container */}
                        <div style={{ padding: '8px 4px' }}>
                            {/* Watermark/Ribbon for Status in Print Mode */}
                            <div style={{
                                textAlign: 'center',
                                marginBottom: '20px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: isDarkMode ? '#3b82f6' : '#2563EB', fontWeight: 800, fontSize: '20px' }}>
                                    EV CHARGING SYSTEM
                                </div>
                                <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '4px' }}>
                                    Dịch vụ sạc xe điện thông minh 24/7
                                </Text>
                                <Title level={4} style={{ margin: '16px 0 4px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Hóa đơn dịch vụ
                                </Title>
                                <Text style={{ fontFamily: 'monospace', fontSize: '13px' }} type="secondary">
                                    Số: {invoice.invoiceNumber || `INV-${invoice.invoiceId.substring(0, 8).toUpperCase()}`}
                                </Text>
                            </div>

                            <Divider dashed style={{ margin: '16px 0' }} />

                            {/* Customer & General Metadata */}
                            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Text type="secondary">Khách hàng:</Text>
                                    <Text strong>{invoice.user?.fullName}</Text>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Text type="secondary">Số điện thoại:</Text>
                                    <Text>{invoice.user?.phone || 'N/A'}</Text>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Text type="secondary">Thời gian lập:</Text>
                                    <Text>{formatDateTime(invoice.invoiceCreatedAt)}</Text>
                                </div>
                                {invoice.paidAt && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Text type="secondary">Thời gian thanh toán:</Text>
                                        <Text style={{ color: isDarkMode ? '#34d399' : '#059669' }} strong>{formatDateTime(invoice.paidAt)}</Text>
                                    </div>
                                )}
                            </div>

                            <Divider dashed style={{ margin: '16px 0' }} />

                            {/* Fee Breakdowns */}
                            <div style={{ margin: '16px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 600 }}>
                                    <Text>Chi tiết dịch vụ</Text>
                                    <Text>Thành tiền</Text>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                                    {/* Line Item: Charging session */}
                                    {invoice.chargingSession && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <Text style={{ fontSize: '13px' }} strong>Sạc năng lượng</Text>
                                                <Text type="secondary" style={{ fontSize: '11px' }}>
                                                    {invoice.chargingSession.energyKwh?.toFixed(3) || 0} kWh × {formatCurrency(invoice.chargingSession.chargerPricePerKwh || 0, invoice.currency)}
                                                </Text>
                                            </div>
                                            <Text style={{ fontSize: '13px' }}>
                                                {formatCurrency(invoice.chargingSession.sessionCost || 0, invoice.currency)}
                                            </Text>
                                        </div>
                                    )}

                                    {/* Line Item: Booking fee */}
                                    {invoice.booking && invoice.booking.bookingFee > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <Text style={{ fontSize: '13px' }} strong>Phí đặt chỗ trước</Text>
                                                <Text type="secondary" style={{ fontSize: '11px' }}>
                                                    Mã đặt: {invoice.booking.bookingCode}
                                                </Text>
                                            </div>
                                            <Text style={{ fontSize: '13px' }}>
                                                {formatCurrency(invoice.booking.bookingFee, invoice.currency)}
                                            </Text>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Divider dashed style={{ margin: '20px 0' }} />

                            {/* Total Amount Box */}
                            <div style={{
                                padding: '16px',
                                background: isDarkMode ? '#141414' : '#F8FAFC',
                                borderRadius: '12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <Title level={5} style={{ margin: 0, color: isDarkMode ? '#e2e8f0' : '#334155' }}>TỔNG CỘNG:</Title>
                                <Title level={3} style={{ margin: 0, color: statusInfo.themeColor }}>
                                    {formatCurrency(invoice.totalAmount, invoice.currency)}
                                </Title>
                            </div>

                            {/* Footer Greeting */}
                            <div style={{ textAlign: 'center', marginTop: '24px' }}>
                                <Text type="secondary" style={{ fontSize: '12px', fontStyle: 'italic' }}>
                                    Hóa đơn được cung cấp bởi EV Charging System.
                                </Text>
                            </div>
                        </div>
                    </Card>

                    {/* Payment Transaction Details Card */}
                    {invoice.payment.paymentStatus === 'SUCCESS' && (
                        <Card
                            className="no-print"
                            title={
                                <Space>
                                    <CreditCardOutlined style={{ color: isDarkMode ? '#3b82f6' : '#2563EB' }} />
                                    <span style={{ fontWeight: 600 }}>Thông tin thanh toán</span>
                                </Space>
                            }
                            style={{
                                marginTop: '24px',
                                borderRadius: '12px',
                                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.03)',
                                background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                border: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0'
                            }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Phương thức</Text>
                                        <Space align="center" style={{ marginTop: '2px' }}>
                                            <Text strong style={{ fontSize: '15px' }}>{invoice.payment.paymentMethod || 'Ví liên kết'}</Text>
                                            <Tag color={invoice.payment.paymentStatus?.toUpperCase() === 'SUCCESS' ? 'success' : 'error'} style={{ margin: 0, fontSize: '11px', borderRadius: '4px', fontWeight: 600 }}>
                                                {invoice.payment.paymentStatus?.toUpperCase() || 'SUCCESS'}
                                            </Tag>
                                        </Space>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Số tiền đã thanh toán</Text>
                                        <Text strong style={{ fontSize: '18px', color: isDarkMode ? '#4ade80' : '#16A34A' }}>
                                            {formatCurrency(invoice.payment.amount, invoice.payment.currency)}
                                        </Text>
                                    </div>
                                </div>

                                <Divider style={{ margin: '8px 0' }} />

                                <Row gutter={[16, 12]}>
                                    <Col span={12}>
                                        <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>MÃ GIAO DỊCH</Text>
                                        <Space size={4}>
                                            <Text code style={{ fontSize: '11px' }}>{invoice.payment.transactionId}</Text>
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<CopyOutlined style={{ fontSize: '10px' }} />}
                                                onClick={() => handleCopyId(invoice.payment.transactionId, 'Mã giao dịch')}
                                            />
                                        </Space>
                                    </Col>
                                    {invoice.payment.providerTransactionId && (
                                        <Col span={12}>
                                            <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>MÃ GD ĐỐI TÁC</Text>
                                            <Space size={4}>
                                                <Text code style={{ fontSize: '11px' }}>{invoice.payment.providerTransactionId}</Text>
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    icon={<CopyOutlined style={{ fontSize: '10px' }} />}
                                                    onClick={() => handleCopyId(invoice.payment.providerTransactionId, 'Mã giao dịch đối tác')}
                                                />
                                            </Space>
                                        </Col>
                                    )}
                                    <Col span={12}>
                                        <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>THỜI GIAN</Text>
                                        <Text style={{ fontSize: '13px' }}>{formatDateTime(invoice.payment.transactionDate)}</Text>
                                    </Col>
                                    {invoice.payment.description && (
                                        <Col span={24}>
                                            <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>NỘI DUNG</Text>
                                            <Text type="secondary" style={{ fontSize: '12px', fontStyle: 'italic' }}>{invoice.payment.description}</Text>
                                        </Col>
                                    )}
                                </Row>
                            </div>
                        </Card>
                    )}
                </Col>

                {/* RIGHT COLUMN: Charging Session, User Account & Booking Details */}
                <Col xs={24} lg={14} className="no-print">
                    <Space direction="vertical" size={24} style={{ width: '100%' }}>

                        {/* Charging Session Information Card */}
                        {invoice.chargingSession && (
                            <Card
                                title={
                                    <Space>
                                        <ThunderboltOutlined style={{ color: isDarkMode ? '#3b82f6' : '#2563EB' }} />
                                        <span style={{ fontWeight: 600 }}>Chi tiết phiên sạc</span>
                                    </Space>
                                }
                                style={{
                                    borderRadius: '12px',
                                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.03)',
                                    background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                    border: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0'
                                }}
                                extra={
                                    <Button
                                        type="link"
                                        onClick={() => navigate(`/sessions/view/${invoice.chargingSession.sessionId}`)}
                                        style={{ padding: 0 }}
                                    >
                                        Chi tiết phiên sạc
                                    </Button>
                                }
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Station Banner */}
                                    <div style={{
                                        padding: '16px',
                                        background: isDarkMode ? 'linear-gradient(135deg, #14321a 0%, #0c2413 100%)' : 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        gap: '12px',
                                        alignItems: 'center',
                                        border: isDarkMode ? '1px solid #1b4d22' : '1px solid #BBF7D0'
                                    }}>
                                        <EnvironmentOutlined style={{ fontSize: '22px', color: isDarkMode ? '#4ade80' : '#16A34A' }} />
                                        <div style={{ flex: 1 }}>
                                            <Text strong style={{ fontSize: '15px', color: isDarkMode ? '#dcfce7' : '#14532D', display: 'block' }}>
                                                {invoice.chargingSession.station?.stationName || 'N/A'}
                                            </Text>
                                            <Text type="secondary" style={{ fontSize: '12px', color: isDarkMode ? '#86efac' : '#166534', display: 'block', marginTop: '2px' }}>
                                                {invoice.chargingSession.station?.stationAddress || 'N/A'}
                                            </Text>
                                        </div>
                                    </div>

                                    {/* KPI Grid */}
                                    <Row gutter={[12, 12]}>
                                        <Col span={12} sm={6}>
                                            <div style={{
                                                background: isDarkMode ? 'rgba(30, 58, 138, 0.2)' : '#EFF6FF',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                border: isDarkMode ? '1px solid #1e3a8a' : '1px solid #DBEAFE',
                                                height: '100%'
                                            }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Năng lượng</Text>
                                                <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#60a5fa' : '#1E40AF', display: 'block', marginTop: '4px' }}>
                                                    {invoice.chargingSession.energyKwh?.toFixed(3) || 0} kWh
                                                </Text>
                                            </div>
                                        </Col>
                                        <Col span={12} sm={6}>
                                            <div style={{
                                                background: isDarkMode ? 'rgba(124, 45, 18, 0.2)' : '#FFF7ED',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                border: isDarkMode ? '1px solid #7c2d12' : '1px solid #FFEDD5',
                                                height: '100%'
                                            }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Thời lượng</Text>
                                                <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#fb923c' : '#C2410C', display: 'block', marginTop: '4px' }}>
                                                    {invoice.chargingSession.duration || '00:00:00'}
                                                </Text>
                                            </div>
                                        </Col>
                                        <Col span={12} sm={6}>
                                            <div style={{
                                                background: isDarkMode ? 'rgba(88, 28, 135, 0.2)' : '#F5F3FF',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                border: isDarkMode ? '1px solid #581c87' : '1px solid #EDE9FE',
                                                height: '100%'
                                            }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Công suất</Text>
                                                <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#c084fc' : '#6D28D9', display: 'block', marginTop: '4px' }}>
                                                    {(invoice.chargingSession.chargerMaxPowerW / 1000).toFixed(1)} kW
                                                </Text>
                                            </div>
                                        </Col>
                                        <Col span={12} sm={6}>
                                            <div style={{
                                                background: isDarkMode ? 'rgba(20, 83, 45, 0.2)' : '#F0FDF4',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                border: isDarkMode ? '1px solid #14532d' : '1px solid #DCFCE7',
                                                height: '100%'
                                            }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Đơn giá sạc</Text>
                                                <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#4ade80' : '#15803D', display: 'block', marginTop: '4px' }}>
                                                    {formatCurrency(invoice.chargingSession.chargerPricePerKwh || 0, invoice.currency)}/kWh
                                                </Text>
                                            </div>
                                        </Col>
                                    </Row>

                                    {/* Timeline & Metadata */}
                                    <div style={{
                                        padding: '16px',
                                        background: isDarkMode ? '#141414' : '#F8FAFC',
                                        borderRadius: '12px',
                                        border: isDarkMode ? '1px solid #303030' : '1px solid #F1F5F9',
                                        marginTop: '4px'
                                    }}>
                                        {/* Dual Timeline row */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                            <div>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', fontWeight: 600 }}>BẮT ĐẦU SẠC</Text>
                                                <Text strong style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#334155' }}>
                                                    {formatDateTime(invoice.chargingSession.startAt)}
                                                </Text>
                                            </div>
                                            <div style={{
                                                flex: 1,
                                                height: '2px',
                                                borderTop: isDarkMode ? '2px dashed #303030' : '2px dashed #E2E8F0',
                                                margin: '0 16px',
                                                position: 'relative',
                                                top: '2px'
                                            }} />
                                            <div style={{ textAlign: 'right' }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', fontWeight: 600 }}>KẾT THÚC SẠC</Text>
                                                <Text strong style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#334155' }}>
                                                    {formatDateTime(invoice.chargingSession.endAt)}
                                                </Text>
                                            </div>
                                        </div>

                                        <Divider style={{ margin: '12px 0' }} />

                                        {/* Meta fields */}
                                        <Row gutter={[16, 12]}>
                                            <Col span={12}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>THIẾT BỊ SẠC</Text>
                                                <Text strong style={{ fontSize: '13px' }}>{invoice.chargingSession.chargerDisplayName || 'Trụ sạc'}</Text>
                                                <div style={{ fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#64748B' }}>Mã: {invoice.chargingSession.chargerCode}</div>
                                            </Col>
                                            <Col span={12}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>MÃ PHIÊN SẠC</Text>
                                                <Space size={4}>
                                                    <Text style={{ fontFamily: 'monospace', fontSize: '12px' }}>{invoice.chargingSession.sessionId}</Text>
                                                    <Button
                                                        size="small"
                                                        type="text"
                                                        icon={<CopyOutlined style={{ fontSize: '10px' }} />}
                                                        onClick={() => handleCopyId(invoice.chargingSession.sessionId, 'Mã phiên sạc')}
                                                    />
                                                </Space>
                                            </Col>
                                        </Row>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* Customer Information Card */}
                        <Card
                            title={
                                <Space>
                                    <UserOutlined style={{ color: isDarkMode ? '#3b82f6' : '#2563EB' }} />
                                    <span style={{ fontWeight: 600 }}>Thông tin khách hàng</span>
                                </Space>
                            }
                            style={{
                                borderRadius: '12px',
                                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.03)',
                                background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                border: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                <Avatar
                                    size={48}
                                    icon={<UserOutlined />}
                                    style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' }}
                                />
                                <div>
                                    <Title level={5} style={{ margin: 0 }}>{invoice.user?.fullName}</Title>
                                    <Space size={4} style={{ marginTop: '4px' }}>
                                        <Tag color={invoice.user?.isActive ? 'success' : 'error'}>
                                            {invoice.user?.isActive ? 'Hoạt động' : 'Khóa'}
                                        </Tag>
                                        <Tag color={invoice.user?.isVerified ? 'blue' : 'default'}>
                                            {invoice.user?.isVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                                        </Tag>
                                    </Space>
                                </div>
                            </div>

                            <Divider style={{ margin: '12px 0' }} />

                            <Row gutter={[16, 12]}>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Email liên lạc</Text>
                                    <Space>
                                        <MailOutlined style={{ color: isDarkMode ? '#bfbfbf' : '#8c8c8c' }} />
                                        <Text>{invoice.user?.email || 'Chưa cung cấp'}</Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Số điện thoại</Text>
                                    <Space>
                                        <PhoneOutlined style={{ color: isDarkMode ? '#bfbfbf' : '#8c8c8c' }} />
                                        <Text>{invoice.user?.phone || 'Chưa cung cấp'}</Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>ID tài khoản</Text>
                                    <Text code style={{ fontSize: '11px' }}>{invoice.user?.userId}</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Dòng xe đăng ký</Text>
                                    <Text>{invoice.user?.vehicleModelId ? `Mã: ${invoice.user.vehicleModelId}` : '—'}</Text>
                                </Col>
                            </Row>
                        </Card>

                        {/* Booking Details Card */}
                        {invoice.booking && (
                            <Card
                                title={
                                    <Space>
                                        <BookOutlined style={{ color: isDarkMode ? '#3b82f6' : '#2563EB' }} />
                                        <span style={{ fontWeight: 600 }}>Thông tin đặt chỗ trước</span>
                                    </Space>
                                }
                                style={{
                                    borderRadius: '12px',
                                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.03)',
                                    background: isDarkMode ? '#1f1f1f' : '#FFFFFF',
                                    border: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0'
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Mã đặt chỗ</Text>
                                            <Space align="center" style={{ marginTop: '2px' }}>
                                                <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#60a5fa' : '#1E40AF' }}>{invoice.booking.bookingCode}</Text>
                                                <Tag color={invoice.booking.bookingStatus === 'Completed' ? 'success' : 'processing'} style={{ margin: 0, fontSize: '11px', borderRadius: '4px', fontWeight: 600 }}>
                                                    {invoice.booking.bookingStatus?.toUpperCase() || 'COMPLETED'}
                                                </Tag>
                                            </Space>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>Phí giữ chỗ</Text>
                                            <Text strong style={{ fontSize: '16px', color: isDarkMode ? '#38bdf8' : '#0284C7' }}>
                                                {formatCurrency(invoice.booking.bookingFee, invoice.currency)}
                                            </Text>
                                        </div>
                                    </div>

                                    <Divider style={{ margin: '8px 0' }} />

                                    <div style={{
                                        padding: '12px',
                                        background: isDarkMode ? '#141414' : '#F8FAFC',
                                        borderRadius: '8px',
                                        border: isDarkMode ? '1px solid #303030' : '1px solid #F1F5F9'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', fontWeight: 600 }}>GIỮ CHỖ TỪ</Text>
                                                <Text strong style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#334155' }}>
                                                    {formatDateTime(invoice.booking.startTime)}
                                                </Text>
                                            </div>
                                            <div style={{
                                                flex: 1,
                                                height: '2px',
                                                borderTop: isDarkMode ? '2px dashed #303030' : '2px dashed #E2E8F0',
                                                margin: '0 12px',
                                                position: 'relative',
                                                top: '2px'
                                            }} />
                                            <div style={{ textAlign: 'right' }}>
                                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', fontWeight: 600 }}>HẾT HẠN</Text>
                                                <Text strong style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#334155' }}>
                                                    {formatDateTime(invoice.booking.expiryTime)}
                                                </Text>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ fontSize: '12px' }}>
                                        <Text type="secondary">Thời gian đặt chỗ: </Text>
                                        <Text>{formatDateTime(invoice.booking.bookingCreatedAt)}</Text>
                                    </div>
                                </div>
                            </Card>
                        )}
                    </Space>
                </Col>
            </Row>
        </div>
    );
}
