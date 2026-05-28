import { Modal, Space, Tag, Typography, Button } from 'antd';
import { GlobalOutlined, UserOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import type { Notification } from '@/features/notifications/types/notification';
import { useAppSelector } from '@/redux/hooks';

const { Title, Text, Paragraph } = Typography;

interface NotificationDetailModalProps {
    notification: Notification | null;
    open: boolean;
    onClose: () => void;
}

const NotificationDetailModal: React.FC<NotificationDetailModalProps> = ({
    notification,
    open,
    onClose,
}) => {
    const { isDarkMode } = useAppSelector((state) => state.theme);

    if (!notification) return null;

    const isSystem = notification.type === 'SYSTEM';

    return (
        <Modal
            title={
                <Space>
                    <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: '8px',
                        background: isSystem
                            ? (isDarkMode ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF')
                            : (isDarkMode ? 'rgba(16, 185, 129, 0.15)' : '#F6FFED'),
                        color: isSystem
                            ? (isDarkMode ? '#3b82f6' : '#2563EB')
                            : (isDarkMode ? '#10b981' : '#059669'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                    }}>
                        {isSystem ? <GlobalOutlined /> : <UserOutlined />}
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '15px' }}>Chi tiết thông báo</span>
                </Space>
            }
            open={open}
            onCancel={onClose}
            footer={[
                <Button key="close" type="primary" onClick={onClose} style={{ borderRadius: '6px' }}>
                    Đóng
                </Button>
            ]}
            width={550}
            destroyOnClose
        >
            <Space direction="vertical" size="middle" style={{ width: '100%', marginTop: 12 }}>
                <div>
                    <Title level={4} style={{ marginBottom: 8, fontSize: '18px' }}>{notification.title}</Title>
                    <Tag color={isSystem ? 'blue' : 'green'} style={{ borderRadius: '4px' }}>
                        {notification.type}
                    </Tag>
                    {notification.isSent ? (
                        <Tag color="success" style={{ marginLeft: 4, borderRadius: '4px' }}>Đã gửi</Tag>
                    ) : (
                        <Tag color="warning" style={{ marginLeft: 4, borderRadius: '4px' }}>Chưa gửi</Tag>
                    )}
                </div>

                <div style={{
                    padding: '16px',
                    background: isDarkMode ? '#141414' : '#F8FAFC',
                    borderRadius: 8,
                    border: isDarkMode ? '1px solid #303030' : '1px solid #E2E8F0'
                }}>
                    <Text strong style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#64748B' }}>Nội dung</Text>
                    <Paragraph style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5 }}>
                        {notification.body}
                    </Paragraph>
                </div>

                <div style={{
                    padding: '16px',
                    background: isDarkMode ? '#1f1f1f' : '#F1F5F9',
                    borderRadius: 8,
                }}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Text style={{ fontSize: 13, color: '#64748B' }}>Người nhận</Text>
                                <div style={{ textAlign: 'right', maxWidth: '70%' }}>
                                    {notification.userId && notification.userId !== '00000000-0000-0000-0000-000000000000' ? (
                                        <Tag color="blue" icon={<UserOutlined />} style={{ margin: 0, borderRadius: '4px' }}>
                                            {notification.userName || `User ID: ${notification.userId}`}
                                        </Tag>
                                    ) : notification.userIds && notification.userIds.length > 0 ? (
                                        <Space direction="vertical" align="end" size={4}>
                                            <Tag color="purple" icon={<TeamOutlined />} style={{ margin: 0, borderRadius: '4px' }}>
                                                Nhóm ({notification.userIds.length} user)
                                            </Tag>
                                        </Space>
                                    ) : (
                                        <Tag color="cyan" icon={<GlobalOutlined />} style={{ margin: 0, borderRadius: '4px' }}>
                                            Toàn bộ hệ thống
                                        </Tag>
                                    )}
                                </div>
                            </div>
                            {notification.userIds && notification.userIds.length > 0 && (
                                <div style={{
                                    marginTop: 4,
                                    padding: '8px',
                                    background: isDarkMode ? '#141414' : '#fff',
                                    borderRadius: '6px',
                                    border: isDarkMode ? '1px dashed #303030' : '1px dashed #cbd5e1',
                                    maxHeight: '100px',
                                    overflowY: 'auto'
                                }}>
                                    <Text style={{ fontSize: '11px', color: '#64748B', display: 'block', marginBottom: 4 }}>
                                        Mã danh sách user:
                                    </Text>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                        {notification.userIds.map((uid) => (
                                            <Tag key={uid} style={{ fontSize: '10px', margin: 0 }}>
                                                {uid.slice(0, 8)}...
                                            </Tag>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        {notification.scheduledAt && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontSize: 13, color: '#64748B' }}>Thời gian gửi</Text>
                                <Text style={{ fontSize: '13px' }}>
                                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                                    {new Date(notification.scheduledAt).toLocaleString('vi-VN')}
                                </Text>
                            </div>
                        )}
                        {notification.sentCount !== undefined && notification.sentCount > 0 && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ fontSize: 13, color: '#64748B' }}>Quy mô gửi</Text>
                                    <Text strong style={{ fontSize: '13px' }}>{notification.sentCount.toLocaleString()} người nhận</Text>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ fontSize: 13, color: '#64748B' }}>Số lượt đọc</Text>
                                    <Text strong style={{ fontSize: '13px', color: '#10b981' }}>
                                        {notification.readCount?.toLocaleString() || 0} lượt ({notification.readRatio?.toFixed(2)}%)
                                    </Text>
                                </div>
                            </>
                        )}
                        {notification.userId && notification.userId !== '00000000-0000-0000-0000-000000000000' && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ fontSize: 13, color: '#64748B' }}>Trạng thái đọc</Text>
                                    <Tag color={notification.isRead ? 'success' : 'processing'} style={{ borderRadius: '4px', margin: 0 }}>
                                        {notification.isRead ? 'Đã đọc' : 'Chưa đọc'}
                                    </Tag>
                                </div>
                                {notification.isRead && notification.readAt && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 13, color: '#64748B' }}>Đọc lúc</Text>
                                        <Text style={{ fontSize: '13px' }}>
                                            {new Date(notification.readAt).toLocaleString('vi-VN')}
                                        </Text>
                                    </div>
                                )}
                            </>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, color: '#64748B' }}>Tạo lúc</Text>
                            <Text style={{ fontSize: '13px' }}>{new Date(notification.createdAt).toLocaleString('vi-VN')}</Text>
                        </div>
                    </Space>
                </div>
            </Space>
        </Modal>
    );
};

export default NotificationDetailModal;
