import { type Status } from '@/features/stations/types/station';
import { Input, Segmented } from 'antd';
import { SearchOutlined, CheckCircleOutlined, CloseCircleOutlined, AppstoreOutlined } from '@ant-design/icons';

interface Props {
    search: string;
    status: Status | 'ALL';
    onSearchChange: (v: string) => void;
    onStatusChange: (v: Status | 'ALL') => void;
}

const Filters = ({ search, status, onSearchChange, onStatusChange }: Props) => {
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '20px',
            flexWrap: 'wrap',
        }}>
            <Input
                placeholder="Tìm kiếm theo tên hoặc địa chỉ trạm sạc..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                prefix={<SearchOutlined style={{ color: '#bfbfbf', marginRight: '6px' }} />}
                allowClear
                style={{
                    maxWidth: '450px',
                    height: '40px',
                    borderRadius: '10px',
                }}
            />
            <Segmented
                value={status}
                onChange={(value) => onStatusChange(value as Status | 'ALL')}
                options={[
                    {
                        label: 'Tất cả',
                        value: 'ALL',
                        icon: <AppstoreOutlined />
                    },
                    {
                        label: 'Đang hoạt động',
                        value: 'ACTIVE',
                        icon: <CheckCircleOutlined style={{ color: '#10B981' }} />
                    },
                    {
                        label: 'Ngừng hoạt động',
                        value: 'INACTIVE',
                        icon: <CloseCircleOutlined style={{ color: '#EF4444' }} />
                    },
                ]}
                style={{
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: '10px',
                    padding: '2px 4px',
                }}
            />
        </div>
    )
}

export default Filters