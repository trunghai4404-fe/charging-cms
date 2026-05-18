import { useState } from 'react';
import { Button, Checkbox, Form, Input, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setCredentials } from '../../redux/slices/authSlice';
import callApi from '../../apis/handleApi';
import { API_ROUTES } from '../../constants/api-routes';
import Cookies from 'js-cookie';
import { ACCESS_TOKEN } from '../../constants/cookies';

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
      // Gọi API đăng nhập
      const res: any = await callApi(API_ROUTES.AUTH.LOGIN, {
        phoneOrEmail: values.username,
        password: values.password,
      }, 'post');

      if (res.success && res.data?.accessToken) {
        // Cài đặt cookie thủ công tạm thời để axios có thể lấy ra ở request lấy profile ngay sau đây
        Cookies.set(ACCESS_TOKEN, res.data.accessToken, { expires: 7 });

        // Gọi API lấy profile user
        const userRes: any = await callApi(API_ROUTES.USERS.ME, undefined, 'get');

        if (userRes.success && userRes.data) {
          dispatch(setCredentials({
            user: userRes.data,
            accessToken: res.data.accessToken
          }));
          message.success('Đăng nhập thành công');
          navigate('/dashboard');
        } else {
          message.error(userRes.message || 'Không thể lấy thông tin người dùng');
        }
      } else {
        message.error(res.message || 'Tài khoản hoặc mật khẩu không chính xác');
      }
      
      setLoading(false);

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
