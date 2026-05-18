import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Drawer, Space, Typography } from 'antd';
import { EyeOutlined, SyncOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getChargingSessionsSummary, getListChargingSessions } from '../services/chargingSessions.services';
import type { ActiveSession, ChargingSessionStatus, SessionStats } from '../types/chargingSessions';
import { CHARGING_SESSION_STATUS_MAP, INITIAL_SESSION_STATS } from '../types/chargingSessions';
import SessionStatCards from '../components/SessionStatCards';
import { RealtimeSessionDetail } from '../components/RealtimeSessionDetail';
import { getChargerById } from '@/features/chargers/services/charger.services';
import type { Charger } from '@/features/chargers/types/chargers';

const { Title } = Typography;

export default function ChargingSessionsPage() {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<ActiveSession[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [selectedSession, setSelectedSession] = useState<ActiveSession | null>(null);
    const [charger, setCharger] = useState<Charger | null>(null);
    const [openDrawer, setOpenDrawer] = useState(false);

    const [stats, setStats] = useState<SessionStats>(INITIAL_SESSION_STATS);

    const PAGE_SIZE = 10;

    const loadSessions = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                pageSize: PAGE_SIZE,
            };
            const [res, resSummary] = await Promise.all([
                getListChargingSessions(params),
                getChargingSessionsSummary()
            ]);

            if (res.success) {
                const items = res.data?.items || [];
                setSessions(items);
                setTotal(res.data?.total || 0);
            }

            if (resSummary.success && resSummary.data) {
                const data = resSummary.data;
                const newStats: SessionStats = {
                    CREATED: data.created || 0,
                    RUNNING: data.running || 0,
                    PAUSED: data.paused || 0,
                    STOPPED: data.stopped || 0,
                    BILLED: data.billed || 0,
                    COMPLETED: data.complete || 0,
                    FAILED: data.failed || 0,
                    CANCELLED: data.cancelled || 0,
                };
                setStats(newStats);
            }
        } catch (error) {
            console.error('Failed to load sessions', error);
        } finally {
            setLoading(false);
        }
    };

    const getCharger = async (id: string) => {
        try {
            const res = await getChargerById(id)

            if (res.success) {
                const items = res.data;
                setCharger(items);
            }
        } catch (error) {
            console.error('Failed to load chargers', error);
        }
    };

    useEffect(() => {
        loadSessions();
        // Option to refresh every 30s as per CMS integration guide
        const interval = setInterval(loadSessions, 30000);
        return () => clearInterval(interval);
    }, [page]);

    useEffect(() => {
        if (selectedSession) {
            getCharger(selectedSession.chargerId);
        }
    }, [selectedSession]);

    const handleViewDetail = (session: ActiveSession) => {
        setSelectedSession(session);
        setOpenDrawer(true);
    };

    const columns = [
        {
            title: 'Mã phiên',
            dataIndex: 'id',
            key: 'id',
            render: (id: string) => <span style={{ fontFamily: 'monospace' }}>{id.substring(0, 8)}...</span>
        },
        {
            title: 'Thiết bị sạc',
            dataIndex: 'displayName',
            key: 'displayName',
            render: (displayName: string) => (
                <Tag color="processing" style={{ fontFamily: 'monospace', cursor: 'pointer' }}>
                    {displayName}
                </Tag>
            )
        },
        {
            title: 'Bắt đầu',
            dataIndex: 'startAt',
            key: 'startAt',
            render: (timeStr: string) => timeStr ? new Date(timeStr).toLocaleString('vi-VN') : '-'
        },
        {
            title: 'Kết thúc',
            dataIndex: 'endAt',
            key: 'endAt',
            render: (timeStr: string) => timeStr ? new Date(timeStr).toLocaleString('vi-VN') : '-'
        },
        {
            title: 'Trạng thái',
            dataIndex: 'state',
            key: 'state',
            render: (state: ChargingSessionStatus) => {
                const config = CHARGING_SESSION_STATUS_MAP[state] || { text: state, color: 'default' };
                return <Tag color={config.color}>{config.text}</Tag>;
            },
        },
        {
            title: 'Điện năng (kWh)',
            dataIndex: 'energyKwh',
            key: 'energyKwh',
            render: (energy: number) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{energy?.toFixed(3) || '0.000'}</span>
        },
        {
            title: 'Chi phí (VNĐ)',
            dataIndex: 'cost',
            key: 'cost',
            render: (cost: number) => <span style={{ color: '#1677ff', fontWeight: 'bold' }}>{cost?.toLocaleString('vi-VN') || 0}</span>
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: ActiveSession) => (
                <Space>
                    {record.state === 'RUNNING' ? (
                        <Button
                            type="primary"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetail(record)}
                            title="Xem realtime"
                        >
                            Realtime
                        </Button>
                    ) : (
                        <Button
                            icon={<FileTextOutlined />}
                            onClick={() => navigate(`/sessions/view/${record.id}`)}
                            title="Xem chi tiết"
                        >
                            Chi tiết
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '0px' }}>

            <Card
                title={<Title level={4} style={{ margin: 0 }}>Danh sách phiên sạc</Title>}
                extra={
                    <Button icon={<SyncOutlined />} onClick={loadSessions} loading={loading}>
                        Làm mới
                    </Button>
                }
            >
                <SessionStatCards stats={stats} />

                <Table
                    dataSource={sessions}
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
            </Card>

            <Drawer
                title="Giám sát phiên sạc"
                size={800}
                open={openDrawer}
                closable={{
                    placement: 'end'
                }}
                onClose={() => setOpenDrawer(false)}
                destroyOnHidden
            >
                {selectedSession && (
                    <RealtimeSessionDetail sessionId={selectedSession.id} />
                )}
            </Drawer>
        </div>
    );
}
