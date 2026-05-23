import { useState, useEffect } from 'react';
import { Card, Button, Table, Space, message, Tag, Form, Modal, Tooltip, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { STATION_STATUS_MAP, type Station, type Status } from '@/features/stations/types/station';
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
    const [status, setStatus] = useState<Status>('ACTIVE');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const PAGE_SIZE = 5;

    const debouncedSearch = useDebounce<string>(search, 500);

    useEffect(() => {
        loadStations();
    }, [debouncedSearch, status, page]);
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, status]);

    const loadStations = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                pageSize: PAGE_SIZE,
                search: debouncedSearch,
                status,
            };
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
            title: 'Tên trạm',
            dataIndex: 'name',
            key: 'name'
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address',
            key: 'address',
            render: (address: string) => (
                <Tooltip title={address} styles={{
                    root: {
                        maxWidth: 400
                    }
                }}>
                    <Typography.Text
                        ellipsis
                        style={{ maxWidth: 300, display: 'inline-block' }}
                    >
                        {address}
                    </Typography.Text>
                </Tooltip>
            ),
        },
        {
            title: 'Tổng số máy sạc',
            dataIndex: 'totalChargers',
            key: 'totalChargers',
            align: 'center' as const,
        },
        {
            title: 'Máy sạc khả dụng',
            dataIndex: 'availableChargers',
            key: 'availableChargers',
            align: 'center' as const,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: Status) => {
                const statusConfig = STATION_STATUS_MAP[status] || { text: status, color: 'default' };
                return <Tag color={statusConfig.color}>{statusConfig.text}</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: Station) => (
                <Space>
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => navigate(`/stations/view/${record.id}`)}
                        title="Xem chi tiết"
                    />
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        title="Chỉnh sửa"
                    />
                    <Button icon={<DeleteOutlined />} danger title="Xóa" onClick={() => handleDelete(record.id, record.name)} />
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
        <Card
            title="Danh sách trạm sạc"
            extra={
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleCreate()}
                >
                    Thêm trạm sạc
                </Button>
            }
            style={{
                borderRadius: '12px',
                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                border: isDarkMode ? '1px solid #303030' : 'none'
            }}
        >

            <Filters search={search} status={status} onSearchChange={setSearch} onStatusChange={setStatus} />
            <Table
                dataSource={stations}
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
        </Card>
    );
};

export default StationsPage;