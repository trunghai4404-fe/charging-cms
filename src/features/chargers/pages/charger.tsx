import { useState, useEffect } from 'react';
import { Card, Button, Table, Space, message, Form, Modal, Tooltip, Typography, Badge, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, QuestionCircleOutlined, ThunderboltOutlined } from '@ant-design/icons';
import callApi from '@/apis/handleApi';
import { API_ROUTES } from '@/constants/api-routes';
import { useDebounce } from '@/hooks/useDebounceSearch';
import { CHARGER_STATUS_MAP, type Charger, type ChargerStatus } from '@/features/chargers/types/chargers';
import { createCharger, getListChargers, updateCharger, updateStatusCharger, getSummaryChargers } from '@/features/chargers/services/charger.services';
import { DrawerCharger } from '@/features/chargers/components/DrawerCharger';
import ChargerFilters from '@/features/chargers/components/ChargerFilters';
import StatCards from '@/features/chargers/components/StatCards';
import { getListStation } from '@/features/stations/services/station.services';
import { useAppSelector } from '@/redux/hooks';

const ChargerPage = () => {
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [chargers, setChargers] = useState<Charger[]>([]);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [editingCharger, setEditingCharger] = useState<Charger | null>(null);
    const [selectStation, setSelectStation] = useState('');
    const [updating, setUpdating] = useState(false);
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<ChargerStatus | undefined>(undefined);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [stations, setStations] = useState<{ label: string, value: string }[]>([]);
    const [stats, setStats] = useState<Record<ChargerStatus, number>>({
        AVAILABLE: 0,
        OCCUPIED: 0,
        OFFLINE: 0,
        FAULT: 0,
        MAINTENANCE: 0,
        RESERVED: 0
    });
    const PAGE_SIZE = 10;

    const debouncedSearch = useDebounce<string>(search, 500);

    useEffect(() => {
        loadChargers();
        loadSummary();
    }, [debouncedSearch, status, page, selectStation]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, status, selectStation]);

    useEffect(() => {
        const fetchStations = async () => {
            try {
                const res = await getListStation({ page: 1, pageSize: 100, search: '' });
                if (res.success && res.data) {
                    setStations(res.data.items.map((s: any) => ({
                        label: s.name,
                        value: s.id
                    })));
                }
            } catch (error) {
                // Ignore error
            }
        };
        fetchStations();
    }, []);

    const loadSummary = async () => {
        try {
            const res = await getSummaryChargers();
            if (res.success && res.data) {
                const newStats = {
                    AVAILABLE: 0,
                    OCCUPIED: 0,
                    OFFLINE: 0,
                    FAULT: 0,
                    MAINTENANCE: 0,
                    RESERVED: 0
                } as Record<ChargerStatus, number>;

                res.data.forEach((item) => {
                    newStats[item.status] = item.count;
                });

                setStats(newStats);
            }
        } catch (error) {
            // Ignore error
        }
    };

    const loadChargers = async () => {
        try {
            setLoading(true);
            const params = {
                search: debouncedSearch,
                stationId: selectStation,
                status,
                page,
                pageSize: PAGE_SIZE,
            };
            const res = await getListChargers(params);

            if (res.success) {
                const items = res.data?.items || [];
                const total = res.data?.total || 0;
                setChargers(items);
                setTotal(total);
            } else {
                message.error(res.message || 'Không thể tải danh sách thiết bị sạc');
            }
        } catch (error: any) {
            message.error(error?.message || 'Lỗi khi tải danh sách thiết bị sạc');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string, name: string) => {
        Modal.confirm({
            title: `Bạn có chắc chắn muốn xóa thiết bị sạc "${name}"?`,
            okText: 'Đồng ý',
            cancelText: 'Hủy',
            icon: <QuestionCircleOutlined />,
            centered: true,
            onOk: async () => {
                try {
                    const res = await callApi(API_ROUTES.ADMIN.CHARGERS.DELETE(id), undefined, 'delete');

                    if (res.success) {
                        message.success(`Xóa thiết bị sạc "${name}" thành công`);
                        loadChargers();
                        loadSummary();
                    } else {
                        message.error(res.message || `Không thể xóa thiết bị sạc "${name}"`);
                    }
                } catch (error: any) {
                    message.error(error?.message || `Lỗi khi xóa thiết bị sạc "${name}"`);
                }
            }
        });
    };

    const handleEdit = (record: Charger) => {
        setEditingCharger(record);
        form.setFieldsValue({
            stationId: record.stationId,
            chargerCode: record.chargerCode,
            displayName: record.displayName,
            maxPowerW: record.maxPowerW,
            pricePerKwh: record.pricePerKwh,
        });
        setOpenDrawer(true);
    };

    const handleStatusChange = async (newStatus: ChargerStatus) => {
        if (!editingCharger) return;
        try {
            const res = await updateStatusCharger(editingCharger.id, { status: newStatus });
            if (res.success) {
                message.success('Cập nhật trạng thái thành công');
                loadChargers();
                loadSummary();
                setEditingCharger(prev => prev ? { ...prev, status: newStatus } : null);
            } else {
                message.error(res.message || 'Cập nhật trạng thái thất bại');
                form.setFieldsValue({ status: editingCharger.status });
            }
        } catch (error: any) {
            message.error(error?.message || 'Lỗi khi cập nhật trạng thái');
            form.setFieldsValue({ status: editingCharger.status });
        }
    };

    const handleSave = async (values: any) => {
        if (editingCharger) {
            try {
                setUpdating(true);
                const payload = {
                    stationId: values.stationId,
                    chargerCode: values.chargerCode,
                    displayName: values.displayName,
                    maxPowerW: values.maxPowerW,
                    pricePerKwh: values.pricePerKwh,
                };
                const res = await updateCharger(editingCharger.id, payload);
                if (res.success) {
                    message.success('Cập nhật thông tin thiết bị sạc thành công');
                    setOpenDrawer(false);
                    setEditingCharger(null);
                    form.resetFields();
                    loadChargers();
                    loadSummary();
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
                    stationId: values.stationId,
                    chargerCode: values.chargerCode,
                    displayName: values.displayName,
                    maxPowerW: values.maxPowerW,
                    pricePerKwh: values.pricePerKwh,
                };
                const res = await createCharger(payload);
                if (res.success) {
                    message.success('Thêm mới thiết bị sạc thành công');
                    setOpenDrawer(false);
                    setEditingCharger(null);
                    form.resetFields();
                    loadChargers();
                    loadSummary();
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
            title: 'Thiết bị sạc',
            key: 'charger_info',
            render: (_: any, record: Charger) => (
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
                        <ThunderboltOutlined />
                    </div>
                    <div>
                        <Typography.Text style={{ fontWeight: 700, fontSize: '15px' }}>
                            {record.displayName}
                        </Typography.Text>
                        <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
                            Mã: <code style={{ background: isDarkMode ? '#2d2d2d' : '#f5f5f5', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>{record.chargerCode}</code>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: 'Công suất tối đa',
            dataIndex: 'maxPowerW',
            key: 'maxPowerW',
            render: (maxPowerW: number) => {
                const kw = maxPowerW / 1000;
                const isFast = kw >= 30;
                return (
                    <Tag color={isFast ? 'volcano' : 'blue'} style={{ borderRadius: '6px', fontWeight: 600, padding: '2px 8px' }}>
                        {isFast ? `⚡ Fast: ${kw} kW` : `${kw} kW`}
                    </Tag>
                );
            },
        },
        {
            title: 'Đơn giá',
            dataIndex: 'pricePerKwh',
            key: 'pricePerKwh',
            render: (pricePerKwh: number) => (
                <span style={{ fontWeight: 700, color: isDarkMode ? '#d9d9d9' : '#374151' }}>
                    {pricePerKwh.toLocaleString('vi-VN')} đ<span style={{ fontWeight: 400, color: '#8c8c8c', fontSize: '12px' }}>/kWh</span>
                </span>
            ),
        },
        {
            title: 'Trạm sạc',
            dataIndex: 'stationId',
            key: 'stationId',
            render: (stationId: string) => {
                const station = stations.find(s => s.value === stationId);
                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: '#8c8c8c' }}>📍</span>
                        <Typography.Text style={{ fontWeight: 500 }}>
                            {station ? station.label : '-'}
                        </Typography.Text>
                    </div>
                );
            },
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: ChargerStatus) => {
                const config = CHARGER_STATUS_MAP[status] || { text: status, color: 'default' };
                let badgeStatus: 'success' | 'processing' | 'warning' | 'error' | 'default' = 'default';
                let textColor = '#9CA3AF';

                switch (status) {
                    case 'AVAILABLE':
                        badgeStatus = 'success';
                        textColor = isDarkMode ? '#34D399' : '#059669';
                        break;
                    case 'OCCUPIED':
                        badgeStatus = 'processing';
                        textColor = isDarkMode ? '#60A5FA' : '#0EA5E9';
                        break;
                    case 'MAINTENANCE':
                        badgeStatus = 'warning';
                        textColor = isDarkMode ? '#FBBF24' : '#D97706';
                        break;
                    case 'FAULT':
                        badgeStatus = 'error';
                        textColor = isDarkMode ? '#F87171' : '#DC2626';
                        break;
                    case 'OFFLINE':
                        badgeStatus = 'default';
                        textColor = isDarkMode ? '#9CA3AF' : '#4B5563';
                        break;
                    case 'RESERVED':
                        badgeStatus = 'warning';
                        textColor = isDarkMode ? '#C084FC' : '#7C3AED';
                        break;
                }

                return (
                    <Badge
                        status={badgeStatus}
                        text={
                            <span style={{ color: textColor, fontWeight: 600, fontSize: '13px' }}>
                                {config.text}
                            </span>
                        }
                    />
                );
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: Charger) => (
                <Space size="middle">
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
                            onClick={() => handleDelete(record.id, record.displayName)}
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
        setEditingCharger(null);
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
                        Quản lý thiết bị sạc
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: '15px' }}>
                        Theo dõi, cấu hình và giám sát hoạt động của các trụ sạc điện trong hệ thống.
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
                    Thêm thiết bị sạc
                </Button>
            </div>

            {/* Stat Cards */}
            <StatCards stats={stats} />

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
                <ChargerFilters
                    search={search}
                    status={status}
                    selectStation={selectStation}
                    stations={stations}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onStationChange={setSelectStation}
                />
                <Table
                    dataSource={chargers}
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

            <DrawerCharger
                openDrawer={openDrawer}
                setOpenDrawer={setOpenDrawer}
                editingCharger={editingCharger}
                setEditingCharger={setEditingCharger}
                form={form}
                handleSave={handleSave}
                handleStatusChange={handleStatusChange}
                loading={loading}
                updating={updating}
                stations={stations}
            />
        </div>
    );
};

export default ChargerPage;