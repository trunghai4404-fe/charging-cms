import { Card, Col, Row, Typography } from 'antd';
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    StopOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    FileTextOutlined,
    HistoryOutlined
} from '@ant-design/icons';
import { CHARGING_SESSION_STATUS_MAP, type ChargingSessionStatus } from '../types/chargingSessions';

const { Text, Title } = Typography;

interface SessionStatCardsProps {
    stats: Record<ChargingSessionStatus, number>;
}

const getIconForStatus = (status: ChargingSessionStatus) => {
    switch (status) {
        // case 'CREATED': return <FileTextOutlined />;
        case 'RUNNING': return <PlayCircleOutlined />;
        case 'PAUSED': return <PauseCircleOutlined />;
        // case 'STOPPED': return <StopOutlined />;
        case 'BILLED': return <CheckCircleOutlined />;
        case 'COMPLETED': return <CheckCircleOutlined />;
        case 'FAILED': return <CloseCircleOutlined />;
        // case 'CANCALLED': return <HistoryOutlined />;
        default: return <FileTextOutlined />;
    }
};

const SessionStatCards = ({ stats }: SessionStatCardsProps) => {
    const statuses = Object.keys(CHARGING_SESSION_STATUS_MAP) as ChargingSessionStatus[];

    return (
        <Row gutter={[24, 24]} style={{ marginBottom: '24px', justifyContent: 'center' }}>
            {statuses.map((status) => {
                if (status === 'STOPPED' || status === 'CANCELLED' || status === 'CREATED') return null;
                const config = CHARGING_SESSION_STATUS_MAP[status];
                const count = stats[status] || 0;

                return (
                    <Col xs={12} sm={8} md={4} lg={4} key={status}>
                        <Card
                            styles={{
                                body: {
                                    padding: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    // backgroundColor: '#ffffff',
                                    borderRadius: '8px',
                                    border: `1px solid ${config.color}40`,
                                    borderLeft: `4px solid ${config.color}`,
                                    justifyContent: 'space-between'
                                }
                            }}
                        // bordered={false}
                        >
                            <div style={{
                                fontSize: '32px',
                                color: config.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {getIconForStatus(status)}
                            </div>
                            <div style={{ display: 'flex', textAlign: 'right', flexDirection: 'column' }}>
                                <Text style={{ color: '#888', fontSize: '16px', fontWeight: 500 }}>
                                    {config.text}
                                </Text>
                                <Title level={3} style={{ margin: 0, color: '#333', lineHeight: 1.2 }}>
                                    {count}
                                </Title>
                            </div>
                        </Card>
                    </Col>
                );
            })}
        </Row>
    );
};

export default SessionStatCards;
