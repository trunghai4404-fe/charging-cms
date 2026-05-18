export interface InvoiceDetail {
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