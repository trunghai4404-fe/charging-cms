import { useState, useEffect } from 'react';
import {
    Table,
    Button,
    Space,
    Tag,
    Modal,
    Form,
    Input,
    Select,
    DatePicker,
    message,
    Card,
    Typography,
    Popconfirm,
    Row,
    Col,
    Avatar,
    Switch,
    InputNumber,
    Radio,
    Tabs,
    Tooltip,
    Divider,
    theme
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    GiftOutlined,
    UserOutlined,
    SearchOutlined,
    HistoryOutlined,
    CloseCircleOutlined,
} from '@ant-design/icons';
import type {
    UserVoucher,
    VoucherTemplate,
    VoucherCampaign,
    CreateUserVoucherCampaignPayload,
    MembershipTier
} from '../types/loyalty';
import {
    getUserVouchers,
    createUserVoucher,
    updateUserVoucher,
    deleteUserVoucher,
    getVoucherTemplates,
    getVoucherCampaigns,
    cancelVoucherCampaign,
    getMembershipTiers
} from '../services/loyalty.services';
import { getUsers, getUserById } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import dayjs from 'dayjs';
import { mapNameTier } from '../constants/constatnts';

const { Text } = Typography;

const AUDIENCE_TYPE_MAP: Record<string, { label: string; color: string }> = {
    ONE_USER: { label: '1 Người dùng', color: 'blue' },
    SELECTED_USERS: { label: 'Nhóm người dùng', color: 'purple' },
    ALL_USERS: { label: 'Tất cả người dùng', color: 'green' },
    TIER_CODES: { label: 'Hạng thành viên cụ thể', color: 'orange' },
    MIN_TIER_LEVEL: { label: 'Từ hạng tối thiểu', color: 'cyan' },
};

const CAMPAIGN_STATUS_MAP: Record<string, { label: string; color: string }> = {
    COMPLETED: { label: 'Hoàn thành', color: 'success' },
    CANCELLED: { label: 'Đã hủy', color: 'error' },
};

