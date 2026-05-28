import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type {
    UserDetail,
    UserListResponse,
    UserQueryParams,
    UpdateUserStatusRequest,
    UpdateUserRolesRequest,
    UserRole
} from "../types/user";

/**
 * Get list of users with filtering and pagination
 */
export const getUsers = async (params: UserQueryParams) => {
    const URL = API_ROUTES.ADMIN.USERS.GET_ALL;
    return await callApi<UserListResponse>(URL, params, 'get');
};

/**
 * Get user details by ID
 */
export const getUserById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.USERS.DETAILS(id);
    return await callApi<UserDetail>(URL, null, 'get');
};

/**
 * Update user status (active/inactive)
 */
export const updateUserStatus = async (id: string, data: UpdateUserStatusRequest) => {
    const URL = API_ROUTES.ADMIN.USERS.UPDATE_STATUS(id);
    return await callApi<{ success: boolean; message: string }>(URL, data, 'put');
};

/**
 * Get user roles
 */
export const getUserRoles = async (id: string) => {
    const URL = API_ROUTES.ADMIN.USERS.GET_ROLES(id);
    return await callApi<UserRole[]>(URL, null, 'get');
};

/**
 * Update user roles
 */
export const updateUserRoles = async (id: string, data: UpdateUserRolesRequest) => {
    const URL = API_ROUTES.ADMIN.USERS.UPDATE_ROLES(id);
    return await callApi<{ success: boolean; message: string }>(URL, data, 'put');
};

/**
 * Get current admin profile
 */
export const getAdminProfile = async () => {
    const URL = API_ROUTES.ADMIN.USERS.PROFILE;
    return await callApi<UserDetail>(URL, null, 'get');
};

/**
 * Upload current user avatar
 */
export const uploadAvatar = async (file: File) => {
    const URL = API_ROUTES.USERS.UPLOAD_AVATAR;
    const formData = new FormData();
    formData.append('file', file);
    return await callApi<UserDetail>(URL, formData, 'post');
};

/**
 * Delete current user avatar
 */
export const deleteAvatar = async () => {
    const URL = API_ROUTES.USERS.DELETE_AVATAR;
    return await callApi<UserDetail>(URL, null, 'delete');
};

/**
 * Upload vehicle image
 */
export const uploadVehicleImage = async (vehicleId: string, file: File) => {
    const URL = API_ROUTES.VEHICLES.UPLOAD_IMAGE(vehicleId);
    const formData = new FormData();
    formData.append('file', file);
    return await callApi<any>(URL, formData, 'post');
};

/**
 * Delete vehicle image
 */
export const deleteVehicleImage = async (vehicleId: string) => {
    const URL = API_ROUTES.VEHICLES.DELETE_IMAGE(vehicleId);
    return await callApi<any>(URL, null, 'delete');
};

