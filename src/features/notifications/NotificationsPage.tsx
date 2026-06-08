import { useState, useEffect } from 'react';
import {
    Card,
    Table,
    Space,
    message,
    Input,
    Select,
    Button,
    Row,
    Col,
    Form,
    Radio,
    Switch,
    DatePicker,
    TimePicker,
    Tabs,
    Tag,
    Modal,
    Avatar,
    Badge,
    Typography,
    Popconfirm,
    Empty,
    List,
    Progress,
    ConfigProvider
} from 'antd';
import { useAppSelector } from '@/redux/hooks';
import {
    SearchOutlined,
    SendOutlined,
    ClockCircleOutlined,
    DeleteOutlined,
    EditOutlined,
    UserOutlined,
    GlobalOutlined,
    BellOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    PlusOutlined,
    CalendarOutlined,
    TeamOutlined,
    DollarOutlined,
    AlertOutlined,
    EyeOutlined,
    ReloadOutlined,
    GiftOutlined,
    ThunderboltOutlined,
    EnvironmentOutlined
} from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type { Notification, NotificationType } from './types/notification';
import {
    getNotifications,
    createNotification,
    updateNotification,
    deleteNotification
} from './services/notification.services';
import { getUsers, getUserById } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import NotificationDetailModal from './components/NotificationDetailModal';

const { Title } = Typography;

export const NOTIFICATION_TYPE_CONFIG: Record<NotificationType, {
    label: string;
    tagColor: string;
    iconColor: string;
    bgColor: string;
    icon: React.ReactNode;
}> = {
    SYSTEM: { label: 'Hệ thống', tagColor: 'blue', iconColor: '#3b82f6', bgColor: '#eff6ff', icon: <BellOutlined /> },
    PAYMENT: { label: 'Thanh toán', tagColor: 'green', iconColor: '#10b981', bgColor: '#f0fdf4', icon: <DollarOutlined /> },
    BOOKING: { label: 'Đặt chỗ', tagColor: 'orange', iconColor: '#f59e0b', bgColor: '#fffbeb', icon: <CalendarOutlined /> },
    USER: { label: 'Thành viên', tagColor: 'purple', iconColor: '#a855f7', bgColor: '#faf5ff', icon: <UserOutlined /> },
    ALERT: { label: 'Cảnh báo', tagColor: 'red', iconColor: '#ef4444', bgColor: '#fef2f2', icon: <AlertOutlined /> },
    PROMOTION: { label: 'Khuyến mãi', tagColor: 'pink', iconColor: '#ec4899', bgColor: '#fdf2f8', icon: <GiftOutlined /> },
    SESSION: { label: 'Phiên sạc', tagColor: 'cyan', iconColor: '#06b6d4', bgColor: '#ecfeff', icon: <ThunderboltOutlined /> },
    NEARBY_AVAILABLE_STATION: { label: 'Gợi ý trạm sạc', tagColor: 'geekblue', iconColor: '#6366f1', bgColor: '#e0e7ff', icon: <EnvironmentOutlined /> }
};

interface UserSelectionModalProps {
    open: boolean;
    onClose: () => void;
    mode: 'single' | 'multiple';
    initialSelection: UserDetail[];
    onConfirm: (selected: UserDetail[]) => void;
}

