import { useState } from 'react';
import { Button, Checkbox, Form, Input, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setCredentials } from '../../redux/slices/authSlice';
import callApi from '../../apis/handleApi';
import { API_ROUTES } from '../../constants/api-routes';

const { Title, Text } = Typography;

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      // Dummy flow for now. Replace with actual API call
      // const res = await callApi(API_ROUTES.AUTH.LOGIN, {
      //   phoneOrEmail: values.username,
      //   password: values.password,
      // }, 'post');
      
      // MOCK DATA for layout demonstration
      setTimeout(() => {
        dispatch(setCredentials({
          user: {
            id: '1',
            fullName: 'Admin Demo',
            isVerified: true,
            isActive: true,
            roles: ['ADMIN']
          },
          accessToken: 'demo_token_123'
        }));
        message.success('Đăng nhập thành công');
        navigate('/dashboard');
        setLoading(false);
      }, 1000);

    } catch (error: any) {
      setLoading(false);
      message.error(error?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f0f2f5',
      }}
    >
      <Card
        style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '12px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ color: '#2563EB', margin: 0 }}>
            EV CHARGING
          </Title>
          <Text type="secondary">Hệ thống quản lý trạm sạc</Text>
        </div>

        <Form
          name="login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Vui lòng nhập email hoặc SĐT!' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Email hoặc Số điện thoại" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
          </Form.Item>

          <Form.Item>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Ghi nhớ đăng nhập</Checkbox>
            </Form.Item>
            <a style={{ float: 'right', color: '#2563EB' }} href="">
              Quên mật khẩu?
            </a>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              style={{ width: '100%', background: '#2563EB' }}
              loading={loading}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
