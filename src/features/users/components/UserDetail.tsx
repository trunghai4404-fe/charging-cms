import { useState, useEffect } from 'react';
import { Modal, Descriptions, Tag, Space, Typography, Badge, Divider, Button, Avatar } from 'antd';
import {
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    CarOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    EditOutlined,
    SafetyCertificateOutlined
} from '@ant-design/icons';
import type { UserDetail, UserRole } from '../types/user';
import { useAppSelector } from '@/redux/hooks';
import { uploadVehicleImage, deleteVehicleImage } from '../services/user.services';
import { message } from 'antd';

const { Text, Title } = Typography;

interface UserDetailModalProps {
    user: UserDetail | null;
    visible: boolean;
    onClose: () => void;
    onEdit: (user: UserDetail) => void;
}

interface UserDetailModalProps {
    user: UserDetail | null;
    visible: boolean;
    onClose: () => void;
    onEdit: (user: UserDetail) => void;
    onRefresh?: () => void;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({
    user,
    visible,
    onClose,
    onEdit,
    onRefresh,
}) => {
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        setUserDetail(user);
    }, [user]);

    const handleVehicleImageUpload = async (file: File) => {
        if (!userDetail || !userDetail.vehicleModel) return;
        
        const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            message.error("Chỉ chấp nhận định dạng ảnh: png, jpg, jpeg, webp, gif.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            message.error("Kích thước ảnh tối đa là 5MB.");
            return;
        }

        setUploading(true);
        try {
            const res = await uploadVehicleImage(userDetail.vehicleModel.id, file);
            if (res.success && res.data) {
                message.success("Cập nhật ảnh xe thành công");
                setUserDetail(prev => prev ? {
                    ...prev,
                    vehicleModel: res.data
                } : null);
                if (onRefresh) onRefresh();
            } else {
                message.error(res.message || "Không thể cập nhật ảnh xe");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi tải ảnh xe lên");
        } finally {
            setUploading(false);
        }
    };

    const handleVehicleImageDelete = async () => {
        if (!userDetail || !userDetail.vehicleModel) return;
        setUploading(true);
        try {
            const res = await deleteVehicleImage(userDetail.vehicleModel.id);
            if (res.success && res.data) {
                message.success("Đã gỡ ảnh xe");
                setUserDetail(prev => prev ? {
                    ...prev,
                    vehicleModel: res.data
                } : null);
                if (onRefresh) onRefresh();
            } else {
                message.error(res.message || "Không thể gỡ ảnh xe");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi gỡ ảnh xe");
        } finally {
            setUploading(false);
        }
    };
    // const formatDate = (dateString?: string): string => {
    //     if (!dateString) return 'Never';
    //     return new Date(dateString).toLocaleString('vi-VN');
    // };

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

    if (!userDetail) return null;

    return (
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    {userDetail.avatarUrl ? (
                        <Avatar
                            src={userDetail.avatarUrl}
                            size={56}
                            style={{
                                flexShrink: 0,
                                border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                boxShadow: isDarkMode ? '0 2px 8px rgba(0, 0, 0, 0.4)' : 'none'
                            }}
                        />
                    ) : (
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
                            {userDetail.fullName.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <Title level={4} style={{ margin: 0, fontSize: 18 }}>{userDetail.fullName}</Title>
                        <Space size="small" style={{ marginTop: 8 }}>
                            {userDetail.roles.map((role) => (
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
                        onEdit(userDetail);
                    }}
                >
                    Chỉnh sửa
                </Button>
            }
            width={700}
        >
            <div style={{ padding: '8px 0' }}>
                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <SafetyCertificateOutlined style={{ color: '#2563EB' }} /> Trạng thái tài khoản
                    </Title>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: isDarkMode ? '#1e1e24' : '#F8FAFC',
                            borderRadius: 8,
                            border: isDarkMode ? '1px solid #2d2d34' : 'none'
                        }}>
                            <Text style={{ fontSize: 13, color: isDarkMode ? '#9CA3AF' : '#6B7280', fontWeight: 500 }}>Trạng thái tài khoản</Text>
                            <Badge
                                status={userDetail.isActive ? 'success' : 'error'}
                                text={userDetail.isActive ? 'Hoạt động' : 'Khóa'}
                            />
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: isDarkMode ? '#1e1e24' : '#F8FAFC',
                            borderRadius: 8,
                            border: isDarkMode ? '1px solid #2d2d34' : 'none'
                        }}>
                            <Text style={{ fontSize: 13, color: isDarkMode ? '#9CA3AF' : '#6B7280', fontWeight: 500 }}>Trạng thái xác minh</Text>
                            <Space>
                                {userDetail.isVerified ? (
                                    <>
                                        <CheckCircleOutlined style={{ color: isDarkMode ? '#34D399' : '#059669', fontSize: 18 }} />
                                        <Text style={{ fontSize: 14, fontWeight: 600, color: isDarkMode ? '#34D399' : '#059669' }}>Đã xác minh</Text>
                                    </>
                                ) : (
                                    <>
                                        <CloseCircleOutlined style={{ color: isDarkMode ? '#6B7280' : '#9CA3AF', fontSize: 18 }} />
                                        <Text style={{ fontSize: 14, fontWeight: 600, color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }}>Chưa xác minh</Text>
                                    </>
                                )}
                            </Space>
                        </div>
                    </Space>
                </div>

                <Divider />

                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <UserOutlined style={{ color: '#2563EB' }} /> Thông tin liên hệ
                    </Title>
                    <Descriptions column={1} size="small">
                        <Descriptions.Item label="Họ và tên">{userDetail.fullName}</Descriptions.Item>
                        <Descriptions.Item label="Email">
                            {userDetail.email ? (
                                <Space>
                                    <MailOutlined />
                                    <Text>{userDetail.email}</Text>
                                </Space>
                            ) : (
                                <Text type="secondary">Chưa cung cấp</Text>
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Số điện thoại">
                            {userDetail.phone ? (
                                <Space>
                                    <PhoneOutlined />
                                    <Text>{userDetail.phone}</Text>
                                </Space>
                            ) : (
                                <Text type="secondary">Chưa cung cấp</Text>
                            )}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <Divider />

                <div style={{ marginBottom: 16 }}>
                    <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <CarOutlined style={{ color: '#2563EB' }} /> Thông tin phương tiện
                    </Title>
                    {userDetail.vehicleModel ? (
                        <div style={{
                            display: 'flex',
                            gap: 16,
                            padding: '16px',
                            background: isDarkMode ? '#1e1e24' : '#F8FAFC',
                            borderRadius: 8,
                            border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                            alignItems: 'center',
                            flexWrap: 'wrap'
                        }}>
                            {userDetail.vehicleModel.imageUrl ? (
                                <div style={{
                                    width: 100,
                                    height: 100,
                                    background: isDarkMode ? '#141414' : '#fff',
                                    borderRadius: 6,
                                    border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 4,
                                    flexShrink: 0
                                }}>
                                    <img
                                        src={userDetail.vehicleModel.imageUrl}
                                        alt={userDetail.vehicleModel.modelName}
                                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                    />
                                </div>
                            ) : (
                                <div style={{
                                    width: 100,
                                    height: 100,
                                    background: isDarkMode ? '#141414' : '#fff',
                                    borderRadius: 6,
                                    border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#9CA3AF',
                                    fontSize: 11,
                                    flexShrink: 0
                                }}>
                                    <CarOutlined style={{ fontSize: 24, marginBottom: 4 }} />
                                    <span>Không có ảnh</span>
                                </div>
                            )}
                            <div style={{ flex: 1, minWidth: 200 }}>
                                <Descriptions column={1} size="small" style={{ width: '100%' }}>
                                    <Descriptions.Item label="Hãng xe" labelStyle={{ fontWeight: 600 }}>
                                        <Text strong>{userDetail.vehicleModel.brand}</Text>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Dòng xe" labelStyle={{ fontWeight: 600 }}>
                                        <Text strong>{userDetail.vehicleModel.modelName}</Text>
                                    </Descriptions.Item>
                                    {userDetail.vehicleModel.batteryCapacityKwh !== undefined && (
                                        <Descriptions.Item label="Dung lượng pin">
                                            <Text>{userDetail.vehicleModel.batteryCapacityKwh} kWh</Text>
                                        </Descriptions.Item>
                                    )}
                                    {userDetail.vehicleModel.energyConsumptionKwhPerKm !== undefined && (
                                        <Descriptions.Item label="Mức tiêu hao">
                                            <Text>{userDetail.vehicleModel.energyConsumptionKwhPerKm} kWh/km</Text>
                                        </Descriptions.Item>
                                    )}
                                </Descriptions>
                                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                    <input
                                        type="file"
                                        accept="image/png, image/jpg, image/jpeg, image/webp, image/gif"
                                        id={`vehicle-image-input-${userDetail.vehicleModel.id}`}
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) handleVehicleImageUpload(file);
                                        }}
                                    />
                                    <Button
                                        size="small"
                                        loading={uploading}
                                        onClick={() => document.getElementById(`vehicle-image-input-${userDetail!.vehicleModel!.id}`)?.click()}
                                    >
                                        Tải ảnh xe lên
                                    </Button>
                                    {userDetail.vehicleModel.imageUrl && (
                                        <Button
                                            size="small"
                                            danger
                                            loading={uploading}
                                            onClick={handleVehicleImageDelete}
                                        >
                                            Gỡ ảnh xe
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Text type="secondary">Chưa đăng ký phương tiện</Text>
                    )}
                </div>

                <Divider />

                {/* <div>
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
                </div> */}
            </div>
        </Modal>
    );
};

export default UserDetailModal;
