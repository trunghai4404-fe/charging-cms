export const CHARGING_SESSION_STATUS_MAP = {
    CREATED: { text: 'Đã tạo', color: 'blue' },
    RUNNING: { text: 'Đang sạc', color: 'green' },
    PAUSED: { text: 'Tạm dừng', color: 'orange' },
    STOPPED: { text: 'Đã dừng', color: 'red' },
    BILLED: { text: 'Chờ thanh toán', color: 'purple' },
    COMPLETED: { text: 'Hoàn thành', color: 'green' },
    FAILED: { text: 'Lỗi', color: 'red' },
    CANCELLED: { text: 'Đã hủy', color: 'gray' },
} as const;

export type ChargingSessionStatus = keyof typeof CHARGING_SESSION_STATUS_MAP;

export type SessionStats = Record<ChargingSessionStatus, number>;

export const INITIAL_SESSION_STATS: SessionStats = {
    CREATED: 0,
    RUNNING: 0,
    PAUSED: 0,
    STOPPED: 0,
    BILLED: 0,
    COMPLETED: 0,
    FAILED: 0,
    CANCELLED: 0,
};

export interface ActiveSession {
    id: string;
    chargerId: string;
    displayName: string;
    state: ChargingSessionStatus;
    startAt: string;
    endAt: string;
    energyKwh: number;
    cost: number;
    createdAt: string;
    updatedAt: string;
}

export interface SessionDetail {
    id: string;
    userId: string;
    chargerId: string;
    displayName: string;
    state: ChargingSessionStatus;
    startAt: string;
    endAt: string;
    energyKwh: number;
    cost: number;
    targetAmount: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
    invoiceId: string;
}

export interface TelemetryData {
    sessionId: string;
    chargerCode: string;
    state: ChargingSessionStatus;
    energyKwh: number;
    energyWhTotal: number | null;
    voltage: number | null;
    current: number | null;
    powerW: number | null;
    cost: number;
    timestamp: string;
}
