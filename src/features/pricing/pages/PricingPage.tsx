import { useState, useEffect } from 'react';
import {
  Card, Tabs, Table, Space, Button, Switch, Tag, Form, Select, DatePicker,
  Input, message, Modal, Row, Col, Statistic, Tooltip, Collapse, Spin, Alert
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined,
  EyeOutlined, PlayCircleOutlined, PercentageOutlined, CheckCircleOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAppSelector } from '@/redux/hooks';
import type { PricingRule, PricingRuleType, PricingScopeType, PricingCalculationLog, PricePreviewResult } from '../types/pricing';
import { RULE_TYPE_MAP, SCOPE_TYPE_MAP } from '../constants/pricing.constants';
import {
  getPricingRules, deletePricingRule, togglePricingRuleActive, clonePricingRule,
  getPricingLogs, previewPricing, toggleStationDynamicPricing, toggleChargerDynamicPricing
} from '../services/pricing.services';
import { getListStation } from '@/features/stations/services/station.services';
import { getListChargers } from '@/features/chargers/services/charger.services';
import type { Station } from '@/features/stations/types/station';
import type { Charger } from '@/features/chargers/types/chargers';
import { PricingRuleDrawer } from '../components/PricingRuleDrawer';
import { LABEL_TEXT_MAP } from '../components/SubRulesManager';

