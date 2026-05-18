import { Layout, theme } from 'antd';
import { Outlet, Navigate } from 'react-router-dom';
import AppSidebar from '../components/layout/AppSidebar';
import AppHeader from '../components/layout/AppHeader';
import AppFooter from '../components/layout/AppFooter';
import { useAppSelector } from '../redux/hooks';

const { Content } = Layout;

const AdminLayout = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppSidebar />
      <Layout>
        <AppHeader />
        <Content
          style={{
            minHeight: 280,
            background: colorBgContainer,
            padding: 16
          }}
        >
          <Outlet />
        </Content>
        <AppFooter />
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