const UserSelectionModal: React.FC<UserSelectionModalProps> = ({
    open,
    onClose,
    mode,
    initialSelection,
    onConfirm
}) => {
    const [users, setUsers] = useState<UserDetail[]>([]);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [tempSelected, setTempSelected] = useState<UserDetail[]>([]);

    useEffect(() => {
        if (open) {
            setTempSelected(initialSelection);
            setSearch('');
            setPage(1);
        }
    }, [open, initialSelection]);

    useEffect(() => {
        const fetchUsers = async () => {
            if (!open) return;
            setLoading(true);
            try {
                const response = await getUsers({
                    search: search.trim() || undefined,
                    page,
                    pageSize: 6
                });
                if (response.success && response.data) {
                    setUsers(response.data.items || []);
                    setTotal(response.data.total || 0);
                }
            } catch (err) {
                console.error(err);
                message.error('Không thể tải danh sách người dùng');
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            fetchUsers();
        }, 300);

        return () => clearTimeout(timer);
    }, [search, page, open]);

    const handleConfirm = () => {
        onConfirm(tempSelected);
        onClose();
    };

    const handleRowClick = (record: UserDetail) => {
        if (mode === 'single') {
            setTempSelected([record]);
        } else {
            const exists = tempSelected.some((u: UserDetail) => u.id === record.id);
            if (exists) {
                setTempSelected(tempSelected.filter((u: UserDetail) => u.id !== record.id));
            } else {
                setTempSelected([...tempSelected, record]);
            }
        }
    };

    const userColumns = [
        {
            title: 'Người dùng',
            key: 'userInfo',
            render: (_: any, record: UserDetail) => (
                <Space>
                    <Avatar style={{ backgroundColor: '#4f46e5', verticalAlign: 'middle' }}>
                        {record.fullName.charAt(0).toUpperCase()}
                    </Avatar>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, fontSize: '13px' }}>{record.fullName}</span>
                        <span style={{ fontSize: '11px', color: '#6b7280' }}>{record.email || 'N/A'}</span>
                    </div>
                </Space>
            )
        },
        {
            title: 'Số điện thoại',
            dataIndex: 'phone',
            key: 'phone',
            width: 130,
            render: (phone: string) => <span style={{ fontSize: '12px' }}>{phone || '-'}</span>
        },
        {
            title: 'Vai trò',
            dataIndex: 'roles',
            key: 'roles',
            width: 100,
            render: (roles: string[]) => (
                <Space size={2} wrap>
                    {roles?.map((role) => {
                        let color = 'default';
                        if (role === 'ADMIN') color = 'red';
                        if (role === 'OPERATOR') color = 'purple';
                        if (role === 'USER') color = 'green';
                        return <Tag color={color} key={role} style={{ fontSize: '10px', margin: 0 }}>{role}</Tag>;
                    })}
                </Space>
            )
        }
    ];

    return (
        <Modal
            title={
                <Space style={{ color: '#4f46e5', fontSize: '16px', fontWeight: 700 }}>
                    <TeamOutlined />
                    <span>{mode === 'single' ? 'Chọn người nhận' : 'Chọn nhóm người nhận'}</span>
                </Space>
            }
            open={open}
            onCancel={onClose}
            onOk={handleConfirm}
            okText="Xác nhận"
            cancelText="Hủy"
            width={mode === 'multiple' ? 900 : 600}
            destroyOnClose
        >
            <div style={{ marginTop: 12 }}>
                <Row gutter={16}>
                    <Col span={mode === 'multiple' ? 16 : 24}>
                        <div style={{ marginBottom: 12 }}>
                            <Input
                                placeholder="Tìm theo tên, email, số điện thoại..."
                                prefix={<SearchOutlined />}
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                allowClear
                            />
                        </div>
                        <Table
                            dataSource={users}
                            columns={userColumns}
                            rowKey="id"
                            loading={loading}
                            size="small"
                            onRow={(record) => ({
                                onClick: () => handleRowClick(record),
                                style: { cursor: 'pointer' }
                            })}
                            rowSelection={{
                                type: mode === 'single' ? 'radio' : 'checkbox',
                                selectedRowKeys: tempSelected.map((u: UserDetail) => u.id),
                                onSelect: (record: UserDetail, selected: boolean) => {
                                    if (mode === 'single') {
                                        setTempSelected([record]);
                                    } else {
                                        if (selected) {
                                            if (!tempSelected.some((u: UserDetail) => u.id === record.id)) {
                                                setTempSelected([...tempSelected, record]);
                                            }
                                        } else {
                                            setTempSelected(tempSelected.filter((u: UserDetail) => u.id !== record.id));
                                        }
                                    }
                                },
                                onSelectAll: (selected: boolean, _selectedRows: UserDetail[], changeRows: UserDetail[]) => {
                                    if (mode === 'multiple') {
                                        if (selected) {
                                            const toAdd = changeRows.filter(c => !tempSelected.some((u: UserDetail) => u.id === c.id));
                                            setTempSelected([...tempSelected, ...toAdd]);
                                        } else {
                                            const changeIds = changeRows.map(c => c.id);
                                            setTempSelected(tempSelected.filter((u: UserDetail) => !changeIds.includes(u.id)));
                                        }
                                    }
                                }
                            }}
                            pagination={{
                                current: page,
                                pageSize: 6,
                                total,
                                size: 'small',
                                onChange: (p) => setPage(p),
                                showTotal: (t) => `Tổng số: ${t}`
                            }}
                        />
                    </Col>
                    {mode === 'multiple' && (
                        <Col span={8} style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: 16, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <span style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>
                                    Đã chọn ({tempSelected.length})
                                </span>
                                {tempSelected.length > 0 && (
                                    <Button type="link" danger size="small" onClick={() => setTempSelected([])} style={{ padding: 0 }}>
                                        Xóa tất cả
                                    </Button>
                                )}
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '310px', paddingRight: 4 }}>
                                {tempSelected.length === 0 ? (
                                    <Empty description="Chưa chọn user nào" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ marginTop: 40 }} />
                                ) : (
                                    <List
                                        size="small"
                                        dataSource={tempSelected}
                                        renderItem={(user: UserDetail) => (
                                            <List.Item
                                                actions={[
                                                    <Button
                                                        type="text"
                                                        danger
                                                        size="small"
                                                        icon={<CloseCircleOutlined />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setTempSelected(tempSelected.filter((u: UserDetail) => u.id !== user.id));
                                                        }}
                                                    />
                                                ]}
                                                style={{ padding: '4px 0' }}
                                            >
                                                <List.Item.Meta
                                                    avatar={
                                                        <Avatar size="small" style={{ backgroundColor: '#e2e8f0', color: '#4f46e5' }}>
                                                            {user.fullName.charAt(0).toUpperCase()}
                                                        </Avatar>
                                                    }
                                                    title={<span style={{ fontSize: '12px', fontWeight: 600 }}>{user.fullName}</span>}
                                                    description={<span style={{ fontSize: '10px' }}>{user.email || user.phone || 'N/A'}</span>}
                                                />
                                            </List.Item>
                                        )}
                                    />
                                )}
                            </div>
                        </Col>
                    )}
                </Row>
            </div>
        </Modal>
    );
};

