import { useState, useEffect } from 'react';
import {
    Table,
    Button,
    Space,
    Tag,
    Modal,
    Form,
    Input,
    InputNumber,
    Select,
    message,
    Card,
    Typography,
    Popconfirm,
    Row,
    Col,
    Avatar,
    theme
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    UserOutlined,
    HistoryOutlined,
    SlidersOutlined,
    SearchOutlined,
    DollarOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined
} from '@ant-design/icons';
import type { UserMembership, PointTransaction, MembershipTier } from '../types/loyalty';
import {
    getUserMemberships,
    createUserMembership,
    updateUserMembership,
    deleteUserMembership,
    adjustPoints,
    getPointTransactions,
    getMembershipTiers
} from '../services/loyalty.services';
import { getUsers, getUserById } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import { useAppSelector } from '@/redux/hooks';

const { Text } = Typography;

export const UserMembershipsTab = () => {
    const { token } = theme.useToken();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    // Lists & Pagination
    const [memberships, setMemberships] = useState<UserMembership[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(false);

    // Filters
    const [userIdSearch, setUserIdSearch] = useState('');
    const [tiers, setTiers] = useState<MembershipTier[]>([]);

    // Users list for dropdowns
    const [usersList, setUsersList] = useState<UserDetail[]>([]);
    const [userLoading, setUserLoading] = useState(false);

    // Modals
    const [membershipModalOpen, setMembershipModalOpen] = useState(false);
    const [adjustPointsModalOpen, setAdjustPointsModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);

    // Form instances
    const [membershipForm] = Form.useForm();
    const [adjustForm] = Form.useForm();

    // Active records
    const [editingMembership, setEditingMembership] = useState<UserMembership | null>(null);
    const [selectedUserForAdjust, setSelectedUserForAdjust] = useState<UserMembership | null>(null);
    const [selectedUserForHistory, setSelectedUserForHistory] = useState<UserMembership | null>(null);

    // History state
    const [historyList, setHistoryList] = useState<PointTransaction[]>([]);
    const [historyTotal, setHistoryTotal] = useState(0);
    const [historyPage, setHistoryPage] = useState(1);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('');

    // General Submitting states
    const [submitting, setSubmitting] = useState(false);
    const [userMap, setUserMap] = useState<Record<string, UserDetail>>({});

    const fetchUserDetailsForIds = async (userIds: string[]) => {
        const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
        const missingIds = uniqueIds.filter(id => !userMap[id]);
        if (missingIds.length === 0) return;

        try {
            const fetchedUsers = await Promise.all(
                missingIds.map(async (id) => {
                    try {
                        const res = await getUserById(id);
                        if (res.success && res.data) {
                            return res.data;
                        }
                    } catch (err) {
                        console.error(`Failed to fetch user ${id}`, err);
                    }
                    return null;
                })
            );
            
            setUserMap(prev => {
                const next = { ...prev };
                fetchedUsers.forEach(u => {
                    if (u) {
                        next[u.id] = u;
                    }
                });
                return next;
            });
        } catch (error) {
            console.error('Error fetching user details:', error);
        }
    };

    const fetchMemberships = async () => {
        setLoading(true);
        try {
            const res = await getUserMemberships({
                page,
                pageSize,
                userId: userIdSearch.trim() || undefined
            });
            if (res.success && res.data) {
                const items = res.data.items || [];
                setMemberships(items);
                setTotal(res.data.total || 0);

                const ids = items.map(item => item.userId).filter(Boolean);
                fetchUserDetailsForIds(ids);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải danh sách thành viên');
        } finally {
            setLoading(false);
        }
    };

    const fetchTiers = async () => {
        try {
            const res = await getMembershipTiers();
            if (res.success && res.data) {
                setTiers(res.data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSearchUsers = async (search: string) => {
        if (!search) return;
        setUserLoading(true);
        try {
            const res = await getUsers({ search, page: 1, pageSize: 20 });
            if (res.success && res.data) {
                setUsersList(res.data.items || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setUserLoading(false);
        }
    };

    useEffect(() => {
        fetchMemberships();
    }, [page, pageSize, userIdSearch]);

    useEffect(() => {
        fetchTiers();
        handleSearchUsers('a'); // load initial user list
    }, []);

    // Handle history loading
    const fetchHistory = async () => {
        if (!selectedUserForHistory) return;
        setHistoryLoading(true);
        try {
            const res = await getPointTransactions({
                userId: selectedUserForHistory.userId,
                page: historyPage,
                pageSize: 8,
                type: historyTypeFilter || undefined
            });
            if (res.success && res.data) {
                setHistoryList(res.data.items || []);
                setHistoryTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải lịch sử điểm');
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        if (historyModalOpen) {
            fetchHistory();
        }
    }, [historyPage, historyTypeFilter, selectedUserForHistory, historyModalOpen]);

    const handleOpenCreate = () => {
        setEditingMembership(null);
        membershipForm.resetFields();
        membershipForm.setFieldsValue({
            currentPoints: 0,
            lifetimePoints: 0,
            redeemedPoints: 0,
            expiredPoints: 0
        });
        setMembershipModalOpen(true);
    };

    const handleOpenEdit = (record: UserMembership) => {
        setEditingMembership(record);
        membershipForm.setFieldsValue({
            userId: record.userId,
            tierId: record.tierId || record.tier?.id,
            currentPoints: record.currentPoints,
            lifetimePoints: record.lifetimePoints,
            redeemedPoints: record.redeemedPoints,
            expiredPoints: record.expiredPoints
        });
        setMembershipModalOpen(true);
    };

    const handleOpenAdjust = (record: UserMembership) => {
        setSelectedUserForAdjust(record);
        adjustForm.resetFields();
        adjustForm.setFieldsValue({
            points: 100,
            description: 'Điều chỉnh điểm từ hệ quản trị'
        });
        setAdjustPointsModalOpen(true);
    };

    const handleOpenHistory = (record: UserMembership) => {
        setSelectedUserForHistory(record);
        setHistoryPage(1);
        setHistoryTypeFilter('');
        setHistoryModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await deleteUserMembership(id);
            if (res.success) {
                message.success('Đã xóa thông tin thành viên thành công');
                fetchMemberships();
            } else {
                message.error(res.message || 'Xóa thành viên thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra');
        }
    };

    const handleSaveMembership = async () => {
        try {
            const values = await membershipForm.validateFields();
            setSubmitting(true);

            let res;
            if (editingMembership) {
                res = await updateUserMembership(editingMembership.id, values);
            } else {
                res = await createUserMembership(values);
            }

            if (res.success) {
                message.success(editingMembership ? 'Cập nhật thành công' : 'Đăng ký thành viên thành công');
                setMembershipModalOpen(false);
                fetchMemberships();
            } else {
                message.error(res.message || 'Thao tác thất bại');
            }
        } catch (error: any) {
            if (error.errorFields) return;
            message.error(error.message || 'Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSaveAdjustment = async () => {
        if (!selectedUserForAdjust) return;
        try {
            const values = await adjustForm.validateFields();
            setSubmitting(true);
            const res = await adjustPoints({
                userId: selectedUserForAdjust.userId,
                points: values.points,
                description: values.description
            });

            if (res.success) {
                message.success('Điều chỉnh điểm thành công!');
                setAdjustPointsModalOpen(false);
                fetchMemberships();
            } else {
                message.error(res.message || 'Điều chỉnh điểm thất bại');
            }
        } catch (error: any) {
            if (error.errorFields) return;
            message.error(error.message || 'Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const getTierTag = (tier: MembershipTier | undefined) => {
        if (!tier) return <Tag>Chưa xếp hạng</Tag>;
        const code = tier.code.toUpperCase();
        let color = 'default';
        if (code.includes('BRONZE')) color = 'orange';
        if (code.includes('SILVER')) color = 'default';
        if (code.includes('GOLD')) color = 'gold';
        if (code.includes('PLATINUM')) color = 'cyan';
        if (code.includes('DIAMOND')) color = 'purple';
        return <Tag color={color} style={{ fontWeight: 700 }}>{tier.name}</Tag>;
    };

    const columns = [
        {
            title: 'Thành viên',
            key: 'user',
            render: (_: any, record: UserMembership) => {
                const cachedUser = userMap[record.userId];
                const displayName = cachedUser?.fullName || record.userFullName || 'Thành viên mới';
                return (
                    <Space>
                        {cachedUser?.avatarUrl ? (
                            <Avatar
                                src={cachedUser.avatarUrl}
                                style={{
                                    border: isDarkMode ? '1px solid #2d2d34' : '1px solid #E2E8F0',
                                    boxShadow: isDarkMode ? '0 2px 6px rgba(0, 0, 0, 0.3)' : 'none'
                                }}
                            />
                        ) : (
                            <Avatar
                                style={{
                                    background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
                                    fontWeight: 600,
                                    color: '#ffffff'
                                }}
                            >
                                {displayName.charAt(0).toUpperCase()}
                            </Avatar>
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '14.5px' }}>
                                {displayName}
                            </span>
                            <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                                Email: {cachedUser?.email || record.userEmail || 'N/A'}
                            </span>
                            <span style={{ fontSize: '11.5px', color: token.colorTextDescription }}>ID: {record.userId}</span>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Hạng',
            key: 'tier',
            width: 140,
            render: (_: any, record: UserMembership) => getTierTag(record.tier)
        },
        {
            title: 'Điểm hiện có',
            dataIndex: 'currentPoints',
            key: 'currentPoints',
            width: 120,
            render: (pts: number) => <span style={{ fontWeight: 700, color: '#16a34a' }}>{pts.toLocaleString('vi-VN')}</span>
        },
        {
            title: 'Tổng tích lũy',
            dataIndex: 'lifetimePoints',
            key: 'lifetimePoints',
            width: 120,
            render: (pts: number) => <span style={{ fontWeight: 600, color: '#3b82f6' }}>{pts.toLocaleString('vi-VN')}</span>
        },
        {
            title: 'Đã dùng / Hết hạn',
            key: 'usage',
            width: 180,
            render: (_: any, record: UserMembership) => (
                <div style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                    <div>Đã đổi: <Text strong>{record.redeemedPoints.toLocaleString('vi-VN')}</Text></div>
                    <div>Hết hạn: <Text strong type="danger">{record.expiredPoints.toLocaleString('vi-VN')}</Text></div>
                </div>
            )
        },
        {
            title: 'Cập nhật cuối',
            dataIndex: 'updatedAt',
            key: 'updatedAt',
            width: 150,
            render: (date: string, record: UserMembership) => (
                <span style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                    {date ? new Date(date).toLocaleDateString('vi-VN') : record.createdAt ? new Date(record.createdAt).toLocaleDateString('vi-VN') : '-'}
                </span>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 200,
            align: 'center' as const,
            render: (_: any, record: UserMembership) => (
                <Space size={2}>
                    <Button
                        type="link"
                        icon={<SlidersOutlined style={{ color: '#0284c7' }} />}
                        onClick={() => handleOpenAdjust(record)}
                        title="Cộng/Trừ điểm"
                    >
                        Điểm
                    </Button>
                    <Button
                        type="link"
                        icon={<HistoryOutlined style={{ color: '#4f46e5' }} />}
                        onClick={() => handleOpenHistory(record)}
                        title="Lịch sử điểm"
                    />
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleOpenEdit(record)}
                        title="Chỉnh sửa"
                    />
                    <Popconfirm
                        title="Hủy tư cách thành viên?"
                        description="User này sẽ mất toàn bộ điểm tích lũy!"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const historyColumns = [
        {
            title: 'Thời gian',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 140,
            render: (d: string) => <span style={{ fontSize: '11px' }}>{new Date(d).toLocaleString('vi-VN')}</span>
        },
        {
            title: 'Loại',
            dataIndex: 'type',
            key: 'type',
            width: 120,
            render: (type: string) => {
                let color = 'default';
                let text = type;
                if (type === 'EARN') { color = 'green'; text = 'Tích điểm'; }
                if (type === 'REDEEM') { color = 'orange'; text = 'Đổi điểm'; }
                if (type === 'REFUND_DEDUCT') { color = 'red'; text = 'Hoàn trả'; }
                if (type === 'EXPIRE') { color = 'volcano'; text = 'Hết hạn'; }
                if (type === 'ADJUST') { color = 'blue'; text = 'Điều chỉnh'; }
                return <Tag color={color} style={{ fontSize: '11px' }}>{text}</Tag>;
            }
        },
        {
            title: 'Biến động',
            dataIndex: 'points',
            key: 'points',
            width: 100,
            render: (pts: number) => {
                const isPositive = pts > 0;
                return (
                    <span style={{ fontWeight: 700, color: isPositive ? '#16a34a' : '#dc2626' }}>
                        {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                        {Math.abs(pts).toLocaleString('vi-VN')}
                    </span>
                );
            }
        },
        {
            title: 'Mô tả',
            dataIndex: 'description',
            key: 'description',
            render: (desc: string) => <span style={{ fontSize: '11.5px', color: token.colorTextSecondary }}>{desc}</span>
        },
        {
            title: 'Số dư sau',
            dataIndex: 'balanceAfter',
            key: 'balanceAfter',
            width: 110,
            render: (bal: number) => <span style={{ fontWeight: 600 }}>{bal.toLocaleString('vi-VN')}</span>
        }
    ];

    return (
        <div>
            <Card
                title={
                    <Space style={{ color: token.colorPrimary, fontSize: '16px', fontWeight: 700 }}>
                        <UserOutlined />
                        <span>Quản lý thành viên & Điểm tích lũy</span>
                    </Space>
                }
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleOpenCreate}
                        style={{
                            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                            border: 'none',
                            borderRadius: '6px'
                        }}
                    >
                        Khai báo thành viên mới
                    </Button>
                }
                style={{
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${token.colorBorderSecondary}`
                }}
            >
                <div style={{ marginBottom: 16 }}>
                    <Row gutter={16}>
                        <Col span={10}>
                            <Input
                                placeholder="Tìm kiếm nhanh theo ID thành viên..."
                                prefix={<SearchOutlined />}
                                value={userIdSearch}
                                onChange={(e) => setUserIdSearch(e.target.value)}
                                allowClear
                            />
                        </Col>
                    </Row>
                </div>

                <Table
                    dataSource={memberships}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        current: page,
                        pageSize,
                        total,
                        onChange: (p, ps) => { setPage(p); setPageSize(ps); },
                        showTotal: (total) => `Tổng số: ${total} thành viên`
                    }}
                    size="middle"
                />
            </Card>

            {/* CREATE / EDIT MEMBERSHIP MODAL */}
            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <UserOutlined />
                        <span>{editingMembership ? 'Chỉnh sửa tài khoản thành viên' : 'Khai báo thành viên mới'}</span>
                    </Space>
                }
                open={membershipModalOpen}
                onCancel={() => setMembershipModalOpen(false)}
                onOk={handleSaveMembership}
                confirmLoading={submitting}
                okText="Lưu thông tin"
                cancelText="Hủy"
                destroyOnClose
            >
                <Form
                    form={membershipForm}
                    layout="vertical"
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="userId"
                        label={<span style={{ fontWeight: 600 }}>Chọn Người dùng (User)</span>}
                        rules={[{ required: true, message: 'Vui lòng chọn người dùng' }]}
                    >
                        <Select
                            showSearch
                            placeholder="Gõ tên, email để tìm kiếm người dùng..."
                            onSearch={handleSearchUsers}
                            loading={userLoading}
                            filterOption={false}
                            disabled={!!editingMembership}
                        >
                            {usersList.map((u) => (
                                <Select.Option key={u.id} value={u.id}>
                                    {u.fullName} ({u.email || u.phone})
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="tierId"
                        label={<span style={{ fontWeight: 600 }}>Hạng thành viên hiện tại</span>}
                        rules={[{ required: true, message: 'Vui lòng chọn hạng thành viên' }]}
                    >
                        <Select placeholder="Chọn hạng thành viên">
                            {tiers.map((t) => (
                                <Select.Option key={t.id} value={t.id}>
                                    {t.name} ({t.code})
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="currentPoints"
                            label={<span style={{ fontWeight: 600 }}>Điểm hiện có</span>}
                            rules={[{ required: true, message: 'Nhập điểm hiện có' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item
                            name="lifetimePoints"
                            label={<span style={{ fontWeight: 600 }}>Điểm tích lũy trọn đời</span>}
                            rules={[{ required: true, message: 'Nhập điểm tích lũy' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="redeemedPoints"
                            label={<span style={{ fontWeight: 600 }}>Điểm đã quy đổi</span>}
                            rules={[{ required: true, message: 'Nhập điểm quy đổi' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item
                            name="expiredPoints"
                            label={<span style={{ fontWeight: 600 }}>Điểm đã hết hạn</span>}
                            rules={[{ required: true, message: 'Nhập điểm hết hạn' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} />
                        </Form.Item>
                    </Space>
                </Form>
            </Modal>

            {/* ADJUST POINTS MODAL */}
            <Modal
                title={
                    <Space style={{ color: token.colorInfo, fontWeight: 700 }}>
                        <DollarOutlined />
                        <span>Cộng/Trừ điểm thành viên</span>
                    </Space>
                }
                open={adjustPointsModalOpen}
                onCancel={() => setAdjustPointsModalOpen(false)}
                onOk={handleSaveAdjustment}
                confirmLoading={submitting}
                okText="Điều chỉnh ngay"
                cancelText="Hủy"
                destroyOnClose
            >
                {selectedUserForAdjust && (
                    <div style={{ padding: '8px 12px', background: token.colorInfoBg, border: `1px solid ${token.colorInfoBorder}`, borderRadius: '8px', marginBottom: 16 }}>
                        <div>Thành viên: <Text strong>{userMap[selectedUserForAdjust.userId]?.fullName || selectedUserForAdjust.userFullName}</Text></div>
                        <div>Số dư hiện có: <Text strong style={{ color: token.colorInfoText }}>{selectedUserForAdjust.currentPoints.toLocaleString('vi-VN')} điểm</Text></div>
                    </div>
                )}

                <Form
                    form={adjustForm}
                    layout="vertical"
                >
                    <Form.Item
                        name="points"
                        label={<span style={{ fontWeight: 600 }}>Số điểm điều chỉnh</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập số điểm' }]}
                    >
                        <InputNumber
                            placeholder="VD: 500 (Cộng) hoặc -200 (Trừ)"
                            style={{ width: '100%' }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label={<span style={{ fontWeight: 600 }}>Lý do / Mô tả điều chỉnh</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập mô tả lý do điều chỉnh điểm' }]}
                    >
                        <Input.TextArea placeholder="Nhập lý do cộng hoặc trừ điểm của người dùng này..." rows={3} />
                    </Form.Item>
                </Form>
            </Modal>

            {/* POINT HISTORY MODAL */}
            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <HistoryOutlined />
                        <span>Lịch sử biến động điểm: {userMap[selectedUserForHistory?.userId || '']?.fullName || selectedUserForHistory?.userFullName}</span>
                    </Space>
                }
                open={historyModalOpen}
                onCancel={() => setHistoryModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setHistoryModalOpen(false)}>Đóng</Button>
                ]}
                width={750}
                destroyOnClose
            >
                <div style={{ marginTop: 12, marginBottom: 12 }}>
                    <Select
                        placeholder="Lọc theo loại biến động"
                        style={{ width: 220, marginBottom: 12 }}
                        value={historyTypeFilter}
                        onChange={(val) => { setHistoryTypeFilter(val); setHistoryPage(1); }}
                        allowClear
                    >
                        <Select.Option value="EARN">Tích điểm (EARN)</Select.Option>
                        <Select.Option value="REDEEM">Đổi điểm (REDEEM)</Select.Option>
                        <Select.Option value="REFUND_DEDUCT">Hoàn trả (REFUND_DEDUCT)</Select.Option>
                        <Select.Option value="EXPIRE">Hết hạn (EXPIRE)</Select.Option>
                        <Select.Option value="ADJUST">Điều chỉnh (ADJUST)</Select.Option>
                    </Select>

                    <Table
                        dataSource={historyList}
                        columns={historyColumns}
                        rowKey="id"
                        loading={historyLoading}
                        pagination={{
                            current: historyPage,
                            pageSize: 8,
                            total: historyTotal,
                            onChange: (p) => setHistoryPage(p),
                            size: 'small'
                        }}
                        size="small"
                    />
                </div>
            </Modal>
        </div>
    );
};
