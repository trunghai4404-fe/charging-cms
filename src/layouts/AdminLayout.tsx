import { Layout, theme } from 'antd';
import { Outlet, Navigate } from 'react-router-dom';
import AppSidebar from '../components/layout/AppSidebar';
import AppHeader from '../components/layout/AppHeader';
import AppFooter from '../components/layout/AppFooter';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { updateUser } from '../redux/slices/authSlice';
import callApi from '../apis/handleApi';
import { API_ROUTES } from '../constants/api-routes';

const { Content } = Layout;

const AdminLayout = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const {
    token: { colorBgLayout },
  } = theme.useToken();

  useEffect(() => {
    if (isAuthenticated) {
      const fetchProfile = async () => {
        try {
          const res: any = await callApi(API_ROUTES.USERS.ME, undefined, 'get');
          if (res.success && res.data) {
            dispatch(updateUser(res.data));
          }
        } catch (error) {
          console.error('Failed to sync user profile:', error);
        }
      };
      fetchProfile();
    }
  }, [isAuthenticated, dispatch]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Chặn USER role: không được dùng CMS
  const userRoles = user?.roles ?? [];
  const isCmsAllowed = userRoles.includes('ADMIN') || userRoles.includes('OPERATOR');
  if (!isCmsAllowed) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppSidebar />
      <Layout style={{ minWidth: 0, overflow: 'hidden' }}>
        <AppHeader />
        <Content
          style={{
            minHeight: 280,
            background: colorBgLayout,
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
