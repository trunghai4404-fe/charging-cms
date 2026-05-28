import { useState, useEffect } from 'react';
import { Card, Table, Space, Button, Input, Select, Typography, Tooltip, Badge, Popconfirm, message, Row, Col, Tag } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    AppstoreOutlined,
    UnorderedListOutlined,
    CarOutlined,
    ThunderboltOutlined,
    DashboardOutlined
} from '@ant-design/icons';
import type { VehicleModel } from '../types/vehicle';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle, uploadVehicleImage } from '../services/vehicle.services';
import { useAppSelector } from '@/redux/hooks';
import VehicleForm from '../components/VehicleForm';

const { Text, Title } = Typography;

const VehiclesPage = () => {
    const { isDarkMode } = useAppSelector((state) => state.theme);

    // Lists & State
    const [vehicles, setVehicles] = useState<VehicleModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBrand, setSelectedBrand] = useState<string | undefined>(undefined);
    const [brandsList, setBrandsList] = useState<string[]>([]);

    // Modals
    const [formModalVisible, setFormModalVisible] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<VehicleModel | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    // Fetch vehicles
    const fetchVehicles = async () => {
        setLoading(true);
        try {
            // Fetch all active vehicles (Public endpoint)
            const res = await getVehicles(selectedBrand ? { brand: selectedBrand } : undefined);
            if (res.success && res.data) {
                setVehicles(res.data);
                
                // Dynamically compile a list of unique brands for filters
                if (!selectedBrand) {
                    const uniqueBrands = Array.from(new Set(res.data.map(v => v.brand).filter(Boolean)));
                    setBrandsList(uniqueBrands);
                }
            } else {
                message.error(res.message || 'Không thể tải danh sách xe');
            }
        } catch (error: any) {
            console.error('Failed to fetch vehicles:', error);
            message.error('Lỗi khi tải danh sách xe');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, [selectedBrand]);

    // Handlers
    const handleSaveVehicle = async (values: any, imageFile: File | null) => {
        setFormLoading(true);
        try {
            if (selectedVehicle) {
                // Update mode
                const res = await updateVehicle(selectedVehicle.id, values);
                if (res.success) {
                    message.success('Cập nhật thông tin xe thành công!');
                    setFormModalVisible(false);
                    fetchVehicles();
                } else {
                    message.error(res.message || 'Không thể cập nhật thông tin xe');
                }
            } else {
                // Create mode
                const res = await createVehicle(values);
                if (res.success && res.data) {
                    const newVehicleId = res.data.id;
                    
                    // If user attached an image, upload it now
                    if (imageFile) {
                        try {
                            const uploadRes = await uploadVehicleImage(newVehicleId, imageFile);
                            if (uploadRes.success) {
                                message.success('Thêm dòng xe mới và tải ảnh lên thành công!');
                            } else {
                                message.warning('Tạo xe thành công nhưng tải ảnh thất bại.');
                            }
                        } catch (err) {
                            message.warning('Tạo xe thành công nhưng xảy ra lỗi khi tải ảnh.');
                        }
                    } else {
                        message.success('Thêm dòng xe mới thành công!');
                    }
                    
                    setFormModalVisible(false);
                    fetchVehicles();
                } else {
                    message.error(res.message || 'Không thể thêm dòng xe mới');
                }
            }
        } catch (error: any) {
            message.error(error?.message || 'Có lỗi xảy ra khi lưu thông tin');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteVehicle = async (id: string) => {
        try {
            const res = await deleteVehicle(id);
            if (res.success) {
                message.success('Đã ẩn/xóa xe thành công (Soft Delete)');
                fetchVehicles();
            } else {
                message.error(res.message || 'Không thể xóa xe');
            }
        } catch (error: any) {
            message.error(error?.message || 'Có lỗi xảy ra khi xóa xe');
        }
    };

    // Client-side search filtering by modelName
    const filteredVehicles = vehicles.filter(v => 
        v.modelName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.brand?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Columns config for table layout
    const columns = [
        {
            title: 'Hình ảnh',
            dataIndex: 'imageUrl',
            key: 'imageUrl',
            width: 100,
            render: (imageUrl: string | null, record: VehicleModel) => (
                <div style={{
                    width: 70,
                    height: 50,
                    borderRadius: 6,
                    background: isDarkMode ? '#1f1f1f' : '#f8fafc',
                    border: isDarkMode ? '1px solid #303030' : '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    padding: 2
                }}>
                    {imageUrl ? (
                        <img src={imageUrl} alt={record.modelName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    ) : (
                        <CarOutlined style={{ fontSize: 24, opacity: 0.4 }} />
                    )}
                </div>
            )
        },
        {
            title: 'Hãng xe',
            dataIndex: 'brand',
            key: 'brand',
            fontWeight: 600,
            render: (brand: string) => <Text strong>{brand}</Text>
        },
        {
            title: 'Dòng xe (Model)',
            dataIndex: 'modelName',
            key: 'modelName',
            render: (name: string) => <Text>{name}</Text>
        },
        {
            title: 'Dung lượng pin',
            dataIndex: 'batteryCapacityKwh',
            key: 'batteryCapacityKwh',
            render: (cap: number) => <span>{cap} kWh</span>
        },
        {
            title: 'Tiêu thụ năng lượng',
            dataIndex: 'energyConsumptionKwhPerKm',
            key: 'energyConsumptionKwhPerKm',
            render: (cons: number) => <span>{cons} kWh/km</span>
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive: boolean) => (
                <Badge
                    status={isActive ? 'success' : 'default'}
                    text={isActive ? 'Hoạt động' : 'Tạm ẩn'}
                />
            )
        },
        {
            title: 'Thao tác',
            key: 'actions',
            width: 120,
            render: (_: any, record: VehicleModel) => (
                <Space>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            type="link"
                            icon={<EditOutlined style={{ color: '#d97706' }} />}
                            onClick={() => {
                                setSelectedVehicle(record);
                                setFormModalVisible(true);
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa xe (Soft Delete)">
                        <Popconfirm
                            title="Xóa dòng xe này?"
                            description="Hệ thống sẽ đặt dòng xe này về trạng thái không hoạt động."
                            okText="Xóa"
                            cancelText="Hủy"
                            onConfirm={() => handleDeleteVehicle(record.id)}
                            okButtonProps={{ danger: true }}
                        >
                            <Button
                                type="link"
                                danger
                                icon={<DeleteOutlined />}
                            />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            )
        }
    ];

    return (
        <Card
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <Title level={4} style={{ margin: 0 }}>Quản lý xe điện</Title>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                            setSelectedVehicle(null);
                            setFormModalVisible(true);
                        }}
                    >
                        Thêm xe mới
                    </Button>
                </div>
            }
            bordered={false}
            style={{
                borderRadius: '12px',
                boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                border: isDarkMode ? '1px solid #303030' : 'none'
            }}
            styles={{
                body: {
                    padding: '20px'
                }
            }}
        >
            {/* Filter Tools */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Input
                        placeholder="Tìm theo tên dòng xe..."
                        prefix={<SearchOutlined />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        allowClear
                        style={{ width: 280 }}
                    />
                    <Select
                        placeholder="Lọc theo hãng xe"
                        allowClear
                        value={selectedBrand}
                        onChange={setSelectedBrand}
                        style={{ width: 180 }}
                    >
                        {brandsList.map(brand => (
                            <Select.Option key={brand} value={brand}>{brand}</Select.Option>
                        ))}
                    </Select>
                </div>

                <div style={{ display: 'flex', background: isDarkMode ? '#1f1f1f' : '#f1f5f9', padding: 4, borderRadius: 8 }}>
                    <Button
                        type={viewMode === 'grid' ? 'primary' : 'text'}
                        icon={<AppstoreOutlined />}
                        onClick={() => setViewMode('grid')}
                        style={{ borderRadius: 6 }}
                    />
                    <Button
                        type={viewMode === 'table' ? 'primary' : 'text'}
                        icon={<UnorderedListOutlined />}
                        onClick={() => setViewMode('table')}
                        style={{ borderRadius: 6 }}
                    />
                </div>
            </div>

            {/* List Content */}
            {viewMode === 'table' ? (
                <Table
                    dataSource={filteredVehicles}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Tổng số: ${total} dòng xe`
                    }}
                />
            ) : (
                <Row gutter={[16, 16]}>
                    {loading ? (
                        <Col span={24} style={{ textAlign: 'center', padding: '50px 0' }}>
                            <Badge status="processing" text="Đang tải danh sách..." />
                        </Col>
                    ) : filteredVehicles.length === 0 ? (
                        <Col span={24} style={{ textAlign: 'center', padding: '50px 0', color: '#8c8c8c' }}>
                            <CarOutlined style={{ fontSize: 40, marginBottom: 12, opacity: 0.5 }} />
                            <div>Không tìm thấy dòng xe nào</div>
                        </Col>
                    ) : (
                        filteredVehicles.map(vehicle => (
                            <Col xs={24} sm={12} md={8} lg={6} key={vehicle.id}>
                                <Card
                                    hoverable
                                    cover={
                                        <div style={{
                                            height: 140,
                                            background: isDarkMode ? '#141414' : '#f8fafc',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: 12,
                                            borderBottom: isDarkMode ? '1px solid #303030' : '1px solid #f1f5f9',
                                            overflow: 'hidden'
                                        }}>
                                            {vehicle.imageUrl ? (
                                                <img
                                                    src={vehicle.imageUrl}
                                                    alt={vehicle.modelName}
                                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                                />
                                            ) : (
                                                <CarOutlined style={{ fontSize: 48, opacity: 0.3 }} />
                                            )}
                                        </div>
                                    }
                                    actions={[
                                        <Tooltip title="Chỉnh sửa" key="edit">
                                            <EditOutlined
                                                style={{ color: '#d97706' }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedVehicle(vehicle);
                                                    setFormModalVisible(true);
                                                }}
                                            />
                                        </Tooltip>,
                                        <Tooltip title="Xóa" key="delete">
                                            <Popconfirm
                                                title="Xóa xe này?"
                                                description="Hệ thống sẽ ẩn dòng xe này."
                                                okText="Xóa"
                                                cancelText="Hủy"
                                                onConfirm={() => handleDeleteVehicle(vehicle.id)}
                                                okButtonProps={{ danger: true }}
                                            >
                                                <DeleteOutlined style={{ color: '#ff4d4f' }} />
                                            </Popconfirm>
                                        </Tooltip>
                                    ]}
                                    style={{
                                        borderRadius: 8,
                                        overflow: 'hidden',
                                        border: isDarkMode ? '1px solid #303030' : '1px solid #e8e8e8',
                                        boxShadow: isDarkMode ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.02)'
                                    }}
                                >
                                    <Card.Meta
                                        title={
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Text strong style={{ fontSize: 16 }}>{vehicle.modelName}</Text>
                                                <Tag color="blue">{vehicle.brand}</Tag>
                                            </div>
                                        }
                                        description={
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                                    <span style={{ color: '#8c8c8c' }}><DashboardOutlined style={{ marginRight: 4 }} />Dung lượng pin:</span>
                                                    <Text strong>{vehicle.batteryCapacityKwh} kWh</Text>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                                    <span style={{ color: '#8c8c8c' }}><ThunderboltOutlined style={{ marginRight: 4 }} />Mức tiêu thụ:</span>
                                                    <Text strong>{vehicle.energyConsumptionKwhPerKm} kWh/km</Text>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
                                                    <span style={{ color: '#8c8c8c' }}>Trạng thái:</span>
                                                    <Badge
                                                        status={vehicle.isActive ? 'success' : 'default'}
                                                        text={vehicle.isActive ? 'Hoạt động' : 'Tạm ẩn'}
                                                    />
                                                </div>
                                            </div>
                                        }
                                    />
                                </Card>
                            </Col>
                        ))
                    )}
                </Row>
            )}

            {/* Vehicle Form Modal */}
            <VehicleForm
                vehicle={selectedVehicle}
                visible={formModalVisible}
                loading={formLoading}
                onSave={handleSaveVehicle}
                onClose={() => {
                    setFormModalVisible(false);
                    setSelectedVehicle(null);
                }}
            />
        </Card>
    );
};

export default VehiclesPage;
