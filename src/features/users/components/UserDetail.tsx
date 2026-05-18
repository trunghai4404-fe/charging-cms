import { Modal, Descriptions, Tag, Space, Typography, Badge, Divider, Button } from 'antd';
import {
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    CarOutlined,
    CalendarOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    EditOutlined,
    SafetyCertificateOutlined
} from '@ant-design/icons';
import type { UserDetail, UserRole } from '../types/user';

const { Text, Title } = Typography;

interface UserDetailModalProps {
    user: UserDetail | null;
    visible: boolean;
    onClose: () => void;
    onEdit: (user: UserDetail) => void;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({
    user,
    visible,
    onClose,
    onEdit,
}) => {
    const formatDate = (dateString?: string): string => {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleString('vi-VN');
    };

    const getRoleColor = (role: UserRole): string => {
        switch (role) {
            case 'ADMIN':
                return 'red';
            case 'OPERATOR':
                return 'blue';
            default:
                return 'green';
        }
    };

    if (!user) return null;

    return (
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 24,
                        flexShrink: 0,
                    }}>
                        {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <Title level={4} style={{ margin: 0, fontSize: 18 }}>{user.fullName}</Title>
                        <Space size="small" style={{ marginTop: 8 }}>
                            {user.roles.map((role) => (
                                <Tag
                                    key={role}
                                    color={getRoleColor(role)}
                                >
                                    {role}
                                </Tag>
                            ))}
                        </Space>
                    </div>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={
                <Button
                    type="primary"
                    icon={<EditOutlined />}
                    onClick={() => {
                        onEdit(user);
                        onClose();
                    }}
                >
                    Edit User
                </Button>
            }
            width={700}
        >
            <div style={{ padding: '8px 0' }}>
                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <SafetyCertificateOutlined style={{ color: '#2563EB' }} /> Account Status
                    </Title>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: '#F8FAFC',
                            borderRadius: 8,
                        }}>
                            <Text style={{ fontSize: 13, color: '#6B7280', fontWeight: 500 }}>Account Status</Text>
                            <Badge
                                status={user.isActive ? 'success' : 'error'}
                                text={user.isActive ? 'Active' : 'Inactive'}
                            />
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: '#F8FAFC',
                            borderRadius: 8,
                        }}>
                            <Text style={{ fontSize: 13, color: '#6B7280', fontWeight: 500 }}>Verification Status</Text>
                            <Space>
                                {user.isVerified ? (
                                    <>
                                        <CheckCircleOutlined style={{ color: '#059669', fontSize: 18 }} />
                                        <Text style={{ fontSize: 14, fontWeight: 600, color: '#059669' }}>Verified</Text>
                                    </>
                                ) : (
                                    <>
                                        <CloseCircleOutlined style={{ color: '#9CA3AF', fontSize: 18 }} />
                                        <Text style={{ fontSize: 14, fontWeight: 600, color: '#9CA3AF' }}>Unverified</Text>
                                    </>
                                )}
                            </Space>
                        </div>
                    </Space>
                </div>

                <Divider />

                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <UserOutlined style={{ color: '#2563EB' }} /> Contact Information
                    </Title>
                    <Descriptions column={1} size="small">
                        <Descriptions.Item label="Full Name">{user.fullName}</Descriptions.Item>
                        <Descriptions.Item label="Email">
                            {user.email ? (
                                <Space>
                                    <MailOutlined />
                                    <Text>{user.email}</Text>
                                </Space>
                            ) : (
                                <Text type="secondary">Not provided</Text>
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                            {user.phone ? (
                                <Space>
                                    <PhoneOutlined />
                                    <Text>{user.phone}</Text>
                                </Space>
                            ) : (
                                <Text type="secondary">Not provided</Text>
                            )}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <Divider />

                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <CarOutlined style={{ color: '#2563EB' }} /> Vehicle Information
                    </Title>
                    <Descriptions column={1} size="small">
                        <Descriptions.Item label="Vehicle Model">
                            {user.vehicleModelName ? (
                                <Space>
                                    <CarOutlined />
                                    <Text>{user.vehicleModelName}</Text>
                                </Space>
                            ) : (
                                <Text type="secondary">No vehicle registered</Text>
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Vehicle ID">
                            <Text type="secondary">{user.vehicleModelId || 'N/A'}</Text>
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <Divider />

                <div>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <ClockCircleOutlined style={{ color: '#2563EB' }} /> Activity Timeline
                    </Title>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{
                            display: 'flex',
                            gap: 12,
                            padding: '12px 16px',
                            background: '#F1F5F9',
                            borderRadius: 8,
                            alignItems: 'center',
                        }}>
                            <CalendarOutlined style={{ color: '#2563EB', fontSize: 18, flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <Text style={{ fontSize: 12, color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>Account Created</Text>
                                <Text style={{ fontSize: 14, fontWeight: 500 }}>{formatDate(user.createdAt)}</Text>
                            </div>
                        </div>
                        <div style={{
                            display: 'flex',
                            gap: 12,
                            padding: '12px 16px',
                            background: '#F1F5F9',
                            borderRadius: 8,
                            alignItems: 'center',
                        }}>
                            <ClockCircleOutlined style={{ color: '#2563EB', fontSize: 18, flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <Text style={{ fontSize: 12, color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>Last Updated</Text>
                                <Text style={{ fontSize: 14, fontWeight: 500 }}>{formatDate(user.updatedAt)}</Text>
                            </div>
                        </div>
                        <div style={{
                            display: 'flex',
                            gap: 12,
                            padding: '12px 16px',
                            background: '#F1F5F9',
                            borderRadius: 8,
                            alignItems: 'center',
                        }}>
                            <ClockCircleOutlined style={{ color: '#059669', fontSize: 18, flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <Text style={{ fontSize: 12, color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>Last Login</Text>
                                <Text style={{ fontSize: 14, fontWeight: 500 }}>{formatDate(user.lastLoginAt)}</Text>
                            </div>
                        </div>
                    </Space>
                </div>
            </div>
        </Modal>
    );
};

export default UserDetailModal;
