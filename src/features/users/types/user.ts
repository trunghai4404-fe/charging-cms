export type UserRole = 'ADMIN' | 'USER' | 'OPERATOR';

export interface UserQueryParams {
    search?: string;
    isActive?: boolean;
    isVerified?: boolean;
    page?: number;
    pageSize?: number;
}

export interface UserListResponse {
    items: UserDetail[];
    total: number;
    page: number;
    pageSize: number;
}

export interface UserDetail {
    id: string;
    phone?: string;
    email?: string;
    fullName: string;
    avatarUrl?: string | null;
    isVerified: boolean;
    isActive: boolean;
    roles: UserRole[];
    lastLoginAt?: string | null;
    vehicleModel?: VehicleModel;
}

export interface VehicleModel {
    id: string;
    brand: string;
    modelName: string;
    batteryCapacityKwh?: number;
    energyConsumptionKwhPerKm?: number;
    imageUrl?: string;
}

export interface UpdateUserStatusRequest {
    isActive: boolean;
}

export interface UpdateUserRolesRequest {
    roles: UserRole[];
}


