export const CHARGER_STATUS_MAP = {
    AVAILABLE: { text: 'Đang hoạt động', color: 'success', bgColor: '#f6ffed', textColor: '#389e0d', countColor: '#389e0d' },
    OCCUPIED: { text: 'Đang sạc', color: 'processing', bgColor: '#e6f4ff', textColor: '#0958d9', countColor: '#0958d9' },
    OFFLINE: { text: 'Không hoạt động', color: 'error', bgColor: '#fff1f0', textColor: '#cf1322', countColor: '#cf1322' },
    FAULT: { text: 'Lỗi', color: 'error', bgColor: '#fff1f0', textColor: '#cf1322', countColor: '#cf1322' },
    MAINTENANCE: { text: 'Bảo trì', color: 'warning', bgColor: '#fffbe6', textColor: '#d48806', countColor: '#d48806' },
    RESERVED: { text: 'Đã đặt trước', color: 'orange', bgColor: '#fff7e6', textColor: '#d4380d', countColor: '#d4380d' }
} as const;

export type ChargerStatus = keyof typeof CHARGER_STATUS_MAP;

export interface Charger {
    id: string,
    stationId: string,
    chargerCode: string,
    displayName: string,
    status: ChargerStatus,
    maxPowerW: number,
    pricePerKwh: number,
    lastSeenAt: string | null,
    createdAt: string,
    updatedAt: string
}

export interface ChargerListParams {
    search?: string;
    stationId?: string;
    status?: ChargerStatus;
    page?: number;
    pageSize?: number;
}

export interface ChargerPayload {
    stationId: string,
    chargerCode: string,
    displayName: string,
    maxPowerW: number,
    pricePerKwh: number
}

export interface UpdateStatusCharger {
    status: ChargerStatus
}