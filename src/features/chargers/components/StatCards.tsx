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
import { useAppSelector } from '@/redux/hooks';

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
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const statuses = Object.keys(CHARGER_STATUS_MAP) as ChargerStatus[];

    return (
        <Row gutter={[16, 16]} style={{ marginBottom: '16px', justifyContent: 'center' }}>
            {statuses.map((status) => {
                const config = CHARGER_STATUS_MAP[status];
                const count = stats[status] || 0;

                // Adjust colors dynamically for dark mode
                let bgColor: string = config.bgColor;
                let textColor: string = config.textColor;
                let countColor: string = config.countColor;

                if (isDarkMode) {
                    switch (status) {
                        case 'AVAILABLE':
                            bgColor = 'rgba(56, 158, 13, 0.15)';
                            textColor = '#52c41a';
                            countColor = '#52c41a';
                            break;
                        case 'OCCUPIED':
                            bgColor = 'rgba(9, 88, 217, 0.15)';
                            textColor = '#40a9ff';
                            countColor = '#40a9ff';
                            break;
                        case 'OFFLINE':
                        case 'FAULT':
                            bgColor = 'rgba(207, 19, 34, 0.15)';
                            textColor = '#ff4d4f';
                            countColor = '#ff4d4f';
                            break;
                        case 'MAINTENANCE':
                            bgColor = 'rgba(212, 136, 6, 0.15)';
                            textColor = '#ffc53d';
                            countColor = '#ffc53d';
                            break;
                        case 'RESERVED':
                            bgColor = 'rgba(212, 56, 13, 0.15)';
                            textColor = '#ff7a45';
                            countColor = '#ff7a45';
                            break;
                    }
                }

                return (
                    <Col xs={12} sm={12} md={8} lg={6} key={status}>
                        <Card
                            styles={{
                                body: {
                                    padding: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    backgroundColor: bgColor,
                                    borderRadius: '8px',
                                    border: isDarkMode ? `1px solid ${countColor}60` : `1px solid ${config.countColor}40`,
                                    justifyContent: 'space-between'
                                }
                            }}
                            bordered={false}
                        >
                            <div style={{
                                fontSize: '40px',
                                color: countColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {getIconForStatus(status)}
                            </div>
                            <div style={{ display: 'flex', textAlign: 'right', flexDirection: 'column' }}>
                                <Text style={{ color: textColor, fontSize: '13px', fontWeight: 500 }}>
                                    {config.text}
                                </Text>
                                <Title level={2} style={{ margin: 0, color: countColor, lineHeight: 1.2 }}>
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