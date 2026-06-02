import { useState, useEffect } from 'react';
import {
    Table,
    Button,
    Space,
    Tag,
    Modal,
    Form,
    Input,
    InputNumber,
    Switch,
    message,
    Card,
    Typography,
    Popconfirm,
    Tooltip,
    theme
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    TrophyOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ThunderboltOutlined,
    CalendarOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';
import type { MembershipTier } from '../types/loyalty';
import {
    getMembershipTiers,
    createMembershipTier,
    updateMembershipTier,
    deleteMembershipTier
} from '../services/loyalty.services';
import { getTierColor, mapNameTier } from '../constants/constatnts';

const { Text } = Typography;

export const MembershipTiersTab = () => {
    const { token } = theme.useToken();
    const [tiers, setTiers] = useState<MembershipTier[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [editingTier, setEditingTier] = useState<MembershipTier | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const fetchTiers = async () => {
        setLoading(true);
        try {
            const response = await getMembershipTiers();
            if (response.success && response.data) {
                // Sort by level ascending
                const sorted = [...response.data].sort((a, b) => a.level - b.level);
                setTiers(sorted);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải danh sách hạng thành viên');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTiers();
    }, []);

    const handleOpenCreate = () => {
        setEditingTier(null);
        form.resetFields();
        form.setFieldsValue({
            isActive: true,
            priorityBooking: false,
            pointMultiplier: 1.0,
            chargingDiscountPercent: 0,
            bookingDiscountPercent: 0,
            minLifetimePoints: 0,
            level: tiers.length
        });
        setModalOpen(true);
    };

    const handleOpenEdit = (tier: MembershipTier) => {
        setEditingTier(tier);
        form.setFieldsValue(tier);
        setModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await deleteMembershipTier(id);
            if (res.success) {
                message.success('Đã xóa hạng thành viên thành công');
                fetchTiers();
            } else {
                message.error(res.message || 'Xóa hạng thành viên thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra khi xóa');
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setSubmitting(true);

            let res;
            if (editingTier) {
                res = await updateMembershipTier(editingTier.id, values);
            } else {
                res = await createMembershipTier(values);
            }

            if (res.success) {
                message.success(editingTier ? 'Cập nhật hạng thành viên thành công' : 'Tạo hạng thành viên mới thành công');
                setModalOpen(false);
                form.resetFields();
                fetchTiers();
            } else {
                message.error(res.message || 'Thao tác thất bại');
            }
        } catch (error: any) {
            if (error.errorFields) return;
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };
    const columns = [
        {
            title: 'Hạng (Level)',
            dataIndex: 'level',
            key: 'level',
            width: 200,
            render: (level: number, record: MembershipTier) => {
                const badge = getTierColor(record.code);
                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: badge.color,
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '13.5px'
                        }}>
                            {level}
                        </div>
                        <Tag color={badge.bg} style={{ color: badge.color, border: `1px solid ${badge.color}`, fontWeight: 700, margin: 0 }}>
                            {mapNameTier[record.code as keyof typeof mapNameTier]}
                        </Tag>
                    </div>
                );
            }
        },
        {
            title: 'Điểm tối thiểu',
            dataIndex: 'minLifetimePoints',
            key: 'minLifetimePoints',
            width: 160,
            render: (pts: number) => (
                <span style={{ fontWeight: 600, color: token.colorTextSecondary }}>
                    {pts.toLocaleString('vi-VN')} điểm
                </span>
            )
        },
        {
            title: 'Hệ số nhân điểm',
            dataIndex: 'pointMultiplier',
            key: 'pointMultiplier',
            width: 150,
            render: (mult: number) => (
                <span style={{ fontWeight: 700, color: token.colorPrimary }}>
                    x{mult.toFixed(2)}
                </span>
            )
        },
        {
            title: 'Ưu đãi chiết khấu',
            key: 'discounts',
            render: (_: any, record: MembershipTier) => (
                <Space direction="vertical" size={2}>
                    <span style={{ fontSize: '13px' }}>
                        <ThunderboltOutlined style={{ color: '#ef4444', marginRight: 4 }} />
                        Sạc pin: <Text strong type="danger" style={{ fontSize: '13px' }}>-{record.chargingDiscountPercent}%</Text>
                    </span>
                    <span style={{ fontSize: '13px' }}>
                        <CalendarOutlined style={{ color: '#3b82f6', marginRight: 4 }} />
                        Đặt chỗ: <Text strong type="warning" style={{ fontSize: '13px' }}>-{record.bookingDiscountPercent}%</Text>
                    </span>
                </Space>
            )
        },
        {
            title: 'Ưu tiên đặt chỗ',
            dataIndex: 'priorityBooking',
            key: 'priorityBooking',
            width: 150,
            render: (priority: boolean) => (
                <Tag color={priority ? 'success' : 'default'} style={{ borderRadius: '4px' }}>
                    {priority ? 'Được ưu tiên' : 'Không'}
                </Tag>
            )
        },
        {
            title: 'Mô tả quyền lợi',
            dataIndex: 'benefitDescription',
            key: 'benefitDescription',
            ellipsis: { showTitle: true },
            render: (desc: string) => <span style={{ fontSize: '13px', color: token.colorTextDescription }}>{desc || '-'}</span>
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 120,
            render: (active: boolean) => (
                <Tag icon={active ? <CheckCircleOutlined /> : <CloseCircleOutlined />} color={active ? 'success' : 'error'} style={{ borderRadius: '4px' }}>
                    {active ? 'Kích hoạt' : 'Khóa'}
                </Tag>
            )
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 120,
            align: 'center' as const,
            render: (_: any, record: MembershipTier) => (
                <Space size={0}>
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleOpenEdit(record)}
                        title="Chỉnh sửa"
                    />
                    <Popconfirm
                        title="Xóa hạng thành viên này?"
                        description="Hành động này không thể hoàn tác. Các user thuộc hạng này có thể bị ảnh hưởng!"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                            title="Xóa"
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <div>
            <Card
                title={
                    <Space style={{ color: token.colorPrimary, fontSize: '16px', fontWeight: 700 }}>
                        <TrophyOutlined />
                        <span>Cấu hình Hạng thành viên</span>
                    </Space>
                }
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleOpenCreate}
                        style={{
                            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                            border: 'none',
                            borderRadius: '6px'
                        }}
                    >
                        Thêm hạng mới
                    </Button>
                }
                style={{
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${token.colorBorderSecondary}`
                }}
            >
                <Table
                    dataSource={tiers}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    pagination={false}
                    size="middle"
                />
            </Card>

            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <TrophyOutlined />
                        <span>{editingTier ? 'Cập nhật Hạng thành viên' : 'Thêm Hạng thành viên mới'}</span>
                    </Space>
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleSubmit}
                confirmLoading={submitting}
                okText="Lưu lại"
                cancelText="Hủy"
                width={650}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    style={{ marginTop: 16 }}
                >
                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="code"
                            label={<span style={{ fontWeight: 600 }}>Mã hạng (Code)</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập mã hạng (VD: BRONZE)' }]}
                            style={{ flex: 1, minWidth: '260px' }}
                        >
                            <Input placeholder="Nhập mã hạng, ví dụ: SILVER, GOLD..." disabled={!!editingTier} />
                        </Form.Item>

                        <Form.Item
                            name="name"
                            label={<span style={{ fontWeight: 600 }}>Tên hạng hiển thị</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập tên hạng hiển thị' }]}
                            style={{ flex: 1, minWidth: '260px' }}
                        >
                            <Input placeholder="Nhập tên hiển thị, ví dụ: Bạc, Vàng..." />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="level"
                            label={
                                <Space>
                                    <span style={{ fontWeight: 600 }}>Cấp độ (Level)</span>
                                    <Tooltip title="Cấp độ từ nhỏ đến lớn, hạng mặc định thường bắt đầu từ 0">
                                        <InfoCircleOutlined style={{ color: '#94a3b8' }} />
                                    </Tooltip>
                                </Space>
                            }
                            rules={[{ required: true, message: 'Vui lòng nhập cấp độ' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} placeholder="Cấp độ tăng dần" />
                        </Form.Item>

                        <Form.Item
                            name="minLifetimePoints"
                            label={<span style={{ fontWeight: 600 }}>Điểm tối thiểu tích lũy</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập điểm tối thiểu' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} placeholder="Số điểm để thăng hạng này" />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="pointMultiplier"
                            label={<span style={{ fontWeight: 600 }}>Hệ số tích điểm (Multiplier)</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập hệ số tích điểm' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={1.0} step={0.05} style={{ width: '100%' }} placeholder="Ví dụ: 1.0, 1.1, 1.25..." />
                        </Form.Item>

                        <Form.Item
                            name="priorityBooking"
                            label={<span style={{ fontWeight: 600 }}>Ưu tiên đặt trước trạm sạc</span>}
                            valuePropName="checked"
                            style={{ flex: 1 }}
                        >
                            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="chargingDiscountPercent"
                            label={<span style={{ fontWeight: 600 }}>Chiết khấu sạc pin (%)</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập % chiết khấu' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="Chiết khấu hóa đơn sạc" />
                        </Form.Item>

                        <Form.Item
                            name="bookingDiscountPercent"
                            label={<span style={{ fontWeight: 600 }}>Chiết khấu đặt trước trạm (%)</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập % chiết khấu' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="Chiết khấu hóa đơn booking" />
                        </Form.Item>
                    </Space>

                    <Form.Item
                        name="benefitDescription"
                        label={<span style={{ fontWeight: 600 }}>Mô tả quyền lợi hạng</span>}
                    >
                        <Input.TextArea rows={3} placeholder="Mô tả các đặc quyền, quyền lợi khi đạt hạng thành viên này..." />
                    </Form.Item>

                    <Form.Item
                        name="isActive"
                        label={<span style={{ fontWeight: 600 }}>Trạng thái hoạt động</span>}
                        valuePropName="checked"
                    >
                        <Switch checkedChildren="Hoạt động" unCheckedChildren="Tạm khóa" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
