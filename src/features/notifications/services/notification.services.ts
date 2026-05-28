import callApi from '@/apis/handleApi';
import { API_ROUTES } from '@/constants/api-routes';
import type {
    NotificationListResponse,
    Notification,
    CreateNotificationRequest,
    UpdateNotificationRequest,
    NotificationQueryParams,
} from '../types/notification';

/**
 * Get list of notifications with filtering and pagination
 */
export const getNotifications = async (params: NotificationQueryParams) => {
    const URL = API_ROUTES.ADMIN.NOTIFICATIONS.GET_ALL;
    return await callApi<NotificationListResponse>(URL, params, 'get');
};

/**
 * Get notification details by ID
 */
export const getNotificationById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.NOTIFICATIONS.DETAILS(id);
    return await callApi<Notification>(URL, null, 'get');
};

/**
 * Create a new notification (with optional scheduling)
 */
export const createNotification = async (data: CreateNotificationRequest) => {
    const URL = API_ROUTES.ADMIN.NOTIFICATIONS.CREATE;
    return await callApi<{ success: boolean; message: string }>(URL, data, 'post');
};

/**
 * Update an existing notification (only for unsent notifications)
 */
export const updateNotification = async (id: string, data: UpdateNotificationRequest) => {
    const URL = API_ROUTES.ADMIN.NOTIFICATIONS.UPDATE(id);
    return await callApi<{ success: boolean; message: string }>(URL, data, 'put');
};

/**
 * Delete a notification (only for unsent notifications)
 */
export const deleteNotification = async (id: string) => {
    const URL = API_ROUTES.ADMIN.NOTIFICATIONS.DELETE(id);
    return await callApi<{ success: boolean; message: string }>(URL, null, 'delete');
};
