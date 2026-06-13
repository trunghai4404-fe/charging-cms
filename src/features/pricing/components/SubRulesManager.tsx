import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, TimePicker, DatePicker, message, Popconfirm, Tag, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { PricingRule, Holiday } from '../types/pricing';
import { DAY_OF_WEEK_MAP } from '../constants/pricing.constants';
import {
  getTimeWindows, createTimeWindow, updateTimeWindow, deleteTimeWindow,
  getOccupancyRules, createOccupancyRule, updateOccupancyRule, deleteOccupancyRule,
  getHolidays, createHoliday, updateHoliday, deleteHoliday
} from '../services/pricing.services';

export const LABEL_TEXT_MAP: Record<string, string> = {
  PEAK: 'Cao điểm',
  NORMAL: 'Bình thường',
  OFF_PEAK: 'Thấp điểm',
  LOW: 'Mật độ thấp',
  MEDIUM: 'Mật độ trung bình',
  HIGH: 'Mật độ cao',
  FULL: 'Bận hoàn toàn',
};

interface SubRulesManagerProps {
  rule: PricingRule;
}

export const SubRulesManager = ({ rule }: SubRulesManagerProps) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadSubRules();
  }, [rule.id, rule.ruleType]);

  const loadSubRules = async () => {
    try {
      setLoading(true);
      if (rule.ruleType === 'TIME_BASED') {
        const res = await getTimeWindows(rule.id);
        if (res.success) setData(res.data || []);
      } else if (rule.ruleType === 'OCCUPANCY_BASED') {
        const res = await getOccupancyRules(rule.id);
        if (res.success) setData(res.data || []);
      } else if (rule.ruleType === 'HOLIDAY') {
        const res = await getHolidays(rule.id);
        if (res.success) setData(res.data || []);
      }
    } catch (error: any) {
      message.error(error?.message || 'Không thể tải chi tiết cấu hình con');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      let res;
      if (rule.ruleType === 'TIME_BASED') {
        res = await deleteTimeWindow(id);
      } else if (rule.ruleType === 'OCCUPANCY_BASED') {
        res = await deleteOccupancyRule(id);
      } else if (rule.ruleType === 'HOLIDAY') {
        res = await deleteHoliday(id);
      }
      if (res?.success) {
        message.success('Xóa cấu hình thành công');
        loadSubRules();
      } else {
        message.error(res?.message || 'Xóa cấu hình thất bại');
      }
    } catch (error: any) {
      message.error(error?.message || 'Lỗi khi xóa cấu hình');
    }
  };

  const handleEdit = (record: any) => {
    setEditingItem(record);
    form.resetFields();

    if (rule.ruleType === 'TIME_BASED') {
      form.setFieldsValue({
        dayOfWeek: record.dayOfWeek,
        startTime: record.startTime ? dayjs(record.startTime, 'HH:mm:ss') : null,
        endTime: record.endTime ? dayjs(record.endTime, 'HH:mm:ss') : null,
        multiplier: record.multiplier,
        fixedPricePerKwh: record.fixedPricePerKwh,
        label: record.label,
      });
    } else if (rule.ruleType === 'OCCUPANCY_BASED') {
      form.setFieldsValue({
        minOccupancyRate: record.minOccupancyRate,
        maxOccupancyRate: record.maxOccupancyRate,
        multiplier: record.multiplier,
        label: record.label,
      });
    } else if (rule.ruleType === 'HOLIDAY') {
      form.setFieldsValue({
        name: record.name,
        holidayDate: record.holidayDate ? dayjs(record.holidayDate) : null,
        startTime: record.startTime ? dayjs(record.startTime, 'HH:mm:ss') : null,
        endTime: record.endTime ? dayjs(record.endTime, 'HH:mm:ss') : null,
        multiplier: record.multiplier,
        fixedPricePerKwh: record.fixedPricePerKwh,
      });
    }
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleSave = async (values: any) => {
    try {
      setSubmitting(true);
      let payload = { ...values };

      // Parse time and date fields
      if (rule.ruleType === 'TIME_BASED') {
        payload.startTime = values.startTime ? dayjs(values.startTime).format('HH:mm:ss') : null;
        payload.endTime = values.endTime ? dayjs(values.endTime).format('HH:mm:ss') : null;
      } else if (rule.ruleType === 'HOLIDAY') {
        payload.holidayDate = values.holidayDate ? dayjs(values.holidayDate).format('YYYY-MM-DD') : null;
        payload.startTime = values.startTime ? dayjs(values.startTime).format('HH:mm:ss') : null;
        payload.endTime = values.endTime ? dayjs(values.endTime).format('HH:mm:ss') : null;
      }

      let res;
      if (editingItem) {
        if (rule.ruleType === 'TIME_BASED') {
          res = await updateTimeWindow(editingItem.id, payload);
        } else if (rule.ruleType === 'OCCUPANCY_BASED') {
          res = await updateOccupancyRule(editingItem.id, payload);
        } else if (rule.ruleType === 'HOLIDAY') {
          res = await updateHoliday(editingItem.id, payload);
        }
      } else {
        if (rule.ruleType === 'TIME_BASED') {
          res = await createTimeWindow(rule.id, payload);
        } else if (rule.ruleType === 'OCCUPANCY_BASED') {
          res = await createOccupancyRule(rule.id, payload);
        } else if (rule.ruleType === 'HOLIDAY') {
          res = await createHoliday(rule.id, payload);
        }
      }

      if (res?.success) {
        message.success(`${editingItem ? 'Cập nhật' : 'Thêm mới'} thành công`);
        setModalOpen(false);
        loadSubRules();
      } else {
        message.error(res?.message || 'Có lỗi xảy ra');
      }
    } catch (error: any) {
      message.error(error?.message || 'Lỗi khi lưu cấu hình');
    } finally {
      setSubmitting(false);
    }
  };

  // Build columns conditionally
  let columns: any[] = [];
  if (rule.ruleType === 'TIME_BASED') {
    columns = [
      {
        title: 'Thứ trong tuần',
        dataIndex: 'dayOfWeek',
        key: 'dayOfWeek',
        render: (val: any) => val === null ? <Tag color="blue">Mọi ngày</Tag> : DAY_OF_WEEK_MAP[val],
      },
      {
        title: 'Bắt đầu',
        dataIndex: 'startTime',
        key: 'startTime',
      },
      {
        title: 'Kết thúc',
        dataIndex: 'endTime',
        key: 'endTime',
      },
      {
        title: 'Hệ số nhân',
        dataIndex: 'multiplier',
        key: 'multiplier',
        render: (val: number) => <span style={{ fontWeight: 'bold' }}>x{val}</span>,
      },
      {
        title: 'Giá cố định (VND)',
        dataIndex: 'fixedPricePerKwh',
        key: 'fixedPricePerKwh',
        render: (val: number | null) => val ? `${val.toLocaleString()} VND` : <span style={{ color: '#aaa' }}>Mặc định</span>,
      },
      {
        title: 'Nhãn',
        dataIndex: 'label',
        key: 'label',
        render: (val: string | null) => val ? <Tag color="cyan">{LABEL_TEXT_MAP[val] || val}</Tag> : '-',
      },
    ];
  } else if (rule.ruleType === 'OCCUPANCY_BASED') {
    columns = [
      {
        title: 'Mật độ từ (%)',
        dataIndex: 'minOccupancyRate',
        key: 'minOccupancyRate',
        render: (val: number) => `${val}%`,
      },
      {
        title: 'Mật độ đến (%)',
        dataIndex: 'maxOccupancyRate',
        key: 'maxOccupancyRate',
        render: (val: number) => `${val}%`,
      },
      {
        title: 'Hệ số nhân',
        dataIndex: 'multiplier',
        key: 'multiplier',
        render: (val: number) => <span style={{ fontWeight: 'bold' }}>x{val}</span>,
      },
      {
        title: 'Nhãn',
        dataIndex: 'label',
        key: 'label',
        render: (val: string | null) => val ? <Tag color="orange">{LABEL_TEXT_MAP[val] || val}</Tag> : '-',
      },
    ];
  } else if (rule.ruleType === 'HOLIDAY') {
    columns = [
      {
        title: 'Tên ngày lễ',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'Ngày áp dụng',
        dataIndex: 'holidayDate',
        key: 'holidayDate',
        render: (val: string) => dayjs(val).format('DD/MM/YYYY'),
      },
      {
        title: 'Giờ áp dụng',
        key: 'time',
        render: (_: any, record: Holiday) => {
          if (!record.startTime && !record.endTime) return <Tag color="purple">Cả ngày</Tag>;
          return `${record.startTime || '00:00:00'} - ${record.endTime || '23:59:59'}`;
        },
      },
      {
        title: 'Hệ số nhân',
        dataIndex: 'multiplier',
        key: 'multiplier',
        render: (val: number) => <span style={{ fontWeight: 'bold' }}>x{val}</span>,
      },
      {
        title: 'Giá cố định (VND)',
        dataIndex: 'fixedPricePerKwh',
        key: 'fixedPricePerKwh',
        render: (val: number | null) => val ? `${val.toLocaleString()} VND` : <span style={{ color: '#aaa' }}>Mặc định</span>,
      },
    ];
  }

  // Add Action column
  columns.push({
    title: 'Hành động',
    key: 'actions',
    align: 'center' as const,
    render: (_: any, record: any) => (
      <Space>
        <Tooltip title="Chỉnh sửa">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small" />
        </Tooltip>
        <Popconfirm
          title="Bạn có chắc chắn muốn xóa cấu hình này?"
          onConfirm={() => handleDelete(record.id)}
          okText="Xóa"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Tooltip title="Xóa">
            <Button icon={<DeleteOutlined />} danger size="small" />
          </Tooltip>
        </Popconfirm>
      </Space>
    ),
  });

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Danh sách cấu hình chi tiết</h4>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} size="small">
          Thêm cấu hình chi tiết
        </Button>
      </div>

      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
        size="small"
        bordered
      />

      <Modal
        open={modalOpen}
        title={`${editingItem ? 'Cập nhật' : 'Thêm mới'} cấu hình chi tiết`}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={submitting}
        destroyOnClose
        centered
      >
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          {rule.ruleType === 'TIME_BASED' && (
            <>
              <Form.Item name="dayOfWeek" label="Thứ trong tuần">
                <Select placeholder="Chọn ngày (mặc định Mọi ngày)" allowClear>
                  <Select.Option value={null}>Mọi ngày</Select.Option>
                  <Select.Option value={1}>Thứ Hai</Select.Option>
                  <Select.Option value={2}>Thứ Ba</Select.Option>
                  <Select.Option value={3}>Thứ Tư</Select.Option>
                  <Select.Option value={4}>Thứ Năm</Select.Option>
                  <Select.Option value={5}>Thứ Sáu</Select.Option>
                  <Select.Option value={6}>Thứ Bảy</Select.Option>
                  <Select.Option value={0}>Chủ Nhật</Select.Option>
                </Select>
              </Form.Item>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="startTime" label="Giờ bắt đầu" rules={[{ required: true, message: 'Vui lòng chọn giờ bắt đầu' }]} style={{ flex: 1 }}>
                  <TimePicker format="HH:mm:ss" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="endTime" label="Giờ kết thúc" rules={[{ required: true, message: 'Vui lòng chọn giờ kết thúc' }]} style={{ flex: 1 }}>
                  <TimePicker format="HH:mm:ss" style={{ width: '100%' }} />
                </Form.Item>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="multiplier" label="Hệ số nhân" rules={[{ required: true, message: 'Vui lòng nhập hệ số nhân' }]} style={{ flex: 1 }}>
                  <InputNumber min={0.1} step={0.1} placeholder="ví dụ: 1.3" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="fixedPricePerKwh" label="Giá cố định (VND)" style={{ flex: 1 }}>
                  <InputNumber min={0} step={100} placeholder="Bỏ trống nếu không override" style={{ width: '100%' }} />
                </Form.Item>
              </div>
              <Form.Item name="label" label="Nhãn quy tắc" rules={[{ required: true, message: 'Vui lòng chọn nhãn' }]}>
                <Select placeholder="Chọn nhãn" allowClear>
                  <Select.Option value="PEAK">Giờ cao điểm</Select.Option>
                  <Select.Option value="NORMAL">Giờ bình thường</Select.Option>
                  <Select.Option value="OFF_PEAK">Giờ thấp điểm</Select.Option>
                </Select>
              </Form.Item>
            </>
          )}

          {rule.ruleType === 'OCCUPANCY_BASED' && (
            <>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item
                  name="minOccupancyRate"
                  label="Mật độ tối thiểu (%)"
                  style={{ flex: 1 }}
                  dependencies={['maxOccupancyRate']}
                  rules={[
                    { required: true, message: 'Vui lòng nhập mật độ tối thiểu' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const maxVal = getFieldValue('maxOccupancyRate');
                        if (value === null || value === undefined || maxVal === null || maxVal === undefined || value <= maxVal) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Mật độ tối thiểu không được lớn hơn mật độ tối đa'));
                      },
                    }),
                  ]}
                >
                  <InputNumber min={0} max={100} step={0.1} placeholder="Ví dụ: 70" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item
                  name="maxOccupancyRate"
                  label="Mật độ tối đa (%)"
                  style={{ flex: 1 }}
                  dependencies={['minOccupancyRate']}
                  rules={[
                    { required: true, message: 'Vui lòng nhập mật độ tối đa' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const minVal = getFieldValue('minOccupancyRate');
                        if (value === null || value === undefined || minVal === null || minVal === undefined || value >= minVal) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Mật độ tối đa không được nhỏ hơn mật độ tối thiểu'));
                      },
                    }),
                  ]}
                >
                  <InputNumber min={0} max={100} step={0.1} placeholder="Ví dụ: 90" style={{ width: '100%' }} />
                </Form.Item>
              </div>
              <Form.Item name="multiplier" label="Hệ số nhân" rules={[{ required: true, message: 'Vui lòng nhập hệ số nhân' }]}>
                <InputNumber min={0.1} step={0.1} placeholder="Ví dụ: 1.2" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="label" label="Nhãn quy tắc" rules={[{ required: true, message: 'Vui lòng chọn nhãn' }]}>
                <Select placeholder="Chọn nhãn" allowClear>
                  <Select.Option value="LOW">Mật độ thấp </Select.Option>
                  <Select.Option value="MEDIUM">Mật độ trung bình </Select.Option>
                  <Select.Option value="HIGH">Mật độ cao </Select.Option>
                  <Select.Option value="FULL">Bận hoàn toàn </Select.Option>
                </Select>
              </Form.Item>
            </>
          )}

          {rule.ruleType === 'HOLIDAY' && (
            <>
              <Form.Item name="name" label="Tên ngày lễ" rules={[{ required: true, message: 'Vui lòng nhập tên ngày lễ' }]}>
                <Input placeholder="Ví dụ: Lễ Quốc Khánh" />
              </Form.Item>
              <Form.Item name="holidayDate" label="Ngày áp dụng" rules={[{ required: true, message: 'Vui lòng chọn ngày áp dụng' }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
              </Form.Item>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="startTime" label="Giờ bắt đầu (tùy chọn)" style={{ flex: 1 }}>
                  <TimePicker format="HH:mm:ss" placeholder="00:00:00" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="endTime" label="Giờ kết thúc (tùy chọn)" style={{ flex: 1 }}>
                  <TimePicker format="HH:mm:ss" placeholder="23:59:59" style={{ width: '100%' }} />
                </Form.Item>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="multiplier" label="Hệ số nhân" rules={[{ required: true, message: 'Vui lòng nhập hệ số nhân' }]} style={{ flex: 1 }}>
                  <InputNumber min={0.1} step={0.1} placeholder="Ví dụ: 1.2" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="fixedPricePerKwh" label="Giá cố định (VND)" style={{ flex: 1 }}>
                  <InputNumber min={0} step={100} placeholder="Bỏ trống nếu không ghi đè" style={{ width: '100%' }} />
                </Form.Item>
              </div>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};
