export const STATION_STATUS_MAP = {
    ACTIVE: { text: 'Đang hoạt động', color: 'success' },
    INACTIVE: { text: 'Ngừng hoạt động', color: 'error' },
} as const;

export type Status = keyof typeof STATION_STATUS_MAP;

export interface Station {
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    status: Status;
    totalChargers: number;
    availableChargers: number;
    createdAt: string;
    updatedAt: string;
}

export interface StationPayload {
    name: string;
    address: string;
    lat: number;
    lng: number;
}

export interface StationListParams {
    page: number;
    pageSize: number;
    search: string;
    status?: Status;
}
export interface UpdateStationStatus {
    status: Status;
}

export interface PaginatedResponse<T> {
    page: number;
    pageSize: number;
    total: number;
    items: T[];
}