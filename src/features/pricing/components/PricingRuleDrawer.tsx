import { useState, useEffect } from 'react';
import { Drawer, Form, Input, InputNumber, Select, Switch, DatePicker, Button, message, Tabs } from 'antd';
import dayjs from 'dayjs';
import type { PricingRule } from '../types/pricing';
import { RULE_TYPE_MAP, SCOPE_TYPE_MAP } from '../constants/pricing.constants';
import { createPricingRule, updatePricingRule } from '../services/pricing.services';
import { getListStation } from '@/features/stations/services/station.services';
import { getListChargers } from '@/features/chargers/services/charger.services';
import type { Station } from '@/features/stations/types/station';
import type { Charger } from '@/features/chargers/types/chargers';
import { SubRulesManager } from './SubRulesManager';

interface PricingRuleDrawerProps {
  open: boolean;
  onClose: () => void;
  editingRule: PricingRule | null;
  onSaveSuccess: () => void;
}

export const PricingRuleDrawer = ({ open, onClose, editingRule, onSaveSuccess }: PricingRuleDrawerProps) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [stations, setStations] = useState<Station[]>([]);
  const [chargers, setChargers] = useState<Charger[]>([]);
  const [loadingStations, setLoadingStations] = useState(false);
  const [loadingChargers, setLoadingChargers] = useState(false);
  const [activeTab, setActiveTab] = useState('1');

  // Watchers
  const scopeType = Form.useWatch('scopeType', form);
  const stationId = Form.useWatch('stationId', form);

  useEffect(() => {
    if (open) {
      loadStations();
      setActiveTab('1');
      if (editingRule) {
        form.setFieldsValue({
          name: editingRule.name,
          description: editingRule.description,
          ruleType: editingRule.ruleType,
          scopeType: editingRule.scopeType,
          stationId: editingRule.stationId,
          chargerId: editingRule.chargerId,
          priority: editingRule.priority,
          multiplier: editingRule.multiplier,
          fixedPricePerKwh: editingRule.fixedPricePerKwh,
          minPricePerKwh: editingRule.minPricePerKwh,
          maxPricePerKwh: editingRule.maxPricePerKwh,
          startAt: editingRule.startAt ? dayjs(editingRule.startAt) : null,
          endAt: editingRule.endAt ? dayjs(editingRule.endAt) : null,
          isActive: editingRule.isActive,
        });

        if (editingRule.stationId) {
          loadChargers(editingRule.stationId);
        }
      } else {
        form.resetFields();
        form.setFieldsValue({
          priority: 0,
          isActive: true,
          scopeType: 'GLOBAL',
          ruleType: 'TIME_BASED',
        });
      }
    }
  }, [open, editingRule]);

  // Fetch chargers when station changes
  useEffect(() => {
    if (stationId) {
      loadChargers(stationId);
      // Reset charger if not matching the selected station in creation mode
      if (!editingRule || editingRule.stationId !== stationId) {
        form.setFieldsValue({ chargerId: null });
      }
    } else {
      setChargers([]);
      form.setFieldsValue({ chargerId: null });
    }
  }, [stationId]);

  const loadStations = async () => {
    try {
      setLoadingStations(true);
      const res = await getListStation({ page: 1, pageSize: 200, search: '' });
      if (res.success) {
        setStations(res.data?.items || []);
      }
    } catch (error) {
      console.error('Failed to load stations', error);
    } finally {
      setLoadingStations(false);
    }
  };

  const loadChargers = async (sId: string) => {
    try {
      setLoadingChargers(true);
      const res = await getListChargers({ stationId: sId, page: 1, pageSize: 200 });
      if (res.success) {
        setChargers(res.data?.items || []);
      }
    } catch (error) {
      console.error('Failed to load chargers', error);
    } finally {
      setLoadingChargers(false);
    }
  };

  const handleFinish = async (values: any) => {
    try {
      setSubmitting(true);
      const payload = {
        ...values,
        startAt: values.startAt ? dayjs(values.startAt).toISOString() : null,
        endAt: values.endAt ? dayjs(values.endAt).toISOString() : null,
      };

      // Clean up fields based on scope
      if (values.scopeType === 'GLOBAL') {
        payload.stationId = null;
        payload.chargerId = null;
      } else if (values.scopeType === 'STATION') {
        payload.chargerId = null;
      }

      let res;
      if (editingRule) {
        res = await updatePricingRule(editingRule.id, payload);
      } else {
        res = await createPricingRule(payload);
      }

      if (res.success) {
        message.success(`${editingRule ? 'Cập nhật' : 'Thêm mới'} quy tắc giá thành công`);
        onSaveSuccess();
        onClose();
      } else {
        message.error(res.message || 'Lỗi khi lưu quy tắc');
      }
    } catch (error: any) {
      message.error(error?.message || 'Lỗi hệ thống khi lưu quy tắc');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFormContent = () => (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      style={{ paddingBottom: 24 }}
    >
      <Form.Item
        name="name"
        label="Tên quy tắc"
        rules={[{ required: true, message: 'Vui lòng nhập tên quy tắc giá' }]}
      >
        <Input placeholder="ví dụ: Giá cao điểm chiều tối" />
      </Form.Item>

      <Form.Item name="description" label="Mô tả chi tiết">
        <Input.TextArea placeholder="Mô tả lý do và chi tiết áp dụng quy tắc này..." rows={3} />
      </Form.Item>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item
          name="ruleType"
          label="Loại quy tắc"
          rules={[{ required: true }]}
          style={{ flex: 1 }}
        >
          <Select disabled={!!editingRule}>
            {Object.entries(RULE_TYPE_MAP).map(([key, value]) => (
              <Select.Option key={key} value={key}>
                {value.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="scopeType"
          label="Phạm vi áp dụng"
          rules={[{ required: true }]}
          style={{ flex: 1 }}
        >
          <Select disabled={!!editingRule}>
            {Object.entries(SCOPE_TYPE_MAP).map(([key, value]) => (
              <Select.Option key={key} value={key}>
                {value.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>

      {scopeType === 'STATION' && (
        <Form.Item
          name="stationId"
          label="Chọn Trạm sạc"
          rules={[{ required: true, message: 'Vui lòng chọn trạm sạc' }]}
        >
          <Select
            placeholder="Tìm kiếm trạm sạc..."
            showSearch
            optionFilterProp="children"
            loading={loadingStations}
          >
            {stations.map((st) => (
              <Select.Option key={st.id} value={st.id}>
                {st.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      )}

      {scopeType === 'CHARGER' && (
        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item
            name="stationId"
            label="Chọn Trạm sạc"
            rules={[{ required: true, message: 'Vui lòng chọn trạm sạc' }]}
            style={{ flex: 1 }}
          >
            <Select
              placeholder="Tìm trạm sạc trước..."
              showSearch
              optionFilterProp="children"
              loading={loadingStations}
            >
              {stations.map((st) => (
                <Select.Option key={st.id} value={st.id}>
                  {st.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="chargerId"
            label="Chọn Thiết bị sạc (Trụ)"
            rules={[{ required: true, message: 'Vui lòng chọn trụ sạc' }]}
            style={{ flex: 1 }}
          >
            <Select
              placeholder="Chọn thiết bị..."
              showSearch
              optionFilterProp="children"
              loading={loadingChargers}
              disabled={!stationId}
            >
              {chargers.map((ch) => (
                <Select.Option key={ch.id} value={ch.id}>
                  {ch.displayName} ({ch.chargerCode})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item
          name="priority"
          label="Độ ưu tiên"
          rules={[{ required: true, message: 'Vui lòng nhập độ ưu tiên' }]}
          style={{ flex: 1 }}
        >
          <InputNumber min={0} style={{ width: '100%' }} placeholder="Số càng lớn càng ưu tiên" />
        </Form.Item>

        <Form.Item name="multiplier" label="Hệ số nhân (Mặc định)" style={{ flex: 1 }}>
          <InputNumber min={0.1} step={0.1} style={{ width: '100%' }} placeholder="ví dụ: 1.25" />
        </Form.Item>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="fixedPricePerKwh" label="Giá cố định (VND)" style={{ flex: 1 }}>
          <InputNumber min={0} step={100} style={{ width: '100%' }} placeholder="Bỏ trống nếu dùng multiplier" />
        </Form.Item>

        <Form.Item name="isActive" label="Trạng thái kích hoạt" valuePropName="checked" style={{ flex: 1 }}>
          <Switch checkedChildren="BẬT" unCheckedChildren="TẮT" />
        </Form.Item>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item
          name="minPricePerKwh"
          label="Giá tối thiểu (VND)"
          style={{ flex: 1 }}
          dependencies={['maxPricePerKwh']}
          rules={[
            ({ getFieldValue }) => ({
              validator(_, value) {
                const maxVal = getFieldValue('maxPricePerKwh');
                if (value === null || value === undefined || maxVal === null || maxVal === undefined || value <= maxVal) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Giá tối thiểu không được lớn hơn giá tối đa'));
              },
            }),
          ]}
        >
          <InputNumber min={0} step={100} style={{ width: '100%' }} placeholder="Clamp min" />
        </Form.Item>

        <Form.Item
          name="maxPricePerKwh"
          label="Giá tối đa (VND)"
          style={{ flex: 1 }}
          dependencies={['minPricePerKwh']}
          rules={[
            ({ getFieldValue }) => ({
              validator(_, value) {
                const minVal = getFieldValue('minPricePerKwh');
                if (value === null || value === undefined || minVal === null || minVal === undefined || value >= minVal) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Giá tối đa không được nhỏ hơn giá tối thiểu'));
              },
            }),
          ]}
        >
          <InputNumber min={0} step={100} style={{ width: '100%' }} placeholder="Clamp max" />
        </Form.Item>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="startAt" label="Ngày bắt đầu hiệu lực" style={{ flex: 1 }}>
          <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} placeholder="Bắt đầu từ" />
        </Form.Item>

        <Form.Item name="endAt" label="Ngày kết thúc hiệu lực" style={{ flex: 1 }}>
          <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} placeholder="Hết hạn vào" />
        </Form.Item>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
        <Button onClick={onClose}>Hủy bỏ</Button>
        <Button type="primary" htmlType="submit" loading={submitting}>
          Lưu thông tin
        </Button>
      </div>
    </Form>
  );

  return (
    <Drawer
      title={editingRule ? `Chỉnh sửa Quy tắc: ${editingRule.name}` : 'Tạo mới Quy tắc giá linh hoạt'}
      width={720}
      onClose={onClose}
      open={open}
      bodyStyle={{ padding: '16px 24px' }}
      destroyOnClose
    >
      {editingRule ? (
        <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
          <Tabs.TabPane tab="Cấu hình chung" key="1">
            {renderFormContent()}
          </Tabs.TabPane>
          {editingRule.ruleType !== 'MANUAL_OVERRIDE' && (
            <Tabs.TabPane tab="Danh sách cấu hình con" key="2">
              <SubRulesManager rule={editingRule} />
            </Tabs.TabPane>
          )}
        </Tabs>
      ) : (
        renderFormContent()
      )}
    </Drawer>
  );
};
