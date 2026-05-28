import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Space, message, Tag, Select, Typography, Tooltip, Button, DatePicker, Avatar, Row, Col, Empty } from 'antd';
import {
    EyeOutlined,
    CopyOutlined,
    CalendarOutlined,
    ReloadOutlined,
    FileTextOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ClockCircleOutlined,
    DollarOutlined,
    UserOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { InvoiceItem, InvoiceParams } from '../types/invoices';
import { getAllInvoices } from '../services/invoice.services';
import { getUsers } from '@/features/users/services/user.services';
import type { UserDetail } from '@/features/users/types/user';
import { useAppSelector } from '@/redux/hooks';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

// Simple debounce helper
function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
}

export default function InvoicePage() {
    const navigate = useNavigate();
    const { isDarkMode } = useAppSelector((state) => state.theme);

    // State
    const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    // Filters
    const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
    const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<string | undefined>(undefined);

    // User options search state
    const [userSearchText, setUserSearchText] = useState('');
    const debouncedUserSearchText = useDebounce(userSearchText, 500);
    const [userOptions, setUserOptions] = useState<{ label: string; value: string }[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);

    // Fetch dynamic users list for filter dropdown
    const fetchUsersForFilter = useCallback(async (searchQuery: string) => {
        setUsersLoading(true);
        try {
            const res = await getUsers({
                page: 1,
                pageSize: 20,
                search: searchQuery || undefined
            });
            if (res.success && res.data?.items) {
                const options = res.data.items.map((u: UserDetail) => ({
                    label: `${u.fullName} (${u.phone || u.email || 'No Contact'})`,
                    value: u.id
                }));
                setUserOptions(options);
            }
        } catch (error) {
            console.error('Failed to search users:', error);
        } finally {
            setUsersLoading(false);
        }
    }, []);

    // Load initial users list and on search text change
    useEffect(() => {
        fetchUsersForFilter(debouncedUserSearchText);
    }, [debouncedUserSearchText, fetchUsersForFilter]);

    // Fetch invoices
    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        try {
            const params: InvoiceParams = {
                page,
                pageSize,
                status: statusFilter || undefined,
                userId: selectedUserId || undefined,
                from: dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined,
                to: dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined,
            };

            const response = await getAllInvoices(params);
            if (response.success && response.data) {
                setInvoices(response.data.items || []);
                setTotal(response.data.total || 0);
            } else {
                message.error(response.message || 'Lỗi khi tải danh sách hóa đơn');
            }
        } catch (error) {
            console.error('Failed to fetch invoices:', error);
            message.error('Không thể kết nối đến máy chủ');
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, statusFilter, selectedUserId, dateRange]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    // Clipboard copy helper
    const handleCopyText = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text);
            message.success(`Đã sao chép ${label}`);
        } catch (err) {
            message.error('Sao chép thất bại');
        }
    };

    // Format utility
    const formatCurrency = (amount: number, currency: string = 'VND') => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: currency === 'VND' ? 'VND' : currency
        }).format(amount);
    };

    const formatDateTime = (dateString: string) => {
        if (!dateString) return '—';
        return dayjs(dateString).format('DD/MM/YYYY HH:mm');
    };

    // Clear all filters
    const handleResetFilters = () => {
        setStatusFilter(undefined);
        setDateRange(null);
        setSelectedUserId(undefined);
        setUserSearchText('');
        setPage(1);
    };

    // Render components helper
    const getStatusConfig = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'PAID':
                return {
                    color: 'success',
                    text: 'Đã thanh toán',
                    icon: <CheckCircleOutlined />
                };
            case 'UNPAID':
            case 'PENDING':
                return {
                    color: 'warning',
                    text: 'Chờ thanh toán',
                    icon: <ClockCircleOutlined />
                };
            case 'CANCELLED':
            case 'CANCELED':
                return {
                    color: 'error',
                    text: 'Đã hủy',
                    icon: <CloseCircleOutlined />
                };
            default:
                return {
                    color: 'default',
                    text: status || 'Không rõ',
                    icon: <ClockCircleOutlined />
                };
        }
    };

    // Compute status stats from current view for cards
    const statsSummary = useMemo(() => {
        let totalPaid = 0;
        let totalUnpaid = 0;
        let revenue = 0;

        invoices.forEach(inv => {
            const amt = inv.amount || 0;
            if (inv.status?.toUpperCase() === 'PAID') {
                totalPaid += 1;
                revenue += amt;
            } else if (inv.status?.toUpperCase() === 'UNPAID' || inv.status?.toUpperCase() === 'PENDING') {
                totalUnpaid += 1;
            }
        });

        return { totalPaid, totalUnpaid, revenue };
    }, [invoices]);

    // Table Columns
    const columns = [
        {
            title: 'Mã hóa đơn',
            dataIndex: 'id',
            key: 'id',
            width: 140,
            render: (id: string) => (
                <Space size={4}>
                    <Text strong style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                        {id.substring(0, 8)}...
                    </Text>
                    <Tooltip title="Sao chép ID hóa đơn">
                        <Button
                            size="small"
                            type="text"
                            icon={<CopyOutlined style={{ fontSize: '12px', color: isDarkMode ? '#a6a6a6' : '#8c8c8c' }} />}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCopyText(id, 'Mã hóa đơn');
                            }}
                        />
                    </Tooltip>
                </Space>
            )
        },
        {
            title: 'Khách hàng',
            dataIndex: 'user',
            key: 'user',
            render: (user: InvoiceItem['user']) => {
                if (!user) return <Text type="secondary">—</Text>;
                const initials = user.fullName ? user.fullName.split(' ').pop()?.charAt(0).toUpperCase() : 'U';
                return (
                    <Space size={10}>
                        <Avatar style={{
                            background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                            fontWeight: 600,
                            fontSize: '13px'
                        }}>
                            {initials}
                        </Avatar>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <Text strong style={{ fontSize: '14px' }}>{user.fullName}</Text>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                                {user.phone || user.email || 'N/A'}
                            </Text>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'Mã phiên sạc',
            dataIndex: 'sessionId',
            key: 'sessionId',
            width: 140,
            render: (sessionId: string) => {
                if (!sessionId) return <Text type="secondary">—</Text>;
                return (
                    <Space size={4}>
                        <Text style={{ fontFamily: 'monospace', fontSize: '13px' }} type="secondary">
                            {sessionId.substring(0, 8)}...
                        </Text>
                        <Tooltip title="Sao chép ID phiên sạc">
                            <Button
                                size="small"
                                type="text"
                                icon={<CopyOutlined style={{ fontSize: '11px', color: isDarkMode ? '#a6a6a6' : '#bfbfbf' }} />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyText(sessionId, 'Mã phiên sạc');
                                }}
                            />
                        </Tooltip>
                    </Space>
                );
            }
        },
        {
            title: 'Số tiền',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right' as const,
            render: (amount: number, record: InvoiceItem) => (
                <Text strong style={{ color: isDarkMode ? '#60A5FA' : '#1E40AF', fontSize: '14px' }}>
                    {formatCurrency(amount, record.currency)}
                </Text>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 160,
            render: (status: string) => {
                const config = getStatusConfig(status);
                return (
                    <Tag icon={config.icon} color={config.color} style={{ padding: '4px 10px', borderRadius: '4px', fontWeight: 500 }}>
                        {config.text.toUpperCase()}
                    </Tag>
                );
            }
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (createdAt: string) => <Text style={{ fontSize: '13px' }} type="secondary">{formatDateTime(createdAt)}</Text>
        },
        {
            title: 'Ngày thanh toán',
            dataIndex: 'paidAt',
            key: 'paidAt',
            render: (paidAt: string) => {
                if (!paidAt) return <Text type="secondary">—</Text>;
                return <Text style={{ fontSize: '13px', color: isDarkMode ? '#34D399' : '#059669' }}>{formatDateTime(paidAt)}</Text>;
            }
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: 100,
            align: 'center' as const,
            render: (_: unknown, record: InvoiceItem) => (
                <Tooltip title="Xem chi tiết hóa đơn">
                    <Button
                        type="primary"
                        shape="circle"
                        icon={<EyeOutlined />}
                        style={{ backgroundColor: isDarkMode ? '#3B82F6' : '#2563EB', borderColor: isDarkMode ? '#3B82F6' : '#2563EB' }}
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/invoices/view/${record.id}`);
                        }}
                    />
                </Tooltip>
            )
        }
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Top Overview Stats */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                    <Card
                        bordered={false}
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '16px',
                            background: isDarkMode ? 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' : 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
                            boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.4)' : '0 4px 15px rgba(3, 105, 161, 0.08)',
                            border: isDarkMode ? '1px solid #334155' : '1px solid #BAE6FD',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                background: isDarkMode ? '#0F172A' : '#FFFFFF',
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isDarkMode ? 'none' : '0 4px 10px rgba(3, 105, 161, 0.12)'
                            }}>
                                <FileTextOutlined style={{ color: isDarkMode ? '#38BDF8' : '#0284C7', fontSize: '22px' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ color: isDarkMode ? '#38BDF8' : '#0369A1', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Tổng số hóa đơn
                                </span>
                                <span style={{ color: isDarkMode ? '#38BDF8' : '#0369A1', fontWeight: 800, fontSize: '28px', lineHeight: 1.2, marginTop: '4px' }}>
                                    {total}
                                </span>
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card
                        bordered={false}
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '16px',
                            background: isDarkMode ? 'linear-gradient(135deg, #022C22 0%, #064E3B 100%)' : 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
                            boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.4)' : '0 4px 15px rgba(4, 120, 87, 0.08)',
                            border: isDarkMode ? '1px solid #065F46' : '1px solid #A7F3D0',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                background: isDarkMode ? '#022C22' : '#FFFFFF',
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isDarkMode ? 'none' : '0 4px 10px rgba(4, 120, 87, 0.12)'
                            }}>
                                <DollarOutlined style={{ color: isDarkMode ? '#34D399' : '#059669', fontSize: '22px' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ color: isDarkMode ? '#34D399' : '#047857', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Tổng doanh thu
                                </span>
                                <span style={{ color: isDarkMode ? '#34D399' : '#047857', fontWeight: 800, fontSize: '28px', lineHeight: 1.2, marginTop: '4px' }}>
                                    {formatCurrency(statsSummary.revenue)}
                                </span>
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card
                        bordered={false}
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '16px',
                            background: isDarkMode ? 'linear-gradient(135deg, #052E16 0%, #14532D 100%)' : 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                            boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.4)' : '0 4px 15px rgba(21, 128, 61, 0.08)',
                            border: isDarkMode ? '1px solid #166534' : '1px solid #BBF7D0',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                background: isDarkMode ? '#052E16' : '#FFFFFF',
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isDarkMode ? 'none' : '0 4px 10px rgba(21, 128, 61, 0.12)'
                            }}>
                                <CheckCircleOutlined style={{ color: isDarkMode ? '#4ADE80' : '#16A34A', fontSize: '22px' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ color: isDarkMode ? '#4ADE80' : '#15803D', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Đã thanh toán
                                </span>
                                <span style={{ color: isDarkMode ? '#4ADE80' : '#15803D', fontWeight: 800, fontSize: '28px', lineHeight: 1.2, marginTop: '4px' }}>
                                    {statsSummary.totalPaid}
                                </span>
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card
                        bordered={false}
                        styles={{ body: { padding: '20px' } }}
                        style={{
                            borderRadius: '16px',
                            background: isDarkMode ? 'linear-gradient(135deg, #451A03 0%, #78350F 100%)' : 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
                            boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.4)' : '0 4px 15px rgba(180, 83, 9, 0.08)',
                            border: isDarkMode ? '1px solid #92400E' : '1px solid #FDE68A',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                background: isDarkMode ? '#78350F' : '#FFFFFF',
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isDarkMode ? 'none' : '0 4px 10px rgba(180, 83, 9, 0.12)'
                            }}>
                                <ClockCircleOutlined style={{ color: isDarkMode ? '#FBBF24' : '#D97706', fontSize: '22px' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ color: isDarkMode ? '#FBBF24' : '#B45309', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Chờ thanh toán
                                </span>
                                <span style={{ color: isDarkMode ? '#FBBF24' : '#B45309', fontWeight: 800, fontSize: '28px', lineHeight: 1.2, marginTop: '4px' }}>
                                    {statsSummary.totalUnpaid}
                                </span>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Invoices List Card */}
            <Card
                title={
                    <Space size={10}>
                        <FileTextOutlined style={{ color: isDarkMode ? '#60A5FA' : '#2563EB', fontSize: '20px' }} />
                        <Title level={4} style={{ margin: 0 }}>Quản lý hóa đơn</Title>
                    </Space>
                }
                extra={
                    <Button
                        type="default"
                        icon={<ReloadOutlined />}
                        onClick={fetchInvoices}
                        loading={loading}
                    >
                        Làm mới
                    </Button>
                }
                styles={{ body: { padding: '20px' } }}
                style={{ borderRadius: '12px', boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)', border: isDarkMode ? '1px solid #303030' : 'none' }}
            >
                {/* Advanced Filter Toolbar */}
                <div style={{
                    marginBottom: '20px',
                    padding: '16px',
                    backgroundColor: isDarkMode ? '#1e1e24' : '#F9FAFB',
                    borderRadius: '8px',
                    border: isDarkMode ? '1px solid #2d2d34' : '1px solid #F3F4F6',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#9CA3AF' : '#4B5563' }}>Bộ lọc tìm kiếm</div>
                    <Row gutter={[12, 12]} align="middle">
                        {/* User search filter */}
                        <Col xs={24} sm={12} md={7}>
                            <Select
                                showSearch
                                allowClear
                                value={selectedUserId}
                                placeholder="Tìm kiếm theo khách hàng..."
                                defaultActiveFirstOption={false}
                                suffixIcon={<UserOutlined />}
                                filterOption={false}
                                onSearch={(val) => setUserSearchText(val)}
                                onChange={(val) => {
                                    setSelectedUserId(val);
                                    setPage(1);
                                }}
                                loading={usersLoading}
                                style={{ width: '100%' }}
                                options={userOptions}
                                notFoundContent={usersLoading ? 'Đang tìm...' : 'Không tìm thấy khách hàng'}
                            />
                        </Col>

                        {/* Status filter */}
                        <Col xs={24} sm={12} md={5}>
                            <Select
                                allowClear
                                value={statusFilter}
                                placeholder="Chọn trạng thái..."
                                onChange={(val) => {
                                    setStatusFilter(val);
                                    setPage(1);
                                }}
                                style={{ width: '100%' }}
                            >
                                <Select.Option value="PAID">Đã thanh toán (PAID)</Select.Option>
                                <Select.Option value="UNPAID">Chờ thanh toán (UNPAID)</Select.Option>
                                <Select.Option value="CANCELLED">Đã hủy (CANCELLED)</Select.Option>
                            </Select>
                        </Col>

                        {/* Date range filter */}
                        <Col xs={24} sm={18} md={8}>
                            <RangePicker
                                style={{ width: '100%' }}
                                value={dateRange}
                                placeholder={['Từ ngày', 'Đến ngày']}
                                suffixIcon={<CalendarOutlined />}
                                onChange={(dates) => {
                                    setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null);
                                    setPage(1);
                                }}
                                ranges={{
                                    'Hôm nay': [dayjs(), dayjs()],
                                    'Tuần này': [dayjs().startOf('week'), dayjs().endOf('week')],
                                    'Tháng này': [dayjs().startOf('month'), dayjs().endOf('month')],
                                    'Tháng trước': [
                                        dayjs().subtract(1, 'month').startOf('month'),
                                        dayjs().subtract(1, 'month').endOf('month')
                                    ],
                                }}
                            />
                        </Col>

                        {/* Reset filter button */}
                        <Col xs={24} sm={6} md={4}>
                            <Button
                                type="text"
                                danger
                                style={{ width: '100%', fontWeight: 500 }}
                                onClick={handleResetFilters}
                                disabled={!statusFilter && !dateRange && !selectedUserId}
                            >
                                Xóa bộ lọc
                            </Button>
                        </Col>
                    </Row>
                </div>

                {/* Table */}
                <Table
                    dataSource={invoices}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    onRow={(record) => ({
                        onClick: () => navigate(`/invoices/view/${record.id}`),
                        style: { cursor: 'pointer' }
                    })}
                    pagination={{
                        current: page,
                        pageSize: pageSize,
                        total: total,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        onChange: (p, size) => {
                            setPage(p);
                            setPageSize(size);
                        },
                        showTotal: (t) => `Tổng số ${t} hóa đơn`
                    }}
                    locale={{
                        emptyText: (
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="Không tìm thấy hóa đơn nào trùng khớp với bộ lọc"
                            />
                        )
                    }}
                />
            </Card>
        </div>
    );
}
