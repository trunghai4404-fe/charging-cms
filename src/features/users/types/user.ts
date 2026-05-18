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
    isVerified: boolean;
    isActive: boolean;
    roles: UserRole[];
    createdAt: string;
    updatedAt?: string;
    lastLoginAt?: string;
    vehicleModelId?: string;
    vehicleModelName?: string;
}

export interface UpdateUserStatusRequest {
    isActive: boolean;
}

export interface UpdateUserRolesRequest {
    roles: UserRole[];
}


