import { useState, useEffect } from 'react';
import { Modal, Form, Switch, Checkbox, Button, Typography, Space, Alert, Divider } from 'antd';
import { UserSwitchOutlined, SafetyOutlined } from '@ant-design/icons';
import type { UserDetail, UserRole } from '../types/user';
import { useAppSelector } from '@/redux/hooks';

const { Title, Text } = Typography;

interface UserFormProps {
    user: UserDetail | null;
    visible: boolean;
    loading: boolean;
    onSave: (userId: string, data: { isActive?: boolean; roles?: UserRole[] }) => void;
    onClose: () => void;
}

const availableRoles: { label: string; value: UserRole; description: string }[] = [
    { label: 'Admin', value: 'ADMIN', description: 'Full system access' },
    { label: 'Operator', value: 'OPERATOR', description: 'Manage stations and chargers' },
    { label: 'User', value: 'USER', description: 'Basic charging access' },
];

const UserForm: React.FC<UserFormProps> = ({
    user,
    visible,
    loading,
    onSave,
    onClose,
}) => {
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const [form] = Form.useForm();
    const [isActive, setIsActive] = useState<boolean>(true);
    const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);

    useEffect(() => {
        if (user) {
            setIsActive(user.isActive);
            setSelectedRoles(user.roles);
            form.setFieldsValue({
                isActive: user.isActive,
                roles: user.roles,
            });
        }
    }, [user, form]);

    const handleSave = async () => {
        try {
            await form.validateFields();
            const values = form.getFieldsValue();

            if (user) {
                onSave(user.id, {
                    isActive: values.isActive,
                    roles: values.roles,
                });
            }
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    const handleRoleChange = (checkedValues: UserRole[]) => {
        setSelectedRoles(checkedValues);
    };

    if (!user) return null;

    return (
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 20,
                        flexShrink: 0,
                    }}>
                        {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <Title level={4} style={{ margin: 0, fontSize: 16 }}>Edit User</Title>
                        <Text type="secondary">{user.fullName}</Text>
                    </div>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={
                <Space>
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        type="primary"
                        onClick={handleSave}
                        loading={loading}
                        icon={<UserSwitchOutlined />}
                    >
                        Save Changes
                    </Button>
                </Space>
            }
            width={550}
        >
            <div style={{ padding: '8px 0' }}>
                <Alert
                    message="Account Status"
                    description={
                        isActive
                            ? 'This user account is currently active and can access the system.'
                            : 'This user account is inactive and cannot access the system.'
                    }
                    type={isActive ? 'success' : 'warning'}
                    showIcon
                    icon={<SafetyOutlined />}
                    style={{ marginBottom: 20 }}
                />

                <Form form={form} layout="vertical">
                    <Divider style={{ margin: '16px 0', color: isDarkMode ? '#9CA3AF' : '#6B7280', fontSize: 13, fontWeight: 600 }}>
                        <UserSwitchOutlined style={{ color: '#2563EB', marginRight: 6 }} /> Account Status
                    </Divider>

                    <Form.Item name="isActive" label="Active Status">
                        <Switch
                            checked={isActive}
                            onChange={setIsActive}
                            checkedChildren="Active"
                            unCheckedChildren="Inactive"
                            size="default"
                        />
                    </Form.Item>

                    <Divider style={{ margin: '16px 0', color: isDarkMode ? '#9CA3AF' : '#6B7280', fontSize: 13, fontWeight: 600 }}>
                        <SafetyOutlined style={{ color: '#2563EB', marginRight: 6 }} /> User Roles
                    </Divider>

                    <Form.Item
                        name="roles"
                        label="Assign Roles"
                        rules={[
                            {
                                required: true,
                                message: 'Please select at least one role',
                            },
                        ]}
                    >
                        <Checkbox.Group value={selectedRoles} onChange={handleRoleChange}>
                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                {availableRoles.map((role) => (
                                    <div
                                        key={role.value}
                                        style={{
                                            padding: '14px 16px',
                                            border: selectedRoles.includes(role.value)
                                                ? '2px solid #2563EB'
                                                : isDarkMode ? '2px solid #2d2d34' : '2px solid #E9ECEF',
                                            borderRadius: 8,
                                            cursor: 'pointer',
                                            background: selectedRoles.includes(role.value) ? (isDarkMode ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF') : 'transparent',
                                        }}
                                    >
                                        <Checkbox value={role.value} style={{ display: 'flex', alignItems: 'center' }}>
                                            <div style={{ marginLeft: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                <Text strong style={{ fontSize: 14 }}>{role.label}</Text>
                                                <Text type="secondary" style={{ fontSize: 12 }}>{role.description}</Text>
                                            </div>
                                        </Checkbox>
                                    </div>
                                ))}
                            </Space>
                        </Checkbox.Group>
                    </Form.Item>
                </Form>

                <div style={{
                    marginTop: 20,
                    padding: '12px 16px',
                    background: isDarkMode ? '#1e1e24' : '#F1F5F9',
                    borderRadius: 8,
                    border: isDarkMode ? '1px solid #2d2d34' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}>
                    <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', fontWeight: 600 }}>Current User ID:</Text>
                    <Text code style={{ fontSize: 12, fontFamily: 'monospace' }}>{user.id}</Text>
                </div>
            </div>
        </Modal>
    );
};

export default UserForm;
