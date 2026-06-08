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
    Select,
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
    FileTextOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    InfoCircleOutlined,
    PercentageOutlined,
    DollarOutlined
} from '@ant-design/icons';
import type { VoucherTemplate } from '../types/loyalty';
import {
    getVoucherTemplates,
    createVoucherTemplate,
    updateVoucherTemplate,
    deleteVoucherTemplate
} from '../services/loyalty.services';

const { Text } = Typography;

export const VoucherTemplatesTab = () => {
    const { token } = theme.useToken();
    const [templates, setTemplates] = useState<VoucherTemplate[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [editingTemplate, setEditingTemplate] = useState<VoucherTemplate | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Watch discount type to toggle maxDiscountAmount field
    const discountType = Form.useWatch('discountType', form);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const res = await getVoucherTemplates({
                page,
                pageSize
            });
            if (res.success && res.data) {
                setTemplates(res.data.items || []);
                setTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error(error);
            message.error('Không thể tải danh sách mẫu voucher');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, [page, pageSize]);

    const handleOpenCreate = () => {
        setEditingTemplate(null);
        form.resetFields();
        form.setFieldsValue({
            isActive: true,
            discountType: 'FIXED_AMOUNT',
            discountValue: 10000,
            minInvoiceAmount: 0,
            applicableType: 'CHARGING_INVOICE'
        });
        setModalOpen(true);
    };

    const handleOpenEdit = (record: VoucherTemplate) => {
        setEditingTemplate(record);
        form.setFieldsValue(record);
        setModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await deleteVoucherTemplate(id);
            if (res.success) {
                message.success('Đã xóa mẫu voucher thành công');
                fetchTemplates();
            } else {
                message.error(res.message || 'Xóa mẫu voucher thất bại');
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.message || 'Có lỗi xảy ra');
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setSubmitting(true);

            let res;
            if (editingTemplate) {
                res = await updateVoucherTemplate(editingTemplate.id, values);
            } else {
                res = await createVoucherTemplate(values);
            }

            if (res.success) {
                message.success(editingTemplate ? 'Cập nhật mẫu voucher thành công' : 'Tạo mẫu voucher mới thành công');
                setModalOpen(false);
                fetchTemplates();
            } else {
                message.error(res.message || 'Thao tác thất bại');
            }
        } catch (error: any) {
            if (error.errorFields) return;
            message.error(error.message || 'Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        {
            title: 'Mẫu Voucher',
            key: 'template',
            render: (_: any, record: VoucherTemplate) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, color: token.colorTextHeading, fontSize: '14.5px' }}>{record.name}</span>
                    <span style={{ fontSize: '12.5px', color: token.colorTextSecondary }}>Code: <Text code style={{ fontSize: '12px' }}>{record.code}</Text></span>
                    <span style={{ fontSize: '13px', color: token.colorTextDescription, marginTop: 2 }}>{record.description}</span>
                </div>
            )
        },
        {
            title: 'Loại giảm giá',
            dataIndex: 'discountType',
            key: 'discountType',
            width: 140,
            render: (type: string) => {
                const isPercent = type === 'PERCENTAGE';
                return (
                    <Tag icon={isPercent ? <PercentageOutlined /> : <DollarOutlined />} color={isPercent ? 'cyan' : 'blue'} style={{ borderRadius: '4px' }}>
                        {isPercent ? 'Theo %' : 'Khấu trừ tiền'}
                    </Tag>
                );
            }
        },
        {
            title: 'Giá trị giảm',
            dataIndex: 'discountValue',
            key: 'discountValue',
            width: 140,
            render: (val: number, record: VoucherTemplate) => {
                if (record.discountType === 'PERCENTAGE') {
                    return <span style={{ fontWeight: 700, color: token.colorInfo, fontSize: '14px' }}>{val}%</span>;
                }
                return <span style={{ fontWeight: 700, color: token.colorPrimary, fontSize: '14px' }}>{val.toLocaleString('vi-VN')} VND</span>;
            }
        },
        {
            title: 'Điều kiện áp dụng',
            key: 'conditions',
            width: 220,
            render: (_: any, record: VoucherTemplate) => (
                <div style={{ fontSize: '13px', color: token.colorTextSecondary }}>
                    <div>Đơn tối thiểu: <Text strong style={{ fontSize: '13px' }}>{record.minInvoiceAmount.toLocaleString('vi-VN')} VND</Text></div>
                    {record.discountType === 'PERCENTAGE' && record.maxDiscountAmount && (
                        <div>Giảm tối đa: <Text strong type="danger" style={{ fontSize: '13px' }}>{record.maxDiscountAmount.toLocaleString('vi-VN')} VND</Text></div>
                    )}
                    <div>Áp dụng cho:
                        <Tag style={{ marginLeft: 4, fontSize: '11.5px' }} color="purple">
                            {record.applicableType === 'CHARGING_INVOICE' ? 'Hóa đơn sạc' : record.applicableType === 'BOOKING' ? 'Đặt chỗ' : 'Nạp tiền'}
                        </Tag>
                    </div>
                </div>
            )
        },
        {
            title: 'Hạn mức sử dụng',
            dataIndex: 'usageLimit',
            key: 'usageLimit',
            width: 130,
            render: (limit: number | null) => (
                <span style={{ fontSize: '13px' }}>
                    {limit ? `${limit.toLocaleString('vi-VN')} lượt` : 'Vô hạn'}
                </span>
            )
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
            render: (_: any, record: VoucherTemplate) => (
                <Space size={0}>
                    <Button
                        type="link"
                        icon={<EditOutlined style={{ color: '#d97706' }} />}
                        onClick={() => handleOpenEdit(record)}
                        title="Chỉnh sửa"
                    />
                    <Popconfirm
                        title="Xóa mẫu voucher này?"
                        description="Voucher đã phát hành cho user vẫn sử dụng được, nhưng sẽ không thể tạo mới từ mẫu này."
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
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
                        <FileTextOutlined />
                        <span>Quản lý danh mục mẫu Voucher (Templates)</span>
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
                        Tạo mẫu Voucher mới
                    </Button>
                }
                style={{
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${token.colorBorderSecondary}`
                }}
            >
                <Table
                    dataSource={templates}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        current: page,
                        pageSize,
                        total,
                        onChange: (p, ps) => { setPage(p); setPageSize(ps); },
                        showTotal: (total) => `Tổng số: ${total} mẫu`
                    }}
                    size="middle"
                />
            </Card>

            <Modal
                title={
                    <Space style={{ color: token.colorPrimary, fontWeight: 700 }}>
                        <FileTextOutlined />
                        <span>{editingTemplate ? 'Cập nhật mẫu Voucher' : 'Tạo mẫu Voucher mới'}</span>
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
                            label={<span style={{ fontWeight: 600 }}>Mã code</span>}
                            rules={[{ required: true, message: 'Nhập mã mẫu voucher (VD: DISCOUNT_10K)' }]}
                            style={{ flex: 1, minWidth: '260px' }}
                        >
                            <Input placeholder="Nhập mã viết hoa liền nhau..." disabled={!!editingTemplate} />
                        </Form.Item>

                        <Form.Item
                            name="name"
                            label={<span style={{ fontWeight: 600 }}>Tên mẫu Voucher</span>}
                            rules={[{ required: true, message: 'Nhập tên hiển thị mẫu voucher' }]}
                            style={{ flex: 1, minWidth: '260px' }}
                        >
                            <Input placeholder="Ví dụ: Giảm giá sạc 10k, Tri ân 20%..." />
                        </Form.Item>
                    </Space>

                    <Form.Item
                        name="description"
                        label={<span style={{ fontWeight: 600 }}>Mô tả chi tiết</span>}
                        rules={[{ required: true, message: 'Nhập mô tả voucher' }]}
                    >
                        <Input placeholder="Mô tả quyền lợi và cách áp dụng..." />
                    </Form.Item>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="discountType"
                            label={<span style={{ fontWeight: 600 }}>Hình thức giảm giá</span>}
                            rules={[{ required: true }]}
                            style={{ flex: 1 }}
                        >
                            <Select placeholder="Chọn hình thức">
                                <Select.Option value="FIXED_AMOUNT">Giảm số tiền cố định (VND)</Select.Option>
                                <Select.Option value="PERCENTAGE">Giảm theo tỷ lệ phần trăm (%)</Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="discountValue"
                            label={<span style={{ fontWeight: 600 }}>Giá trị giảm</span>}
                            rules={[{ required: true, message: 'Nhập giá trị giảm' }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber
                                min={1}
                                style={{ width: '100%' }}
                                placeholder={discountType === 'PERCENTAGE' ? 'Ví dụ: 10, 15, 20...' : 'Ví dụ: 10000, 20000...'}
                            />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="minInvoiceAmount"
                            label={<span style={{ fontWeight: 600 }}>Giá trị đơn tối thiểu (VND)</span>}
                            rules={[{ required: true }]}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={0} style={{ width: '100%' }} placeholder="Đơn tối thiểu áp dụng" />
                        </Form.Item>

                        <Form.Item
                            name="maxDiscountAmount"
                            label={
                                <Space>
                                    <span style={{ fontWeight: 600 }}>Số tiền giảm tối đa (VND)</span>
                                    <Tooltip title="Chỉ áp dụng khi chọn giảm theo phần trăm">
                                        <InfoCircleOutlined style={{ color: '#94a3b8' }} />
                                    </Tooltip>
                                </Space>
                            }
                            style={{ flex: 1 }}
                        >
                            <InputNumber
                                min={0}
                                style={{ width: '100%' }}
                                placeholder="Bỏ trống nếu không giới hạn"
                                disabled={discountType !== 'PERCENTAGE'}
                            />
                        </Form.Item>
                    </Space>

                    <Space style={{ display: 'flex', width: '100%' }} size="middle">
                        <Form.Item
                            name="applicableType"
                            label={<span style={{ fontWeight: 600 }}>Loại hóa đơn áp dụng</span>}
                            rules={[{ required: true }]}
                            style={{ flex: 1 }}
                        >
                            <Select>
                                <Select.Option value="CHARGING_INVOICE">Hóa đơn phiên sạc pin</Select.Option>
                                <Select.Option value="BOOKING">Hóa đơn đặt trước trạm</Select.Option>
                                <Select.Option value="TOPUP">Giao dịch nạp tiền ví</Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="usageLimit"
                            label={<span style={{ fontWeight: 600 }}>Số lượng phát hành</span>}
                            style={{ flex: 1 }}
                        >
                            <InputNumber min={1} style={{ width: '100%' }} placeholder="Bỏ trống nếu vô hạn" />
                        </Form.Item>
                    </Space>

                    <Form.Item
                        name="isActive"
                        label={<span style={{ fontWeight: 600 }}>Trạng thái hoạt động</span>}
                        valuePropName="checked"
                    >
                        <Switch checkedChildren="Kích hoạt" unCheckedChildren="Khóa" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
