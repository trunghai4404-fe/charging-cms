export interface InvoiceListResponse {
    page: number;
    pageSize: number;
    total: number;
    items: InvoiceItem[];
}

export interface InvoiceItem {
    id: string;
    sessionId: string;
    user: UserInvoice;
    amount: number;
    currency: string;
    status: string;
    paidAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserInvoice {
    id: string;
    phone: string;
    email: string;
    fullName: string;
    isVerified: boolean;
    isActive: boolean;
    roles: string[];
    vehicleModelId: string | null;
    vehicleModelName: string | null;
}

export interface InvoiceParams {
    userId?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
}

export interface InvoiceDetailResponse {
    invoiceId: string,
    invoiceNumber: string,
    totalAmount: number,
    currency: string,
    invoiceStatus: string,
    paidAt: string,
    invoiceCreatedAt: string,
    invoiceUpdatedAt: string,
    user: {
        userId: string,
        fullName: string,
        email: string,
        phone: string,
        isVerified: boolean,
        isActive: boolean,
        lastLoginAt: string,
        vehicleModelId: string
    },
    chargingSession: {
        sessionId: string,
        userId: string,
        state: string,
        startAt: string,
        endAt: string,
        energyKwh: number,
        sessionCost: number,
        currency: string,
        targetAmount: number,
        duration: string,
        sessionCreatedAt: string,
        sessionUpdatedAt: string,
        chargerId: string,
        chargerCode: string,
        chargerDisplayName: string,
        chargerStatus: string,
        chargerMaxPowerW: number,
        chargerPricePerKwh: number,
        chargerLastSeenAt: string,
        station: {
            stationId: string,
            stationName: string,
            stationAddress: string,
            lat: number,
            lng: number,
            stationStatus: string,
            stationCreatedAt: string,
            stationUpdatedAt: string
        }
    },
    payment: {
        transactionId: string,
        paymentMethod: string,
        paymentStatus: string,
        paymentType: string,
        amount: number,
        currency: string,
        providerTransactionId: string,
        referenceId: string,
        transactionDate: string,
        transactionUpdatedAt: string,
        description: string
    },
    booking: {
        bookingId: string,
        bookingCode: string,
        bookingStatus: string,
        startTime: string,
        expiryTime: string,
        bookingFee: number,
        bookingCreatedAt: string,
        bookingUpdatedAt: string
    }
}

export interface CustomerInvoice {
    id: string;
    phone: string;
    email: string | null;
    fullName: string;
    isVerified: boolean;
    isActive: boolean;
    roles: string[];
    createdAt: string;
    updatedAt: string;
}

export interface PaymentMethodInvoice {
    id: string;
    userId: string;
    type: string;
    provider: string;
    providerId: string | null;
    providerPaymentMethodId: string | null;
    lastFourDigits: string | null;
    brand: string | null;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}