export default function PricingPage() {
  const { isDarkMode } = useAppSelector((state) => state.theme);
  const [activeMainTab, setActiveMainTab] = useState('rules');

  // Dropdown list cache
  const [stations, setStations] = useState<Station[]>([]);
  const [chargers, setChargers] = useState<Charger[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(false);

  useEffect(() => {
    const fetchGlobalDropdowns = async () => {
      try {
        setLoadingDropdowns(true);
        const sRes = await getListStation({ page: 1, pageSize: 200, search: '' });
        if (sRes.success) setStations(sRes.data?.items || []);

        const cRes = await getListChargers({ page: 1, pageSize: 200 });
        if (cRes.success) setChargers(cRes.data?.items || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDropdowns(false);
      }
    };
    fetchGlobalDropdowns();
  }, []);

  const mainCardClass = isDarkMode ? 'premium-card premium-card-dark premium-card-no-hover' : 'premium-card premium-card-light premium-card-no-hover';
  const cardClass = isDarkMode ? 'premium-card premium-card-dark' : 'premium-card premium-card-light';
  const panelClass = isDarkMode ? 'glass-panel-dark' : 'glass-panel-light';

  return (
    <Card
      className={mainCardClass}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <PercentageOutlined style={{ fontSize: 22, color: '#2563EB' }} />
          <span style={{ fontSize: 20, fontWeight: 800 }}>Hệ Thống Quản Lý Giá Trạm Sạc Linh Hoạt</span>
        </div>
      }
      style={{ borderRadius: 16 }}
    >
      <Spin spinning={loadingDropdowns} size="large">
        <Tabs
          activeKey={activeMainTab}
          onChange={setActiveMainTab}
          type="line"
          size="large"
          items={[
            {
              label: 'Quy tắc áp dụng',
              key: 'rules',
              children: <RulesTabTab stations={stations} chargers={chargers} isDarkMode={isDarkMode} panelClass={panelClass} />,
            },
            {
              label: 'Kích hoạt trạm & trụ',
              key: 'toggles',
              children: <TogglesTabTab stations={stations} isDarkMode={isDarkMode} />,
            },
            {
              label: 'Bản ghi tính toán',
              key: 'logs',
              children: <LogsTabTab stations={stations} chargers={chargers} panelClass={panelClass} />,
            },
            {
              label: 'Mô phỏng thử nghiệm',
              key: 'preview',
              children: <PreviewTabTab stations={stations} chargers={chargers} isDarkMode={isDarkMode} cardClass={cardClass} />,
            },
          ]}
        />
      </Spin>
    </Card>
  );
}

// ============================================================================
// TAB 1: RULES TAB
// ============================================================================
interface RulesTabProps {
  stations: Station[];
  chargers: Charger[];
  isDarkMode: boolean;
  panelClass: string;
}

function RulesTabTab({ stations, chargers, isDarkMode, panelClass }: RulesTabProps) {
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [ruleType, setRuleType] = useState<PricingRuleType | null>(null);
  const [scopeType, setScopeType] = useState<PricingScopeType | null>(null);
  const [stationId, setStationId] = useState<string | null>(null);
  const [isActive, setIsActive] = useState<boolean | null>(null);

  // Modals / Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<PricingRule | null>(null);

  useEffect(() => {
    loadRules();
  }, [page, pageSize, ruleType, scopeType, stationId, isActive]);

  const loadRules = async () => {
    try {
      setLoading(true);
      const res = await getPricingRules({
        page,
        pageSize,
        ruleType,
        scopeType,
        stationId,
        isActive,
      });
      if (res.success) {
        setRules(res.data?.items || []);
        setTotal(res.data?.total || 0);
      } else {
        message.error(res.message || 'Lỗi tải danh sách quy tắc');
      }
    } catch (err: any) {
      message.error(err?.message || 'Lỗi khi tải quy tắc giá');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id: string, checked: boolean) => {
    try {
      const res = await togglePricingRuleActive(id, checked);
      if (res.success) {
        message.success(`Đã ${checked ? 'kích hoạt' : 'tắt'} quy tắc giá`);
        loadRules();
      } else {
        message.error(res.message || 'Thay đổi trạng thái thất bại');
      }
    } catch (err: any) {
      message.error(err?.message || 'Lỗi khi thay đổi trạng thái');
    }
  };

  const handleDelete = (id: string, name: string) => {
    Modal.confirm({
      title: `Xác nhận xóa quy tắc giá`,
      content: `Bạn có chắc chắn muốn xóa quy tắc sạc "${name}"? Thao tác này không thể hoàn tác.`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      centered: true,
      onOk: async () => {
        try {
          const res = await deletePricingRule(id);
          if (res.success) {
            message.success('Xóa quy tắc thành công');
            loadRules();
          } else {
            message.error(res.message || 'Không thể xóa quy tắc');
          }
        } catch (err: any) {
          message.error(err?.message || 'Lỗi khi xóa quy tắc');
        }
      },
    });
  };

  const handleClone = (rule: PricingRule) => {
    let cloneName = `Copy - ${rule.name}`;
    Modal.confirm({
      title: 'Sao chép Quy tắc giá',
      content: (
        <div style={{ marginTop: 12 }}>
          <p>Nhập tên quy tắc mới sao chép:</p>
          <Input
            defaultValue={cloneName}
            onChange={(e) => {
              cloneName = e.target.value;
            }}
          />
        </div>
      ),
      okText: 'Sao chép',
      cancelText: 'Hủy',
      centered: true,
      onOk: async () => {
        if (!cloneName.trim()) {
          message.warning('Tên quy tắc không được bỏ trống');
          return Promise.reject();
        }
        try {
          const res = await clonePricingRule(rule.id, cloneName);
          if (res.success) {
            message.success('Sao chép thành công. Bản sao mặc định chưa được kích hoạt.');
            loadRules();
          } else {
            message.error(res.message || 'Sao chép quy tắc thất bại');
          }
        } catch (err: any) {
          message.error(err?.message || 'Lỗi hệ thống khi sao chép');
        }
      },
    });
  };

  const handleEdit = (rule: PricingRule) => {
    setEditingRule(rule);
    setDrawerOpen(true);
  };

  const handleCreate = () => {
    setEditingRule(null);
    setDrawerOpen(true);
  };

  const columns = [
    {
      title: 'Tên quy tắc',
      dataIndex: 'name',
      key: 'name',
      render: (val: string, record: PricingRule) => (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{val}</div>
          <div style={{ fontSize: 12, color: isDarkMode ? '#888' : '#666' }}>{record.description || 'Không có mô tả'}</div>
        </div>
      ),
    },
    {
      title: 'Loại quy tắc',
      dataIndex: 'ruleType',
      key: 'ruleType',
      render: (type: PricingRuleType) => {
        const config = RULE_TYPE_MAP[type];
        return <Tag color={config?.color}>{config?.text || type}</Tag>;
      },
    },
    {
      title: 'Phạm vi',
      dataIndex: 'scopeType',
      key: 'scopeType',
      render: (scope: PricingScopeType, record: PricingRule) => {
        const config = SCOPE_TYPE_MAP[scope];
        let subText = '';
        if (scope === 'STATION' && record.stationId) {
          const st = stations.find(s => s.id === record.stationId);
          subText = st ? ` (${st.name})` : '';
        } else if (scope === 'CHARGER' && record.chargerId) {
          const ch = chargers.find(c => c.id === record.chargerId);
          subText = ch ? ` (${ch.displayName})` : '';
        }
        return (
          <div>
            <Tag color={config?.color}>{config?.text || scope}</Tag>
            <span style={{ fontSize: 12, display: 'block', marginTop: 4 }}>{subText}</span>
          </div>
        );
      },
    },
    {
      title: 'Độ ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      align: 'center' as const,
      render: (val: number) => <span style={{ fontWeight: 800 }}>{val}</span>,
    },
    {
      title: 'Áp dụng',
      key: 'applied_values',
      render: (_: any, record: PricingRule) => {
        if (record.ruleType === 'MANUAL_OVERRIDE') {
          return record.fixedPricePerKwh ? (
            <Tag color="purple">{record.fixedPricePerKwh.toLocaleString()} VND/kWh</Tag>
          ) : (
            '-'
          );
        }
        const text = [];
        if (record.multiplier) text.push(`Hệ số: x${record.multiplier}`);
        if (record.fixedPricePerKwh) text.push(`Ghi đè: ${record.fixedPricePerKwh.toLocaleString()} VND`);
        return text.length > 0 ? text.join(' | ') : <span style={{ color: '#aaa' }}>Rule con</span>;
      },
    },
    {
      title: 'Thời hạn',
      key: 'dates',
      render: (_: any, record: PricingRule) => {
        if (!record.startAt && !record.endAt) return <Tag color="default">Vĩnh viễn</Tag>;
        const start = record.startAt ? dayjs(record.startAt).format('DD/MM/YY HH:mm') : '...';
        const end = record.endAt ? dayjs(record.endAt).format('DD/MM/YY HH:mm') : '...';
        return <span style={{ fontSize: 12 }}>{start} - {end}</span>;
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active: boolean, record: PricingRule) => (
        <Switch
          checked={active}
          onChange={(checked) => handleToggleActive(record.id, checked)}
          checkedChildren="Bật"
          unCheckedChildren="Tắt"
        />
      ),
    },
    {
      title: 'Hành động',
      key: 'actions',
      align: 'center' as const,
      render: (_: any, record: PricingRule) => (
        <Space>
          <Tooltip title="Chỉnh sửa / Cấu hình con">
            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small" />
          </Tooltip>
          <Tooltip title="Nhân bản">
            <Button icon={<CopyOutlined />} onClick={() => handleClone(record)} size="small" />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id, record.name)} size="small" />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ marginTop: 12 }}>
      {/* Filters */}
      <div className={panelClass} style={{ padding: '16px 20px', marginBottom: 20, borderRadius: 12 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Loại quy tắc</div>
            <Select
              allowClear
              placeholder="Tất cả loại"
              style={{ width: '100%' }}
              value={ruleType}
              onChange={setRuleType}
            >
              {Object.entries(RULE_TYPE_MAP).map(([key, val]) => (
                <Select.Option key={key} value={key}>{val.text}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Phạm vi</div>
            <Select
              allowClear
              placeholder="Tất cả phạm vi"
              style={{ width: '100%' }}
              value={scopeType}
              onChange={setScopeType}
            >
              {Object.entries(SCOPE_TYPE_MAP).map(([key, val]) => (
                <Select.Option key={key} value={key}>{val.text}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Trạm sạc</div>
            <Select
              allowClear
              showSearch
              optionFilterProp="children"
              placeholder="Tất cả trạm"
              style={{ width: '100%' }}
              value={stationId}
              onChange={setStationId}
            >
              {stations.map(st => (
                <Select.Option key={st.id} value={st.id}>{st.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Trạng thái</div>
            <Select
              allowClear
              placeholder="Tất cả trạng thái"
              style={{ width: '100%' }}
              value={isActive}
              onChange={setIsActive}
            >
              <Select.Option value={true}>Đang kích hoạt</Select.Option>
              <Select.Option value={false}>Đang khóa / Tắt</Select.Option>
            </Select>
          </Col>
        </Row>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} size="large">
          Thêm quy tắc mới
        </Button>
      </div>

      <Table
        dataSource={rules}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
          showSizeChanger: true,
        }}
      />

      <PricingRuleDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        editingRule={editingRule}
        onSaveSuccess={loadRules}
      />
    </div>
  );
}

// ============================================================================
// TAB 2: TOGGLES TAB (STATION / CHARGER DYNAMIC PRICING TOGGLE)
// ============================================================================
interface TogglesTabProps {
  stations: Station[];
  isDarkMode: boolean;
}

function TogglesTabTab({ stations, isDarkMode }: TogglesTabProps) {
  const [stationStates, setStationStates] = useState<Record<string, boolean>>({});
  const [chargerStates, setChargerStates] = useState<Record<string, boolean>>({});
  const [stationChargers, setStationChargers] = useState<Record<string, Charger[]>>({});
  const [loadingStationId, setLoadingStationId] = useState<string | null>(null);

  // Initialize station pricing states
  useEffect(() => {
    const states: Record<string, boolean> = {};
    stations.forEach((st: any) => {
      // If backend column is dynamic_pricing_enabled or similar. In mock we can assume true/false.
      // Default to true if undefined.
      states[st.id] = st.dynamicPricingEnabled !== false;
    });
    setStationStates(states);
  }, [stations]);

  const loadStationChargers = async (stationId: string) => {
    if (stationChargers[stationId]) return; // already loaded
    try {
      setLoadingStationId(stationId);
      const res = await getListChargers({ stationId, page: 1, pageSize: 100 });
      if (res.success) {
        const list = res.data?.items || [];
        setStationChargers(prev => ({ ...prev, [stationId]: list }));

        // initialize charger toggles
        const cStates = { ...chargerStates };
        list.forEach((ch: any) => {
          cStates[ch.id] = ch.dynamicPricingEnabled !== false;
        });
        setChargerStates(cStates);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStationId(null);
    }
  };

  const handleStationToggle = async (stationId: string, enabled: boolean) => {
    try {
      const res = await toggleStationDynamicPricing(stationId, enabled);
      if (res.success) {
        setStationStates(prev => ({ ...prev, [stationId]: enabled }));
        message.success(`Đã ${enabled ? 'BẬT' : 'TẮT'} cơ chế tính giá tự động cho Trạm sạc`);
      } else {
        message.error(res.message || 'Không thể thay đổi cấu hình');
      }
    } catch (err: any) {
      message.error(err?.message || 'Lỗi hệ thống');
    }
  };

  const handleChargerToggle = async (chargerId: string, enabled: boolean) => {
    try {
      const res = await toggleChargerDynamicPricing(chargerId, enabled);
      if (res.success) {
        setChargerStates(prev => ({ ...prev, [chargerId]: enabled }));
        message.success(`Đã ${enabled ? 'BẬT' : 'TẮT'} cơ chế tính giá tự động cho Trụ sạc`);
      } else {
        message.error(res.message || 'Không thể thay đổi cấu hình');
      }
    } catch (err: any) {
      message.error(err?.message || 'Lỗi hệ thống');
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <Alert
        message="Quản lý áp dụng giá linh hoạt ở cấp độ thực tế"
        description="Khi TẮT Dynamic Pricing tại cấp Trạm hoặc Trụ cụ thể, hệ thống sẽ BỎ QUA mọi hệ số nhân (thời gian, mật độ, ngày lễ) và áp dụng đúng Giá cơ sở (base_price) để bảo đảm quyền lợi khách hàng khi có sự cố."
        type="info"
        showIcon
        style={{ marginBottom: 20, borderRadius: 8 }}
      />

      <Collapse
        onChange={(keys) => {
          // fetch chargers for expanded panels
          keys.forEach(k => loadStationChargers(k as string));
        }}
      >
        {stations.map((st) => (
          <Collapse.Panel
            header={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '95%' }} onClick={(e) => e.stopPropagation()}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{st.name}</span>
                <Space>
                  <span style={{ fontSize: 13, color: isDarkMode ? '#aaa' : '#666' }}>Giá linh hoạt Trạm:</span>
                  <Switch
                    checked={stationStates[st.id] !== false}
                    onChange={(checked) => handleStationToggle(st.id, checked)}
                    checkedChildren="BẬT"
                    unCheckedChildren="TẮT"
                  />
                </Space>
              </div>
            }
            key={st.id}
          >
            {loadingStationId === st.id ? (
              <div style={{ textAlign: 'center', padding: 12 }}>
                <Spin size="small" /> Tải thông tin các trụ sạc...
              </div>
            ) : (
              <div>
                <Table
                  dataSource={stationChargers[st.id] || []}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    {
                      title: 'Mã trụ sạc',
                      dataIndex: 'chargerCode',
                      key: 'chargerCode',
                      render: (val: string) => <Tag color="blue">{val}</Tag>
                    },
                    {
                      title: 'Tên hiển thị',
                      dataIndex: 'displayName',
                      key: 'displayName',
                      render: (val: string) => <span style={{ fontWeight: 700 }}>{val}</span>
                    },
                    {
                      title: 'Giá cơ bản (VND/kWh)',
                      dataIndex: 'pricePerKwh',
                      key: 'pricePerKwh',
                      render: (val: number) => `${val?.toLocaleString() || 0} VND`
                    },
                    {
                      title: 'Trạng thái sạc linh hoạt',
                      key: 'enabled',
                      align: 'right' as const,
                      render: (_: any, record: Charger) => (
                        <Space>
                          <span style={{ fontSize: 12 }}>Áp dụng Dynamic Pricing:</span>
                          <Switch
                            checked={chargerStates[record.id] !== false}
                            onChange={(checked) => handleChargerToggle(record.id, checked)}
                            disabled={stationStates[st.id] === false} // disable if parent station pricing is disabled
                            checkedChildren="Có"
                            unCheckedChildren="Không"
                          />
                        </Space>
                      )
                    }
                  ]}
                />
              </div>
            )}
          </Collapse.Panel>
        ))}
      </Collapse>
    </div>
  );
}

// ============================================================================
// TAB 3: CALCULATION LOGS TAB
// ============================================================================
interface LogsTabProps {
  stations: Station[];
  chargers: Charger[];
  panelClass: string;
}

function LogsTabTab({ stations, chargers, panelClass }: LogsTabProps) {
  const [logs, setLogs] = useState<PricingCalculationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Filters
  const [stationId, setStationId] = useState<string | null>(null);
  const [chargerId, setChargerId] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [dateRange, setDateRange] = useState<any>(null);

  // Details Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<PricingCalculationLog | null>(null);

  useEffect(() => {
    loadLogs();
  }, [page, pageSize, stationId, chargerId, userId, dateRange]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        pageSize,
        stationId,
        chargerId,
        userId: userId.trim() || undefined,
      };
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.fromDate = dateRange[0].startOf('day').toISOString();
        params.toDate = dateRange[1].endOf('day').toISOString();
      }

      const res = await getPricingLogs(params);
      if (res.success) {
        setLogs(res.data?.items || []);
        setTotal(res.data?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (log: PricingCalculationLog) => {
    setSelectedLog(log);
    setDetailModalOpen(true);
  };

  const columns = [
    {
      title: 'Thời điểm tính',
      dataIndex: 'calculatedAt',
      key: 'calculatedAt',
      render: (val: string) => dayjs(val).format('DD/MM/YYYY HH:mm:ss'),
    },
    {
      title: 'Trạm & Thiết bị',
      key: 'station_charger',
      render: (_: any, record: PricingCalculationLog) => {
        const st = stations.find(s => s.id === record.stationId);
        const ch = chargers.find(c => c.id === record.chargerId);
        return (
          <div>
            <div style={{ fontWeight: 700 }}>{st ? st.name : `Trạm: ${record.stationId}`}</div>
            <div style={{ fontSize: 12 }}>{ch ? `${ch.displayName} (${ch.chargerCode})` : `Trụ: ${record.chargerId}`}</div>
          </div>
        );
      },
    },
    {
      title: 'Mật độ bận',
      dataIndex: 'occupancyRate',
      key: 'occupancyRate',
      render: (val: number) => <Tag color={val > 70 ? 'red' : 'green'}>{val}% bận</Tag>,
    },
    {
      title: 'Giá cơ bản',
      dataIndex: 'basePricePerKwh',
      key: 'basePricePerKwh',
      render: (val: number) => `${val.toLocaleString()} VND`,
    },
    {
      title: 'Các hệ số nhân',
      key: 'multipliers',
      render: (_: any, record: PricingCalculationLog) => (
        <span style={{ fontSize: 12 }}>
          Giờ: <b>x{record.timeMultiplier}</b> | Mật độ: <b>x{record.occupancyMultiplier}</b> | Lễ: <b>x{record.holidayMultiplier}</b>
        </span>
      ),
    },
    {
      title: 'Giá áp dụng',
      dataIndex: 'finalPricePerKwh',
      key: 'finalPricePerKwh',
      render: (val: number) => <span style={{ fontWeight: 800, color: '#2563EB', fontSize: 14 }}>{val.toLocaleString()} VND</span>,
    },
    {
      title: 'Quy tắc khớp',
      key: 'rules_count',
      render: (_: any, record: PricingCalculationLog) => {
        try {
          const parsed = JSON.parse(record.appliedRulesJson || '[]');
          return <Tag color="blue">{parsed.length} quy tắc khớp</Tag>;
        } catch {
          return <Tag>0 quy tắc</Tag>;
        }
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: PricingCalculationLog) => (
        <Button icon={<EyeOutlined />} size="small" onClick={() => handleViewDetails(record)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  const renderAppliedRulesList = (json: string) => {
    try {
      const parsed = JSON.parse(json || '[]');
      if (parsed.length === 0) return <p>Không áp dụng quy tắc nào (Giá gốc).</p>;
      return (
        <Table
          dataSource={parsed}
          rowKey="ruleId"
          size="small"
          pagination={false}
          columns={[
            {
              title: 'Loại',
              dataIndex: 'type',
              key: 'type',
              render: (t: any) => {
                const config = RULE_TYPE_MAP[t as PricingRuleType];
                return <Tag color={config?.color}>{config?.text || t}</Tag>;
              }
            },
            {
              title: 'Nhãn',
              dataIndex: 'label',
              key: 'label',
              render: (l: any) => l ? <Tag color="cyan">{LABEL_TEXT_MAP[l] || l}</Tag> : '-'
            },
            {
              title: 'Hệ số',
              dataIndex: 'multiplier',
              key: 'multiplier',
              render: (m: any) => m ? `x${m}` : '-'
            },
            {
              title: 'Lý do áp dụng',
              dataIndex: 'reason',
              key: 'reason'
            }
          ]}
        />
      );
    } catch {
      return <pre>{json}</pre>;
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      {/* Filters */}
      <div className={panelClass} style={{ padding: '16px 20px', marginBottom: 20, borderRadius: 12 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Trạm sạc</div>
            <Select
              allowClear
              showSearch
              optionFilterProp="children"
              placeholder="Chọn trạm sạc"
              style={{ width: '100%' }}
              value={stationId}
              onChange={setStationId}
            >
              {stations.map(st => (
                <Select.Option key={st.id} value={st.id}>{st.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Trụ sạc</div>
            <Select
              allowClear
              showSearch
              optionFilterProp="children"
              placeholder="Chọn trụ sạc"
              style={{ width: '100%' }}
              value={chargerId}
              onChange={setChargerId}
              disabled={!stationId}
            >
              {chargers
                .filter(c => !stationId || c.stationId === stationId)
                .map(ch => (
                  <Select.Option key={ch.id} value={ch.id}>{ch.displayName} ({ch.chargerCode})</Select.Option>
                ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Mã người dùng (User ID)</div>
            <Input
              allowClear
              placeholder="Nhập mã user cần tra cứu"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Khoảng thời gian</div>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={setDateRange}
            />
          </Col>
        </Row>
      </div>

      <Table
        dataSource={logs}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      <Modal
        title={<div style={{ fontWeight: 800, fontSize: 16 }}>Bản ghi chi tiết tính toán giá</div>}
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={null}
        width={720}
        centered
      >
        {selectedLog && (
          <div style={{ marginTop: 16 }}>
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              <Col span={12}>
                <Statistic title="Giá cơ bản" value={selectedLog.basePricePerKwh} suffix="VND" />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Giá áp dụng cuối cùng"
                  value={selectedLog.finalPricePerKwh}
                  suffix="VND"
                  valueStyle={{ color: '#2563EB', fontWeight: 800 }}
                />
              </Col>
            </Row>

            <Collapse defaultActiveKey={['rules']}>
              <Collapse.Panel header="Quy tắc đã đối khớp và áp dụng" key="rules">
                {renderAppliedRulesList(selectedLog.appliedRulesJson)}
              </Collapse.Panel>
              <Collapse.Panel header="Thông số hệ thống lúc tính toán" key="system">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
                  <div>ID bản ghi:</div>
                  <div style={{ fontFamily: 'monospace' }}>{selectedLog.id}</div>
                  <div>Mã người dùng:</div>
                  <div style={{ fontFamily: 'monospace' }}>{selectedLog.userId}</div>
                  <div>Mật độ trạm sạc lúc đó:</div>
                  <div style={{ fontWeight: 700 }}>{selectedLog.occupancyRate}% bận</div>
                  <div>Hệ số Giờ:</div>
                  <div>x{selectedLog.timeMultiplier}</div>
                  <div>Hệ số Mật độ:</div>
                  <div>x{selectedLog.occupancyMultiplier}</div>
                  <div>Hệ số Ngày lễ:</div>
                  <div>x{selectedLog.holidayMultiplier}</div>
                  <div>Phiên sạc liên quan:</div>
                  <div style={{ fontFamily: 'monospace' }}>{selectedLog.sessionId || 'N/A'}</div>
                </div>
              </Collapse.Panel>
            </Collapse>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ============================================================================
// TAB 4: SIMULATION PREVIEW TAB
// ============================================================================
interface PreviewTabProps {
  stations: Station[];
  chargers: Charger[];
  isDarkMode: boolean;
  cardClass: string;
}

function PreviewTabTab({ stations, chargers, isDarkMode, cardClass }: PreviewTabProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewResult, setPreviewResult] = useState<PricePreviewResult | null>(null);

  // Watch station in preview form to filter chargers
  const stationId = Form.useWatch('stationId', form);

  const handleSimulate = async (values: any) => {
    try {
      setLoading(true);
      const payload = {
        chargerId: values.chargerId,
        stationId: values.stationId,
        at: values.at ? dayjs(values.at).toISOString() : null,
        userId: values.userId || null,
      };

      const res = await previewPricing(payload);
      if (res.success && res.data) {
        setPreviewResult(res.data);
        message.success('Mô phỏng tính toán thành công!');
      } else {
        message.error(res.message || 'Mô phỏng thất bại');
      }
    } catch (err: any) {
      message.error(err?.message || 'Có lỗi khi chạy mô phỏng');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <Row gutter={24}>
        {/* Simulator Form panel */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PlayCircleOutlined style={{ color: '#2563EB' }} />
                <span>Tham số Mô Phỏng</span>
              </div>
            }
            className={cardClass}
            style={{ borderRadius: 12 }}
          >
            <Form form={form} layout="vertical" onFinish={handleSimulate}>
              <Form.Item name="stationId" label="1. Chọn trạm sạc">
                <Select placeholder="Chọn trạm sạc" showSearch optionFilterProp="children">
                  {stations.map(st => (
                    <Select.Option key={st.id} value={st.id}>{st.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="chargerId" label="2. Chọn trụ sạc" rules={[{ required: true, message: 'Vui lòng chọn trụ sạc' }]}>
                <Select placeholder="Chọn trụ sạc" showSearch optionFilterProp="children" disabled={!stationId}>
                  {chargers
                    .filter(c => c.stationId === stationId)
                    .map(ch => (
                      <Select.Option key={ch.id} value={ch.id}>{ch.displayName} ({ch.chargerCode})</Select.Option>
                    ))}
                </Select>
              </Form.Item>

              <Form.Item name="at" label="3. Thời điểm đánh giá (mặc định hiện tại)">
                <DatePicker showTime format="DD/MM/YYYY HH:mm:ss" style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item name="userId" label="4. Mã người dùng (tùy chọn)">
                <Input placeholder="Nhập UUID người dùng" />
              </Form.Item>

              <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading} block size="large">
                Bắt đầu kiểm tra giá
              </Button>
            </Form>
          </Card>
        </Col>

        {/* Dashboard Results panel */}
        <Col xs={24} lg={16}>
          {previewResult ? (
            <Card
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircleOutlined style={{ color: '#10B981' }} />
                    <span>Kết Quả Đánh Giá Công Thức Giá</span>
                  </div>
                  {previewResult.priceLabel && (
                    <Tag color="red" style={{ fontSize: 13, padding: '2px 10px', fontWeight: 'bold' }}>
                      {LABEL_TEXT_MAP[previewResult.priceLabel] || previewResult.priceLabel}
                    </Tag>
                  )}
                </div>
              }
              className={cardClass}
              style={{ borderRadius: 12 }}
            >
              {/* Giant Price displays */}
              <Row gutter={16} align="middle" style={{ marginBottom: 24, textAlign: 'center' }}>
                <Col span={10}>
                  <Card style={{ background: isDarkMode ? '#222' : '#F8FAFC', border: 'none' }}>
                    <Statistic title="Giá gốc cơ sở" value={previewResult.basePricePerKwh} suffix="VND" />
                  </Card>
                </Col>
                <Col span={4}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#94A3B8' }}>➡️</div>
                </Col>
                <Col span={10}>
                  <Card style={{ background: isDarkMode ? 'rgba(37, 99, 235, 0.1)' : '#EFF6FF', border: '1px solid rgba(37, 99, 235, 0.2)' }}>
                    <Statistic
                      title="Giá tính toán cuối cùng"
                      value={previewResult.finalPricePerKwh}
                      suffix="VND"
                      valueStyle={{ color: '#2563EB', fontWeight: 900, fontSize: 24 }}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Mathematical formula visualization */}
              <div style={{ padding: 16, background: isDarkMode ? '#1e1e24' : '#F1F5F9', borderRadius: 8, marginBottom: 20 }}>
                <div style={{ fontSize: 13, textTransform: 'uppercase', color: '#64748B', fontWeight: 700, marginBottom: 8 }}>
                  Mô phỏng công thức tính giá
                </div>
                {Math.abs(previewResult.finalPricePerKwh - (previewResult.basePricePerKwh * (previewResult.timeMultiplier || 1) * (previewResult.occupancyMultiplier || 1) * (previewResult.holidayMultiplier || 1))) <= 1 ? (
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'monospace' }}>
                    {previewResult.basePricePerKwh?.toLocaleString()} VND * {Number(previewResult.timeMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} (Giờ) * {Number(previewResult.occupancyMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} (Mật độ) * {Number(previewResult.holidayMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} (Ngày lễ) = <span style={{ color: '#2563EB' }}>{previewResult.finalPricePerKwh?.toLocaleString()} VND/kWh</span>
                  </div>
                ) : (
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'monospace' }}>
                    Giá cơ sở: {previewResult.basePricePerKwh?.toLocaleString()} VND ➡️ <span style={{ color: '#2563EB' }}>Giá áp dụng: {previewResult.finalPricePerKwh?.toLocaleString()} VND/kWh</span>
                    <div style={{ fontSize: 13, color: '#FF7A45', marginTop: 4, fontWeight: 'normal' }}>
                      * Áp dụng giá cố định ghi đè (Quy tắc áp dụng giá cố định cụ thể thay vì nhân hệ số)
                    </div>
                  </div>
                )}
              </div>

              {/* Multiplier Details */}
              <Row gutter={16} style={{ marginBottom: 20 }}>
                <Col span={8}>
                  <Card size="small" bordered style={{ textAlign: 'center' }}>
                    <div style={{ color: '#64748B', fontSize: 12 }}>Hệ số giờ</div>
                    <div style={{ fontSize: 18, fontWeight: 800, margin: '4px 0' }}>x{Number(previewResult.timeMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" bordered style={{ textAlign: 'center' }}>
                    <div style={{ color: '#64748B', fontSize: 12 }}>Hệ số mật độ</div>
                    <div style={{ fontSize: 18, fontWeight: 800, margin: '4px 0' }}>x{Number(previewResult.occupancyMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8' }}>Trạm bận: {Number(previewResult.occupancyRate || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 1 })}%</div>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" bordered style={{ textAlign: 'center' }}>
                    <div style={{ color: '#64748B', fontSize: 12 }}>Hệ số ngày lễ</div>
                    <div style={{ fontSize: 18, fontWeight: 800, margin: '4px 0' }}>x{Number(previewResult.holidayMultiplier || 1).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
                  </Card>
                </Col>
              </Row>

              {/* Message Alert */}
              {previewResult.message && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 20, padding: 12, borderLeft: '4px solid #3B82F6', background: isDarkMode ? '#222' : '#EFF6FF' }}>
                  <InfoCircleOutlined style={{ color: '#3B82F6' }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{previewResult.message}</span>
                </div>
              )}

              {/* Active Rules match list */}
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Các quy tắc áp dụng</div>
              <Table
                dataSource={previewResult.appliedRules || []}
                rowKey="ruleId"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: 'Loại quy tắc',
                    dataIndex: 'type',
                    key: 'type',
                    render: (t: any) => {
                      const config = RULE_TYPE_MAP[t as PricingRuleType];
                      return <Tag color={config?.color}>{config?.text || t}</Tag>;
                    }
                  },
                  {
                    title: 'Hệ số / Giá cố định',
                    key: 'ruleEffect',
                    render: (_: any, record: any) => {
                      if (record.fixedPricePerKwh) {
                        return <Tag color="purple">Ghi đè: {record.fixedPricePerKwh.toLocaleString()} VND</Tag>;
                      }
                      return record.multiplier ? `x${record.multiplier}` : '-';
                    }
                  },
                  {
                    title: 'Lý do áp dụng',
                    dataIndex: 'reason',
                    key: 'reason'
                  }
                ]}
              />
            </Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px 0', border: '2px dashed #CBD5E1', borderRadius: 12 }}>
              <PlayCircleOutlined style={{ fontSize: 48, color: '#94A3B8', marginBottom: 12 }} />
              <div style={{ fontSize: 15, fontWeight: 700, color: '#64748B' }}>Chưa có dữ liệu kiểm tra</div>
              <div style={{ fontSize: 13, color: '#94A3B8' }}>Chọn Trạm sạc và Trụ sạc ở khung bên trái để tiến hành giả lập đánh giá giá.</div>
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
}
