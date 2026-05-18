import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { getChargingSessionById } from '../services/chargingSessions.services';
import { getInvoiceById } from '@/features/invoices/services/invoice.services';
import type { InvoiceDetail } from '@/features/invoices/types/invoices';
import type { SessionDetail } from '@/features/chargingSessions/types/chargingSessions';
import { CHARGING_SESSION_STATUS_MAP } from '../types/chargingSessions';
import { Spin, Card, Tag, Button, Typography, Row, Col, Space, Modal, Table, Divider, message } from 'antd';
import { getUserById } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import { ArrowLeftOutlined, FileTextOutlined, HistoryOutlined, ThunderboltOutlined, UserOutlined, MailOutlined, PhoneOutlined, CopyOutlined, NotificationOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function ChargingSessionDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [sessionDetail, setSessionDetail] = useState<SessionDetail | null>(null);
    const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
    const [loading, setLoading] = useState(false);

    // Invoice State
    const [invoiceLoading, setInvoiceLoading] = useState(false);
    const [invoiceDetail, setInvoiceDetail] = useState<InvoiceDetail | null>(null);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);


    const handleCopyId = async (id: string) => {
        try {
            await navigator.clipboard.writeText(id);
            message.success('Đã sao chép ID');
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
                    // Fetch User Details after session is loaded
                    loadUserDetail(res.data.userId);
                }
            } catch (error) {
                console.error('Failed to load session detail', error);
            } finally {
                setLoading(false);
            }
        }
    }
    const loadUserDetail = async (userId: string) => {
        try {
            const res = await getUserById(userId);
            if (res.success) {
                setUserDetail(res.data);
            }
        } catch (error) {
            console.error('Failed to load user detail', error);
        }
    }

    const loadInvoiceDetail = async (invoiceId: string) => {
        setInvoiceLoading(true);
        try {
            const res = await getInvoiceById(invoiceId);
            if (res.success) {
                setInvoiceDetail(res.data);
                setIsInvoiceModalOpen(true);
            }
        } catch (error) {
            console.error('Failed to load invoice', error);
        } finally {
            setInvoiceLoading(false);
        }
    }

    useEffect(() => {
        loadSessionDetail();
    }, [id])

    const getStatusTag = (state: string) => {
        const config = CHARGING_SESSION_STATUS_MAP[state as keyof typeof CHARGING_SESSION_STATUS_MAP] || { text: state, color: 'default' };
        return <Tag color={config.color} style={{ fontSize: '14px', padding: '4px 12px' }}>{config.text}</Tag>;
    };

    if (loading && !sessionDetail) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Spin size="large" tip="Đang tải chi tiết phiên sạc..." />
            </div>
        );
    }

    if (!sessionDetail) return null;

    return (
        <div style={{ padding: '0px' }}>
            {/* Header Area */}
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Space size="middle">
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/sessions')}
                        type="text"
                    />
                    <Title level={3} style={{ margin: 0 }}>Chi tiết phiên sạc</Title>

                </Space>
                <Space>
                    {sessionDetail.state === 'BILLED' && sessionDetail.invoiceId && (
                        <Button
                            type="primary"
                            icon={<FileTextOutlined />}
                            onClick={() => loadInvoiceDetail(sessionDetail.invoiceId)}
                            loading={invoiceLoading}
                        >
                            Xem hóa đơn
                        </Button>
                    )}
                </Space>
            </div>

            <Row gutter={[24, 24]}>
                {/* Main Stats Column */}
                <Col span={24} lg={16}>
                    <Card
                        title={<Space>
                            <Text >Mã phiên sạc: #{sessionDetail.id}</Text>
                            <Button icon={<CopyOutlined />} onClick={() => handleCopyId(sessionDetail.id)} type="text" size="small" />
                        </Space>}
                        styles={{ body: { padding: '24px' } }}
                        className="shadow-sm"
                    >
                        <Row gutter={[32, 32]}>

                            <Col span={12}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <Text type="secondary" style={{ fontSize: '13px' }}>Trạng thái</Text>
                                    <div>{getStatusTag(sessionDetail.state)}</div>
                                </div>
                            </Col>
                            <Col span={12}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <Text type="secondary" style={{ fontSize: '13px' }}>Thiết bị sạc</Text>
                                    <Text strong style={{ fontSize: '16px' }}>{sessionDetail.displayName}</Text>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px', fontFamily: 'monospace' }}>ID: {sessionDetail.chargerId}</Text>
                                        <Button icon={<CopyOutlined />} onClick={() => handleCopyId(sessionDetail.chargerId)} type="text" size="small" />
                                    </div>
                                </div>
                            </Col>
                            <Col span={12}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px', background: '#f6ffed', borderRadius: '8px', border: '1px solid #b7eb8f' }}>
                                    <Text type="secondary" style={{ color: '#52c41a' }}>Tổng điện năng</Text>
                                    <Text strong style={{ color: '#52c41a', fontSize: '24px' }}>
                                        {sessionDetail.energyKwh.toFixed(3)} <span style={{ fontSize: '14px' }}>kWh</span>
                                    </Text>
                                </div>
                            </Col>
                            <Col span={12}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px', background: '#e6f4ff', borderRadius: '8px', border: '1px solid #91caff' }}>
                                    <Text type="secondary" style={{ color: '#1677ff' }}>Tổng chi phí</Text>
                                    <Text strong style={{ color: '#1677ff', fontSize: '24px' }}>
                                        {sessionDetail.cost.toLocaleString('vi-VN')} <span style={{ fontSize: '14px' }}>VNĐ</span>
                                    </Text>
                                </div>
                            </Col>
                        </Row>

                        <Divider style={{ margin: '32px 0' }} />

                        <Row gutter={[24, 24]}>
                            <Col xs={24} sm={12}>
                                <Space direction="vertical" size={2}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Thời gian bắt đầu</Text>
                                    <Text strong>{new Date(sessionDetail.startAt).toLocaleString('vi-VN')}</Text>
                                </Space>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Space direction="vertical" size={2}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Thời gian kết thúc</Text>
                                    <Text strong>{sessionDetail.endAt ? new Date(sessionDetail.endAt).toLocaleString('vi-VN') : '-'}</Text>
                                </Space>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Space direction="vertical" size={2}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Ngày tạo hệ thống</Text>
                                    <Text>{new Date(sessionDetail.createdAt).toLocaleString('vi-VN')}</Text>
                                </Space>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Space direction="vertical" size={2}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Cập nhật lần cuối</Text>
                                    <Text>{new Date(sessionDetail.updatedAt).toLocaleString('vi-VN')}</Text>
                                </Space>
                            </Col>
                        </Row>
                    </Card>
                </Col>

                {/* User Info Column */}
                <Col span={24} lg={8}>
                    <Card
                        title={<Space><UserOutlined /> Khách hàng</Space>}
                        className="shadow-sm"
                        styles={{ body: { padding: '24px' } }}
                    >
                        <Space direction="vertical" size={16} style={{ width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: 'linear-gradient(135deg, #e6f4ff 0%, #bae0ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: '#1677ff' }}>
                                    <UserOutlined />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <Text strong style={{ fontSize: '18px' }}>{userDetail?.fullName || 'Đang tải...'}</Text>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px', fontFamily: 'monospace' }}>ID: {sessionDetail.userId}</Text>
                                        <Button
                                            size='small'
                                            icon={<CopyOutlined />}
                                            onClick={() => {
                                                handleCopyId(sessionDetail.userId);
                                            }}></Button>
                                    </div>
                                </div>
                            </div>

                            <Divider style={{ margin: '8px 0' }} />

                            <Space direction="vertical" size={12} style={{ width: '100%' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <MailOutlined style={{ color: '#8c8c8c' }} />
                                    <Text>{userDetail?.email || '-'}</Text>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <PhoneOutlined style={{ color: '#8c8c8c' }} />
                                    <Text>{userDetail?.phone || '-'}</Text>
                                </div>
                            </Space>

                            <div style={{ marginTop: '8px', padding: '16px', background: '#fff7e6', borderRadius: '12px', border: '1px solid #ffe7ba' }}>
                                <Space direction="vertical" size={4} style={{ width: '100%' }}>
                                    <Text type="secondary" style={{ fontSize: '12px', color: '#d46b08' }}>Định mức sạc tối đa</Text>
                                    <Title level={4} style={{ margin: 0, color: '#d46b08' }}>
                                        {sessionDetail.targetAmount?.toLocaleString('vi-VN') || 0} <span style={{ fontSize: '14px', fontWeight: 'normal' }}>{sessionDetail.currency || 'VNĐ'}</span>
                                    </Title>
                                </Space>
                            </div>
                        </Space>
                    </Card>

                    <Card
                        title={<Space><HistoryOutlined /> Trạng thái vận hành</Space>}
                        style={{ marginTop: '24px' }}
                        bordered={false}
                        className="shadow-sm"
                        styles={{ body: { padding: '24px' } }}
                    >
                        <ul style={{ paddingLeft: '18px', margin: 0, color: 'rgba(0,0,0,0.45)', fontSize: '13px' }}>
                            <li style={{ marginBottom: '8px' }}>Phiên sạc đã được hệ thống xác nhận hoàn tất.</li>
                            <li style={{ marginBottom: '8px' }}>Dữ liệu đo lường đã được đồng bộ với máy sạc.</li>
                            <li>Hóa đơn đã được khởi tạo tự động.</li>
                        </ul>
                    </Card>
                </Col>
            </Row>

            {/* Invoice Modal */}
            <Modal
                title={null}
                open={isInvoiceModalOpen}
                closable={false}
                onCancel={() => setIsInvoiceModalOpen(false)}
                footer={[
                    <Button key="close" size="large" onClick={() => setIsInvoiceModalOpen(false)} style={{ borderRadius: '8px' }}>
                        Đóng
                    </Button>
                ]}
                width={650}
                centered
                styles={{
                    body: {
                        padding: 0,
                    },
                    container: {
                        borderRadius: 16,
                        padding: 0,
                    },
                    footer: {
                        padding: '12px 24px',
                        margin: 0,
                        borderTop: '1px solid #d9d9d9'
                    }
                }}
            >
                {invoiceDetail && (
                    <div style={{ borderRadius: 16, overflow: 'hidden' }}>
                        {/* Modal Header */}
                        <div style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)', padding: '32px 24px', textAlign: 'center', }}>
                            <Title level={3} style={{ color: '#fff', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>Hóa đơn điện tử</Title>
                            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>Mã hóa đơn: {invoiceDetail.id}</Text>
                        </div>

                        <div style={{ padding: '32px 40px' }}>
                            <Row gutter={[24, 32]}>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text type="secondary" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Khách hàng</Text>
                                        <Text strong style={{ fontSize: '16px' }}>{invoiceDetail.user.fullName}</Text>
                                        <Text type="secondary" style={{ fontSize: '13px' }}>{invoiceDetail.user.phone}</Text>
                                    </Space>
                                </Col>
                                <Col span={12} style={{ textAlign: 'right' }}>
                                    <Space direction="vertical" size={2}>
                                        <Text type="secondary" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Ngày xuất</Text>
                                        <Text strong style={{ fontSize: '16px' }}>{new Date(invoiceDetail.createdAt).toLocaleDateString('vi-VN')}</Text>
                                    </Space>
                                </Col>
                            </Row>

                            <Divider style={{ margin: '24px 0' }} />

                            <div style={{ padding: '24px', background: '#f8f9fa', borderRadius: '12px', textAlign: 'center', marginBottom: '32px' }}>
                                <Text type="secondary" style={{ fontSize: '14px', marginBottom: '8px', display: 'block' }}>TỔNG TIỀN THANH TOÁN</Text>
                                <Title level={1} style={{ margin: 0, color: '#1d39c4' }}>
                                    {invoiceDetail.amount.toLocaleString('vi-VN')} <span style={{ fontSize: '18px' }}>{invoiceDetail.currency}</span>
                                </Title>
                            </div>

                            <Space direction="vertical" size={16} style={{ width: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text type="secondary">Mã phiên sạc</Text>
                                    <Text strong style={{ fontFamily: 'monospace' }}>{invoiceDetail.sessionId}</Text>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text type="secondary">Phương tiện</Text>
                                    <Text strong>{invoiceDetail.user.vehicleModelName || 'N/A'}</Text>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text type="secondary">Thời gian thanh toán</Text>
                                    {invoiceDetail.paidAt ? (
                                        <Text strong>{new Date(invoiceDetail.paidAt).toLocaleString('vi-VN')}</Text>
                                    ) : (
                                        <Tag color="orange">Chờ thanh toán</Tag>
                                    )}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text type="secondary">Trạng thái</Text>
                                    <Tag color={invoiceDetail.status === 'PAID' ? 'green' : 'blue'} style={{ padding: '2px 12px', borderRadius: '4px', fontWeight: 'bold' }}>
                                        {invoiceDetail.status === 'PAID' ? 'ĐÃ QUYẾT TOÁN' : 'ĐANG XỬ LÝ'}
                                    </Tag>
                                </div>
                            </Space>

                            <div style={{ marginTop: '40px', textAlign: 'center', borderTop: '1px dashed #d9d9d9', paddingTop: 12 }}>
                                <Text type="secondary" style={{ fontSize: '12px', fontStyle: 'italic' }}>Gửi thông báo tới người dùng tại đây.</Text>
                                <Button
                                    size='small'
                                    style={{
                                        marginLeft: '8px',
                                        border: 'none',
                                        boxShadow: 'none',
                                        padding: 0,
                                        fontSize: 12,
                                        color: '#1677ff'
                                    }}>
                                    Gửi thông báo
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}