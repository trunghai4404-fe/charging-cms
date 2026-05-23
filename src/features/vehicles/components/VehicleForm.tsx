import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Switch, Button, message, Spin } from 'antd';
import { UploadOutlined, DeleteOutlined, CarOutlined } from '@ant-design/icons';
import type { VehicleModel } from '../types/vehicle';
import { uploadVehicleImage, deleteVehicleImage } from '../services/vehicle.services';
import { useAppSelector } from '@/redux/hooks';

interface VehicleFormProps {
    vehicle: VehicleModel | null;
    visible: boolean;
    loading: boolean;
    onSave: (values: any, imageFile: File | null) => Promise<void>;
    onClose: () => void;
}

const VehicleForm: React.FC<VehicleFormProps> = ({
    vehicle,
    visible,
    loading,
    onSave,
    onClose,
}) => {
    const [form] = Form.useForm();
    const { isDarkMode } = useAppSelector((state) => state.theme);
    const isEditing = !!vehicle;

    // Image states
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null); // For Create mode
    const [localPreview, setLocalPreview] = useState<string | null>(null); // For Create mode preview
    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        if (visible) {
            if (vehicle) {
                form.setFieldsValue({
                    brand: vehicle.brand,
                    modelName: vehicle.modelName,
                    batteryCapacityKwh: vehicle.batteryCapacityKwh,
                    energyConsumptionKwhPerKm: vehicle.energyConsumptionKwhPerKm,
                    isActive: vehicle.isActive ?? true,
                });
                setImageUrl(vehicle.imageUrl);
                setImageFile(null);
                setLocalPreview(null);
            } else {
                form.resetFields();
                form.setFieldsValue({
                    isActive: true,
                });
                setImageUrl(null);
                setImageFile(null);
                setLocalPreview(null);
            }
        }
    }, [vehicle, visible, form]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            message.error("Chỉ chấp nhận định dạng ảnh: png, jpg, jpeg, webp, gif.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            message.error("Kích thước ảnh tối đa là 5MB.");
            return;
        }

        if (isEditing && vehicle) {
            // Upload immediately in Edit mode
            setUploadingImage(true);
            try {
                const res = await uploadVehicleImage(vehicle.id, file);
                if (res.success && res.data) {
                    message.success("Cập nhật ảnh xe thành công");
                    setImageUrl(res.data.imageUrl);
                } else {
                    message.error(res.message || "Không thể cập nhật ảnh xe");
                }
            } catch (error: any) {
                message.error(error?.message || "Lỗi khi tải ảnh xe lên");
            } finally {
                setUploadingImage(false);
            }
        } else {
            // Queue in Create mode
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLocalPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageDelete = async () => {
        if (isEditing && vehicle) {
            setUploadingImage(true);
            try {
                const res = await deleteVehicleImage(vehicle.id);
                if (res.success) {
                    message.success("Đã gỡ ảnh xe");
                    setImageUrl(null);
                } else {
                    message.error(res.message || "Không thể gỡ ảnh xe");
                }
            } catch (error: any) {
                message.error(error?.message || "Lỗi khi gỡ ảnh xe");
            } finally {
                setUploadingImage(false);
            }
        } else {
            setImageFile(null);
            setLocalPreview(null);
        }
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                ...values,
                imageUrl: isEditing ? imageUrl : null, // Backend handles image upload afterwards in Create mode
            };
            await onSave(payload, imageFile);
        } catch (error) {
            console.error('Validate Failed:', error);
        }
    };

    return (
        <Modal
            title={
                <span style={{ fontSize: '18px', fontWeight: 700 }}>
                    {isEditing ? 'Cập nhật thông tin xe' : 'Thêm dòng xe mới'}
                </span>
            }
            open={visible}
            onCancel={onClose}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={isEditing ? 'Cập nhật' : 'Thêm mới'}
            cancelText="Hủy"
            width={600}
            destroyOnClose
            style={{
                borderRadius: '8px',
                overflow: 'hidden'
            }}
        >
            <Form
                form={form}
                layout="vertical"
                name="vehicleForm"
                style={{ marginTop: 20 }}
            >
                <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
                    {/* Vehicle Image Upload Area */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                        <div style={{
                            width: 140,
                            height: 140,
                            border: isDarkMode ? '1px dashed #434343' : '1px dashed #d9d9d9',
                            borderRadius: 8,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isDarkMode ? '#141414' : '#fafafa',
                            position: 'relative',
                            overflow: 'hidden',
                            padding: 4
                        }}>
                            {uploadingImage ? (
                                <Spin tip="Đang tải..." />
                            ) : (imageUrl || localPreview) ? (
                                <>
                                    <img
                                        src={imageUrl || localPreview || ''}
                                        alt="Vehicle preview"
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                    <div style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        width: '100%',
                                        background: 'rgba(0,0,0,0.6)',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        padding: '4px 0'
                                    }}>
                                        <DeleteOutlined
                                            style={{ color: '#ff4d4f', cursor: 'pointer', fontSize: 16 }}
                                            onClick={handleImageDelete}
                                        />
                                    </div>
                                </>
                            ) : (
                                <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                                    <CarOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                                    <div style={{ fontSize: 12 }}>Chưa có ảnh</div>
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            id="vehicle-form-image-input"
                            style={{ display: 'none' }}
                            accept="image/png, image/jpg, image/jpeg, image/webp, image/gif"
                            onChange={handleFileChange}
                            disabled={uploadingImage}
                        />
                        <Button
                            size="small"
                            icon={<UploadOutlined />}
                            loading={uploadingImage}
                            onClick={() => document.getElementById('vehicle-form-image-input')?.click()}
                        >
                            {imageUrl || localPreview ? 'Đổi ảnh' : 'Tải ảnh lên'}
                        </Button>
                    </div>

                    {/* Standard Form Inputs */}
                    <div style={{ flex: 1, minWidth: 280, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <Form.Item
                            name="brand"
                            label={<span style={{ fontWeight: 600 }}>Hãng xe</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập tên hãng xe' }]}
                            style={{ marginBottom: 12 }}
                        >
                            <Input placeholder="VD: VinFast, Tesla, Hyundai..." />
                        </Form.Item>

                        <Form.Item
                            name="modelName"
                            label={<span style={{ fontWeight: 600 }}>Dòng xe (Model)</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập tên dòng xe' }]}
                            style={{ marginBottom: 12 }}
                        >
                            <Input placeholder="VD: VF 8, Model 3, Ioniq 5..." />
                        </Form.Item>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <Form.Item
                        name="batteryCapacityKwh"
                        label={<span style={{ fontWeight: 600 }}>Dung lượng pin (kWh)</span>}
                        rules={[
                            { required: true, message: 'Vui lòng nhập dung lượng pin' },
                            { type: 'number', min: 0.1, message: 'Dung lượng pin phải lớn hơn 0' }
                        ]}
                        style={{ flex: 1, minWidth: 140, marginBottom: 12 }}
                    >
                        <InputNumber style={{ width: '100%' }} placeholder="VD: 87.7" />
                    </Form.Item>

                    <Form.Item
                        name="energyConsumptionKwhPerKm"
                        label={<span style={{ fontWeight: 600 }}>Mức tiêu thụ điện (kWh/km)</span>}
                        rules={[
                            { required: true, message: 'Vui lòng nhập mức tiêu thụ điện' },
                            { type: 'number', min: 0.01, message: 'Mức tiêu thụ điện phải lớn hơn 0' }
                        ]}
                        style={{ flex: 1, minWidth: 140, marginBottom: 12 }}
                    >
                        <InputNumber style={{ width: '100%' }} placeholder="VD: 0.18" step="0.01" />
                    </Form.Item>
                </div>

                <Form.Item
                    name="isActive"
                    label={<span style={{ fontWeight: 600 }}>Trạng thái hoạt động</span>}
                    valuePropName="checked"
                    style={{ marginBottom: 0 }}
                >
                    <Switch checkedChildren="Hoạt động" unCheckedChildren="Tạm dừng" />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default VehicleForm;
