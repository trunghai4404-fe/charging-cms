import { STATION_STATUS_MAP, type Status } from '@/features/stations/types/station';
import { Input, Select } from 'antd';
import React from 'react'

interface Props {
    search: string;
    status: Status;
    onSearchChange: (v: string) => void;
    onStatusChange: (v: Status) => void;
}

const Filters = ({ search, status, onSearchChange, onStatusChange }: Props) => {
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
                placeholder="Trạng thái"
                value={status}
                onChange={(value: Status) => onStatusChange(value)}
                options={Object.entries(STATION_STATUS_MAP).map(([key, value]) => ({ label: value.text, value: key }))}
            />
        </div>
    )
}

export default Filters