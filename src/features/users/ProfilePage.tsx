import { useState, useEffect } from 'react';
import { Card, Descriptions, Spin, message, Row, Col, Tag, Typography, Badge, Avatar, Space, Divider, Button } from 'antd';
import {
    MailOutlined,
    PhoneOutlined,
    CarOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    SafetyCertificateOutlined,
    ClockCircleOutlined,
    CameraOutlined,
    DeleteOutlined
} from '@ant-design/icons';
import { getAdminProfile, uploadAvatar, deleteAvatar, uploadVehicleImage, deleteVehicleImage } from './services/user.services';
import type { UserDetail, UserRole } from './types/user';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import { updateUser } from '@/redux/slices/authSlice';

const { Text, Title } = Typography;

const ProfilePage = () => {
    const dispatch = useAppDispatch();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [profile, setProfile] = useState<UserDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingAvatar, setLoadingAvatar] = useState(false);
    const [loadingVehicle, setLoadingVehicle] = useState(false);
    const [hoveringAvatar, setHoveringAvatar] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const res = await getAdminProfile();
                if (res.success && res.data) {
                    setProfile(res.data);
                } else {
                    message.error(res.message || 'Không thể tải thông tin hồ sơ cá nhân');
                }
            } catch (error: any) {
                message.error(error?.message || 'Lỗi hệ thống khi tải hồ sơ');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleAvatarUpload = async (file: File) => {
        const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            message.error("Chỉ chấp nhận định dạng ảnh: png, jpg, jpeg, webp, gif.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            message.error("Kích thước ảnh tối đa là 5MB.");
            return;
        }

        setLoadingAvatar(true);
        try {
            const res = await uploadAvatar(file);
            if (res.success && res.data) {
                message.success(res.message || "Cập nhật ảnh đại diện thành công.");
                setProfile(res.data);
                dispatch(updateUser({ avatarUrl: res.data.avatarUrl }));
            } else {
                message.error(res.message || "Không thể cập nhật ảnh đại diện");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi tải ảnh đại diện lên");
        } finally {
            setLoadingAvatar(false);
        }
    };

    const handleAvatarDelete = async () => {
        setLoadingAvatar(true);
        try {
            const res = await deleteAvatar();
            if (res.success && res.data) {
                message.success(res.message || "Đã gỡ ảnh đại diện.");
                setProfile(res.data);
                dispatch(updateUser({ avatarUrl: null }));
            } else {
                message.error(res.message || "Không thể gỡ ảnh đại diện");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi gỡ ảnh đại diện");
        } finally {
            setLoadingAvatar(false);
        }
    };

    const handleVehicleImageUpload = async (file: File) => {
        if (!profile || !profile.vehicleModel) return;

        const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            message.error("Chỉ chấp nhận định dạng ảnh: png, jpg, jpeg, webp, gif.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            message.error("Kích thước ảnh tối đa là 5MB.");
            return;
        }

        setLoadingVehicle(true);
        try {
            const res = await uploadVehicleImage(profile.vehicleModel.id, file);
            if (res.success && res.data) {
                message.success("Cập nhật ảnh xe thành công");
                setProfile(prev => prev ? {
                    ...prev,
                    vehicleModel: res.data
                } : null);
            } else {
                message.error(res.message || "Không thể cập nhật ảnh xe");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi tải ảnh xe lên");
        } finally {
            setLoadingVehicle(false);
        }
    };

    const handleVehicleImageDelete = async () => {
        if (!profile || !profile.vehicleModel) return;

        setLoadingVehicle(true);
        try {
            const res = await deleteVehicleImage(profile.vehicleModel.id);
            if (res.success && res.data) {
                message.success("Đã gỡ ảnh xe");
                setProfile(prev => prev ? {
                    ...prev,
                    vehicleModel: res.data
                } : null);
            } else {
                message.error(res.message || "Không thể gỡ ảnh xe");
            }
        } catch (error: any) {
            message.error(error?.message || "Lỗi khi gỡ ảnh xe");
        } finally {
            setLoadingVehicle(false);
        }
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

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '100px' }}>
                <Spin size="large" tip="Đang tải thông tin hồ sơ..." />
            </div>
        );
    }

    if (!profile) {
        return (
            <Card style={{ textAlign: 'center', marginTop: 50, borderRadius: '12px' }}>
                <p>Không tìm thấy dữ liệu hồ sơ cá nhân</p>
            </Card>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header Profile Card */}
            <Card
                bordered={false}
                style={{
                    borderRadius: '12px',
                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                    border: isDarkMode ? '1px solid #303030' : 'none',
                }}
                styles={{
                    body: {
                        padding: '24px'
                    }
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <div
                            style={{ position: 'relative', width: 80, height: 80, cursor: 'pointer' }}
                            onMouseEnter={() => setHoveringAvatar(true)}
                            onMouseLeave={() => setHoveringAvatar(false)}
                        >
                            <Spin spinning={loadingAvatar} size="small">
                                <Avatar
                                    size={80}
                                    src={profile.avatarUrl || undefined}
                                    style={{
                                        background: profile.avatarUrl ? 'transparent' : 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                                        fontWeight: 700,
                                        fontSize: '32px',
                                        boxShadow: isDarkMode ? '0 0 15px rgba(59, 130, 246, 0.4)' : '0 4px 10px rgba(37, 99, 235, 0.15)',
                                        display: 'block'
                                    }}
                                    onClick={() => document.getElementById('avatar-file-input')?.click()}
                                >
                                    {!profile.avatarUrl && profile.fullName.charAt(0).toUpperCase()}
                                </Avatar>
                            </Spin>

                            {hoveringAvatar && !loadingAvatar && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: 80,
                                        height: 80,
                                        borderRadius: '50%',
                                        background: 'rgba(0, 0, 0, 0.55)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#fff',
                                        fontSize: '11px',
                                        fontWeight: 500,
                                        transition: 'all 0.3s ease'
                                    }}
                                    onClick={() => document.getElementById('avatar-file-input')?.click()}
                                >
                                    <CameraOutlined style={{ fontSize: 18, marginBottom: 4 }} />
                                    <span>Thay đổi</span>
                                </div>
                            )}

                            <input
                                type="file"
                                id="avatar-file-input"
                                style={{ display: 'none' }}
                                accept="image/png, image/jpg, image/jpeg, image/webp, image/gif"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleAvatarUpload(file);
                                }}
                            />
                        </div>
                        {profile.avatarUrl && (
                            <Button
                                type="link"
                                danger
                                size="small"
                                icon={<DeleteOutlined />}
                                onClick={handleAvatarDelete}
                                loading={loadingAvatar}
                                style={{ padding: 0, height: 'auto', display: 'flex', alignItems: 'center', fontSize: '12px' }}
                            >
                                Gỡ ảnh
                            </Button>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Title level={3} style={{ margin: 0 }}>{profile.fullName}</Title>
                        <Space wrap size="small">
                            {profile.roles.map((role) => (
                                <Tag key={role} color={getRoleColor(role)} style={{ fontWeight: 600, padding: '2px 8px' }}>
                                    {role}
                                </Tag>
                            ))}
                        </Space>
                    </div>
                </div>
            </Card>

            <Row gutter={[16, 16]}>
                {/* Account details & Contact Info */}
                <Col xs={24} md={12}>
                    <Card
                        title={
                            <Space>
                                <SafetyCertificateOutlined style={{ color: '#2563EB' }} />
                                <span>Thông tin tài khoản</span>
                            </Space>
                        }
                        bordered={false}
                        style={{
                            borderRadius: '12px',
                            boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                            border: isDarkMode ? '1px solid #303030' : 'none',
                            height: '100%'
                        }}
                    >
                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                background: isDarkMode ? '#1e1e24' : '#F8FAFC',
                                borderRadius: 8,
                                border: isDarkMode ? '1px solid #2d2d34' : 'none'
                            }}>
                                <Text style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280', fontWeight: 500 }}>Trạng thái tài khoản</Text>
                                <Badge
                                    status={profile.isActive ? 'success' : 'error'}
                                    text={profile.isActive ? 'Đang hoạt động' : 'Tạm khóa'}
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
                                <Text style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280', fontWeight: 500 }}>Trạng thái xác thực</Text>
                                <Space>
                                    {profile.isVerified ? (
                                        <>
                                            <CheckCircleOutlined style={{ color: isDarkMode ? '#34D399' : '#059669', fontSize: 18 }} />
                                            <Text style={{ fontWeight: 600, color: isDarkMode ? '#34D399' : '#059669' }}>Đã xác thực</Text>
                                        </>
                                    ) : (
                                        <>
                                            <CloseCircleOutlined style={{ color: isDarkMode ? '#6B7280' : '#9CA3AF', fontSize: 18 }} />
                                            <Text style={{ fontWeight: 600, color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }}>Chưa xác thực</Text>
                                        </>
                                    )}
                                </Space>
                            </div>
                        </Space>

                        <Divider style={{ margin: '16px 0' }} />

                        <Descriptions column={1} size="middle" labelStyle={{ fontWeight: 600 }}>
                            <Descriptions.Item label={
                                <Space><MailOutlined style={{ color: '#2563EB' }} /><span>Email</span></Space>
                            }>
                                {profile.email || <Text type="secondary">Chưa cập nhật</Text>}
                            </Descriptions.Item>
                            <Descriptions.Item label={
                                <Space><PhoneOutlined style={{ color: '#2563EB' }} /><span>Số điện thoại</span></Space>
                            }>
                                {profile.phone || <Text type="secondary">Chưa cập nhật</Text>}
                            </Descriptions.Item>
                            <Descriptions.Item label={
                                <Space><ClockCircleOutlined style={{ color: '#2563EB' }} /><span>Đăng nhập cuối</span></Space>
                            }>
                                {profile.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString('vi-VN') : <Text type="secondary">Chưa từng đăng nhập</Text>}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Vehicle details */}
                <Col xs={24} md={12}>
                    <Card
                        title={
                            <Space>
                                <CarOutlined style={{ color: '#2563EB' }} />
                                <span>Thông tin phương tiện</span>
                            </Space>
                        }
                        bordered={false}
                        style={{
                            borderRadius: '12px',
                            boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                            border: isDarkMode ? '1px solid #303030' : 'none',
                            height: '100%'
                        }}
                    >
                        {profile.vehicleModel ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {profile.vehicleModel.imageUrl ? (
                                    <div style={{
                                        width: '100%',
                                        height: 150,
                                        background: isDarkMode ? '#141414' : '#F8FAFC',
                                        borderRadius: 8,
                                        border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: 8
                                    }}>
                                        <img
                                            src={profile.vehicleModel.imageUrl}
                                            alt={profile.vehicleModel.modelName}
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                        />
                                    </div>
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: 150,
                                        background: isDarkMode ? '#141414' : '#F8FAFC',
                                        borderRadius: 8,
                                        border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#9CA3AF',
                                        gap: '8px'
                                    }}>
                                        <CarOutlined style={{ fontSize: 36, opacity: 0.5 }} />
                                        <Text type="secondary">Không có ảnh xe</Text>
                                    </div>
                                )}
                                <Descriptions column={1} size="middle" labelStyle={{ fontWeight: 600 }}>
                                    <Descriptions.Item label="Hãng xe">
                                        <Text strong>{profile.vehicleModel.brand}</Text>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Dòng xe">
                                        <Text strong>{profile.vehicleModel.modelName}</Text>
                                    </Descriptions.Item>
                                    {profile.vehicleModel.batteryCapacityKwh !== undefined && (
                                        <Descriptions.Item label="Dung lượng pin">
                                            {profile.vehicleModel.batteryCapacityKwh} kWh
                                        </Descriptions.Item>
                                    )}
                                    {profile.vehicleModel.energyConsumptionKwhPerKm !== undefined && (
                                        <Descriptions.Item label="Mức tiêu thụ điện">
                                            {profile.vehicleModel.energyConsumptionKwhPerKm} kWh/km
                                        </Descriptions.Item>
                                    )}
                                </Descriptions>
                                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                    <input
                                        type="file"
                                        accept="image/png, image/jpg, image/jpeg, image/webp, image/gif"
                                        id="vehicle-image-input-profile"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) handleVehicleImageUpload(file);
                                        }}
                                    />
                                    <Button
                                        loading={loadingVehicle}
                                        onClick={() => document.getElementById('vehicle-image-input-profile')?.click()}
                                    >
                                        Tải ảnh xe lên
                                    </Button>
                                    {profile.vehicleModel.imageUrl && (
                                        <Button
                                            danger
                                            loading={loadingVehicle}
                                            onClick={handleVehicleImageDelete}
                                        >
                                            Gỡ ảnh xe
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '100%',
                                minHeight: 180,
                                color: '#9CA3AF'
                            }}>
                                <CarOutlined style={{ fontSize: 48, marginBottom: 12, opacity: 0.5 }} />
                                <Text type="secondary">Chưa đăng ký phương tiện nào</Text>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default ProfilePage;
