import { CHARGER_STATUS_MAP, type ChargerStatus } from '@/features/chargers/types/chargers';
import { Card, Col, Row, Typography } from 'antd';
import {
    CheckCircleOutlined,
    ThunderboltOutlined,
    StopOutlined,
    WarningOutlined,
    ToolOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface StatCardsProps {
    stats: Record<ChargerStatus, number>;
}

const getIconForStatus = (status: ChargerStatus) => {
    switch (status) {
        case 'AVAILABLE': return <CheckCircleOutlined />;
        case 'OCCUPIED': return <ThunderboltOutlined />;
        case 'OFFLINE': return <StopOutlined />;
        case 'FAULT': return <WarningOutlined />;
        case 'MAINTENANCE': return <ToolOutlined />;
        case 'RESERVED': return <ClockCircleOutlined />;
        default: return <CheckCircleOutlined />;
    }
};

const StatCards = ({ stats }: StatCardsProps) => {
    const statuses = Object.keys(CHARGER_STATUS_MAP) as ChargerStatus[];

    return (
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
            {statuses.map((status) => {
                const config = CHARGER_STATUS_MAP[status];
                const count = stats[status] || 0;

                return (
                    <Col xs={12} sm={8} md={6} lg={4} key={status}>
                        <Card
                            styles={{
                                body: {
                                    padding: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    backgroundColor: config.bgColor,
                                    borderRadius: '8px',
                                    border: `1px solid ${config.countColor}40`,
                                    justifyContent: 'space-between'
                                }
                            }}
                            bordered={false}
                        >
                            <div style={{
                                fontSize: '40px',
                                color: config.countColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {getIconForStatus(status)}
                            </div>
                            <div style={{ display: 'flex', textAlign: 'right', flexDirection: 'column' }}>
                                <Text style={{ color: config.textColor, fontSize: '13px', fontWeight: 500 }}>
                                    {config.text}
                                </Text>
                                <Title level={2} style={{ margin: 0, color: config.countColor, lineHeight: 1.2 }}>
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

export default StatCards;