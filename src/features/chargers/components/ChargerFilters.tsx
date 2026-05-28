import { CHARGER_STATUS_MAP, type ChargerStatus } from '@/features/chargers/types/chargers';
import { Input, Select } from 'antd';

interface Props {
    search: string;
    status: ChargerStatus | undefined;
    selectStation: string;
    stations: {label: string, value: string}[];
    onSearchChange: (v: string) => void;
    onStatusChange: (v: ChargerStatus | undefined) => void;
    onStationChange: (v: string) => void;
}

const ChargerFilters = ({ search, status, selectStation, stations, onSearchChange, onStatusChange, onStationChange }: Props) => {

    return (
        <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '16px',
        }}>
            <Input.Search
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm kiếm theo tên hoặc địa chỉ trạm sạc"
                style={{
                    maxWidth: "600px"
                }}


            />
            <Select
                placeholder="Chọn trạm sạc"
                value={selectStation || undefined}
                onChange={onStationChange}
                options={stations}
                allowClear
                style={{ minWidth: 200 }}
                showSearch
                filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
            />
            <Select
                placeholder="Trạng thái"
                value={status || undefined}
                onChange={(value: ChargerStatus | undefined) => onStatusChange(value)}
                options={Object.entries(CHARGER_STATUS_MAP).map(([key, value]) => ({ label: value.text, value: key }))}
                style={{ minWidth: 150 }}
                allowClear
            />
        </div>
    )
}

export default ChargerFilters