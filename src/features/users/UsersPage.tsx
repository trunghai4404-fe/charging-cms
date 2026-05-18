import { useState, useEffect } from 'react';
import { Card, Table, Space, message, Tag, Input, Select, Typography, Tooltip, Badge, Button } from 'antd';
import { SearchOutlined, EditOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import type { UserDetail, UserQueryParams, UpdateUserStatusRequest, UpdateUserRolesRequest, UserRole } from './types/user';
import { getUsers, updateUserStatus, updateUserRoles } from './services/user.services';
import UserDetailModal from './components/UserDetail';
import UserForm from './components/UserForm';

const { Text } = Typography;

const UsersPage = () => {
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

    const PAGE_SIZE = 20;

    // Fetch users
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params: UserQueryParams = {
                page,
                pageSize: PAGE_SIZE,
                search: search || undefined,
                isActive: isActive !== undefined ? isActive : undefined,
                isVerified: isVerified !== undefined ? isVerified : undefined,
            };
            const response = await getUsers(params);
            setUsers(response.data.items);
            setTotal(response.data.total);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            message.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, search, isActive, isVerified]);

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
            message.success('User updated successfully');
            setFormModalVisible(false);
            fetchUsers();
        } catch (error) {
            console.error('Failed to update user:', error);
            message.error('Failed to update user');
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
            title: 'User',
            dataIndex: 'fullName',
            key: 'fullName',
            render: (fullName: string, record: UserDetail) => (
                <Space>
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Text strong>{fullName}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            {record.email || record.phone || 'N/A'}
                        </Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'Roles',
            dataIndex: 'roles',
            key: 'roles',
            render: (roles: UserRole[]) => (
                <Space wrap size={4}>
                    {roles.map((role) => (
                        <Tag
                            key={role}
                            color={getRoleColor(role)}
                        >
                            {role}
                        </Tag>
                    ))}
                </Space>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive: boolean) => (
                <Badge
                    status={isActive ? 'success' : 'error'}
                    text={isActive ? 'Active' : 'Inactive'}
                />
            ),
        },
        {
            title: 'Verified',
            dataIndex: 'isVerified',
            key: 'isVerified',
            render: (isVerified: boolean) => (
                <Tooltip title={isVerified ? 'Verified' : 'Unverified'}>
                    {isVerified ? (
                        <CheckCircleOutlined style={{ color: '#059669', fontSize: 18 }} />
                    ) : (
                        <CloseCircleOutlined style={{ color: '#9CA3AF', fontSize: 18 }} />
                    )}
                </Tooltip>
            ),
        },
        {
            title: 'Vehicle',
            dataIndex: 'vehicleModelName',
            key: 'vehicleModelName',
            render: (vehicleModelName?: string) => (
                <Text type="secondary">{vehicleModelName || '—'}</Text>
            ),
        },
        {
            title: 'Last Login',
            dataIndex: 'lastLoginAt',
            key: 'lastLoginAt',
            render: (lastLoginAt?: string) => (
                <Text type="secondary">
                    {lastLoginAt ? new Date(lastLoginAt).toLocaleDateString('vi-VN') : 'Never'}
                </Text>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: unknown, record: UserDetail) => (
                <Space>
                    <Tooltip title="View Details">
                        <Button
                            type="link"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetail(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Edit User">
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
            title="User Management"
            styles={{
                body: {
                    padding: 16
                }
            }}
        >
            <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Input
                    placeholder="Search by name, email, phone..."
                    prefix={<SearchOutlined />}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onPressEnter={() => handleSearch(search)}
                    allowClear
                    style={{ width: 300 }}
                />
                <Select
                    placeholder="Filter by Status"
                    allowClear
                    value={isActive}
                    onChange={handleStatusFilter}
                    style={{ width: 150 }}
                >
                    <Select.Option value={true}>Active</Select.Option>
                    <Select.Option value={false}>Inactive</Select.Option>
                </Select>
                <Select
                    placeholder="Filter by Verified"
                    allowClear
                    value={isVerified}
                    onChange={handleVerifiedFilter}
                    style={{ width: 150 }}
                >
                    <Select.Option value={true}>Verified</Select.Option>
                    <Select.Option value={false}>Unverified</Select.Option>
                </Select>
            </div>

            <Table
                dataSource={users}
                columns={columns}
                rowKey="id"
                loading={loading}
                pagination={{
                    current: page,
                    pageSize: PAGE_SIZE,
                    total: total,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    pageSizeOptions: ['10', '20', '50', '100'],
                    // showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} users`,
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
