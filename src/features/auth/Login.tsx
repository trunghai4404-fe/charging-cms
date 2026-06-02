import { useState } from 'react';
import { Button, Form, Input, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, ThunderboltOutlined } from '@ant-design/icons';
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
    const [accessError, setAccessError] = useState<string | null>(null);

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const onFinish = async (values: any) => {
        try {
            setLoading(true);
            setAccessError(null);

            const res: any = await callApi(API_ROUTES.AUTH.LOGIN, {
                phoneOrEmail: values.username,
                password: values.password,
            }, 'post');

            if (res.success && res.data?.accessToken) {
                Cookies.set(ACCESS_TOKEN, res.data.accessToken, { expires: 7 });

                const userRes: any = await callApi(API_ROUTES.USERS.ME, undefined, 'get');

                if (userRes.success && userRes.data) {
                    const userRoles: string[] = userRes.data.roles ?? [];
                    const isCmsAllowed = userRoles.includes('ADMIN') || userRoles.includes('OPERATOR');

                    if (!isCmsAllowed) {
                        // Xóa cookie vừa set vì user không có quyền
                        Cookies.remove(ACCESS_TOKEN);
                        setAccessError('Tài khoản của bạn không có quyền truy cập Hệ thống Quản trị. Vui lòng liên hệ quản trị viên.');
                        setLoading(false);
                        return;
                    }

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
            className="login-page-container"
            style={{
                minHeight: '100vh',
                display: 'flex',
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
            }}
        >
            {/* Decorative blobs */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute', top: '-15%', right: '-8%',
                    width: 500, height: 500, borderRadius: '50%',
                    background: 'rgba(99, 102, 241, 0.2)',
                    filter: 'blur(80px)',
                }} />
                <div style={{
                    position: 'absolute', bottom: '-15%', left: '-8%',
                    width: 600, height: 600, borderRadius: '50%',
                    background: 'rgba(37, 99, 235, 0.18)',
                    filter: 'blur(100px)',
                }} />
                <div style={{
                    position: 'absolute', top: '40%', left: '30%',
                    width: 300, height: 300, borderRadius: '50%',
                    background: 'rgba(139, 92, 246, 0.1)',
                    filter: 'blur(60px)',
                }} />
            </div>

            {/* Left decorative panel */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px',
                position: 'relative',
            }}
                className="login-left-panel"
            >
                <div style={{ textAlign: 'center', maxWidth: 480 }}>
                    {/* Logo */}
                    <div style={{
                        width: 80, height: 80, borderRadius: '20px',
                        background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 32px',
                        boxShadow: '0 16px 40px rgba(99, 102, 241, 0.4)',
                    }}>
                        <ThunderboltOutlined style={{ fontSize: 36, color: '#fff' }} />
                    </div>

                    <Title level={1} style={{
                        color: '#f1f5f9', margin: '0 0 16px',
                        fontSize: '42px', fontWeight: 900,
                        letterSpacing: '-1px',
                        lineHeight: 1.1,
                    }}>
                        EV Charging<br />
                        <span style={{
                            background: 'linear-gradient(135deg, #a78bfa, #60a5fa)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            Management
                        </span>
                    </Title>

                    <Text style={{
                        color: 'rgba(241, 245, 249, 0.6)',
                        fontSize: '17px',
                        lineHeight: 1.6,
                        display: 'block',
                    }}>
                        Hệ thống quản lý trạm sạc xe điện thông minh, toàn diện và hiệu quả
                    </Text>

                    {/* Feature pills */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {['Giám sát thời gian thực', 'Quản lý phiên sạc', 'Báo cáo tự động'].map((text) => (
                            <div key={text} style={{
                                padding: '8px 16px',
                                background: 'rgba(255,255,255,0.08)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                borderRadius: '100px',
                                color: 'rgba(241,245,249,0.8)',
                                fontSize: '13px',
                                fontWeight: 500,
                            }}>
                                {text}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right login form */}
            <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 48px',
                position: 'relative',
            }}>
                <div style={{ width: '100%', maxWidth: 440 }}>
                    <div style={{
                        width: '100%',
                        background: 'rgba(255, 255, 255, 0.06)',
                        backdropFilter: 'blur(24px)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: '24px',
                        padding: '48px 40px',
                        boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4)',
                    }}>
                        <div style={{ marginBottom: 36 }}>
                            <Title level={2} style={{
                                color: '#f1f5f9', margin: '0 0 8px',
                                fontSize: '28px', fontWeight: 800,
                            }}>
                                Chào mừng trở lại
                            </Title>
                            <Text style={{ color: 'rgba(241,245,249,0.55)', fontSize: '15px' }}>
                                Đăng nhập vào hệ thống quản trị
                            </Text>
                        </div>

                        {/* Access error banner */}
                        {accessError && (
                            <div style={{
                                background: 'rgba(239, 68, 68, 0.15)',
                                border: '1px solid rgba(239, 68, 68, 0.4)',
                                borderRadius: '12px',
                                padding: '14px 16px',
                                marginBottom: 24,
                                display: 'flex',
                                gap: 10,
                                alignItems: 'flex-start',
                            }}>
                                <LockOutlined style={{ color: '#f87171', fontSize: 16, marginTop: 2, flexShrink: 0 }} />
                                <Text style={{ color: '#fca5a5', fontSize: '13.5px', lineHeight: 1.6 }}>
                                    {accessError}
                                </Text>
                            </div>
                        )}

                        <Form
                            name="login_form"
                            onFinish={onFinish}
                            size="large"
                            layout="vertical"
                        >
                            <Form.Item
                                name="username"
                                label={<span style={{ color: 'rgba(241,245,249,0.8)', fontWeight: 600, fontSize: '14px' }}>Email hoặc Số điện thoại</span>}
                                rules={[{ required: true, message: 'Vui lòng nhập email hoặc SĐT!' }]}
                            >
                                <Input
                                    prefix={<UserOutlined style={{ color: 'rgba(165,180,252,0.8)' }} />}
                                    placeholder="admin@example.com"
                                    style={{
                                        background: 'rgba(255,255,255,0.1)',
                                        border: '1px solid rgba(255,255,255,0.22)',
                                        borderRadius: '12px',
                                        color: '#f1f5f9',
                                        height: 50,
                                        fontSize: '15px',
                                    }}
                                />
                            </Form.Item>

                            <Form.Item
                                name="password"
                                label={<span style={{ color: 'rgba(241,245,249,0.8)', fontWeight: 600, fontSize: '14px' }}>Mật khẩu</span>}
                                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined style={{ color: 'rgba(165,180,252,0.8)' }} />}
                                    placeholder="••••••••"
                                    style={{
                                        background: 'rgba(255,255,255,0.1)',
                                        border: '1px solid rgba(255,255,255,0.22)',
                                        borderRadius: '12px',
                                        color: '#f1f5f9',
                                        height: 50,
                                        fontSize: '15px',
                                    }}
                                />
                            </Form.Item>

                            <Form.Item style={{ marginBottom: 0 }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={loading}
                                    block
                                    style={{
                                        height: 52,
                                        borderRadius: 12,
                                        fontWeight: 700,
                                        fontSize: '16px',
                                        background: 'linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)',
                                        border: 'none',
                                        boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
                                        letterSpacing: '0.3px',
                                        marginTop: 8,
                                    }}
                                >
                                    {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                                </Button>
                            </Form.Item>
                        </Form>

                        <div style={{
                            marginTop: 28,
                            paddingTop: 24,
                            borderTop: '1px solid rgba(255,255,255,0.08)',
                            textAlign: 'center',
                        }}>
                            <Text style={{ color: 'rgba(241,245,249,0.4)', fontSize: '13px' }}>
                                Chỉ dành cho Quản trị viên & Vận hành hệ thống
                            </Text>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
};

export default Login;
