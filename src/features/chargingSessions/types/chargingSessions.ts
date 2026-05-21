export const CHARGING_SESSION_STATUS_MAP = {
    CREATED: { text: 'Đã tạo', color: 'blue' },
    RUNNING: { text: 'Đang sạc', color: 'green' },
    PAUSED: { text: 'Tạm dừng', color: 'orange' },
    STOPPED: { text: 'Đã dừng', color: 'red' },
    BILLED: { text: 'Chờ thanh toán', color: 'purple' },
    COMPLETE: { text: 'Hoàn thành', color: 'green' },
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
    COMPLETE: 0,
    FAILED: 0,
    CANCELLED: 0,
};

// User nested object
export interface SessionUser {
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    isVerified: boolean;
    isActive: boolean;
    lastLoginAt: string;
    vehicleModelId: string;
    roles: string[];
}

// Station nested object
export interface SessionStation {
    stationId: string;
    stationName: string;
    stationAddress: string;
    lat: number;
    lng: number;
    status: string;
    createdAt: string;
    updatedAt: string;
}

// Charger nested object with station
export interface SessionCharger {
    chargerId: string;
    stationId: string;
    chargerCode: string;
    displayName: string;
    status: string;
    maxPowerW: number;
    pricePerKwh: number;
    lastSeenAt: string;
    createdAt: string;
    updatedAt: string;
    station: SessionStation;
}

// Invoice nested object
export interface SessionInvoice {
    invoiceId: string;
    amount: number;
    currency: string;
    status: string;
    paidAt: string;
    createdAt: string;
    updatedAt: string;
}

// Payment nested object
export interface SessionPayment {
    transactionId: string;
    paymentMethod: string;
    paymentStatus: string;
    paymentType: string;
    amount: number;
    currency: string;
    providerTransactionId: string;
    referenceId: string;
    transactionDate: string;
    transactionUpdatedAt: string;
    description: string;
}

// Booking nested object
export interface SessionBooking {
    bookingId: string;
    bookingCode: string;
    status: string;
    startTime: string;
    expiryTime: string;
    bookingFee: number;
    distanceKm: number;
    createdAt: string;
    updatedAt: string;
}

// Main session detail response
export interface SessionDetail {
    id: string;
    state: ChargingSessionStatus;
    startAt: string;
    endAt: string;
    duration: string;
    energyKwh: number;
    cost: number;
    targetAmount: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
    user: SessionUser;
    charger: SessionCharger;
    invoice: SessionInvoice | null;
    payment: SessionPayment | null;
    booking: SessionBooking | null;
}

// Keep ActiveSession for list view (backward compatible)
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
