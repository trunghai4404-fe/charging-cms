import { CHARGER_STATUS_MAP, type ChargerStatus } from '@/features/chargers/types/chargers';
import { Input, Select } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

interface Props {
    search: string;
    status: ChargerStatus | undefined;
    selectStation: string;
    stations: { label: string; value: string }[];
    onSearchChange: (v: string) => void;
    onStatusChange: (v: ChargerStatus | undefined) => void;
    onStationChange: (v: string) => void;
}

const ChargerFilters = ({ 
    search, 
    status, 
    selectStation, 
    stations, 
    onSearchChange, 
    onStatusChange, 
    onStationChange 
}: Props) => {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '20px',
            flexWrap: 'wrap',
        }}>
            <Input
                placeholder="Tìm kiếm theo mã hoặc tên thiết bị sạc..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                prefix={<SearchOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                allowClear
                style={{
                    flex: '1 1 300px',
                    maxWidth: '450px',
                    height: '40px',
                    borderRadius: '10px',
                }}
            />
            <Select
                placeholder="Chọn trạm sạc"
                value={selectStation || undefined}
                onChange={onStationChange}
                options={stations}
                allowClear
                showSearch
                style={{ 
                    flex: '1 1 200px',
                    maxWidth: '300px',
                    height: '40px',
                }}
                filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
            />
            <Select
                placeholder="Trạng thái"
                value={status || undefined}
                onChange={(value: ChargerStatus | undefined) => onStatusChange(value)}
                options={Object.entries(CHARGER_STATUS_MAP).map(([key, value]) => ({ label: value.text, value: key }))}
                allowClear
                style={{ 
                    flex: '1 1 180px',
                    maxWidth: '220px',
                    height: '40px',
                }}
            />
        </div>
    );
};

export default ChargerFilters;