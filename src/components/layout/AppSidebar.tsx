import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  EnvironmentOutlined,
  ThunderboltOutlined,
  UserOutlined,
  FileTextOutlined,
  BellOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';

const { Sider } = Layout;

interface AppSidebarProps {
  collapsed: boolean;
}

const AppSidebar = ({ collapsed }: AppSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Tổng quan',
    },
    {
      key: '/stations',
      icon: <EnvironmentOutlined />,
      label: 'Trạm sạc',
    },
    {
      key: '/chargers',
      icon: <ThunderboltOutlined />,
      label: 'Thiết bị sạc',
    },
    {
      key: '/sessions',
      icon: <ThunderboltOutlined />,
      label: 'Phiên sạc',
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: 'Người dùng',
    },
    {
      key: '/wallets',
      icon: <WalletOutlined />,
      label: 'Giao dịch',
    },
    {
      key: '/invoices',
      icon: <FileTextOutlined />,
      label: 'Hóa đơn',
    },
    {
      key: '/notifications',
      icon: <BellOutlined />,
      label: 'Thông báo',
    },
  ];

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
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
          {collapsed ? 'EV' : 'EV CHARGING'}
        </div>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ borderRight: 0, background: 'transparent' }}
      />
    </Sider>
  );
};

export default AppSidebar;
