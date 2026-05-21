import callApi from '@/apis/handleApi';
import { API_ROUTES } from '@/constants/api-routes';
import type {
    MembershipTier,
    UserMembership,
    PointTransaction,
    VoucherTemplate,
    UserVoucher,
    VoucherExchangeOption,
    VoucherRedemption,
    LoyaltyQueryParams,
    PaginatedResponse,
    VoucherCampaign,
    CreateUserVoucherCampaignPayload
} from '../types/loyalty';

// ==========================================
// MEMBERSHIP TIERS
// ==========================================
export const getMembershipTiers = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.MEMBERSHIP_TIERS.GET_ALL;
    return await callApi<MembershipTier[]>(URL, params, 'get');
};

export const getMembershipTierById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.MEMBERSHIP_TIERS.DETAILS(id);
    return await callApi<MembershipTier>(URL, null, 'get');
};

export const createMembershipTier = async (data: Partial<MembershipTier>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.MEMBERSHIP_TIERS.CREATE;
    return await callApi<MembershipTier>(URL, data, 'post');
};

export const updateMembershipTier = async (id: string, data: Partial<MembershipTier>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.MEMBERSHIP_TIERS.UPDATE(id);
    return await callApi<MembershipTier>(URL, data, 'put');
};

export const deleteMembershipTier = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.MEMBERSHIP_TIERS.DELETE(id);
    return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// USER MEMBERSHIPS
// ==========================================
export const getUserMemberships = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_MEMBERSHIPS.GET_ALL;
    return await callApi<PaginatedResponse<UserMembership>>(URL, params, 'get');
};

export const createUserMembership = async (data: Partial<UserMembership>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_MEMBERSHIPS.CREATE;
    return await callApi<UserMembership>(URL, data, 'post');
};

export const updateUserMembership = async (id: string, data: Partial<UserMembership>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_MEMBERSHIPS.UPDATE(id);
    return await callApi<UserMembership>(URL, data, 'put');
};

export const deleteUserMembership = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_MEMBERSHIPS.DELETE(id);
    return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// POINTS ADJUSTMENT & TRANSACTIONS
// ==========================================
export const adjustPoints = async (data: { userId: string; points: number; description: string }) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.POINTS.ADJUST;
    return await callApi<PointTransaction>(URL, data, 'post');
};

export const getPointTransactions = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.POINTS.TRANSACTIONS;
    return await callApi<PaginatedResponse<PointTransaction>>(URL, params, 'get');
};

// ==========================================
// VOUCHER TEMPLATES
// ==========================================
export const getVoucherTemplates = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_TEMPLATES.GET_ALL;
    return await callApi<PaginatedResponse<VoucherTemplate>>(URL, params, 'get');
};

export const getVoucherTemplateById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_TEMPLATES.DETAILS(id);
    return await callApi<VoucherTemplate>(URL, null, 'get');
};

export const createVoucherTemplate = async (data: Partial<VoucherTemplate>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_TEMPLATES.CREATE;
    return await callApi<VoucherTemplate>(URL, data, 'post');
};

export const updateVoucherTemplate = async (id: string, data: Partial<VoucherTemplate>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_TEMPLATES.UPDATE(id);
    return await callApi<VoucherTemplate>(URL, data, 'put');
};

export const deleteVoucherTemplate = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_TEMPLATES.DELETE(id);
    return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// USER VOUCHERS
// ==========================================
export const getUserVouchers = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_VOUCHERS.GET_ALL;
    return await callApi<PaginatedResponse<UserVoucher>>(URL, params, 'get');
};

export const getUserVoucherById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_VOUCHERS.DETAILS(id);
    return await callApi<UserVoucher>(URL, null, 'get');
};

export const createUserVoucher = async (data: CreateUserVoucherCampaignPayload) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_VOUCHERS.CREATE;
    // backend returns a campaign response wrapper or a list of vouchers.
    // The endpoint POST /api/v1/admin/user-vouchers returns the campaign distribution response, let's type it as any for flexibility.
    return await callApi<any>(URL, data, 'post');
};

export const updateUserVoucher = async (id: string, data: Partial<UserVoucher>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_VOUCHERS.UPDATE(id);
    return await callApi<UserVoucher>(URL, data, 'put');
};

export const deleteUserVoucher = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.USER_VOUCHERS.DELETE(id);
    return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// VOUCHER EXCHANGE OPTIONS
// ==========================================
export const getVoucherExchangeOptions = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_EXCHANGE_OPTIONS.GET_ALL;
    return await callApi<PaginatedResponse<VoucherExchangeOption>>(URL, params, 'get');
};

export const getVoucherExchangeOptionById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_EXCHANGE_OPTIONS.DETAILS(id);
    return await callApi<VoucherExchangeOption>(URL, null, 'get');
};

export const createVoucherExchangeOption = async (data: Partial<VoucherExchangeOption>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_EXCHANGE_OPTIONS.CREATE;
    return await callApi<VoucherExchangeOption>(URL, data, 'post');
};

export const updateVoucherExchangeOption = async (id: string, data: Partial<VoucherExchangeOption>) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_EXCHANGE_OPTIONS.UPDATE(id);
    return await callApi<VoucherExchangeOption>(URL, data, 'put');
};

export const deleteVoucherExchangeOption = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_EXCHANGE_OPTIONS.DELETE(id);
    return await callApi<null>(URL, null, 'delete');
};

// ==========================================
// VOUCHER REDEMPTIONS
// ==========================================
export const getVoucherRedemptions = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_REDEMPTIONS.GET_ALL;
    return await callApi<PaginatedResponse<VoucherRedemption>>(URL, params, 'get');
};

// ==========================================
// VOUCHER CAMPAIGNS
// ==========================================
export const getVoucherCampaigns = async (params?: LoyaltyQueryParams) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_CAMPAIGNS.GET_ALL;
    return await callApi<PaginatedResponse<VoucherCampaign>>(URL, params, 'get');
};

export const getVoucherCampaignById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_CAMPAIGNS.DETAILS(id);
    return await callApi<VoucherCampaign>(URL, null, 'get');
};

export const cancelVoucherCampaign = async (id: string) => {
    const URL = API_ROUTES.ADMIN.LOYALTY.VOUCHER_CAMPAIGNS.CANCEL(id);
    return await callApi<any>(URL, null, 'post');
};
