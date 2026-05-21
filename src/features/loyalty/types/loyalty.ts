export type PointTransactionType = 'EARN' | 'REDEEM' | 'REFUND_DEDUCT' | 'EXPIRE' | 'ADJUST';
export type VoucherDiscountType = 'FIXED_AMOUNT' | 'PERCENTAGE';
export type VoucherApplicableType = 'CHARGING_INVOICE' | 'BOOKING' | 'TOPUP';
export type UserVoucherStatus = 'AVAILABLE' | 'USED' | 'EXPIRED' | 'CANCELLED';
export type VoucherIssuedFrom = 'ADMIN_CAMPAIGN' | 'POINT_REDEEM' | 'MEMBERSHIP_REWARD' | 'SYSTEM_EVENT';
export type VoucherRedemptionStatus = 'SUCCESS' | 'FAILED' | 'CANCELLED';

export interface MembershipTier {
    id: string;
    code: string;
    name: string;
    level: number;
    minLifetimePoints: number;
    pointMultiplier: number;
    chargingDiscountPercent: number;
    bookingDiscountPercent: number;
    priorityBooking: boolean;
    benefitDescription: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string | null;
}

export interface UserMembership {
    id: string;
    userId: string;
    userEmail?: string;
    userFullName?: string;
    tierId?: string;
    tier?: MembershipTier;
    currentPoints: number;
    lifetimePoints: number;
    redeemedPoints: number;
    expiredPoints: number;
    lastEarnedPointsAt: string | null;
    tierAchievedAt: string | null;
    createdAt: string;
    updatedAt: string | null;
}

export interface PointTransaction {
    id: string;
    userId: string;
    userEmail?: string;
    userFullName?: string;
    membershipId: string;
    type: PointTransactionType;
    points: number;
    balanceAfter: number;
    sourceType: string;
    sourceId: string | null;
    description: string;
    expiredAt: string | null;
    createdAt: string;
}

export interface VoucherTemplate {
    id: string;
    code: string;
    name: string;
    description: string;
    discountType: VoucherDiscountType;
    discountValue: number;
    maxDiscountAmount: number | null;
    minInvoiceAmount: number;
    applicableType: VoucherApplicableType;
    usageLimit: number | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string | null;
}

export interface UserVoucher {
    id: string;
    userId: string;
    userFullName?: string;
    userEmail?: string;
    voucherTemplateId: string;
    campaignId?: string | null;
    templateCode?: string;
    templateName?: string;
    voucherCode: string;
    status: UserVoucherStatus;
    issuedFrom: VoucherIssuedFrom;
    discountType?: VoucherDiscountType;
    discountValue?: number;
    maxDiscountAmount?: number | null;
    minInvoiceAmount?: number;
    applicableType?: VoucherApplicableType;
    expiredAt: string | null;
    usedAt: string | null;
    invoiceId: string | null;
    createdAt: string;
}

export interface VoucherExchangeOption {
    id: string;
    voucherTemplateId: string;
    voucherTemplateCode?: string;
    voucherTemplateName?: string;
    name: string;
    pointsRequired: number;
    quantityLimit: number | null;
    redeemedCount: number;
    requiredTierId: string | null;
    requiredTierCode?: string | null;
    validDays: number;
    isActive: boolean;
    startAt: string | null;
    endAt: string | null;
    createdAt: string;
}

export interface VoucherRedemption {
    id: string;
    userId: string;
    userFullName?: string;
    userEmail?: string;
    exchangeOptionId: string;
    exchangeOptionName?: string;
    userVoucherId: string;
    userVoucherCode?: string;
    pointsUsed: number;
    status: VoucherRedemptionStatus;
    redeemedAt: string;
}

// Queries
export interface LoyaltyQueryParams {
    page?: number;
    pageSize?: number;
    search?: string;
    isActive?: boolean;
    userId?: string;
    status?: string;
    type?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}

export type VoucherCampaignAudienceType = 'ONE_USER' | 'SELECTED_USERS' | 'ALL_USERS' | 'TIER_CODES' | 'MIN_TIER_LEVEL';
export type VoucherCampaignStatus = 'COMPLETED' | 'CANCELLED';

export interface VoucherCampaign {
    id: string;
    voucherTemplateId: string;
    voucherTemplateCode?: string;
    voucherTemplateName?: string;
    name: string;
    audienceType: VoucherCampaignAudienceType;
    audienceConfigJson: string;
    sharedVoucherCode: string | null;
    useSharedCode: boolean;
    issuedFrom: VoucherIssuedFrom;
    expiredAt: string | null;
    totalTargetUsers: number;
    issuedCount: number;
    skippedCount: number;
    status: VoucherCampaignStatus;
    createdByUserId: string;
    createdAt: string;
    updatedAt: string | null;
}

export interface CreateUserVoucherCampaignPayload {
    voucherTemplateId: string;
    audienceType: VoucherCampaignAudienceType;
    campaignName: string;
    voucherCode?: string | null;
    issuedFrom: VoucherIssuedFrom;
    validDays?: number | null;
    expiredAt?: string | null;
    useSharedCode?: boolean;
    userId?: string | null;
    userIds?: string[] | null;
    tierCodes?: string[] | null;
    minTierLevel?: number | null;
}
