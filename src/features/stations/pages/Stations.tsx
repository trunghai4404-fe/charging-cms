import { useState, useEffect } from 'react';
import { Card, Button, Table, Space, message, Form, Modal, Tooltip, Typography, Row, Col, Progress, Badge } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    QuestionCircleOutlined,
    EnvironmentOutlined,
    ThunderboltOutlined,
    CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { type Station, type Status } from '@/features/stations/types/station';
import callApi from '@/apis/handleApi';
import { API_ROUTES } from '@/constants/api-routes';
import { useDebounce } from '@/hooks/useDebounceSearch';
import Filters from '@/features/stations/components/Filters';
import { createStation, getListStation, updateStation, updateStationStatus } from '@/features/stations/services/station.services';
import { DrawerEditStation } from '@/features/stations/components/DrawerEditStation';
import { useAppSelector } from '@/redux/hooks';

const StationsPage = () => {
    const navigate = useNavigate();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [stations, setStations] = useState<Station[]>([]);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [editingStation, setEditingStation] = useState<Station | null>(null);
    const [updating, setUpdating] = useState(false);
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<Status | 'ALL'>('ALL');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const PAGE_SIZE = 5;

    const [stats, setStats] = useState({
        totalStations: 0,
        activeStations: 0,
        inactiveStations: 0,
        totalChargers: 0,
        availableChargers: 0,
    });

    const debouncedSearch = useDebounce<string>(search, 500);

    useEffect(() => {
        loadStations();
    }, [debouncedSearch, status, page]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, status]);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await getListStation({ page: 1, pageSize: 999, search: '' });
            if (res.success && res.data?.items) {
                const items = res.data.items;
                const active = items.filter(s => s.status === 'ACTIVE').length;
                const inactive = items.filter(s => s.status === 'INACTIVE').length;
                const totalChargers = items.reduce((sum, s) => sum + (s.totalChargers || 0), 0);
                const availableChargers = items.reduce((sum, s) => sum + (s.availableChargers || 0), 0);
                setStats({
                    totalStations: items.length,
                    activeStations: active,
                    inactiveStations: inactive,
                    totalChargers,
                    availableChargers,
                });
            }
        } catch (error) {
            console.error('Lỗi khi tải thống kê:', error);
        }
    };

    const loadStations = async () => {
        try {
            setLoading(true);
            const params: any = {
                page,
                pageSize: PAGE_SIZE,
                search: debouncedSearch,
            };
            if (status !== 'ALL') {
                params.status = status;
            }
            const res = await getListStation(params);

            if (res.success) {
                const items = res.data?.items || [];
                const total = res.data?.total || 0;
                setStations(items);
                setTotal(total);
            } else {
                message.error(res.message || 'Không thể tải danh sách trạm sạc');
            }
        } catch (error: any) {
            message.error(error?.message || 'Lỗi khi tải danh sách trạm sạc');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string, name: string) => {
        Modal.confirm({
            title: `Bạn có chắc chắn muốn xóa trạm sạc "${name}"?`,
            okText: 'Đồng ý',
            cancelText: 'Hủy',
            icon: <QuestionCircleOutlined />,
            centered: true,
            onOk: async () => {
                try {
                    const res = await callApi(API_ROUTES.ADMIN.STATIONS.DELETE(id), undefined, 'delete');

                    if (res.success) {
                        message.success(`Xóa trạm sạc "${name}" thành công`);
                        loadStations();
                        loadStats();
                    } else {
                        message.error(res.message || `Không thể xóa trạm sạc "${name}"`);
                    }
                } catch (error: any) {
                    message.error(error?.message || `Lỗi khi xóa trạm sạc "${name}"`);
                }
            }
        });
    };

    const handleEdit = (record: Station) => {
        setEditingStation(record);
        form.setFieldsValue({
            name: record.name,
            address: record.address,
            lat: record.lat,
            lng: record.lng,
            status: record.status,
        });
        setOpenDrawer(true);
    };

    const handleStatusChange = async (newStatus: Status) => {
        if (!editingStation) return;
        try {
            const res = await updateStationStatus(editingStation.id, { status: newStatus });
            if (res.success) {
                message.success('Cập nhật trạng thái thành công');
                loadStations();
                loadStats();
                setEditingStation(prev => prev ? { ...prev, status: newStatus } : null);
            } else {
                message.error(res.message || 'Cập nhật trạng thái thất bại');
                form.setFieldsValue({ status: editingStation.status });
            }
        } catch (error: any) {
            message.error(error?.message || 'Lỗi khi cập nhật trạng thái');
            form.setFieldsValue({ status: editingStation.status });
        }
    };

    const handleSave = async (values: any) => {
        if (editingStation) {
            try {
                setUpdating(true);
                const payload = {
                    name: values.name,
                    address: values.address,
                    lat: values.lat,
                    lng: values.lng,
                };
                const res = await updateStation(editingStation.id, payload);
                if (res.success) {
                    message.success('Cập nhật thông tin trạm sạc thành công');
                    setOpenDrawer(false);
                    setEditingStation(null);
                    form.resetFields();
                    loadStations();
                    loadStats();
                } else {
                    message.error(res.message || 'Cập nhật thất bại');
                }
            } catch (error: any) {
                message.error(error?.message || 'Lỗi khi cập nhật');
            } finally {
                setUpdating(false);
            }
        } else {
            try {
                setUpdating(true);
                const payload = {
                    name: values.name,
                    address: values.address,
                    lat: values.lat,
                    lng: values.lng,
                };
                const res = await createStation(payload);
                if (res.success) {
                    message.success('Thêm mới trạm sạc thành công');
                    setOpenDrawer(false);
                    setEditingStation(null);
                    form.resetFields();
                    loadStations();
                    loadStats();
                } else {
                    message.error(res.message || 'Thêm mới thất bại');
                }
            } catch (error: any) {
                message.error(error?.message || 'Lỗi khi thêm mới');
            } finally {
                setUpdating(false);
            }
        }
    };

    const columns = [
        {
            title: 'Tên trạm sạc',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: Station) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: 'rgba(14, 165, 233, 0.08)',
                        color: '#0EA5E9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        flexShrink: 0
                    }}>
                        <EnvironmentOutlined />
                    </div>
                    <div>
                        <Typography.Text
                            style={{
                                fontWeight: 700,
                                fontSize: '15px',
                                cursor: 'pointer',
                                color: isDarkMode ? '#60A5FA' : '#1D4ED8',
                            }}
                            onClick={() => navigate(`/stations/view/${record.id}`)}
                        >
                            {text}
                        </Typography.Text>
                        <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
                            ID: {record.id.slice(0, 8)}...
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address',
            key: 'address',
            render: (address: string) => (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <span style={{ color: '#8c8c8c', marginTop: '3px' }}>📍</span>
                    <Tooltip title={address} placement="topLeft">
                        <Typography.Text
                            ellipsis
                            style={{ maxWidth: 260, display: 'inline-block', color: isDarkMode ? '#d9d9d9' : '#4b5563' }}
                        >
                            {address}
                        </Typography.Text>
                    </Tooltip>
                </div>
            ),
        },
        {
            title: 'Thiết bị sạc',
            key: 'chargers_stat',
            render: (_: any, record: Station) => {
                const total = record.totalChargers || 0;
                const available = record.availableChargers || 0;
                const percentage = total > 0 ? Math.round((available / total) * 100) : 0;

                let badgeStatus: 'success' | 'warning' | 'error' = 'success';
                if (available === 0) badgeStatus = 'error';
                else if (available < total) badgeStatus = 'warning';

                return (
                    <div style={{ minWidth: '130px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12px' }}>
                            <span style={{ fontWeight: 600 }}>{available}/{total} khả dụng</span>
                            <span style={{ color: '#8c8c8c' }}>{percentage}%</span>
                        </div>
                        <Progress
                            percent={percentage}
                            size="small"
                            status={available === 0 ? "exception" : "normal"}
                            strokeColor={available === 0 ? '#EF4444' : (available < total ? '#F59E0B' : '#10B981')}
                            trailColor={isDarkMode ? '#303030' : '#E5E7EB'}
                            showInfo={false}
                        />
                    </div>
                );
            }
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: Status) => {
                const isOnline = status === 'ACTIVE';
                return (
                    <Badge
                        status={isOnline ? 'processing' : 'default'}
                        text={
                            <span style={{
                                color: isOnline ? (isDarkMode ? '#34D399' : '#059669') : '#9CA3AF',
                                fontWeight: 600,
                                fontSize: '13px'
                            }}>
                                {isOnline ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                            </span>
                        }
                    />
                );
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: Station) => (
                <Space size="middle">
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="text"
                            shape="circle"
                            icon={<EyeOutlined style={{ color: '#0EA5E9' }} />}
                            onClick={() => navigate(`/stations/view/${record.id}`)}
                            style={{
                                background: isDarkMode ? 'rgba(14, 165, 233, 0.15)' : 'rgba(14, 165, 233, 0.08)',
                                transition: 'all 0.2s',
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            type="text"
                            shape="circle"
                            icon={<EditOutlined style={{ color: '#D97706' }} />}
                            onClick={() => handleEdit(record)}
                            style={{
                                background: isDarkMode ? 'rgba(217, 119, 6, 0.15)' : 'rgba(217, 119, 6, 0.08)',
                                transition: 'all 0.2s',
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Button
                            type="text"
                            shape="circle"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => handleDelete(record.id, record.name)}
                            style={{
                                background: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.08)',
                                transition: 'all 0.2s',
                            }}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const handleCreate = () => {
        setEditingStation(null);
        form.resetFields();
        setOpenDrawer(true);
    };

    return (
        <div>
            {/* Header Section */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px'
            }}>
                <div>
                    <Typography.Title level={2} style={{ margin: 0, fontWeight: 800 }}>
                        Quản lý trạm sạc
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '15px' }}>
                        Theo dõi, quản lý thông tin và trạng thái hoạt động của các trạm sạc xe điện.
                    </Typography.Text>
                </div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleCreate()}
                    style={{
                        height: '40px',
                        borderRadius: '10px',
                        fontWeight: 600,
                        boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
                    }}
                >
                    Thêm trạm sạc
                </Button>
            </div>

            {/* KPI Cards Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={8}>
                    <div
                        className={isDarkMode ? "premium-card premium-card-dark kpi-card-accent-blue" : "premium-card premium-card-light kpi-card-accent-blue"}
                        style={{
                            padding: '20px',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            height: '110px',
                        }}
                    >
                        <div>
                            <Typography.Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
                                Tổng trạm sạc
                            </Typography.Text>
                            <Typography.Title level={2} style={{ margin: '4px 0 0 0', fontWeight: 800 }}>
                                {stats.totalStations}
                            </Typography.Title>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'rgba(14, 165, 233, 0.1)',
                            color: '#0EA5E9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '24px',
                        }}>
                            <EnvironmentOutlined />
                        </div>
                    </div>
                </Col>

                <Col xs={24} sm={12} md={8}>
                    <div
                        className={isDarkMode ? "premium-card premium-card-dark kpi-card-accent-green" : "premium-card premium-card-light kpi-card-accent-green"}
                        style={{
                            padding: '20px',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            height: '110px',
                        }}
                    >
                        <div>
                            <Typography.Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
                                Trạm đang hoạt động
                            </Typography.Text>
                            <Typography.Title level={2} style={{ margin: '4px 0 0 0', fontWeight: 800, color: '#10B981' }}>
                                {stats.activeStations} <span style={{ fontSize: '14px', color: '#888', fontWeight: 400 }}>/ {stats.totalStations} trạm</span>
                            </Typography.Title>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#10B981',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '24px',
                        }}>
                            <CheckCircleOutlined />
                        </div>
                    </div>
                </Col>

                <Col xs={24} sm={24} md={8}>
                    <div
                        className={isDarkMode ? "premium-card premium-card-dark kpi-card-accent-orange" : "premium-card premium-card-light kpi-card-accent-orange"}
                        style={{
                            padding: '20px',
                            borderRadius: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            height: '110px',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <Typography.Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
                                Thiết bị sạc khả dụng
                            </Typography.Text>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <ThunderboltOutlined style={{ color: '#F59E0B' }} />
                                <span style={{ fontWeight: 700, color: '#F59E0B' }}>
                                    {stats.availableChargers}/{stats.totalChargers}
                                </span>
                            </div>
                        </div>
                        <Progress
                            percent={stats.totalChargers > 0 ? Math.round((stats.availableChargers / stats.totalChargers) * 100) : 0}
                            status="active"
                            strokeColor={{
                                '0%': '#F59E0B',
                                '100%': '#10B981',
                            }}
                            trailColor={isDarkMode ? '#303030' : '#E5E7EB'}
                            showInfo={false}
                            strokeWidth={8}
                            style={{ margin: 0 }}
                        />
                    </div>
                </Col>
            </Row>

            {/* Main Content Card (Table and Filters) */}
            <Card
                className={isDarkMode ? "glass-panel-dark" : "glass-panel-light"}
                style={{
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: isDarkMode ? '0 10px 30px rgba(0,0,0,0.4)' : '0 10px 30px rgba(100,116,139,0.06)',
                }}
                styles={{
                    body: {
                        padding: '24px',
                    }
                }}
            >
                <Filters search={search} status={status} onSearchChange={setSearch} onStatusChange={setStatus} />
                <Table
                    dataSource={stations}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    tableLayout="fixed"
                    pagination={{
                        current: page,
                        pageSize: PAGE_SIZE,
                        total: total,
                        onChange: (p) => setPage(p),
                        showSizeChanger: false,
                        style: { marginTop: '20px' }
                    }}
                />
            </Card>

            <DrawerEditStation
                openDrawer={openDrawer}
                setOpenDrawer={setOpenDrawer}
                editingStation={editingStation}
                setEditingStation={setEditingStation}
                form={form}
                handleSave={handleSave}
                handleStatusChange={handleStatusChange}
                updating={updating}
            />
        </div>
    );
};

export default StationsPage;