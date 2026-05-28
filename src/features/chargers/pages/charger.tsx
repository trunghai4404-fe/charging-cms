import { useState, useEffect } from 'react';
import { Card, Button, Table, Space, message, Tag, Form, Modal } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, QuestionCircleOutlined } from '@ant-design/icons';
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
            title: 'Mã thiết bị',
            dataIndex: 'chargerCode',
            key: 'chargerCode'
        },
        {
            title: 'Tên thiết bị',
            dataIndex: 'displayName',
            key: 'displayName'
        },
        {
            title: 'Công suất',
            dataIndex: 'maxPowerW',
            key: 'maxPowerW',
            render: (maxPowerW: number) => `${maxPowerW / 1000} kW`,
        },
        {
            title: 'Giá',
            dataIndex: 'pricePerKwh',
            key: 'pricePerKwh',
            render: (pricePerKwh: number) => `${pricePerKwh}đ/kWh`,
        },
        {
            title: 'Tên trạm',
            dataIndex: 'name',
            key: 'name',
            render: (_: any, record: Charger) => {
                const station = stations.find(s => s.value === record.stationId);
                return station ? station.label : '-';
            },
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: ChargerStatus) => {
                const statusConfig = CHARGER_STATUS_MAP[status] || { text: status, color: 'default' };
                return <Tag color={statusConfig.color}>{statusConfig.text}</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: Charger) => (
                <Space>
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        title="Chỉnh sửa"
                    />
                    <Button icon={<DeleteOutlined />} danger title="Xóa" onClick={() => handleDelete(record.id, record.displayName)} />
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
        <Card
            title="Danh sách thiết bị sạc"
            styles={{
                body: {
                    padding: 16
                }
            }}
            extra={
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleCreate()}
                >
                    Thêm thiết bị sạc
                </Button>
            }
            style={{
                borderRadius: '12px',
                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                border: isDarkMode ? '1px solid #303030' : 'none'
            }}
        >

            <StatCards stats={stats} />
            <ChargerFilters search={search} status={status} selectStation={selectStation} stations={stations} onSearchChange={setSearch} onStatusChange={setStatus} onStationChange={setSelectStation} />
            <Table
                dataSource={chargers}
                columns={columns}
                rowKey="id"
                loading={loading}
                pagination={{
                    current: page,
                    pageSize: PAGE_SIZE,
                    total: total,
                    onChange: (p) => setPage(p)
                }}
            />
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
        </Card>
    );
};

export default ChargerPage;