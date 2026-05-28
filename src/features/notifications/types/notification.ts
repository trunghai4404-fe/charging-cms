export type NotificationType = 'SYSTEM' | 'PAYMENT' | 'BOOKING' | 'USER' | 'ALERT';

export interface Notification {
    id: string;
    title: string;
    body: string;
    type: NotificationType;
    userId?: string;
    userName?: string;
    userIds?: string[];
    isSent: boolean;
    isRead?: boolean;
    scheduledAt?: string;
    createdAt: string;
    data?: string | null;
    sentAt?: string | null;
    readAt?: string | null;
    sentCount?: number;
    readCount?: number;
    readRatio?: number;
}

export interface NotificationListResponse {
    items: Notification[];
    total: number;
    page: number;
    pageSize: number;
}

export interface CreateNotificationRequest {
    title: string;
    body: string;
    type: NotificationType;
    data?: string | null;
    scheduledAt?: string | null;
    userId?: string | null;
    userIds?: string[] | null;
}

export interface UpdateNotificationRequest {
    title: string;
    body: string;
    type: NotificationType;
    data?: string | null;
    scheduledAt?: string | null;
    userId?: string | null;
    userIds?: string[] | null;
}

export interface NotificationQueryParams {
    page?: number;
    pageSize?: number;
    isSent?: boolean;
    userId?: string;
}
