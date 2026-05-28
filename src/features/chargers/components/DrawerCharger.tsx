import { Drawer, Form, Input, Select, Spin, InputNumber, Button, Space } from 'antd';
import type { Charger, ChargerStatus } from '@/features/chargers/types/chargers';
import { CHARGER_STATUS_MAP } from '@/features/chargers/types/chargers';
import { useEffect } from 'react';

interface DrawerChargerProps {
    openDrawer: boolean;
    setOpenDrawer: (open: boolean) => void;
    editingCharger: Charger | null;
    setEditingCharger: (charger: Charger | null) => void;
    form: any;
    handleSave: (values: any) => Promise<void>;
    handleStatusChange: (newStatus: ChargerStatus) => Promise<void>;
    loading: boolean;
    updating: boolean;
    stations: { label: string, value: string }[];
}

export const DrawerCharger = ({
    openDrawer,
    setOpenDrawer,
    editingCharger,
    setEditingCharger,
    form,
    handleSave,
    handleStatusChange,
    loading,
    updating,
    stations
}: DrawerChargerProps) => {

    useEffect(() => {
        if (editingCharger) {
            form.setFieldsValue({
                stationId: editingCharger.stationId,
                chargerCode: editingCharger.chargerCode,
                displayName: editingCharger.displayName,
                maxPowerW: editingCharger.maxPowerW,
                pricePerKwh: editingCharger.pricePerKwh,
                status: editingCharger.status
            });
        } else {
            form.resetFields();
        }
    }, [editingCharger, form]);

    const onClose = () => {
        setOpenDrawer(false);
        setEditingCharger(null);
    };

    // const currentStatus = form.getFieldValue('status') as ChargerStatus || editingCharger?.status;
    // const statusInfo = currentStatus ? CHARGER_STATUS_MAP[currentStatus] : null;

    return (
        <Drawer
            title={editingCharger ? `Cập nhật thiết bị sạc ${editingCharger.displayName}` : 'Thêm mới thiết bị sạc'}
            size="large"
            open={openDrawer}
            onClose={onClose}
            closable={{
                placement: 'end'
            }}
            styles={{
                body: {
                    paddingBottom: 80,
                },
                footer: {
                    padding: "12px 16px",
                    display: 'flex',
                    justifyContent: 'end'
                }
            }}
            footer={
                <Space>
                    <Button danger onClick={onClose}>Hủy</Button>
                    <Button type="primary"
                        onClick={() => form.submit()}
                        loading={updating}>
                        {editingCharger ? 'Lưu thay đổi' : 'Thêm thiết bị'}
                    </Button>
                </Space>
            }
        >
            {loading ? <Spin size="large" className="flex justify-center items-center h-64" /> : <Form
                form={form}
                layout="vertical"
                onFinish={handleSave}
                initialValues={{
                    status: editingCharger?.status || 'AVAILABLE',
                }}
            >
                <Form.Item
                    name="stationId"
                    label="Trạm sạc"
                    rules={[{ required: true, message: 'Vui lòng chọn trạm sạc' }]}
                >
                    <Select
                        placeholder="Chọn trạm sạc"
                        options={stations}
                        showSearch
                        filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                    />
                </Form.Item>

                <Form.Item
                    name="chargerCode"
                    label="Mã thiết bị sạc"
                    rules={[{ required: true, message: 'Vui lòng nhập mã thiết bị sạc' }]}
                >
                    <Input placeholder="Ví dụ: CHG-001" />
                </Form.Item>

                <Form.Item
                    name="displayName"
                    label="Tên thiết bị sạc"
                    rules={[{ required: true, message: 'Vui lòng nhập tên thiết bị sạc' }]}
                >
                    <Input placeholder="Ví dụ: Thiết bị sạc AC 22kW" />
                </Form.Item>

                <Form.Item
                    name="maxPowerW"
                    label="Công suất tối đa (W)"
                    rules={[{ required: true, message: 'Vui lòng nhập công suất tối đa' }]}
                >
                    <InputNumber min={1} style={{ width: '100%' }} placeholder="Ví dụ: 22000" />
                </Form.Item>

                <Form.Item
                    name="pricePerKwh"
                    label="Giá điện (VNĐ/kWh)"
                    rules={[{ required: true, message: 'Vui lòng nhập giá điện' }]}
                >
                    <InputNumber min={0} step={1000} style={{ width: '100%' }} placeholder="Ví dụ: 2500" />
                </Form.Item>

                <Form.Item
                    label="Trạng thái"
                    rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                >
                    <Form.Item name="status" noStyle>
                        <Select
                            options={Object.entries(CHARGER_STATUS_MAP).map(([key, value]) => ({ label: value.text, value: key }))}
                            onChange={(value: ChargerStatus) => {
                                if (editingCharger) {
                                    handleStatusChange(value);
                                }
                            }}
                        />
                    </Form.Item>
                </Form.Item>

            </Form>}
        </Drawer>
    );
};