export const UserVouchersTab = () => {
    const { token } = theme.useToken();
    // Sub-tab State
    const [activeSubTab, setActiveSubTab] = useState('vouchers');

    // Vouchers (Ví Voucher Cá nhân) States
    const [vouchers, setVouchers] = useState<UserVoucher[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(false);
    const [userIdFilter, setUserIdFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    // Campaigns States
    const [campaigns, setCampaigns] = useState<VoucherCampaign[]>([]);
    const [campaignTotal, setCampaignTotal] = useState(0);
    const [campaignPage, setCampaignPage] = useState(1);
    const [campaignPageSize, setCampaignPageSize] = useState(10);
    const [campaignLoading, setCampaignLoading] = useState(false);
    const [campaignStatusFilter, setCampaignStatusFilter] = useState<string>('');

    // Shared Form & Modal States
    const [modalOpen, setModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [editingVoucher, setEditingVoucher] = useState<UserVoucher | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Selection / Master Data
    const [templatesList, setTemplatesList] = useState<VoucherTemplate[]>([]);
    const [usersList, setUsersList] = useState<UserDetail[]>([]);
    const [userLoading, setUserLoading] = useState(false);
    const [tiersList, setTiersList] = useState<MembershipTier[]>([]);
    const [userMap, setUserMap] = useState<Record<string, UserDetail>>({});

    // Watch dynamic fields for form
    const watchAudienceType = Form.useWatch('audienceType', form);
    const watchExpiryType = Form.useWatch('expiryType', form);
    const watchUserIds = Form.useWatch('userIds', form);
    const watchUserId = Form.useWatch('userId', form);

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

    const fetchVouchers = async () => {
        setLoading(true);
        try {
            const res = await getUserVouchers({
                page,
                pageSize,
                userId: userIdFilter.trim() || undefined,
                status: statusFilter || undefined
            });
            if (res.success && res.data) {
                const items = res.data.items || [];
                setVouchers(items);
                setTotal(res.data.total || 0);

                const ids = items.map(item => item.userId).filter(Boolean);
                fetchUserDetailsForIds(ids);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải danh sách voucher của người dùng');
        } finally {
            setLoading(false);
        }
    };

    const fetchCampaigns = async () => {
        setCampaignLoading(true);
        try {
            const res = await getVoucherCampaigns({
                page: campaignPage,
                pageSize: campaignPageSize,
                status: campaignStatusFilter || undefined
            });
            if (res.success && res.data) {
                setCampaigns(res.data.items || []);
                setCampaignTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải danh sách chiến dịch phát hành');
        } finally {
            setCampaignLoading(false);
        }
    };

    const fetchTemplates = async () => {
        try {
            const res = await getVoucherTemplates({ isActive: true, page: 1, pageSize: 100 });
            if (res.success && res.data) {
                setTemplatesList(res.data.items || []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchTiers = async () => {
        try {
            const res = await getMembershipTiers();
            if (res.success && res.data) {
                setTiersList(res.data || []);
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
                const items = res.data.items || [];
                setUsersList(items);
                // Cache user details
                setUserMap(prev => {
                    const next = { ...prev };
                    items.forEach(u => {
                        next[u.id] = u;
                    });
                    return next;
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setUserLoading(false);
        }
    };

    useEffect(() => {
        fetchVouchers();
    }, [page, pageSize, userIdFilter, statusFilter]);

    useEffect(() => {
        fetchCampaigns();
    }, [campaignPage, campaignPageSize, campaignStatusFilter]);

    useEffect(() => {
        fetchTemplates();
        fetchTiers();
        handleSearchUsers('a'); // load initial
    }, []);

    const handleOpenCreate = () => {
        setEditingVoucher(null);
        form.resetFields();
        form.setFieldsValue({
            audienceType: 'ONE_USER',
            expiryType: 'expiredAt',
            issuedFrom: 'ADMIN_CAMPAIGN',
            useSharedCode: true,
            validDays: 30,
            expiredAt: dayjs().add(30, 'day'),
            status: 'AVAILABLE'
        });
        setModalOpen(true);
    };

    const handleOpenEdit = (record: UserVoucher) => {
        setEditingVoucher(record);
        form.resetFields();
        form.setFieldsValue({
            userId: record.userId,
            voucherTemplateId: record.voucherTemplateId,
            voucherCode: record.voucherCode,
            status: record.status,
            issuedFrom: record.issuedFrom,
            expiredAt: record.expiredAt ? dayjs(record.expiredAt) : null,
            invoiceId: record.invoiceId
        });
        if (record.userId) {
            const cachedUser = userMap[record.userId];
            if (!cachedUser) {
                const detail: UserDetail = {
                    id: record.userId,
                    fullName: record.userFullName || 'Thành viên',
                    email: record.userEmail || '',
                    phone: '',
                    isActive: true,
                    isVerified: true,
                    roles: []
                };
                setUserMap(prev => ({ ...prev, [record.userId]: detail }));
            }
        }
        setModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await deleteUserVoucher(id);
            if (res.success) {
                message.success('Đã xóa voucher của người dùng thành công');
                fetchVouchers();
            } else {
                message.error(res.message || 'Xóa voucher thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra');
        }
    };

    const handleCancelCampaignClick = async (id: string) => {
        try {
            const res = await cancelVoucherCampaign(id);
            if (res.success) {
                message.success('Đã hủy chiến dịch phát hành thành công. Các voucher chưa sử dụng đã bị vô hiệu hóa.');
                fetchCampaigns();
                fetchVouchers();
            } else {
                message.error(res.message || 'Hủy chiến dịch thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra khi hủy chiến dịch');
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setSubmitting(true);

            let res;
            if (editingVoucher) {
                // Keep same update logic for single user voucher
                const payload = {
                    userId: values.userId,
                    voucherTemplateId: values.voucherTemplateId,
                    voucherCode: values.voucherCode,
                    status: values.status,
                    issuedFrom: values.issuedFrom,
                    expiredAt: values.expiredAt ? values.expiredAt.toISOString() : null,
                    invoiceId: values.invoiceId || null
                };
                res = await updateUserVoucher(editingVoucher.id, payload);
            } else {
                // Issuing Voucher through a Campaign
                const payload: CreateUserVoucherCampaignPayload = {
                    voucherTemplateId: values.voucherTemplateId,
                    audienceType: values.audienceType,
                    campaignName: values.campaignName,
                    voucherCode: values.voucherCode || null,
                    issuedFrom: values.issuedFrom,
                    useSharedCode: values.audienceType === 'ONE_USER' ? false : (values.useSharedCode ?? true),
                };

                // Inject targeted users or levels
                if (values.audienceType === 'ONE_USER') {
                    payload.userId = values.userId;
                } else if (values.audienceType === 'SELECTED_USERS') {
                    payload.userIds = values.userIds;
                } else if (values.audienceType === 'TIER_CODES') {
                    payload.tierCodes = values.tierCodes;
                } else if (values.audienceType === 'MIN_TIER_LEVEL') {
                    payload.minTierLevel = values.minTierLevel;
                }

                // Handle validDays vs expiredAt
                if (values.expiryType === 'validDays') {
                    payload.validDays = values.validDays;
                    payload.expiredAt = null;
                } else {
                    payload.expiredAt = values.expiredAt ? values.expiredAt.toISOString() : null;
                    payload.validDays = null;
                }

                res = await createUserVoucher(payload);
            }

            if (res.success) {
                message.success(editingVoucher ? 'Cập nhật voucher thành công' : 'Bắt đầu phát hành chiến dịch voucher thành công');
                setModalOpen(false);
                fetchVouchers();
                fetchCampaigns();
                if (!editingVoucher) {
                    setActiveSubTab('campaigns'); // switch to campaigns tab
                }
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

    const getStatusTag = (status: string) => {
        let color = 'default';
        let text = status;
        if (status === 'AVAILABLE') { color = 'success'; text = 'Khả dụng'; }
        if (status === 'USED') { color = 'blue'; text = 'Đã dùng'; }
        if (status === 'EXPIRED') { color = 'error'; text = 'Hết hạn'; }
        if (status === 'CANCELLED') { color = 'warning'; text = 'Hủy bỏ'; }
        return <Tag color={color} style={{ borderRadius: '4px' }}>{text}</Tag>;
    };

    const getIssuedFromTag = (issued: string) => {
        let color = 'cyan';
        let text = issued;
        if (issued === 'ADMIN_CAMPAIGN') { color = 'geekblue'; text = 'Chiến dịch Admin'; }
        if (issued === 'POINT_REDEEM') { color = 'orange'; text = 'Đổi điểm'; }
        if (issued === 'MEMBERSHIP_REWARD') { color = 'gold'; text = 'Thưởng hạng'; }
        if (issued === 'SYSTEM_EVENT') { color = 'magenta'; text = 'Sự kiện hệ thống'; }
        return <Tag color={color} style={{ fontSize: '12px' }}>{text}</Tag>;
    };

    // Recalculate options for user select dynamically using cached details
    const selectedUserIds = watchUserIds || [];
    const singleUserId = watchUserId;
    const activeUserIds = new Set<string>();
    if (Array.isArray(selectedUserIds)) {
        selectedUserIds.forEach(id => activeUserIds.add(id));
    }
    if (singleUserId) activeUserIds.add(singleUserId);

    const mergedUsersList = [...usersList];
    activeUserIds.forEach(id => {
        if (!mergedUsersList.some(u => u.id === id) && userMap[id]) {
            mergedUsersList.push(userMap[id]);
        }
    });

    const renderCampaignAudienceConfig = (record: VoucherCampaign) => {
        try {
            const config = JSON.parse(record.audienceConfigJson || '{}');
            if (record.audienceType === 'TIER_CODES') {
                const codes = config.tierCodes || [];
                return `Nhóm hạng: ${codes.join(', ')}`;
            }
            if (record.audienceType === 'MIN_TIER_LEVEL') {
                const level = config.minTierLevel;
                const tierName = tiersList.find(t => t.level === level)?.name || `Cấp độ ${level}`;
                return `Hạng tối thiểu: ${tierName}`;
            }
            if (record.audienceType === 'SELECTED_USERS') {
                const count = config.userIds ? config.userIds.length : 0;
                return `${count} thành viên được chọn`;
            }
            if (record.audienceType === 'ONE_USER') {
                return '1 thành viên';
            }
            return 'Tất cả thành viên active';
        } catch {
            return record.audienceConfigJson || 'N/A';
        }
    };

    const voucherColumns = [
        {
            title: 'Mã Voucher / Mẫu nguồn',
            key: 'voucherCode',
            width: 260,
            render: (_: any, record: UserVoucher) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, fontSize: '14.5px', color: token.colorTextHeading }}>
                        <GiftOutlined style={{ marginRight: 4, color: '#ec4899' }} />
                        {record.voucherCode}
                    </span>
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                        Mẫu: {record.templateName || 'Đang tải...'} ({record.templateCode})
                    </span>
                    {record.campaignId && (
                        <span style={{ fontSize: '12px', color: '#6366f1', marginTop: 2 }}>
                            <HistoryOutlined style={{ marginRight: 2 }} />
                            Thuộc chiến dịch
                        </span>
                    )}
                </div>
            )
        },
        {
            title: 'Thành viên sở hữu',
            key: 'user',
            render: (_: any, record: UserVoucher) => {
                const cachedUser = userMap[record.userId];
                return (
                    <Space>
                        <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#ec4899' }} />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '13.5px' }}>
                                {cachedUser?.fullName || record.userFullName || 'Thành viên'}
                            </span>
                            <span style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                                Email: {cachedUser?.email || record.userEmail || 'N/A'}
                            </span>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Ưu đãi',
            key: 'discount',
            width: 150,
            render: (_: any, record: UserVoucher) => {
                const isPercent = record.discountType === 'PERCENTAGE';
                const val = record.discountValue || 0;
                return (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 700, color: isPercent ? token.colorInfo : token.colorPrimary, fontSize: '13.5px' }}>
                            {isPercent ? `${val}%` : `${val.toLocaleString('vi-VN')} VND`}
                        </span>
                        <span style={{ fontSize: '12px', color: token.colorTextDescription }}>
                            Đơn tối thiểu: {(record.minInvoiceAmount || 0).toLocaleString('vi-VN')}
                        </span>
                    </div>
                );
            }
        },
        {
            title: 'Nguồn cấp',
            dataIndex: 'issuedFrom',
            key: 'issuedFrom',
            width: 140,
            render: (issued: string) => getIssuedFromTag(issued)
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 110,
            render: (status: string) => getStatusTag(status)
        },
        {
            title: 'Hạn sử dụng',
            dataIndex: 'expiredAt',
            key: 'expiredAt',
            width: 160,
            render: (d: string, record: UserVoucher) => (
                <div style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                    <div>Hết hạn: {d ? dayjs(d).format('DD/MM/YYYY HH:mm') : 'Vô thời hạn'}</div>
                    {record.usedAt && (
                        <div style={{ color: token.colorPrimary }}>Sử dụng: {dayjs(record.usedAt).format('DD/MM/YYYY HH:mm')}</div>
                    )}
                </div>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 110,
            align: 'center' as const,
            render: (_: any, record: UserVoucher) => (
                <Space size={0}>
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleOpenEdit(record)}
                        title="Chỉnh sửa chi tiết"
                    />
                    <Popconfirm
                        title="Thu hồi voucher của người dùng?"
                        description="Voucher này sẽ bị xóa vĩnh viễn khỏi ví người dùng."
                        onConfirm={() => handleDelete(record.id)}
                        okText="Thu hồi"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                            title="Xóa/Thu hồi"
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const campaignColumns = [
        {
            title: 'Tên chiến dịch / Voucher',
            key: 'campaignName',
            width: 250,
            render: (_: any, record: VoucherCampaign) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, fontSize: '14.5px', color: token.colorTextHeading }}>
                        {record.name}
                    </span>
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                        Mẫu: {record.voucherTemplateName || 'N/A'} ({record.voucherTemplateCode})
                    </span>
                </div>
            )
        },
        {
            title: 'Hình thức phát',
            key: 'audience',
            width: 220,
            render: (_: any, record: VoucherCampaign) => {
                const aud = AUDIENCE_TYPE_MAP[record.audienceType];
                return (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <Tag color={aud?.color || 'default'} style={{ width: 'fit-content' }}>
                            {aud?.label || record.audienceType}
                        </Tag>
                        <span style={{ fontSize: '12.5px', color: token.colorTextSecondary, marginTop: 4 }}>
                            {renderCampaignAudienceConfig(record)}
                        </span>
                    </div>
                );
            }
        },
        {
            title: 'Mã phát hành',
            key: 'codeConfig',
            width: 140,
            render: (_: any, record: VoucherCampaign) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {record.useSharedCode ? (
                        <>
                            <Tag color="cyan" style={{ fontSize: '12px' }}>Dùng chung mã</Tag>
                            <span style={{ fontWeight: 700, fontSize: '14px', marginTop: 2 }}>{record.sharedVoucherCode}</span>
                        </>
                    ) : (
                        <Tag color="blue" style={{ width: 'fit-content', fontSize: '12px' }}>Mã ngẫu nhiên riêng</Tag>
                    )}
                </div>
            )
        },
        {
            title: 'Thống kê nhận',
            key: 'stats',
            width: 180,
            render: (_: any, record: VoucherCampaign) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px' }}>
                    <div>Mục tiêu: <span style={{ fontWeight: 600 }}>{record.totalTargetUsers}</span></div>
                    <div style={{ color: '#16a34a' }}>Đã gửi: <span style={{ fontWeight: 600 }}>{record.issuedCount}</span></div>
                    <div style={{ color: '#dc2626' }}>Bị bỏ qua: <span style={{ fontWeight: 600 }}>{record.skippedCount}</span></div>
                </div>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 110,
            render: (status: string) => {
                const val = CAMPAIGN_STATUS_MAP[status];
                return <Tag color={val?.color || 'default'}>{val?.label || status}</Tag>;
            }
        },
        {
            title: 'Thời gian tạo / Hết hạn',
            key: 'dates',
            width: 180,
            render: (_: any, record: VoucherCampaign) => (
                <div style={{ fontSize: '11px', color: token.colorTextSecondary }}>
                    <div>Ngày phát: {dayjs(record.createdAt).format('DD/MM/YYYY HH:mm')}</div>
                    <div>Hết hạn: {record.expiredAt ? dayjs(record.expiredAt).format('DD/MM/YYYY HH:mm') : 'Hạn ngày (validDays)'}</div>
                </div>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 110,
            align: 'center' as const,
            render: (_: any, record: VoucherCampaign) => (
                <Space>
                    {record.status === 'COMPLETED' ? (
                        <Popconfirm
                            title="Hủy chiến dịch phát hành này?"
                            description="Tất cả các voucher AVAILABLE của chiến dịch này sẽ bị chuyển thành CANCELLED."
                            onConfirm={() => handleCancelCampaignClick(record.id)}
                            okText="Hủy chiến dịch"
                            cancelText="Đóng"
                            okButtonProps={{ danger: true }}
                        >
                            <Button
                                type="link"
                                danger
                                icon={<CloseCircleOutlined />}
                                title="Hủy chiến dịch"
                            >
                                Hủy bỏ
                            </Button>
                        </Popconfirm>
                    ) : (
                        <Text type="secondary" style={{ fontSize: '11px' }}>Không có</Text>
                    )}
                </Space>
            )
        }
    ];

    const subTabItems = [
        {
            key: 'vouchers',
            label: (
                <span style={{ fontSize: '13.5px' }}>
                    <GiftOutlined /> Ví Voucher cá nhân
                </span>
            ),
            children: (
                <div>
                    <div style={{ marginBottom: 16 }}>
                        <Row gutter={16}>
                            <Col span={10}>
                                <Input
                                    placeholder="Lọc theo ID hoặc Email người dùng..."
                                    prefix={<SearchOutlined />}
                                    value={userIdFilter}
                                    onChange={(e) => setUserIdFilter(e.target.value)}
                                    allowClear
                                />
                            </Col>
                            <Col span={6}>
                                <Select
                                    placeholder="Lọc theo trạng thái"
                                    style={{ width: '100%' }}
                                    value={statusFilter}
                                    onChange={(val) => setStatusFilter(val)}
                                    allowClear
                                >
                                    <Select.Option value="AVAILABLE">Khả dụng</Select.Option>
                                    <Select.Option value="USED">Đã sử dụng</Select.Option>
                                    <Select.Option value="EXPIRED">Hết hạn</Select.Option>
                                    <Select.Option value="CANCELLED">Đã hủy</Select.Option>
                                </Select>
                            </Col>
                        </Row>
                    </div>

                    <Table
                        dataSource={vouchers}
                        columns={voucherColumns}
                        rowKey="id"
                        loading={loading}
                        pagination={{
                            current: page,
                            pageSize,
                            total,
                            onChange: (p, ps) => { setPage(p); setPageSize(ps); },
                            showTotal: (t) => `Tổng cộng: ${t} voucher`
                        }}
                        size="middle"
                        style={{ fontFamily: '"Nunito Sans", sans-serif' }}
                    />
                </div>
            )
        },
        {
            key: 'campaigns',
            label: (
                <span style={{ fontSize: '13.5px' }}>
                    <HistoryOutlined /> Chiến dịch phát hành
                </span>
            ),
            children: (
                <div>
                    <div style={{ marginBottom: 16 }}>
                        <Row gutter={16}>
                            <Col span={6}>
                                <Select
                                    placeholder="Lọc trạng thái chiến dịch"
                                    style={{ width: '100%' }}
                                    value={campaignStatusFilter}
                                    onChange={(val) => setCampaignStatusFilter(val)}
                                    allowClear
                                >
                                    <Select.Option value="COMPLETED">Hoàn thành</Select.Option>
                                    <Select.Option value="CANCELLED">Đã hủy</Select.Option>
                                </Select>
                            </Col>
                        </Row>
                    </div>

                    <Table
                        dataSource={campaigns}
                        columns={campaignColumns}
                        rowKey="id"
                        loading={campaignLoading}
                        pagination={{
                            current: campaignPage,
                            pageSize: campaignPageSize,
                            total: campaignTotal,
                            onChange: (p, ps) => { setCampaignPage(p); setCampaignPageSize(ps); },
                            showTotal: (t) => `Tổng cộng: ${t} chiến dịch`
                        }}
                        size="middle"
                        style={{ fontFamily: '"Nunito Sans", sans-serif' }}
                    />
                </div>
            )
        }
    ];

    return (
        <div>
            <Card
                title={
                    <Space style={{ color: token.colorPrimary, fontSize: '16px', fontWeight: 700 }}>
                        <GiftOutlined />
                        <span>Phân phối Voucher & Ví Voucher Người dùng</span>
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
                        Tạo Chiến dịch phát hành Voucher
                    </Button>
                }
                style={{
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${token.colorBorderSecondary}`
                }}
            >
                <Tabs
                    activeKey={activeSubTab}
                    onChange={setActiveSubTab}
                    items={subTabItems}
                    type="line"
                    size="middle"
                />
            </Card>

            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <GiftOutlined />
                        <span>{editingVoucher ? 'Cập nhật Voucher Người dùng' : 'Phát hành Voucher theo Chiến dịch'}</span>
                    </Space>
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleSubmit}
                confirmLoading={submitting}
                okText={editingVoucher ? 'Lưu cập nhật' : 'Bắt đầu phát hành'}
                cancelText="Hủy"
                width={editingVoucher ? 520 : 680}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    style={{ marginTop: 16 }}
                >
                    {!editingVoucher ? (
                        <>
                            <Row gutter={16}>
                                <Col span={24}>
                                    <Form.Item
                                        name="campaignName"
                                        label={<span style={{ fontWeight: 600 }}>Tên chiến dịch phát hành</span>}
                                        rules={[{ required: true, message: 'Vui lòng nhập tên chiến dịch phát hành' }]}
                                    >
                                        <Input placeholder="Ví dụ: Tặng quà mùa hè cho khách hàng VIP, Thưởng hạng Đồng..." />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item
                                        name="voucherTemplateId"
                                        label={<span style={{ fontWeight: 600 }}>Mẫu Voucher gốc</span>}
                                        rules={[{ required: true, message: 'Vui lòng chọn mẫu voucher áp dụng' }]}
                                    >
                                        <Select placeholder="Chọn mẫu voucher">
                                            {templatesList.map((t) => (
                                                <Select.Option key={t.id} value={t.id}>
                                                    {t.name} (Min: {t.minInvoiceAmount.toLocaleString('vi-VN')} VND - {t.discountType === 'PERCENTAGE' ? `Giảm ${t.discountValue}%` : `Giảm ${t.discountValue.toLocaleString('vi-VN')} VND`})
                                                </Select.Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="audienceType"
                                        label={<span style={{ fontWeight: 600 }}>Đối tượng nhận</span>}
                                        rules={[{ required: true }]}
                                    >
                                        <Select placeholder="Chọn nhóm đối tượng">
                                            <Select.Option value="ONE_USER">Gửi 1 người dùng cụ thể</Select.Option>
                                            <Select.Option value="SELECTED_USERS">Gửi nhóm người dùng được chọn</Select.Option>
                                            <Select.Option value="ALL_USERS">Gửi toàn bộ người dùng hệ thống</Select.Option>
                                            <Select.Option value="TIER_CODES">Gửi theo các Hạng thành viên cụ thể</Select.Option>
                                            <Select.Option value="MIN_TIER_LEVEL">Gửi từ Hạng tối thiểu trở lên</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>

                            {/* Conditional inputs depending on audienceType */}
                            {watchAudienceType === 'ONE_USER' && (
                                <Form.Item
                                    name="userId"
                                    label={<span style={{ fontWeight: 600 }}>Chọn thành viên nhận</span>}
                                    rules={[{ required: true, message: 'Vui lòng chọn thành viên nhận' }]}
                                >
                                    <Select
                                        showSearch
                                        placeholder="Tìm theo tên hoặc email thành viên..."
                                        onSearch={handleSearchUsers}
                                        loading={userLoading}
                                        filterOption={false}
                                    >
                                        {mergedUsersList.map((u) => (
                                            <Select.Option key={u.id} value={u.id}>
                                                {u.fullName} ({u.email || u.phone})
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )}

                            {watchAudienceType === 'SELECTED_USERS' && (
                                <Form.Item
                                    name="userIds"
                                    label={<span style={{ fontWeight: 600 }}>Chọn nhóm thành viên nhận (Chọn nhiều)</span>}
                                    rules={[{ required: true, message: 'Vui lòng chọn tối thiểu một thành viên' }]}
                                >
                                    <Select
                                        mode="multiple"
                                        showSearch
                                        placeholder="Tìm kiếm và chọn nhiều thành viên..."
                                        onSearch={handleSearchUsers}
                                        loading={userLoading}
                                        filterOption={false}
                                    >
                                        {mergedUsersList.map((u) => (
                                            <Select.Option key={u.id} value={u.id}>
                                                {u.fullName} ({u.email || u.phone})
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )}

                            {watchAudienceType === 'TIER_CODES' && (
                                <Form.Item
                                    name="tierCodes"
                                    label={<span style={{ fontWeight: 600 }}>Chọn các hạng thành viên áp dụng</span>}
                                    rules={[{ required: true, message: 'Vui lòng chọn ít nhất một hạng thành viên' }]}
                                >
                                    <Select mode="multiple" placeholder="Chọn các Rank áp dụng">
                                        {tiersList.map((t) => (
                                            <Select.Option key={t.code} value={t.code}>
                                                {mapNameTier[t.code as keyof typeof mapNameTier]}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )}

                            {watchAudienceType === 'MIN_TIER_LEVEL' && (
                                <Form.Item
                                    name="minTierLevel"
                                    label={<span style={{ fontWeight: 600 }}>Chọn Cấp độ Hạng tối thiểu</span>}
                                    rules={[{ required: true, message: 'Vui lòng chọn cấp độ hạng tối thiểu' }]}
                                >
                                    <Select placeholder="Hạng tối thiểu nhận thưởng (Ví dụ: Silver trở lên)">
                                        {tiersList.map((t) => (
                                            <Select.Option key={t.level} value={t.level}>
                                                {t.name} (Cấp độ {t.level})
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            )}

                            <Divider style={{ margin: '12px 0' }} />

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item
                                        name="expiryType"
                                        label={<span style={{ fontWeight: 600 }}>Cách cấu hình Hạn sử dụng</span>}
                                        rules={[{ required: true }]}
                                    >
                                        <Radio.Group style={{ width: '100%' }}>
                                            <Radio value="expiredAt">Ngày hết hạn cụ thể</Radio>
                                            <Radio value="validDays">Số ngày hiệu lực</Radio>
                                        </Radio.Group>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    {watchExpiryType === 'validDays' ? (
                                        <Form.Item
                                            name="validDays"
                                            label={<span style={{ fontWeight: 600 }}>Số ngày hiệu lực (kể từ ngày nhận)</span>}
                                            rules={[{ required: true, message: 'Vui lòng điền số ngày hiệu lực' }]}
                                        >
                                            <InputNumber min={1} style={{ width: '100%' }} placeholder="Số ngày voucher khả dụng" />
                                        </Form.Item>
                                    ) : (
                                        <Form.Item
                                            name="expiredAt"
                                            label={<span style={{ fontWeight: 600 }}>Ngày hết hạn cụ thể</span>}
                                            rules={[{ required: true, message: 'Vui lòng chọn ngày hết hạn' }]}
                                        >
                                            <DatePicker style={{ width: '100%' }} showTime format="YYYY-MM-DD HH:mm:ss" placeholder="Chọn mốc thời gian hết hạn" />
                                        </Form.Item>
                                    )}
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                {watchAudienceType !== 'ONE_USER' && (
                                    <Col span={12}>
                                        <Form.Item
                                            name="useSharedCode"
                                            label={<span style={{ fontWeight: 600 }}>Dùng chung một mã code?</span>}
                                            valuePropName="checked"
                                        >
                                            <Switch checkedChildren="Có" unCheckedChildren="Tự sinh mã riêng" />
                                        </Form.Item>
                                    </Col>
                                )}
                                <Col span={watchAudienceType !== 'ONE_USER' ? 12 : 24}>
                                    <Form.Item
                                        name="voucherCode"
                                        label={
                                            <Space>
                                                <span style={{ fontWeight: 600 }}>Mã Voucher cụ thể (Tùy chọn)</span>
                                                <Tooltip title="Nếu bỏ trống, hệ thống tự động sinh ngẫu nhiên mã. Nếu điền, hệ thống sẽ cố gắng áp mã này.">
                                                    <span style={{ color: '#94a3b8', fontSize: '11px', cursor: 'help' }}>(?)</span>
                                                </Tooltip>
                                            </Space>
                                        }
                                    >
                                        <Input placeholder="Ví dụ: CHAOHE2026, SUMMERVIP" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col span={24}>
                                    <Form.Item
                                        name="issuedFrom"
                                        label={<span style={{ fontWeight: 600 }}>Nguồn phát hành</span>}
                                        rules={[{ required: true }]}
                                    >
                                        <Select>
                                            <Select.Option value="ADMIN_CAMPAIGN">Chiến dịch quản trị viên</Select.Option>
                                            <Select.Option value="SYSTEM_EVENT">Sự kiện hệ thống</Select.Option>
                                            <Select.Option value="MEMBERSHIP_REWARD">Quà tặng thăng hạng</Select.Option>
                                            <Select.Option value="POINT_REDEEM">Đổi điểm tích lũy</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>
                    ) : (
                        /* Editing Layout for user voucher */
                        <>
                            <Form.Item
                                name="userId"
                                label={<span style={{ fontWeight: 600 }}>Thành viên nhận</span>}
                            >
                                <Select disabled>
                                    {mergedUsersList.map((u) => (
                                        <Select.Option key={u.id} value={u.id}>
                                            {u.fullName} ({u.email || u.phone})
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="voucherTemplateId"
                                label={<span style={{ fontWeight: 600 }}>Mẫu Voucher</span>}
                            >
                                <Select disabled>
                                    {templatesList.map((t) => (
                                        <Select.Option key={t.id} value={t.id}>
                                            {t.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="voucherCode"
                                label={<span style={{ fontWeight: 600 }}>Mã code</span>}
                            >
                                <Input disabled />
                            </Form.Item>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item
                                        name="status"
                                        label={<span style={{ fontWeight: 600 }}>Trạng thái</span>}
                                        rules={[{ required: true }]}
                                    >
                                        <Select>
                                            <Select.Option value="AVAILABLE">Khả dụng</Select.Option>
                                            <Select.Option value="USED">Đã sử dụng</Select.Option>
                                            <Select.Option value="EXPIRED">Hết hạn</Select.Option>
                                            <Select.Option value="CANCELLED">Đã hủy</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="issuedFrom"
                                        label={<span style={{ fontWeight: 600 }}>Nguồn cấp phát</span>}
                                        rules={[{ required: true }]}
                                    >
                                        <Select>
                                            <Select.Option value="ADMIN_CAMPAIGN">Chiến dịch của Admin</Select.Option>
                                            <Select.Option value="POINT_REDEEM">Đổi điểm tích lũy</Select.Option>
                                            <Select.Option value="MEMBERSHIP_REWARD">Quà tặng thăng hạng</Select.Option>
                                            <Select.Option value="SYSTEM_EVENT">Sự kiện hệ thống</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item
                                        name="expiredAt"
                                        label={<span style={{ fontWeight: 600 }}>Ngày hết hạn</span>}
                                    >
                                        <DatePicker style={{ width: '100%' }} showTime format="YYYY-MM-DD HH:mm:ss" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="invoiceId"
                                        label={<span style={{ fontWeight: 600 }}>Mã hóa đơn liên kết (nếu có)</span>}
                                    >
                                        <Input placeholder="Mã UUID hóa đơn đã sử dụng" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>
                    )}
                </Form>
            </Modal>
        </div>
    );
};
