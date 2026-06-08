import { useState, useEffect } from 'react';
import { Card, Tabs, Typography, Row, Col, Statistic, theme } from 'antd';
import {
    TrophyOutlined,
    UserOutlined,
    GiftOutlined,
    ShopOutlined,
    TagsOutlined
} from '@ant-design/icons';
import { MembershipTiersTab } from '../components/MembershipTiersTab';
import { UserMembershipsTab } from '../components/UserMembershipsTab';
import { VoucherTemplatesTab } from '../components/VoucherTemplatesTab';
import { UserVouchersTab } from '../components/UserVouchersTab';
import { VoucherExchangeTab } from '../components/VoucherExchangeTab';
import {
    getMembershipTiers,
    getUserMemberships,
    getVoucherTemplates,
    getVoucherExchangeOptions
} from '../services/loyalty.services';

const { Title, Paragraph } = Typography;

export default function LoyaltyPage() {
    const { token } = theme.useToken();
    const [stats, setStats] = useState({
        tiersCount: 0,
        membersCount: 0,
        templatesCount: 0,
        exchangeOptionsCount: 0
    });
    const [loadingStats, setLoadingStats] = useState(false);

    const loadStats = async (showLoading = false) => {
        if (showLoading) {
            setLoadingStats(true);
        }
        try {
            const [tiersRes, membersRes, templatesRes, optionsRes] = await Promise.all([
                getMembershipTiers(),
                getUserMemberships({ page: 1, pageSize: 1 }),
                getVoucherTemplates({ page: 1, pageSize: 1 }),
                getVoucherExchangeOptions({ page: 1, pageSize: 1 })
            ]);
            setStats({
                tiersCount: tiersRes.success && tiersRes.data ? tiersRes.data.length : 0,
                membersCount: membersRes.success && membersRes.data ? membersRes.data.total : 0,
                templatesCount: templatesRes.success && templatesRes.data ? templatesRes.data.total : 0,
                exchangeOptionsCount: optionsRes.success && optionsRes.data ? optionsRes.data.total : 0
            });
        } catch (error) {
            console.error('Failed to load loyalty statistics', error);
        } finally {
            if (showLoading) {
                setLoadingStats(false);
            }
        }
    };

    useEffect(() => {
        loadStats(true);
    }, []);

    const tabItems = [
        {
            key: 'tiers',
            label: (
                <span style={{ fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <TrophyOutlined /> Cấu hình Hạng thành viên
                </span>
            ),
            children: <MembershipTiersTab />
        },
        {
            key: 'memberships',
            label: (
                <span style={{ fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <UserOutlined /> Thành viên & Điểm tích lũy
                </span>
            ),
            children: <UserMembershipsTab />
        },
        {
            key: 'templates',
            label: (
                <span style={{ fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <TagsOutlined /> Mẫu Voucher khuyến mãi
                </span>
            ),
            children: <VoucherTemplatesTab />
        },
        {
            key: 'user-vouchers',
            label: (
                <span style={{ fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <GiftOutlined /> Phát hành & Ví Voucher
                </span>
            ),
            children: <UserVouchersTab />
        },
        {
            key: 'exchange',
            label: (
                <span style={{ fontSize: '14px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <ShopOutlined /> Gói đổi Voucher & Lịch sử
                </span>
            ),
            children: <VoucherExchangeTab />
        }
    ];

    return (
        <div style={{ padding: '0px 0px 24px 0px', fontFamily: '"Nunito Sans", sans-serif' }}>
            {/* Header Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                padding: '24px 32px',
                borderRadius: '12px',
                color: '#ffffff',
                marginBottom: '24px',
                boxShadow: '0 4px 20px rgba(79, 70, 229, 0.15)'
            }}>
                <Title level={2} style={{ color: '#ffffff', margin: 0, fontWeight: 800 }}>
                    Trung tâm Khách hàng thân thiết & Voucher
                </Title>
                <Paragraph style={{ color: 'rgba(255, 255, 255, 0.85)', margin: '8px 0 0 0', fontSize: '14.5px' }}>
                    Thiết lập chính sách hạng thành viên tích lũy điểm, quản lý chiến dịch phát hành voucher trực tiếp hoặc qua đổi điểm thưởng cho người dùng.
                </Paragraph>
            </div>

            {/* Statistics Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: '12px', border: `1px solid ${token.colorBorderSecondary}` }} loading={loadingStats}>
                        <Statistic
                            title={<span style={{ color: token.colorTextDescription, fontWeight: 600 }}>Hạng Thành Viên</span>}
                            value={stats.tiersCount}
                            prefix={<TrophyOutlined style={{ color: '#eab308', marginRight: 8 }} />}
                            valueStyle={{ color: token.colorTextHeading, fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: '12px', border: `1px solid ${token.colorBorderSecondary}` }} loading={loadingStats}>
                        <Statistic
                            title={<span style={{ color: token.colorTextDescription, fontWeight: 600 }}>Tổng Thành Viên</span>}
                            value={stats.membersCount}
                            prefix={<UserOutlined style={{ color: '#2563eb', marginRight: 8 }} />}
                            valueStyle={{ color: token.colorTextHeading, fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: '12px', border: `1px solid ${token.colorBorderSecondary}` }} loading={loadingStats}>
                        <Statistic
                            title={<span style={{ color: token.colorTextDescription, fontWeight: 600 }}>Mẫu Voucher</span>}
                            value={stats.templatesCount}
                            prefix={<TagsOutlined style={{ color: '#ec4899', marginRight: 8 }} />}
                            valueStyle={{ color: token.colorTextHeading, fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: '12px', border: `1px solid ${token.colorBorderSecondary}` }} loading={loadingStats}>
                        <Statistic
                            title={<span style={{ color: token.colorTextDescription, fontWeight: 600 }}>Gói Đổi Voucher</span>}
                            value={stats.exchangeOptionsCount}
                            prefix={<ShopOutlined style={{ color: '#f97316', marginRight: 8 }} />}
                            valueStyle={{ color: token.colorTextHeading, fontWeight: 800 }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Main Multi-Tab Card */}
            <Card
                style={{
                    borderRadius: '12px',
                    border: `1px solid ${token.colorBorderSecondary}`
                }}
                bodyStyle={{ padding: '24px 24px' }}
            >
                <Tabs
                    defaultActiveKey="tiers"
                    items={tabItems}
                    type="line"
                    size="large"
                    tabBarGutter={32}
                    onChange={() => {
                        // Dynamically refresh statistics on tab switch to keep numbers synchronized
                        loadStats();
                    }}
                />
            </Card>
        </div>
    );
}
