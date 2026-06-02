import { type ChargerStatus } from '@/features/chargers/types/chargers';
import { Col, Row, Typography } from 'antd';
import {
    CheckCircleOutlined,
    ThunderboltOutlined,
    WarningOutlined,
    ToolOutlined
} from '@ant-design/icons';
import { useAppSelector } from '@/redux/hooks';

interface StatCardsProps {
    stats: Record<ChargerStatus, number>;
}

const StatCards = ({ stats }: StatCardsProps) => {
    const { isDarkMode } = useAppSelector((state) => state.theme);

    const availableCount = stats.AVAILABLE || 0;
    const occupiedCount = stats.OCCUPIED || 0;
    const maintenanceCount = stats.MAINTENANCE || 0;
    const faultOfflineCount = (stats.FAULT || 0) + (stats.OFFLINE || 0) + (stats.RESERVED || 0);

    const items = [
        {
            title: 'Sẵn sàng sạc',
            count: availableCount,
            icon: <CheckCircleOutlined />,
            color: '#10B981', // green
            bgColor: isDarkMode ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.06)',
        },
        {
            title: 'Đang sạc pin',
            count: occupiedCount,
            icon: <ThunderboltOutlined />,
            color: '#0EA5E9', // Teal
            bgColor: isDarkMode ? 'rgba(14, 165, 233, 0.12)' : 'rgba(14, 165, 233, 0.06)',
        },
        {
            title: 'Đang bảo trì',
            count: maintenanceCount,
            icon: <ToolOutlined />,
            color: '#F59E0B', // orange
            bgColor: isDarkMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(245, 158, 11, 0.06)',
        },
        {
            title: 'Sự cố & Khác',
            count: faultOfflineCount,
            icon: <WarningOutlined />,
            color: '#EF4444', // red
            bgColor: isDarkMode ? 'rgba(239, 68, 68, 0.12)' : 'rgba(239, 68, 68, 0.06)',
        },
    ];

    return (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            {items.map((item, index) => (
                <Col xs={24} sm={12} md={6} key={index}>
                    <div
                        className={isDarkMode ? "premium-card premium-card-dark" : "premium-card premium-card-light"}
                        style={{
                            padding: '20px',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            height: '100px',
                            borderLeft: `5px solid ${item.color}`,
                            borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.02)',
                            borderRight: isDarkMode ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.02)',
                            borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.02)',
                        }}
                    >
                        <div>
                            <Typography.Text type="secondary" style={{ fontSize: '13px', fontWeight: 500 }}>
                                {item.title}
                            </Typography.Text>
                            <Typography.Title level={2} style={{ margin: '4px 0 0 0', fontWeight: 800, color: item.color }}>
                                {item.count}
                            </Typography.Title>
                        </div>
                        <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            background: item.bgColor,
                            color: item.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px',
                        }}>
                            {item.icon}
                        </div>
                    </div>
                </Col>
            ))}
        </Row>
    );
};

export default StatCards;