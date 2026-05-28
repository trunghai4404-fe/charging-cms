import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Spin, message, Row, Col, Button, Tag, Table, Statistic, Space, theme } from 'antd';
import { ArrowLeftOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { STATION_STATUS_MAP, type Station } from '@/features/stations/types/station';
import { getStationById } from '@/features/stations/services/station.services';
import { getListChargers } from '@/features/chargers/services/charger.services';
import { CHARGER_STATUS_MAP, type Charger, type ChargerStatus } from '@/features/chargers/types/chargers';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { useAppSelector } from '@/redux/hooks';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
const StationDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { isDarkMode } = useAppSelector((state) => state.theme);

    const [station, setStation] = useState<Station | null>(null);
    const [chargers, setChargers] = useState<Charger[]>([]);
    const [loading, setLoading] = useState(true);
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);

    const { token } = theme.useToken();
    useEffect(() => {
        if (id) {
            loadData(id);
        }
    }, [id]);

    useEffect(() => {
        if (!station || !mapRef.current || mapInstanceRef.current) return;
        const map = L.map(mapRef.current).setView([station.lat, station.lng], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        const marker = L.marker([station.lat, station.lng], { icon: DefaultIcon })
            .addTo(map)
            .bindPopup(`<b>${station.name}</b><br/>${station.address}`);

        setTimeout(() => {
            map.flyTo([station.lat, station.lng], 16, {
                animate: true,
                duration: 1.5
            });

            setTimeout(() => {
                marker.openPopup();
            }, 1500);
        }, 500);

        mapInstanceRef.current = map;

        return () => {
            map.remove();
            mapInstanceRef.current = null;
        };
    }, [station]);

    const loadData = async (stationId: string) => {
        setLoading(true);
        try {
            // Gọi song song cả 2 API để tối ưu tốc độ load
            const [stationRes, chargersRes] = await Promise.all([
                getStationById(stationId),
                getListChargers({ stationId })
            ]);

            if (stationRes.success && stationRes.data) {
                setStation(stationRes.data);
            } else {
                message.error(stationRes.message || 'Không thể tải thông tin trạm sạc');
            }

            if (chargersRes.success) {
                setChargers(chargersRes.data.items);
            }
        } catch (error: any) {
            message.error(error?.message || 'Lỗi hệ thống khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '100px' }}>
                <Spin size="large" tip="Đang tải dữ liệu..." />
            </div>
        );
    }

    if (!station) {
        return (
            <Card style={{ textAlign: 'center', marginTop: 50 }}>
                <p>Không tìm thấy dữ liệu trạm sạc</p>
                <Button type="primary" onClick={() => navigate('/stations')}>Quay lại danh sách</Button>
            </Card>
        );
    }

    const statusConfig = STATION_STATUS_MAP[station.status] || { text: station.status, color: 'default' };

    // Cấu hình cột cho bảng máy sạc
    const chargerColumns = [
        {
            title: 'Mã thiết bị',
            dataIndex: 'chargerCode',
            key: 'chargerCode',
            render: (text: string) => <span style={{ fontWeight: 'medium' }}>{text}</span>,
        },
        {
            title: 'Tên hiển thị',
            dataIndex: 'displayName',
            key: 'displayName',
        },
        {
            title: 'Công suất tối đa',
            dataIndex: 'maxPowerW',
            key: 'maxPowerW',
            render: (power: number) => `${(power).toFixed(1)} kW`,
        },
        {
            title: 'Giá (kWh)',
            dataIndex: 'pricePerKwh',
            key: 'pricePerKwh',
            render: (price: number) => `${price.toLocaleString('vi-VN')} VNĐ`,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: ChargerStatus) => {
                return <Tag color={CHARGER_STATUS_MAP[status].color}>{CHARGER_STATUS_MAP[status].text}</Tag>;
            },
        },
    ];

    return (
        <Card
            bordered={false}
            style={{
                background: token.colorBgContainer,
                borderRadius: token.borderRadiusLG,
                boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.4)' : token.boxShadowSecondary,
                border: isDarkMode ? '1px solid #303030' : 'none'
            }}
            styles={{
                body: {
                    padding: 16
                }
            }}
        >
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <Space direction="vertical" size={0}>
                    <Button
                        type="link"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/stations')}
                        style={{ paddingLeft: 0 }}
                    >
                        Quay lại danh sách
                    </Button>
                    <span style={{ fontSize: 20, fontWeight: 600 }}>
                        Chi tiết trạm: {station.name}
                    </span>
                </Space>

                <Tag color={statusConfig.color} style={{ padding: '4px 12px' }}>
                    {statusConfig.text.toUpperCase()}
                </Tag>
            </Space>
            <Row gutter={16} style={{
                marginTop: 16,
                alignItems: 'stretch'
            }}>
                <Col span={12}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Card
                                style={{
                                    borderRadius: '12px',
                                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                                    border: isDarkMode ? '1px solid #334155' : '1px solid #BAE6FD',
                                    background: isDarkMode ? 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' : 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)'
                                }}
                            >
                                <Statistic
                                    title={<span style={{ color: isDarkMode ? '#38BDF8' : '#0369A1', fontWeight: 600 }}>Tổng máy sạc</span>}
                                    value={station.totalChargers}
                                    prefix={<ThunderboltOutlined style={{ color: isDarkMode ? '#38BDF8' : '#0284C7' }} />}
                                    valueStyle={{ color: isDarkMode ? '#38BDF8' : '#0369A1', fontWeight: 700 }}
                                />
                            </Card>
                        </Col>

                        <Col span={12}>
                            <Card
                                style={{
                                    borderRadius: '12px',
                                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                                    border: isDarkMode ? '1px solid #166534' : '1px solid #BBF7D0',
                                    background: isDarkMode ? 'linear-gradient(135deg, #052E16 0%, #14532D 100%)' : 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)'
                                }}
                            >
                                <Statistic
                                    title={<span style={{ color: isDarkMode ? '#4ADE80' : '#15803D', fontWeight: 600 }}>Máy khả dụng</span>}
                                    value={station.availableChargers}
                                    valueStyle={{ color: isDarkMode ? '#4ADE80' : '#15803D', fontWeight: 700 }}
                                />
                            </Card>
                        </Col>
                    </Row>
                    <Card
                        title="Thông tin trạm sạc"
                        style={{
                            marginTop: 16,
                            borderRadius: '12px',
                            boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <Descriptions
                            column={1}
                            size="middle"
                            labelStyle={{ fontWeight: 600 }}
                        >
                            <Descriptions.Item label="Địa chỉ" >
                                {station.address}
                            </Descriptions.Item>

                            <Descriptions.Item label="Kinh độ">
                                {station.lng}
                            </Descriptions.Item>

                            <Descriptions.Item label="Vĩ độ">
                                {station.lat}
                            </Descriptions.Item>

                            <Descriptions.Item label="Ngày tạo" >
                                {station.createdAt
                                    ? new Date(station.createdAt).toLocaleString('vi-VN')
                                    : 'N/A'}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>
                <Col span={12} >
                    <Card
                        title="Vị trí trên bản đồ"
                        style={{
                            height: '100%',
                            borderRadius: '12px',
                            boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                            border: isDarkMode ? '1px solid #303030' : 'none'
                        }}
                    >
                        <div
                            ref={mapRef}
                            style={{ width: '100%', height: 250, borderRadius: '12px', zIndex: 1 }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Danh sách thiết bị sạc"
                style={{
                    marginTop: 16,
                    borderRadius: '12px',
                    boxShadow: isDarkMode ? '0 4px 12px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.05)',
                    border: isDarkMode ? '1px solid #303030' : 'none'
                }}
            >
                <Table
                    dataSource={chargers}
                    columns={chargerColumns}
                    rowKey="id"
                    pagination={{ pageSize: 5 }}
                    size="middle"
                />
            </Card>
        </Card>
    );
};

export default StationDetail;