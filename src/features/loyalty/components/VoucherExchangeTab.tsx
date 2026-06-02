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
    DatePicker,
    message,
    Card,
    Typography,
    Popconfirm,
    Row,
    Col,
    Avatar,
    Switch,
    Tabs,
    theme
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    ShopOutlined,
    HistoryOutlined,
    SearchOutlined,
    CalendarOutlined,
    UserOutlined,
    DollarOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined
} from '@ant-design/icons';
import type {
    VoucherExchangeOption,
    VoucherRedemption,
    VoucherTemplate,
    MembershipTier
} from '../types/loyalty';
import {
    getVoucherExchangeOptions,
    createVoucherExchangeOption,
    updateVoucherExchangeOption,
    deleteVoucherExchangeOption,
    getVoucherRedemptions,
    getVoucherTemplates,
    getMembershipTiers
} from '../services/loyalty.services';
import { getUserById } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import dayjs from 'dayjs';
import { mapNameTier } from '../constants/constatnts';

const { Text } = Typography;
const { RangePicker } = DatePicker;

export const VoucherExchangeTab = () => {
    const { token } = theme.useToken();
    const [activeSubTab, setActiveSubTab] = useState('options');

    // ==========================================
    // TAB 1: EXCHANGE OPTIONS STATE
    // ==========================================
    const [options, setOptions] = useState<VoucherExchangeOption[]>([]);
    const [optionsTotal, setOptionsTotal] = useState(0);
    const [optionsPage, setOptionsPage] = useState(1);
    const [optionsPageSize, setOptionsPageSize] = useState(10);
    const [optionsLoading, setOptionsLoading] = useState(false);

    // Form states for Options CRUD
    const [optionModalOpen, setOptionModalOpen] = useState(false);
    const [optionForm] = Form.useForm();
    const [editingOption, setEditingOption] = useState<VoucherExchangeOption | null>(null);
    const [optionSubmitting, setOptionSubmitting] = useState(false);

    // Selector options
    const [templates, setTemplates] = useState<VoucherTemplate[]>([]);
    const [tiers, setTiers] = useState<MembershipTier[]>([]);

    // ==========================================
    // TAB 2: REDEMPTIONS HISTORY STATE
    // ==========================================
    const [redemptions, setRedemptions] = useState<VoucherRedemption[]>([]);
    const [redemptionsTotal, setRedemptionsTotal] = useState(0);
    const [redemptionsPage, setRedemptionsPage] = useState(1);
    const [redemptionsPageSize, setRedemptionsPageSize] = useState(10);
    const [redemptionsLoading, setRedemptionsLoading] = useState(false);
    const [userIdSearch, setUserIdSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [userMap, setUserMap] = useState<Record<string, UserDetail>>({});

    // ==========================================
    // DATA FETCHING
    // ==========================================
    const fetchOptions = async () => {
        setOptionsLoading(true);
        try {
            const res = await getVoucherExchangeOptions({
                page: optionsPage,
                pageSize: optionsPageSize
            });
            if (res.success && res.data) {
                setOptions(res.data.items || []);
                setOptionsTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải các gói đổi voucher');
        } finally {
            setOptionsLoading(false);
        }
    };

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

    const fetchRedemptions = async () => {
        setRedemptionsLoading(true);
        try {
            const res = await getVoucherRedemptions({
                page: redemptionsPage,
                pageSize: redemptionsPageSize,
                userId: userIdSearch.trim() || undefined,
                status: statusFilter || undefined
            });
            if (res.success && res.data) {
                const items = res.data.items || [];
                setRedemptions(items);
                setRedemptionsTotal(res.data.total || 0);

                const ids = items.map(item => item.userId).filter(Boolean);
                fetchUserDetailsForIds(ids);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải lịch sử đổi voucher');
        } finally {
            setRedemptionsLoading(false);
        }
    };

    const loadSelectorData = async () => {
        try {
            const [templatesRes, tiersRes] = await Promise.all([
                getVoucherTemplates({ isActive: true, page: 1, pageSize: 100 }),
                getMembershipTiers()
            ]);

            if (templatesRes.success && templatesRes.data) {
                setTemplates(templatesRes.data.items || []);
            }
            if (tiersRes.success && tiersRes.data) {
                // Sort tiers by level ascending
                const sortedTiers = [...tiersRes.data].sort((a, b) => a.level - b.level);
                setTiers(sortedTiers);
            }
        } catch (error) {
            console.error('Error fetching selectors', error);
        }
    };

    useEffect(() => {
        if (activeSubTab === 'options') {
            fetchOptions();
        } else {
            fetchRedemptions();
        }
    }, [activeSubTab, optionsPage, optionsPageSize, redemptionsPage, redemptionsPageSize, userIdSearch, statusFilter]);

    useEffect(() => {
        loadSelectorData();
    }, []);

    // ==========================================
    // OPTION ACTION HANDLERS
    // ==========================================
    const handleOpenCreateOption = () => {
        setEditingOption(null);
        optionForm.resetFields();
        optionForm.setFieldsValue({
            isActive: true,
            validDays: 30,
            pointsRequired: 100
        });
        setOptionModalOpen(true);
    };

    const handleOpenEditOption = (record: VoucherExchangeOption) => {
        setEditingOption(record);
        optionForm.resetFields();
        optionForm.setFieldsValue({
            name: record.name,
            voucherTemplateId: record.voucherTemplateId,
            pointsRequired: record.pointsRequired,
            quantityLimit: record.quantityLimit,
            validDays: record.validDays,
            requiredTierId: record.requiredTierId || null,
            isActive: record.isActive,
            dateRange: record.startAt || record.endAt ? [
                record.startAt ? dayjs(record.startAt) : null,
                record.endAt ? dayjs(record.endAt) : null
            ] : null
        });
        setOptionModalOpen(true);
    };

    const handleDeleteOption = async (id: string) => {
        try {
            const res = await deleteVoucherExchangeOption(id);
            if (res.success) {
                message.success('Đã xóa gói đổi voucher thành công');
                fetchOptions();
            } else {
                message.error(res.message || 'Xóa gói đổi thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra');
        }
    };

    const handleSaveOption = async () => {
        try {
            const values = await optionForm.validateFields();
            setOptionSubmitting(true);

            const { dateRange, requiredTierId, ...rest } = values;
            const payload = {
                ...rest,
                requiredTierId: requiredTierId || null,
                startAt: dateRange && dateRange[0] ? dateRange[0].toISOString() : null,
                endAt: dateRange && dateRange[1] ? dateRange[1].toISOString() : null
            };

            let res;
            if (editingOption) {
                res = await updateVoucherExchangeOption(editingOption.id, payload);
            } else {
                res = await createVoucherExchangeOption(payload);
            }

            if (res.success) {
                message.success(editingOption ? 'Cập nhật gói đổi thành công' : 'Tạo gói đổi thành công');
                setOptionModalOpen(false);
                fetchOptions();
            } else {
                message.error(res.message || 'Thao tác thất bại');
            }
        } catch (error: any) {
            if (error.errorFields) return;
            message.error(error.message || 'Có lỗi xảy ra');
        } finally {
            setOptionSubmitting(false);
        }
    };

    // ==========================================
    // STYLING HELPERS
    // ==========================================
    const getTierTag = (tierId: string | null, record: VoucherExchangeOption) => {
        if (!tierId) return <Tag color="default">Không yêu cầu</Tag>;
        const code = (record.requiredTierCode || '').toUpperCase();
        let color = 'default';
        if (code.includes('BRONZE')) color = 'orange';
        else if (code.includes('SILVER')) color = 'default';
        else if (code.includes('GOLD')) color = 'gold';
        else if (code.includes('PLATINUM')) color = 'cyan';
        else if (code.includes('DIAMOND')) color = 'purple';
        return <Tag color={color} style={{ fontWeight: 600 }}>Hạng {record.requiredTierCode || 'Yêu cầu'}</Tag>;
    };

    const getRedemptionStatusTag = (status: string) => {
        let color = 'default';
        let icon = null;
        let text = status;

        if (status === 'SUCCESS') {
            color = 'success';
            icon = <CheckCircleOutlined />;
            text = 'Thành công';
        } else if (status === 'FAILED') {
            color = 'error';
            icon = <CloseCircleOutlined />;
            text = 'Thất bại';
        } else if (status === 'CANCELLED') {
            color = 'warning';
            icon = <CloseCircleOutlined />;
            text = 'Đã hủy';
        }

        return (
            <Tag color={color} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: '4px' }}>
                {icon}
                <span>{text}</span>
            </Tag>
        );
    };

    // ==========================================
    // TABLE COLUMNS
    // ==========================================
    const optionColumns = [
        {
            title: 'Tên gói & Ưu đãi mẫu',
            key: 'name',
            render: (_: any, record: VoucherExchangeOption) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, fontSize: '14.5px', color: token.colorTextHeading }}>
                        <ShopOutlined style={{ marginRight: 6, color: token.colorPrimary }} />
                        {record.name}
                    </span>
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary, marginTop: 2 }}>
                        Mẫu Voucher: {record.voucherTemplateName || 'N/A'} ({record.voucherTemplateCode})
                    </span>
                </div>
            )
        },
        {
            title: 'Chi phí đổi',
            dataIndex: 'pointsRequired',
            key: 'pointsRequired',
            width: 140,
            render: (pts: number) => (
                <span style={{ fontWeight: 700, color: token.colorWarningActive }}>
                    <DollarOutlined style={{ marginRight: 4 }} />
                    {pts.toLocaleString('vi-VN')} điểm
                </span>
            )
        },
        {
            title: 'Hạn dùng Voucher',
            dataIndex: 'validDays',
            key: 'validDays',
            width: 140,
            render: (days: number) => <span style={{ fontSize: '13px' }}>{days} ngày sau nhận</span>
        },
        {
            title: 'Hạng yêu cầu',
            dataIndex: 'requiredTierId',
            key: 'requiredTierId',
            width: 140,
            render: (tierId: string | null, record: VoucherExchangeOption) => getTierTag(tierId, record)
        },
        {
            title: 'Giới hạn số lượng',
            key: 'quantityLimit',
            width: 160,
            render: (_: any, record: VoucherExchangeOption) => {
                const limit = record.quantityLimit;
                const redeemed = record.redeemedCount || 0;
                return (
                    <div style={{ fontSize: '13px' }}>
                        <div>Đã đổi: <Text strong style={{ fontSize: '13px' }}>{redeemed.toLocaleString('vi-VN')}</Text></div>
                        <div>Giới hạn: <Text type="secondary" style={{ fontSize: '13px' }}>{limit ? limit.toLocaleString('vi-VN') : 'Không giới hạn'}</Text></div>
                    </div>
                );
            }
        },
        {
            title: 'Thời gian áp dụng',
            key: 'period',
            width: 220,
            render: (_: any, record: VoucherExchangeOption) => {
                const start = record.startAt ? new Date(record.startAt).toLocaleDateString('vi-VN') : null;
                const end = record.endAt ? new Date(record.endAt).toLocaleDateString('vi-VN') : null;
                if (!start && !end) return <span style={{ color: token.colorTextDescription, fontSize: '12.5px' }}>Vô thời hạn</span>;
                return (
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {start || 'Từ đầu'} - {end || 'Vô hạn'}
                    </span>
                );
            }
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 120,
            render: (active: boolean) => (
                <Tag color={active ? 'success' : 'default'} style={{ borderRadius: '4px' }}>
                    {active ? 'Đang mở' : 'Đóng'}
                </Tag>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 120,
            align: 'center' as const,
            render: (_: any, record: VoucherExchangeOption) => (
                <Space size={0}>
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleOpenEditOption(record)}
                        title="Chỉnh sửa"
                    />
                    <Popconfirm
                        title="Xóa gói đổi voucher này?"
                        description="Người dùng sẽ không thể đổi gói này nữa."
                        onConfirm={() => handleDeleteOption(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                            title="Xóa"
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const redemptionColumns = [
        {
            title: 'Thời gian',
            dataIndex: 'redeemedAt',
            key: 'redeemedAt',
            width: 160,
            render: (d: string) => (
                <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                    {new Date(d).toLocaleString('vi-VN')}
                </span>
            )
        },
        {
            title: 'Thành viên',
            key: 'user',
            render: (_: any, record: VoucherRedemption) => {
                const cachedUser = userMap[record.userId];
                return (
                    <Space>
                        <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#4f46e5' }} />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '13.5px' }}>
                                {cachedUser?.fullName || record.userFullName || 'Thành viên'}
                            </span>
                            <span style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                                Email: {cachedUser?.email || record.userEmail || 'N/A'}
                            </span>
                            <span style={{ fontSize: '11.5px', color: token.colorTextDescription }}>ID: {record.userId}</span>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Gói quy đổi',
            key: 'option',
            render: (_: any, record: VoucherRedemption) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 600, fontSize: '13.5px' }}>
                        <ShopOutlined style={{ marginRight: 4, color: token.colorPrimary }} />
                        {record.exchangeOptionName || 'Gói quy đổi'}
                    </span>
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>
                        Code nhận: <Text code style={{ fontSize: '12px' }}>{record.userVoucherCode || 'N/A'}</Text>
                    </span>
                </div>
            )
        },
        {
            title: 'Điểm sử dụng',
            dataIndex: 'pointsUsed',
            key: 'pointsUsed',
            width: 140,
            render: (pts: number) => (
                <span style={{ fontWeight: 700, color: token.colorError }}>
                    -{pts.toLocaleString('vi-VN')} điểm
                </span>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 140,
            render: (status: string) => getRedemptionStatusTag(status)
        }
    ];

    // ==========================================
    // RENDER COMPONENTS
    // ==========================================
    return (
        <div>
            <Tabs
                activeKey={activeSubTab}
                onChange={(key) => setActiveSubTab(key)}
                style={{ marginBottom: 16 }}
                items={[
                    {
                        key: 'options',
                        label: (
                            <span style={{ fontSize: '15px', fontWeight: 600 }}>
                                <ShopOutlined /> Gói đổi Voucher
                            </span>
                        )
                    },
                    {
                        key: 'history',
                        label: (
                            <span style={{ fontSize: '15px', fontWeight: 600 }}>
                                <HistoryOutlined /> Lịch sử đổi điểm lấy Voucher
                            </span>
                        )
                    }
                ]}
            />

            {activeSubTab === 'options' ? (
                <Card
                    title={
                        <Space style={{ color: token.colorPrimary, fontSize: '16px', fontWeight: 700 }}>
                            <ShopOutlined />
                            <span>Danh sách Gói quy đổi Voucher tích lũy</span>
                        </Space>
                    }
                    extra={
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleOpenCreateOption}
                            style={{
                                background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                                border: 'none',
                                borderRadius: '6px'
                            }}
                        >
                            Tạo gói đổi mới
                        </Button>
                    }
                    style={{
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${token.colorBorderSecondary}`
                    }}
                >
                    <Table
                        dataSource={options}
                        columns={optionColumns}
                        rowKey="id"
                        loading={optionsLoading}
                        pagination={{
                            current: optionsPage,
                            pageSize: optionsPageSize,
                            total: optionsTotal,
                            onChange: (p, ps) => { setOptionsPage(p); setOptionsPageSize(ps); },
                            showTotal: (total) => `Tổng số: ${total} gói đổi`
                        }}
                        size="middle"
                    />
                </Card>
            ) : (
                <Card
                    title={
                        <Space style={{ color: token.colorPrimary, fontSize: '16px', fontWeight: 700 }}>
                            <HistoryOutlined />
                            <span>Nhật ký giao dịch đổi điểm của người dùng</span>
                        </Space>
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
                                    placeholder="Lọc theo mã ID thành viên..."
                                    prefix={<SearchOutlined />}
                                    value={userIdSearch}
                                    onChange={(e) => setUserIdSearch(e.target.value)}
                                    allowClear
                                />
                            </Col>
                            <Col span={6}>
                                <Select
                                    placeholder="Lọc trạng thái giao dịch"
                                    style={{ width: '100%' }}
                                    value={statusFilter}
                                    onChange={(val) => setStatusFilter(val)}
                                    allowClear
                                >
                                    <Select.Option value="SUCCESS">Thành công</Select.Option>
                                    <Select.Option value="FAILED">Thất bại</Select.Option>
                                    <Select.Option value="CANCELLED">Đã hủy</Select.Option>
                                </Select>
                            </Col>
                        </Row>
                    </div>

                    <Table
                        dataSource={redemptions}
                        columns={redemptionColumns}
                        rowKey="id"
                        loading={redemptionsLoading}
                        pagination={{
                            current: redemptionsPage,
                            pageSize: redemptionsPageSize,
                            total: redemptionsTotal,
                            onChange: (p, ps) => { setRedemptionsPage(p); setRedemptionsPageSize(ps); },
                            showTotal: (total) => `Tổng số: ${total} giao dịch`
                        }}
                        size="middle"
                    />
                </Card>
            )}

            {/* CREATE / EDIT OPTION MODAL */}
            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <ShopOutlined />
                        <span>{editingOption ? 'Cập nhật Gói đổi Voucher' : 'Tạo Gói đổi Voucher mới'}</span>
                    </Space>
                }
                open={optionModalOpen}
                onCancel={() => setOptionModalOpen(false)}
                onOk={handleSaveOption}
                confirmLoading={optionSubmitting}
                okText="Lưu lại"
                cancelText="Hủy"
                destroyOnClose
                width={600}
            >
                <Form
                    form={optionForm}
                    layout="vertical"
                    style={{ marginTop: 16 }}
                >
                    <Form.Item
                        name="name"
                        label={<span style={{ fontWeight: 600 }}>Tên Gói Đổi Điểm</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập tên gói đổi' }]}
                    >
                        <Input placeholder="Ví dụ: Đổi voucher giảm giá 50K ngày vàng" />
                    </Form.Item>

                    <Form.Item
                        name="voucherTemplateId"
                        label={<span style={{ fontWeight: 600 }}>Chọn Mẫu Voucher nhận được</span>}
                        rules={[{ required: true, message: 'Vui lòng chọn mẫu voucher' }]}
                    >
                        <Select placeholder="Chọn mẫu voucher">
                            {templates.map((t) => (
                                <Select.Option key={t.id} value={t.id}>
                                    {t.name} ({t.code} - Giảm {t.discountType === 'PERCENTAGE' ? `${t.discountValue}%` : `${t.discountValue.toLocaleString('vi-VN')} VND`})
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="pointsRequired"
                                label={<span style={{ fontWeight: 600 }}>Số Điểm Cần Đổi</span>}
                                rules={[{ required: true, message: 'Nhập số điểm cần đổi' }]}
                            >
                                <InputNumber min={0} style={{ width: '100%' }} placeholder="Ví dụ: 100" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="validDays"
                                label={<span style={{ fontWeight: 600 }}>Hạn Dùng Voucher (ngày)</span>}
                                rules={[{ required: true, message: 'Nhập số ngày hiệu lực' }]}
                            >
                                <InputNumber min={1} style={{ width: '100%' }} placeholder="Số ngày voucher khả dụng" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="quantityLimit"
                                label={<span style={{ fontWeight: 600 }}>Giới hạn số lượng (Tùy chọn)</span>}
                            >
                                <InputNumber min={1} style={{ width: '100%' }} placeholder="Để trống nếu vô hạn" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="requiredTierId"
                                label={<span style={{ fontWeight: 600 }}>Hạng Thành Viên Yêu Cầu</span>}
                            >
                                <Select placeholder="Chọn hạng tối thiểu yêu cầu" allowClear>
                                    <Select.Option value={null}>Tất cả các hạng</Select.Option>
                                    {tiers.map((t) => (
                                        <Select.Option key={t.id} value={t.id}>
                                            Hạng {mapNameTier[t.code as keyof typeof mapNameTier]} (Cấp {t.level})
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="dateRange"
                        label={<span style={{ fontWeight: 600 }}>Thời gian áp dụng gói đổi (Tùy chọn)</span>}
                    >
                        <RangePicker style={{ width: '100%' }} placeholder={['Ngày bắt đầu', 'Ngày kết thúc']} />
                    </Form.Item>

                    <Form.Item
                        name="isActive"
                        label={<span style={{ fontWeight: 600 }}>Trạng thái mở đổi điểm</span>}
                        valuePropName="checked"
                    >
                        <Switch checkedChildren="Mở" unCheckedChildren="Khóa" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
