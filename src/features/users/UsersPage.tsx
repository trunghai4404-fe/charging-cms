import { useState, useEffect } from 'react';
import { Card, Table, Space, message, Tag, Input, Select, Typography, Tooltip, Badge, Button, Avatar } from 'antd';
import { SearchOutlined, EditOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import type { UserDetail, UserQueryParams, UpdateUserStatusRequest, UpdateUserRolesRequest, UserRole } from './types/user';
import { getUsers, updateUserStatus, updateUserRoles } from './services/user.services';
import { useAppSelector } from '@/redux/hooks';
import UserDetailModal from './components/UserDetail';
import UserForm from './components/UserForm';

const { Text } = Typography;

const UsersPage = () => {
    const { isDarkMode } = useAppSelector((state) => state.theme);
    // State
    const [users, setUsers] = useState<UserDetail[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    // Filters
    const [search, setSearch] = useState('');
    const [isActive, setIsActive] = useState<boolean | undefined>(undefined);
    const [isVerified, setIsVerified] = useState<boolean | undefined>(undefined);

    // Modals
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [formModalVisible, setFormModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    // Fetch users
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params: UserQueryParams = {
                page,
                pageSize: pageSize,
                search: search || undefined,
                isActive: isActive !== undefined ? isActive : undefined,
                isVerified: isVerified !== undefined ? isVerified : undefined,
            };
            const response = await getUsers(params);
            setUsers(response.data.items);
            setTotal(response.data.total);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            message.error('Không thể tải danh sách người dùng');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, pageSize, search, isActive, isVerified]);

    // Handlers
    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusFilter = (value: boolean | undefined) => {
        setIsActive(value);
        setPage(1);
    };

    const handleVerifiedFilter = (value: boolean | undefined) => {
        setIsVerified(value);
        setPage(1);
    };

    const handleViewDetail = (user: UserDetail) => {
        setSelectedUser(user);
        setDetailModalVisible(true);
    };

    const handleEditUser = (user: UserDetail) => {
        setSelectedUser(user);
        setFormModalVisible(true);
        setDetailModalVisible(false);
    };

    const handleSaveUser = async (
        userId: string,
        data: { isActive?: boolean; roles?: UserRole[] }
    ) => {
        setFormLoading(true);
        try {
            if (data.isActive !== undefined) {
                await updateUserStatus(userId, { isActive: data.isActive } as UpdateUserStatusRequest);
            }
            if (data.roles && data.roles.length > 0) {
                await updateUserRoles(userId, { roles: data.roles } as UpdateUserRolesRequest);
            }
            message.success('Cập nhật người dùng thành công');
            setFormModalVisible(false);
            fetchUsers();
        } catch (error) {
            console.error('Failed to update user:', error);
            message.error('Cập nhật người dùng thất bại');
        } finally {
            setFormLoading(false);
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

    const columns = [
        {
            title: 'Người dùng',
            dataIndex: 'fullName',
            key: 'fullName',
            render: (fullName: string, record: UserDetail) => (
                <Space>
                    {record.avatarUrl ? (
                        <Avatar
                            src={record.avatarUrl}
                            size={36}
                            style={{
                                border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                boxShadow: isDarkMode ? '0 2px 6px rgba(0, 0, 0, 0.3)' : 'none'
                            }}
                        />
                    ) : (
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                            fontSize: 14,
                        }}>
                            {fullName.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Text strong style={{ fontSize: '14.5px' }}>{fullName}</Text>
                        <Text type="secondary" style={{ fontSize: '12.5px' }}>
                            {record.email || record.phone || 'N/A'}
                        </Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'Vai trò',
            dataIndex: 'roles',
            key: 'roles',
            render: (roles: UserRole[]) => (
                <Space wrap size={4}>
                    {roles.map((role) => (
                        <Tag
                            key={role}
                            color={getRoleColor(role)}
                            style={{ fontSize: '12px' }}
                        >
                            {role}
                        </Tag>
                    ))}
                </Space>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive: boolean) => (
                <Badge
                    status={isActive ? 'success' : 'error'}
                    text={isActive ? 'Hoạt động' : 'Khóa'}
                    style={{ fontSize: '13px' }}
                />
            ),
        },
        {
            title: 'Xác minh',
            dataIndex: 'isVerified',
            key: 'isVerified',
            render: (isVerified: boolean) => (
                <Tooltip title={isVerified ? 'Đã xác minh' : 'Chưa xác minh'}>
                    {isVerified ? (
                        <CheckCircleOutlined style={{ color: isDarkMode ? '#34D399' : '#059669', fontSize: 18 }} />
                    ) : (
                        <CloseCircleOutlined style={{ color: isDarkMode ? '#6B7280' : '#9CA3AF', fontSize: 18 }} />
                    )}
                </Tooltip>
            ),
        },
        {
            title: 'Phương tiện',
            key: 'vehicle',
            render: (_: unknown, record: UserDetail) => {
                const vehicleName = record.vehicleModel ? record.vehicleModel.modelName : '-';
                return <Text type="secondary" style={{ fontSize: '13px' }}>{vehicleName}</Text>;
            },
        },
        {
            title: 'Đăng nhập cuối',
            dataIndex: 'lastLoginAt',
            key: 'lastLoginAt',
            render: (lastLoginAt?: string | null) => (
                <Text type="secondary" style={{ fontSize: '13px' }}>
                    {lastLoginAt ? new Date(lastLoginAt).toLocaleString('vi-VN') : 'Chưa từng'}
                </Text>
            ),
        },
        {
            title: 'Hành động',
            key: 'actions',
            render: (_: unknown, record: UserDetail) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="link"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetail(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            type="link"
                            icon={<EditOutlined />}
                            onClick={() => handleEditUser(record)}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <Card
            title="Quản lý người dùng"
            styles={{
                body: {
                    padding: 16
                }
            }}
            style={{
                borderRadius: '12px',
                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                border: isDarkMode ? '1px solid #303030' : 'none'
            }}
        >
            <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Input
                    placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                    prefix={<SearchOutlined />}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onPressEnter={() => handleSearch(search)}
                    allowClear
                    style={{ width: 300 }}
                />
                <Select
                    placeholder="Lọc theo Trạng thái"
                    allowClear
                    value={isActive}
                    onChange={handleStatusFilter}
                    style={{ width: 150 }}
                >
                    <Select.Option value={true}>Hoạt động</Select.Option>
                    <Select.Option value={false}>Khóa</Select.Option>
                </Select>
                <Select
                    placeholder="Lọc theo Xác minh"
                    allowClear
                    value={isVerified}
                    onChange={handleVerifiedFilter}
                    style={{ width: 150 }}
                >
                    <Select.Option value={true}>Đã xác minh</Select.Option>
                    <Select.Option value={false}>Chưa xác minh</Select.Option>
                </Select>
            </div>

            <Table
                dataSource={users}
                columns={columns}
                rowKey="id"
                loading={loading}
                pagination={{
                    current: page,
                    pageSize: pageSize,
                    total: total,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    pageSizeOptions: ['10', '20', '50', '100'],
                    showTotal: (total, range) => `Hiển thị ${range[0]} - ${range[1]} trong tổng số ${total} người dùng`,
                    onChange: (p, size) => {
                        setPage(p);
                        setPageSize(size);
                    }
                }}
            />

            {/* Detail Modal */}
            <UserDetailModal
                user={selectedUser}
                visible={detailModalVisible}
                onClose={() => {
                    setDetailModalVisible(false);
                    setSelectedUser(null);
                }}
                onEdit={handleEditUser}
                onRefresh={fetchUsers}
            />

            {/* Edit Form Modal */}
            <UserForm
                user={selectedUser}
                visible={formModalVisible}
                loading={formLoading}
                onSave={handleSaveUser}
                onClose={() => {
                    setFormModalVisible(false);
                    setSelectedUser(null);
                }}
            />
        </Card>
    );
};

export default UsersPage;