// ==========================================
// MAIN NOTIFICATIONS PAGE
// ==========================================
const NotificationsPage = () => {
    const [form] = Form.useForm();

    // Receiver Target Types
    const [targetType, setTargetType] = useState<'all' | 'single' | 'group'>('all');
    const [selectedSingleUser, setSelectedSingleUser] = useState<UserDetail | null>(null);
    const [selectedGroupUsers, setSelectedGroupUsers] = useState<UserDetail[]>([]);

    // Scheduling states
    const [isScheduled, setIsScheduled] = useState(false);
    const [scheduledDate, setScheduledDate] = useState<Dayjs | null>(null);
    const [scheduledTime, setScheduledTime] = useState<Dayjs | null>(null);

    const { isDarkMode } = useAppSelector((state) => state.theme);

    // Form Modes & Loading
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formLoading, setFormLoading] = useState(false);
    const [formModalOpen, setFormModalOpen] = useState(false);

    // User Selection Modal Trigger
    const [userModalOpen, setUserModalOpen] = useState(false);

    // Lists States
    const [sentNotifications, setSentNotifications] = useState<Notification[]>([]);
    const [sentTotal, setSentTotal] = useState(0);
    const [sentPage, setSentPage] = useState(1);
    const [sentLoading, setSentLoading] = useState(false);

    const [scheduledNotifications, setScheduledNotifications] = useState<Notification[]>([]);
    const [scheduledTotal, setScheduledTotal] = useState(0);
    const [scheduledPage, setScheduledPage] = useState(1);
    const [scheduledLoading, setScheduledLoading] = useState(false);

    // Filter Searches (Client-side search)
    const [sentSearch, setSentSearch] = useState('');
    const [scheduledSearch, setScheduledSearch] = useState('');

    // Detail Modal states
    const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
    const [detailModalOpen, setDetailModalOpen] = useState(false);

    // Fetch lists
    const fetchSentNotifications = async () => {
        setSentLoading(true);
        try {
            const response = await getNotifications({
                page: sentPage,
                pageSize: 8,
                isSent: true
            });
            if (response.success && response.data) {
                setSentNotifications(response.data.items || []);
                setSentTotal(response.data.total || 0);
            }
        } catch (error) {
            console.error('Failed to load sent notifications', error);
            message.error('Không thể tải lịch sử thông báo');
        } finally {
            setSentLoading(false);
        }
    };

    const fetchScheduledNotifications = async () => {
        setScheduledLoading(true);
        try {
            const response = await getNotifications({
                page: scheduledPage,
                pageSize: 8,
                isSent: false
            });
            if (response.success && response.data) {
                setScheduledNotifications(response.data.items || []);
                setScheduledTotal(response.data.total || 0);
            }
        } catch (error) {
            console.error('Failed to load scheduled notifications', error);
            message.error('Không thể tải hàng chờ thông báo');
        } finally {
            setScheduledLoading(false);
        }
    };

    useEffect(() => {
        fetchSentNotifications();
    }, [sentPage]);

    useEffect(() => {
        fetchScheduledNotifications();
    }, [scheduledPage]);

    // Handle Form Reset
    const handleResetForm = () => {
        form.resetFields();
        setTargetType('all');
        setSelectedSingleUser(null);
        setSelectedGroupUsers([]);
        setIsScheduled(false);
        setScheduledDate(null);
        setScheduledTime(null);
        setFormMode('create');
        setEditingId(null);
    };

    // Load Pending Notification into Edit Mode
    const handleEditNotification = async (notification: Notification) => {
        handleResetForm();
        setFormMode('edit');
        setEditingId(notification.id);
        setFormModalOpen(true);

        form.setFieldsValue({
            title: notification.title,
            body: notification.body,
            type: notification.type
        });

        if (notification.scheduledAt) {
            setIsScheduled(true);
            const sched = dayjs(notification.scheduledAt);
            setScheduledDate(sched);
            setScheduledTime(sched);
        } else {
            setIsScheduled(false);
        }

        if (notification.userId) {
            setTargetType('single');
            setSelectedSingleUser({
                id: notification.userId,
                fullName: notification.userName || 'Đang tải...',
                isVerified: true,
                isActive: true,
                roles: ['USER']
            });

            // Fetch user detail for richer presentation
            try {
                const res = await getUserById(notification.userId);
                if (res.success && res.data) {
                    setSelectedSingleUser(res.data);
                }
            } catch (e) {
                console.error('Lỗi tải chi tiết user', e);
            }
        } else if (notification.userIds && notification.userIds.length > 0) {
            setTargetType('group');
            const placeholders = notification.userIds.map((id) => ({
                id,
                fullName: `User ID: ${id.slice(0, 8)}...`,
                isVerified: true,
                isActive: true,
                roles: ['USER'] as const
            }));
            setSelectedGroupUsers(placeholders as any[]);

            // Fetch list details asynchronously in parallel
            try {
                const fetchedDetails = await Promise.all(
                    notification.userIds.map(async (id) => {
                        try {
                            const res = await getUserById(id);
                            if (res.success && res.data) return res.data;
                        } catch (err) {
                            console.error(err);
                        }
                        return null;
                    })
                );
                const validUsers = fetchedDetails.filter((u): u is UserDetail => u !== null);
                if (validUsers.length > 0) {
                    setSelectedGroupUsers(validUsers);
                }
            } catch (e) {
                console.error('Lỗi tải nhóm user', e);
            }
        } else {
            setTargetType('all');
        }
    };

    // Handle Form Submit (Create / Edit)
    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();

            let userId: string | null = null;
            let userIds: string[] | null = null;

            if (targetType === 'single') {
                if (!selectedSingleUser) {
                    message.warning('Vui lòng chọn người nhận');
                    return;
                }
                userId = selectedSingleUser.id;
            } else if (targetType === 'group') {
                if (selectedGroupUsers.length === 0) {
                    message.warning('Vui lòng chọn ít nhất một người nhận cho nhóm');
                    return;
                }
                userIds = selectedGroupUsers.map((u: UserDetail) => u.id);
            }

            let scheduledAt: string | null = null;
            if (isScheduled && scheduledDate && scheduledTime) {
                const combined = dayjs()
                    .year(scheduledDate.year())
                    .month(scheduledDate.month())
                    .date(scheduledDate.date())
                    .hour(scheduledTime.hour())
                    .minute(scheduledTime.minute())
                    .second(0);
                scheduledAt = combined.toISOString();
            }

            setFormLoading(true);

            const payload = {
                title: values.title,
                body: values.body,
                type: values.type || 'SYSTEM',
                userId,
                userIds,
                scheduledAt,
                data: null
            };

            let response;
            if (formMode === 'create') {
                response = await createNotification(payload);
            } else {
                if (!editingId) return;
                response = await updateNotification(editingId, payload);
            }

            if (response.success) {
                message.success(
                    formMode === 'create'
                        ? (scheduledAt ? 'Đã đặt lịch gửi thông báo thành công' : 'Đã gửi thông báo thành công')
                        : 'Đã cập nhật thông báo thành công'
                );
                handleResetForm();
                setFormModalOpen(false);
                fetchSentNotifications();
                fetchScheduledNotifications();
            } else {
                message.error(response.message || 'Thao tác thất bại');
            }
        } catch (err: any) {
            if (err.errorFields) return; // Validation error handled by Form UI
            console.error(err);
            message.error(err.message || 'Thao tác thất bại');
        } finally {
            setFormLoading(false);
        }
    };

    // Handle Delete (Unsent only)
    const handleDeleteNotification = async (id: string) => {
        try {
            const response = await deleteNotification(id);
            if (response.success) {
                message.success('Đã xóa thông báo thành công');
                fetchScheduledNotifications();
                fetchSentNotifications();
            } else {
                message.error(response.message || 'Không thể xóa thông báo');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Không thể xóa thông báo');
        }
    };

    // Front-end filter lists
    const filteredSentNotifications = sentNotifications.filter(
        (n: Notification) =>
            n.title.toLowerCase().includes(sentSearch.toLowerCase()) ||
            n.body.toLowerCase().includes(sentSearch.toLowerCase())
    );

    const filteredScheduledNotifications = scheduledNotifications.filter(
        (n: Notification) =>
            n.title.toLowerCase().includes(scheduledSearch.toLowerCase()) ||
            n.body.toLowerCase().includes(scheduledSearch.toLowerCase())
    );

    // ==========================================
    // COLUMN DEFINITIONS FOR TABLES
    // ==========================================
    const sentColumns = [
        {
            title: 'Thông báo',
            key: 'content',
            render: (_: any, record: Notification) => {
                const cfg = NOTIFICATION_TYPE_CONFIG[record.type] || {
                    label: record.type,
                    tagColor: 'default',
                    iconColor: '#64748b',
                    bgColor: '#f1f5f9',
                    icon: <BellOutlined />
                };

                return (
                    <Space align="start">
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '8px',
                            background: cfg.bgColor,
                            color: cfg.iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 16,
                            marginTop: 2
                        }}>
                            {cfg.icon}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography.Text strong style={{ fontSize: '15px' }}>{record.title}</Typography.Text>
                            <Typography.Text type="secondary" style={{ fontSize: '13px', maxWidth: '280px' }} ellipsis>
                                {record.body}
                            </Typography.Text>
                            <div style={{ marginTop: 4 }}>
                                {record.userId ? (
                                    <Tag color="blue" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <UserOutlined /> To: {record.userName || `User ID: ${record.userId.slice(0, 8)}...`}
                                    </Tag>
                                ) : record.userIds && record.userIds.length > 0 ? (
                                    <Tag color="purple" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <TeamOutlined /> To: Nhóm ({record.userIds.length} user)
                                    </Tag>
                                ) : (
                                    <Tag color="cyan" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <GlobalOutlined /> To: Toàn hệ thống
                                    </Tag>
                                )}
                            </div>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Loại',
            dataIndex: 'type',
            key: 'type',
            width: 130,
            render: (type: NotificationType) => {
                const cfg = NOTIFICATION_TYPE_CONFIG[type];
                return (
                    <Tag color={cfg?.tagColor ?? 'default'} style={{ fontSize: '13px', borderRadius: '4px' }}>
                        {cfg?.label ?? type}
                    </Tag>
                );
            }
        },
        {
            title: 'Gửi lúc',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 160,
            render: (createdAt: string, record: Notification) => (
                <Typography.Text type="secondary" style={{ fontSize: '14px' }}>
                    {new Date(record.scheduledAt || createdAt).toLocaleString('vi-VN')}
                </Typography.Text>
            )
        },
        {
            title: 'Tỷ lệ đọc',
            key: 'readStats',
            width: 160,
            render: (_: any, record: Notification) => {
                if (record.sentCount === undefined || record.sentCount === 0) {
                    if (record.userId && record.userId !== '00000000-0000-0000-0000-000000000000') {
                        return (
                            <Tag color={record.isRead ? 'success' : 'default'} style={{ borderRadius: '4px', margin: 0, fontSize: '12px' }}>
                                {record.isRead ? 'Đã đọc' : 'Chưa đọc'}
                            </Tag>
                        );
                    }
                    return '—';
                }
                const ratio = record.readRatio ?? 0;
                return (
                    <Space direction="vertical" size={2} style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', width: '100%' }}>
                            <span style={{ fontWeight: 600 }}>{record.readCount}/{record.sentCount}</span>
                            <span style={{ color: '#64748B' }}>{ratio.toFixed(1)}%</span>
                        </div>
                        <Progress
                            percent={ratio}
                            showInfo={false}
                            size="small"
                            strokeColor={
                                ratio >= 75 ? '#10b981' :
                                    ratio >= 25 ? '#3b82f6' :
                                        ratio >= 5 ? '#f59e0b' : '#ef4444'
                            }
                            trailColor={isDarkMode ? '#303030' : '#f1f5f9'}
                            style={{ margin: 0 }}
                        />
                    </Space>
                );
            }
        },
        {
            title: 'Chi tiết',
            key: 'actions',
            width: 80,
            align: 'center' as const,
            render: (_: any, record: Notification) => (
                <Button
                    type="link"
                    icon={<EyeOutlined style={{ fontSize: 16 }} />}
                    onClick={() => {
                        setSelectedNotification(record);
                        setDetailModalOpen(true);
                    }}
                />
            )
        }
    ];

    const scheduledColumns = [
        {
            title: 'Thông báo',
            key: 'content',
            render: (_: any, record: Notification) => {
                const cfg = NOTIFICATION_TYPE_CONFIG[record.type] || {
                    label: record.type,
                    tagColor: 'default',
                    iconColor: '#64748b',
                    bgColor: '#f1f5f9',
                    icon: <BellOutlined />
                };

                return (
                    <Space align="start">
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '8px',
                            background: cfg.bgColor,
                            color: cfg.iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 16,
                            marginTop: 2
                        }}>
                            {cfg.icon}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography.Text strong style={{ fontSize: '15px' }}>{record.title}</Typography.Text>
                            <Typography.Text type="secondary" style={{ fontSize: '13px', maxWidth: '280px' }} ellipsis>
                                {record.body}
                            </Typography.Text>
                            <div style={{ marginTop: 4 }}>
                                {record.userId ? (
                                    <Tag color="blue" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <UserOutlined /> To: {record.userName || `User ID: ${record.userId}`}
                                    </Tag>
                                ) : record.userIds && record.userIds.length > 0 ? (
                                    <Tag color="purple" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <TeamOutlined /> To: Nhóm ({record.userIds.length} user)
                                    </Tag>
                                ) : (
                                    <Tag color="cyan" style={{ fontSize: '11px', margin: 0, borderRadius: '4px' }}>
                                        <GlobalOutlined /> To: Toàn hệ thống
                                    </Tag>
                                )}
                            </div>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Lịch gửi',
            dataIndex: 'scheduledAt',
            key: 'scheduledAt',
            width: 170,
            render: (scheduledAt: string) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#d97706' }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                        {scheduledAt ? new Date(scheduledAt).toLocaleString('vi-VN') : 'Hàng chờ'}
                    </span>
                </div>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 100,
            align: 'center' as const,
            render: (_: any, record: Notification) => (
                <Space size={0}>
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleEditNotification(record)}
                        title="Chỉnh sửa"
                    />
                    <Popconfirm
                        title="Hủy thông báo hẹn giờ?"
                        description="Bạn có chắc chắn muốn hủy bỏ gửi thông báo này?"
                        onConfirm={() => handleDeleteNotification(record.id)}
                        okText="Hủy lịch"
                        cancelText="Quay lại"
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

    return (
        <ConfigProvider
            theme={{
                token: {
                    fontSize: 16
                }
            }}
        >
            <div style={{ padding: '0px', fontSize: '16px' }}>
                <Row gutter={[24, 24]}>
                    {/* FULL WIDTH PANEL: SENT HISTORY AND SCHEDULED QUEUE TABS */}
                    <Col span={24}>
                        <Card
                            style={{
                                borderRadius: '12px',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                                border: isDarkMode ? '1px solid #303030' : '1px solid #e2e8f0',
                                background: isDarkMode ? '#1f1f1f' : '#ffffff'
                            }}
                            title={
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                                    <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <BellOutlined style={{ color: '#4f46e5' }} />
                                        <span>Quản lý thông báo</span>
                                    </Title>
                                    <Button
                                        type="primary"
                                        icon={<PlusOutlined />}
                                        onClick={() => {
                                            handleResetForm();
                                            setFormMode('create');
                                            setFormModalOpen(true);
                                        }}
                                        style={{
                                            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            height: '38px',
                                            fontWeight: 600,
                                            boxShadow: '0 4px 10px rgba(79, 70, 229, 0.2)'
                                        }}
                                    >
                                        Tạo thông báo mới
                                    </Button>
                                </div>
                            }
                        >
                            <Tabs
                                defaultActiveKey="sent"
                                items={[
                                    {
                                        key: 'sent',
                                        label: (
                                            <Space>
                                                <CheckCircleOutlined />
                                                <span>Lịch sử đã gửi</span>
                                                <Badge count={sentTotal} style={{ backgroundColor: '#10b981', marginLeft: 4 }} />
                                            </Space>
                                        ),
                                        children: (
                                            <div style={{ marginTop: 8 }}>
                                                <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
                                                    <Input
                                                        placeholder="Tìm kiếm tiêu đề, nội dung..."
                                                        prefix={<SearchOutlined />}
                                                        value={sentSearch}
                                                        onChange={(e) => setSentSearch(e.target.value)}
                                                        allowClear
                                                        style={{ flex: 1, borderRadius: '8px' }}
                                                    />
                                                    <Button
                                                        icon={<ReloadOutlined />}
                                                        onClick={fetchSentNotifications}
                                                        title="Tải lại danh sách"
                                                        style={{ borderRadius: '8px' }}
                                                    />
                                                </div>
                                                <Table
                                                    dataSource={filteredSentNotifications}
                                                    columns={sentColumns}
                                                    rowKey="id"
                                                    loading={sentLoading}
                                                    size="small"
                                                    pagination={{
                                                        current: sentPage,
                                                        pageSize: 8,
                                                        total: sentTotal,
                                                        showTotal: (total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total}`,
                                                        onChange: (p) => setSentPage(p),
                                                        size: 'small'
                                                    }}
                                                />
                                            </div>
                                        )
                                    },
                                    {
                                        key: 'scheduled',
                                        label: (
                                            <Space>
                                                <ClockCircleOutlined />
                                                <span>Hàng chờ gửi</span>
                                                <Badge count={scheduledTotal} style={{ backgroundColor: '#f59e0b', marginLeft: 4 }} />
                                            </Space>
                                        ),
                                        children: (
                                            <div style={{ marginTop: 8 }}>
                                                <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
                                                    <Input
                                                        placeholder="Tìm kiếm tiêu đề, nội dung..."
                                                        prefix={<SearchOutlined />}
                                                        value={scheduledSearch}
                                                        onChange={(e) => setScheduledSearch(e.target.value)}
                                                        allowClear
                                                        style={{ flex: 1, borderRadius: '8px' }}
                                                    />
                                                    <Button
                                                        icon={<ReloadOutlined />}
                                                        onClick={fetchScheduledNotifications}
                                                        title="Tải lại danh sách"
                                                        style={{ borderRadius: '8px' }}
                                                    />
                                                </div>
                                                <Table
                                                    dataSource={filteredScheduledNotifications}
                                                    columns={scheduledColumns}
                                                    rowKey="id"
                                                    loading={scheduledLoading}
                                                    size="small"
                                                    pagination={{
                                                        current: scheduledPage,
                                                        pageSize: 8,
                                                        total: scheduledTotal,
                                                        showTotal: (total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total}`,
                                                        onChange: (p) => setScheduledPage(p),
                                                        size: 'small'
                                                    }}
                                                />
                                            </div>
                                        )
                                    }
                                ]}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* Create/Edit Notification Modal */}
                <Modal
                    title={
                        <Space align="center" style={{ color: formMode === 'create' ? '#4f46e5' : '#d97706', fontSize: '16px', fontWeight: 700 }}>
                            {formMode === 'create' ? <SendOutlined /> : <EditOutlined />}
                            <span>{formMode === 'create' ? 'Tạo thông báo mới' : 'Chỉnh sửa thông báo'}</span>
                        </Space>
                    }
                    open={formModalOpen}
                    onCancel={() => {
                        setFormModalOpen(false);
                        handleResetForm();
                    }}
                    footer={null}
                    width={650}
                    destroyOnClose
                >
                    <Form
                        form={form}
                        layout="vertical"
                        style={{ marginTop: 20 }}
                        onFinish={handleSubmit}
                    >
                        <Form.Item
                            name="title"
                            label={<span style={{ fontWeight: 600 }}>Tiêu đề</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập tiêu đề thông báo' }]}
                        >
                            <Input placeholder="Nhập tiêu đề thông báo..." maxLength={100} showCount />
                        </Form.Item>

                        <Form.Item
                            name="body"
                            label={<span style={{ fontWeight: 600 }}>Nội dung thông báo</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập nội dung thông báo' }]}
                        >
                            <Input.TextArea
                                rows={4}
                                placeholder="Nhập nội dung thông báo cụ thể gửi đến người dùng..."
                                maxLength={500}
                                showCount
                            />
                        </Form.Item>

                        <Form.Item
                            name="type"
                            label={<span style={{ fontWeight: 600 }}>Loại thông báo</span>}
                            initialValue="SYSTEM"
                        >
                            <Select placeholder="Chọn loại thông báo">
                                {Object.entries(NOTIFICATION_TYPE_CONFIG).map(([key, cfg]) => (
                                    <Select.Option key={key} value={key}>
                                        <Space>
                                            <span style={{ color: cfg.iconColor, display: 'inline-flex', alignItems: 'center' }}>
                                                {cfg.icon}
                                            </span>
                                            <span>{cfg.label}</span>
                                        </Space>
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>

                        {/* Receiver Target Selection */}
                        <Form.Item label={<span style={{ fontWeight: 600 }}>Đối tượng nhận</span>} required>
                            <Radio.Group
                                value={targetType}
                                onChange={(e) => setTargetType(e.target.value)}
                                optionType="button"
                                buttonStyle="solid"
                                style={{ width: '100%', display: 'flex', marginBottom: 12 }}
                            >
                                <Radio.Button value="all" style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    <GlobalOutlined /> Tất cả
                                </Radio.Button>
                                <Radio.Button value="single" style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    <UserOutlined /> Một người
                                </Radio.Button>
                                <Radio.Button value="group" style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    <TeamOutlined /> Nhóm user
                                </Radio.Button>
                            </Radio.Group>

                            {/* Conditional Render Single User Selection */}
                            {targetType === 'single' && (
                                <div>
                                    {selectedSingleUser ? (
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '10px 16px',
                                            background: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : '#f0fdf4',
                                            border: isDarkMode ? '1px solid #10b981' : '1px solid #bbf7d0',
                                            borderRadius: '8px'
                                        }}>
                                            <Space>
                                                <Avatar style={{ backgroundColor: '#10b981' }}>
                                                    {selectedSingleUser.fullName.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{selectedSingleUser.fullName}</div>
                                                    <div style={{ fontSize: '11px', color: '#6b7280' }}>
                                                        {selectedSingleUser.email || selectedSingleUser.phone}
                                                    </div>
                                                </div>
                                            </Space>
                                            <Button
                                                type="text"
                                                danger
                                                shape="circle"
                                                icon={<CloseCircleOutlined />}
                                                onClick={() => setSelectedSingleUser(null)}
                                            />
                                        </div>
                                    ) : (
                                        <Button
                                            type="dashed"
                                            block
                                            icon={<PlusOutlined />}
                                            onClick={() => setUserModalOpen(true)}
                                            style={{ height: '46px', borderRadius: '8px', color: '#4f46e5', borderColor: '#818cf8' }}
                                        >
                                            Chọn người dùng nhận thông báo
                                        </Button>
                                    )}
                                </div>
                            )}

                            {/* Conditional Render Group Selection */}
                            {targetType === 'group' && (
                                <div>
                                    <Button
                                        type="dashed"
                                        block
                                        icon={<PlusOutlined />}
                                        onClick={() => setUserModalOpen(true)}
                                        style={{ height: '46px', borderRadius: '8px', color: '#4f46e5', borderColor: '#818cf8', marginBottom: 12 }}
                                    >
                                        Chọn nhóm người dùng nhận ({selectedGroupUsers.length} đã chọn)
                                    </Button>
                                    {selectedGroupUsers.length > 0 && (
                                        <Card
                                            size="small"
                                            styles={{ body: { padding: '10px 12px' } }}
                                            style={{ background: isDarkMode ? '#141414' : '#f8fafc', borderRadius: '8px', border: isDarkMode ? '1px solid #303030' : '1px solid #e2e8f0' }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                                <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                                                    Danh sách người nhận:
                                                </span>
                                                <Button
                                                    type="link"
                                                    danger
                                                    size="small"
                                                    onClick={() => setSelectedGroupUsers([])}
                                                    style={{ padding: 0, height: 'auto', fontSize: '11px' }}
                                                >
                                                    Xóa tất cả
                                                </Button>
                                            </div>
                                            <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                {selectedGroupUsers.map((user: UserDetail) => (
                                                    <Tag
                                                        key={user.id}
                                                        closable
                                                        onClose={() => setSelectedGroupUsers(selectedGroupUsers.filter((u: UserDetail) => u.id !== user.id))}
                                                        color="blue"
                                                        style={{ borderRadius: '4px', margin: 0, display: 'flex', alignItems: 'center', gap: '4px' }}
                                                    >
                                                        {user.fullName}
                                                    </Tag>
                                                ))}
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            )}
                        </Form.Item>

                        {/* Scheduling Send Toggle */}
                        <div style={{
                            padding: '12px 16px',
                            background: isDarkMode ? '#141414' : '#f8fafc',
                            border: isDarkMode ? '1px solid #303030' : '1px solid #e2e8f0',
                            borderRadius: '8px',
                            marginBottom: 24
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Space>
                                    <ClockCircleOutlined style={{ color: '#4f46e5' }} />
                                    <span style={{ fontWeight: 600, fontSize: '13px' }}>Đặt lịch gửi thông báo</span>
                                </Space>
                                <Switch
                                    checked={isScheduled}
                                    onChange={(checked) => {
                                        setIsScheduled(checked);
                                        if (checked && !scheduledDate) {
                                            setScheduledDate(dayjs());
                                            setScheduledTime(dayjs().add(5, 'minute'));
                                        }
                                    }}
                                    size="small"
                                />
                            </div>
                            {isScheduled && (
                                <div style={{ marginTop: 12 }}>
                                    <Row gutter={12}>
                                        <Col span={12}>
                                            <DatePicker
                                                placeholder="Chọn ngày"
                                                value={scheduledDate}
                                                onChange={(date) => setScheduledDate(date)}
                                                style={{ width: '100%' }}
                                                disabledDate={(current) => current && current.isBefore(dayjs().startOf('day'))}
                                                allowClear={false}
                                            />
                                        </Col>
                                        <Col span={12}>
                                            <TimePicker
                                                placeholder="Chọn giờ"
                                                format="HH:mm"
                                                value={scheduledTime}
                                                onChange={(time) => setScheduledTime(time)}
                                                style={{ width: '100%' }}
                                                allowClear={false}
                                            />
                                        </Col>
                                    </Row>
                                </div>
                            )}
                        </div>

                        <Form.Item style={{ marginBottom: 0 }}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={formLoading}
                                icon={<SendOutlined />}
                                block
                                style={{
                                    height: '45px',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    background: formMode === 'create' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                    border: 'none',
                                    boxShadow: '0 4px 10px rgba(79, 70, 229, 0.15)'
                                }}
                            >
                                {formMode === 'create' ? (isScheduled ? 'Lên lịch gửi' : 'Gửi ngay lập tức') : 'Lưu thay đổi'}
                            </Button>
                        </Form.Item>
                    </Form>
                </Modal>

                {/* User Selection Modal (Single or Multi-select) */}
                <UserSelectionModal
                    open={userModalOpen}
                    onClose={() => setUserModalOpen(false)}
                    mode={targetType === 'single' ? 'single' : 'multiple'}
                    initialSelection={targetType === 'single' ? (selectedSingleUser ? [selectedSingleUser] : []) : selectedGroupUsers}
                    onConfirm={(selected) => {
                        if (targetType === 'single') {
                            setSelectedSingleUser(selected[0] || null);
                        } else {
                            setSelectedGroupUsers(selected);
                        }
                    }}
                />

                {/* Notification Detail Modal */}
                <NotificationDetailModal
                    notification={selectedNotification}
                    open={detailModalOpen}
                    onClose={() => {
                        setDetailModalOpen(false);
                        setSelectedNotification(null);
                    }}
                />
            </div>
        </ConfigProvider>
    );
};

export default NotificationsPage;
