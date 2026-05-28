import { Layout, Dropdown, type MenuProps, Avatar, Switch, theme } from 'antd';
import { LogoutOutlined, SunOutlined, MoonOutlined, UserOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logOut } from '../../redux/slices/authSlice';
import { toggleTheme } from '../../redux/slices/themeSlice';
import { useNavigate } from 'react-router-dom';

const { Header } = Layout;

const AppHeader = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { isDarkMode } = useAppSelector((state) => state.theme);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const handleLogout = () => {
    dispatch(logOut());
    navigate('/login');
  };

  const items: MenuProps['items'] = [
    {
      key: '1',
      icon: <UserOutlined />,
      label: 'Hồ sơ cá nhân',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: '2',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Header
      style={{
        padding: '0 24px',
        background: isDarkMode ? 'rgba(30, 30, 35, 0.85)' : colorBgContainer,
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        boxShadow: isDarkMode ? '0 4px 20px -5px rgba(0, 0, 0, 0.5)' : '0 1px 4px rgba(0,21,41,.08)',
        borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.8)',
        zIndex: 10,
        height: '64px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Switch
          checked={isDarkMode}
          onChange={() => dispatch(toggleTheme())}
          checkedChildren={<MoonOutlined />}
          unCheckedChildren={<SunOutlined />}
        />
        <span style={{ fontWeight: 600, color: isDarkMode ? '#f8fafc' : '#1e293b' }}>
          {user?.fullName || 'Admin'}
        </span>
        <Dropdown menu={{ items }} placement="bottomRight" arrow>
          <Avatar
            src={user?.avatarUrl || undefined}
            style={{ 
              background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)', 
              cursor: 'pointer',
              boxShadow: isDarkMode ? '0 0 10px rgba(59, 130, 246, 0.5)' : 'none',
              border: isDarkMode ? '1px solid #60A5FA' : 'none'
            }}
            icon={!user?.avatarUrl && <UserOutlined />}
          />
        </Dropdown>
      </div>
    </Header>
  );
};

export default AppHeader;
