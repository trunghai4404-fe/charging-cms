import { Button, Typography } from 'antd';
import { LockOutlined, HomeOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/redux/hooks';

const { Title, Text } = Typography;

const UnauthorizedPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAppSelector((state) => state.auth);

    const isOperator = user?.roles?.includes('OPERATOR');

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
                padding: '24px',
            }}
        >
            {/* Background decorative circles */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute', top: '-10%', right: '-5%',
                    width: 400, height: 400, borderRadius: '50%',
                    background: 'rgba(99, 102, 241, 0.15)',
                    filter: 'blur(60px)',
                }} />
                <div style={{
                    position: 'absolute', bottom: '-10%', left: '-5%',
                    width: 500, height: 500, borderRadius: '50%',
                    background: 'rgba(59, 130, 246, 0.12)',
                    filter: 'blur(80px)',
                }} />
            </div>

            <div style={{
                position: 'relative',
                textAlign: 'center',
                maxWidth: 520,
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '24px',
                padding: '56px 48px',
                boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4)',
            }}>
                {/* Lock icon */}
                <div style={{
                    width: 96,
                    height: 96,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(220, 38, 38, 0.15))',
                    border: '2px solid rgba(239, 68, 68, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 32px',
                    boxShadow: '0 0 40px rgba(239, 68, 68, 0.2)',
                }}>
                    <LockOutlined style={{ fontSize: 42, color: '#f87171' }} />
                </div>

                {/* Error code */}
                <div style={{
                    fontSize: '80px',
                    fontWeight: 900,
                    lineHeight: 1,
                    marginBottom: 12,
                    background: 'linear-gradient(135deg, #f87171, #fb923c)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    403
                </div>

                <Title level={3} style={{ color: '#f1f5f9', margin: '0 0 12px', fontWeight: 700 }}>
                    Không có quyền truy cập
                </Title>

                <Text style={{
                    color: 'rgba(241, 245, 249, 0.6)',
                    fontSize: '15px',
                    lineHeight: 1.7,
                    display: 'block',
                    marginBottom: 40,
                }}>
                    Tài khoản của bạn không có quyền truy cập trang này.
                    <br />
                    Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.
                </Text>

                {/* Divider */}
                <div style={{
                    width: '60px',
                    height: '3px',
                    background: 'linear-gradient(90deg, #6366f1, #3b82f6)',
                    borderRadius: '2px',
                    margin: '0 auto 40px',
                }} />

                {/* Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {isAuthenticated && isOperator && (
                        <Button
                            type="primary"
                            icon={<HomeOutlined />}
                            size="large"
                            onClick={() => navigate('/dashboard')}
                            style={{
                                height: 48,
                                borderRadius: 12,
                                fontWeight: 600,
                                fontSize: '15px',
                                background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                                border: 'none',
                                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
                            }}
                        >
                            Về trang Tổng quan
                        </Button>
                    )}
                    <Button
                        icon={<LoginOutlined />}
                        size="large"
                        onClick={() => navigate('/login')}
                        style={{
                            height: 48,
                            borderRadius: 12,
                            fontWeight: 600,
                            fontSize: '15px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.18)',
                            color: '#f1f5f9',
                        }}
                    >
                        {isAuthenticated ? 'Đăng xuất & Đổi tài khoản' : 'Về trang Đăng nhập'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default UnauthorizedPage;
