import { Drawer, Button, Space, Form, Input, InputNumber, Select, type FormInstance, Flex } from "antd";
import { STATION_STATUS_MAP, type Station, type Status } from "../types/station";
import { CloseOutlined } from "@ant-design/icons";
import { LocationPicker } from "./LocationPicker";

interface DrawerEditStationProps {
    openDrawer: boolean;
    setOpenDrawer: (open: boolean) => void;
    editingStation: Station | null;
    setEditingStation: (station: Station | null) => void;
    form: FormInstance;
    handleSave: (values: any) => void;
    handleStatusChange: (status: Status) => void;
    updating: boolean;
}

export const DrawerEditStation = ({
    openDrawer,
    setOpenDrawer,
    editingStation,
    setEditingStation,
    form,
    handleSave,
    handleStatusChange,
    updating
}: DrawerEditStationProps) => {
    const handleLocationSelect = (lat: number, lng: number, address: string) => {
        form.setFieldsValue({
            lat,
            lng,
            address: address || form.getFieldValue('address')
        });
    };

    const currentLat = Form.useWatch('lat', form);
    const currentLng = Form.useWatch('lng', form);

    return (
        <Drawer
            title={editingStation ? "Chỉnh sửa trạm sạc" : "Thêm trạm sạc"}
            placement="right"
            destroyOnClose
            onClose={() => {
                setOpenDrawer(false);
                setEditingStation(null);
                form.resetFields();
            }}
            closable={{
                placement: 'end',
                closeIcon: <CloseOutlined />
            }}
            open={openDrawer}
            width={800}
            styles={{
                footer: {
                    padding: "16px 24px",
                }
            }}
            footer={
                <Flex justify="flex-end" gap="small">
                    <Button danger onClick={() => setOpenDrawer(false)}>Hủy</Button>
                    <Button type="primary" onClick={() => form.submit()} loading={updating}>
                        Lưu
                    </Button>
                </Flex>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSave}
            >
                {openDrawer && (
                    <LocationPicker
                        lat={currentLat}
                        lng={currentLng}
                        onLocationSelect={handleLocationSelect}
                    />
                )}

                <Form.Item
                    name="name"
                    label="Tên trạm"
                    rules={[{ required: true, message: 'Vui lòng nhập tên trạm' }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="address"
                    label="Địa chỉ"
                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="lat"
                    label="Vĩ độ (Lat)"
                    rules={[{ required: true, type: 'number', message: 'Vui lòng nhập vĩ độ' }]}
                >
                    <InputNumber style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item
                    name="lng"
                    label="Kinh độ (Lng)"
                    rules={[{ required: true, type: 'number', message: 'Vui lòng nhập kinh độ' }]}
                >
                    <InputNumber style={{ width: '100%' }} />
                </Form.Item>
                {editingStation && (
                    <Form.Item
                        name="status"
                        label="Trạng thái"
                        rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                    >
                        <Select onChange={handleStatusChange}>
                            {Object.entries(STATION_STATUS_MAP).map(([key, value]) => (
                                <Select.Option key={key} value={key}>
                                    {value.text}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                )}
            </Form>
        </Drawer>
    );
}