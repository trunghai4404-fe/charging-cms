import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  EnvironmentOutlined,
  ThunderboltOutlined,
  UserOutlined,
  FileTextOutlined,
  BellOutlined,
  RightOutlined,
  LeftOutlined,
  GiftOutlined,
  BarChartOutlined,
  PercentageOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { EvCharger } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';

const { Sider } = Layout;

// Định nghĩa toàn bộ menu với thông tin role được phép
const ALL_MENU_ITEMS: { key: string; icon: React.ReactNode; label: string; roles: string[] }[] = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: 'Tổng quan',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/stations',
    icon: <EnvironmentOutlined />,
    label: 'Trạm sạc',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/chargers',
    icon: <EvCharger size={14} />,
    label: 'Thiết bị sạc',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/sessions',
    icon: <ThunderboltOutlined />,
    label: 'Phiên sạc',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/vehicles',
    icon: <CarOutlined />,
    label: 'Quản lý xe',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/pricing',
    icon: <PercentageOutlined />,
    label: 'Cấu hình giá',
    roles: ['ADMIN', 'OPERATOR'],
  },
  {
    key: '/users',
    icon: <UserOutlined />,
    label: 'Người dùng',
    roles: ['ADMIN'],
  },
  {
    key: '/invoices',
    icon: <FileTextOutlined />,
    label: 'Hóa đơn',
    roles: ['ADMIN'],
  },
  {
    key: '/notifications',
    icon: <BellOutlined />,
    label: 'Thông báo',
    roles: ['ADMIN'],
  },
  {
    key: '/loyalty',
    icon: <GiftOutlined />,
    label: 'Loyalty & Voucher',
    roles: ['ADMIN'],
  },
  {
    key: '/analytics',
    icon: <BarChartOutlined />,
    label: 'Báo cáo & Thống kê',
    roles: ['ADMIN'],
  },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAppSelector((state) => state.auth);

  const userRoles = user?.roles ?? [];

  // Lọc menu chỉ hiển thị các mục mà role của user được phép
  const visibleMenuItems = ALL_MENU_ITEMS.filter((item) =>
    item.roles.some((role) => userRoles.includes(role))
  );

  return (
    <Sider
      trigger={collapsed ? <RightOutlined /> : <LeftOutlined />}
      collapsible
      collapsed={collapsed}
      onCollapse={(value) => setCollapsed(value)}
      width={260}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'sticky',
        left: 0,
        top: 0,
        bottom: 0,
        boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
        zIndex: 10,
      }}
    >
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          overflow: 'hidden',
        }}
        className="logo-container"
      >
        <div
          style={{
            color: '#2563EB',
            fontWeight: 800,
            fontSize: collapsed ? '18px' : '24px',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s',
          }}
        >
          {collapsed ? 'EV' : 'EV SYSTEM'}
        </div>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={visibleMenuItems}
        onClick={({ key }) => navigate(key)}
        style={{ borderRight: 0, background: 'transparent' }}
      />
    </Sider>
  );
};

export default AppSidebar;
