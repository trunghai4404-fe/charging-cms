import { ENV } from "./env";

const ENDPOINT_URL = ENV.END_POINT || '';
const API = '/api';
const VERSION = '/v1';
const BASE_URL = `${ENDPOINT_URL}${API}${VERSION}`;

export const API_ROUTES = {
  AUTH: {
    REGISTER: `${BASE_URL}/auth/register`,
    REQUEST_OTP: `${BASE_URL}/auth/request-otp`,
    VERIFY_OTP: `${BASE_URL}/auth/verify-otp`,
    LOGIN: `${BASE_URL}/auth/login`,
    CHANGE_PASSWORD: `${BASE_URL}/auth/change-password`,
    FORGOT_PASSWORD_REQUEST_OTP: `${BASE_URL}/auth/forgot-password/request-otp`,
    FORGOT_PASSWORD_CONFIRM: `${BASE_URL}/auth/forgot-password/confirm`,
  },
  USERS: {
    ME: `${BASE_URL}/users/me`,
    ME_CHARGING_SESSIONS: `${BASE_URL}/users/me/charging-sessions`,
    VERIFY_EMAIL_CHANGE: `${BASE_URL}/users/me/verify-email-change`,
    VERIFY_PHONE_CHANGE: `${BASE_URL}/users/me/verify-phone-change`,
    DEVICES: `${BASE_URL}/users/me/devices`,
    ME_VEHICLE: `${BASE_URL}/users/me/vehicle`,
    UPLOAD_AVATAR: `${BASE_URL}/users/me/avatar`,
    DELETE_AVATAR: `${BASE_URL}/users/me/avatar`,
  },
  WALLETS: {
    ME: `${BASE_URL}/wallets/me`,
    TRANSACTIONS: `${BASE_URL}/wallets/me/transactions`,
    TOPUP: `${BASE_URL}/wallets/me/topup`,
    TOPUP_VNPAY: `${BASE_URL}/wallets/me/topup/vnpay`,
  },
  INVOICES: {
    GET_ALL: `${BASE_URL}/invoices`,
    DETAILS: (id: string) => `${BASE_URL}/invoices/${id}`,
    PAY: (id: string) => `${BASE_URL}/invoices/${id}/pay`,
    PAY_VNPAY: (id: string) => `${BASE_URL}/invoices/${id}/pay-vnpay`,
  },
  PAYMENTS: {
    VNPAY_IPN: `${BASE_URL}/payments/vnpay-ipn`,
    VNPAY_RETURN: `${BASE_URL}/payments/vnpay-return`,
  },
  BOOKINGS: {
    CREATE: `${BASE_URL}/bookings`,
    ME_ACTIVE: `${BASE_URL}/bookings/me/active`,
    CANCEL: (id: string) => `${BASE_URL}/bookings/${id}`,
    SCAN_QR: `${BASE_URL}/bookings/scan-qr`,
  },
  CHARGING_SESSIONS: {
    GET_ALL: `${BASE_URL}/charging-sessions`,
    CREATE: `${BASE_URL}/charging-sessions`,
    DETAILS: (id: string) => `${BASE_URL}/charging-sessions/${id}`,
    START: (id: string) => `${BASE_URL}/charging-sessions/${id}/start`,
    PAUSE: (id: string) => `${BASE_URL}/charging-sessions/${id}/pause`,
    RESUME: (id: string) => `${BASE_URL}/charging-sessions/${id}/resume`,
    STOP: (id: string) => `${BASE_URL}/charging-sessions/${id}/stop`,
    SUMMARY: `${BASE_URL}/charging-sessions/summary`,
  },
  NOTIFICATIONS: {
    GET_ALL: `${BASE_URL}/notifications`,
    UNREAD_COUNT: `${BASE_URL}/notifications/unread-count`,
    READ: (id: string) => `${BASE_URL}/notifications/${id}/read`,
    READ_ALL: `${BASE_URL}/notifications/read-all`,
  },
  STATIONS: {
    GET_ALL: `${BASE_URL}/stations`,
    NEARBY: `${BASE_URL}/stations/nearby`,
    DETAILS: (id: string) => `${BASE_URL}/stations/${id}`,
  },
  CHARGERS: {
    DETAILS: (id: string) => `${BASE_URL}/chargers/${id}`,
    BY_STATION: (stationId: string) => `${BASE_URL}/chargers/stations/${stationId}`,
    TELEMETRY: (chargerCode: string) => `${BASE_URL}/chargers/${chargerCode}/telemetry`,
    COMMAND_ACK: (chargerCode: string, commandId: string) => `${BASE_URL}/chargers/${chargerCode}/commands/${commandId}/ack`,
  },
  VEHICLES: {
    GET_ALL: `${BASE_URL}/vehicles`,
    DETAILS: (id: string) => `${BASE_URL}/vehicles/${id}`,
    CREATE: `${BASE_URL}/vehicles`,
    UPDATE: (id: string) => `${BASE_URL}/vehicles/${id}`,
    DELETE: (id: string) => `${BASE_URL}/vehicles/${id}`,
    JOURNEY_CALC_VEHICLE: (id: string) => `${BASE_URL}/vehicles/${id}/journey-calc`,
    JOURNEY_CALC_CHARGER: (id: string) => `${BASE_URL}/chargers/${id}/journey-calc`,
    JOURNEY_CALC: `${BASE_URL}/journey-calc`,
    UPLOAD_IMAGE: (id: string) => `${BASE_URL}/vehicles/${id}/image`,
    DELETE_IMAGE: (id: string) => `${BASE_URL}/vehicles/${id}/image`,
  },
  ADMIN: {
    STATIONS: {
      GET_ALL: `${BASE_URL}/admin/stations`,
      DETAILS: (id: string) => `${BASE_URL}/admin/stations/${id}`,
      CREATE: `${BASE_URL}/admin/stations`,
      UPDATE: (id: string) => `${BASE_URL}/admin/stations/${id}`,
      UPDATE_STATUS: (id: string) => `${BASE_URL}/admin/stations/${id}/status`,
      DELETE: (id: string) => `${BASE_URL}/admin/stations/${id}`,
    },
    CHARGERS: {
      GET_ALL: `${BASE_URL}/admin/chargers`,
      MONITORING: `${BASE_URL}/admin/chargers/monitoring`,
      DETAILS: (id: string) => `${BASE_URL}/admin/chargers/${id}`,
      CREATE: `${BASE_URL}/admin/chargers`,
      UPDATE: (id: string) => `${BASE_URL}/admin/chargers/${id}`,
      UPDATE_STATUS: (id: string) => `${BASE_URL}/admin/chargers/${id}/status`,
      DELETE: (id: string) => `${BASE_URL}/admin/chargers/${id}`,
      HEARTBEATS: (id: string) => `${BASE_URL}/admin/chargers/${id}/heartbeats`,
      BY_STATION: (stationId: string) => `${BASE_URL}/admin/chargers/stations/${stationId}`,
      SUMMARY: `${BASE_URL}/admin/chargers/summary`,
    },
    USERS: {
      PROFILE: `${BASE_URL}/admin/users/me`,
      GET_ALL: `${BASE_URL}/admin/users`,
      DETAILS: (id: string) => `${BASE_URL}/admin/users/${id}`,
      UPDATE_STATUS: (id: string) => `${BASE_URL}/admin/users/${id}/status`,
      GET_ROLES: (id: string) => `${BASE_URL}/admin/users/${id}/roles`,
      UPDATE_ROLES: (id: string) => `${BASE_URL}/admin/users/${id}/roles`,
    },
    INVOICES: {
      GET_ALL: `${BASE_URL}/admin/invoices`,
      DETAILS: (id: string) => `${BASE_URL}/admin/invoices/${id}`,
    },
    NOTIFICATIONS: {
      GET_ALL: `${BASE_URL}/admin/notifications`,
      DETAILS: (id: string) => `${BASE_URL}/admin/notifications/${id}`,
      CREATE: `${BASE_URL}/admin/notifications`,
      UPDATE: (id: string) => `${BASE_URL}/admin/notifications/${id}`,
      DELETE: (id: string) => `${BASE_URL}/admin/notifications/${id}`,
    },
    LOYALTY: {
      MEMBERSHIP_TIERS: {
        GET_ALL: `${BASE_URL}/admin/membership-tiers`,
        DETAILS: (id: string) => `${BASE_URL}/admin/membership-tiers/${id}`,
        CREATE: `${BASE_URL}/admin/membership-tiers`,
        UPDATE: (id: string) => `${BASE_URL}/admin/membership-tiers/${id}`,
        DELETE: (id: string) => `${BASE_URL}/admin/membership-tiers/${id}`,
      },
      USER_MEMBERSHIPS: {
        GET_ALL: `${BASE_URL}/admin/user-memberships`,
        CREATE: `${BASE_URL}/admin/user-memberships`,
        UPDATE: (id: string) => `${BASE_URL}/admin/user-memberships/${id}`,
        DELETE: (id: string) => `${BASE_URL}/admin/user-memberships/${id}`,
      },
      POINTS: {
        ADJUST: `${BASE_URL}/admin/points/adjust`,
        TRANSACTIONS: `${BASE_URL}/admin/point-transactions`,
      },
      VOUCHER_TEMPLATES: {
        GET_ALL: `${BASE_URL}/admin/voucher-templates`,
        DETAILS: (id: string) => `${BASE_URL}/admin/voucher-templates/${id}`,
        CREATE: `${BASE_URL}/admin/voucher-templates`,
        UPDATE: (id: string) => `${BASE_URL}/admin/voucher-templates/${id}`,
        DELETE: (id: string) => `${BASE_URL}/admin/voucher-templates/${id}`,
      },
      USER_VOUCHERS: {
        GET_ALL: `${BASE_URL}/admin/user-vouchers`,
        DETAILS: (id: string) => `${BASE_URL}/admin/user-vouchers/${id}`,
        CREATE: `${BASE_URL}/admin/user-vouchers`,
        UPDATE: (id: string) => `${BASE_URL}/admin/user-vouchers/${id}`,
        DELETE: (id: string) => `${BASE_URL}/admin/user-vouchers/${id}`,
      },
      VOUCHER_EXCHANGE_OPTIONS: {
        GET_ALL: `${BASE_URL}/admin/voucher-exchange-options`,
        DETAILS: (id: string) => `${BASE_URL}/admin/voucher-exchange-options/${id}`,
        CREATE: `${BASE_URL}/admin/voucher-exchange-options`,
        UPDATE: (id: string) => `${BASE_URL}/admin/voucher-exchange-options/${id}`,
        DELETE: (id: string) => `${BASE_URL}/admin/voucher-exchange-options/${id}`,
      },
      VOUCHER_REDEMPTIONS: {
        GET_ALL: `${BASE_URL}/admin/voucher-redemptions`,
      },
      VOUCHER_CAMPAIGNS: {
        GET_ALL: `${BASE_URL}/admin/voucher-campaigns`,
        DETAILS: (id: string) => `${BASE_URL}/admin/voucher-campaigns/${id}`,
        CANCEL: (id: string) => `${BASE_URL}/admin/voucher-campaigns/${id}/cancel`,
      }
    },
    ANALYTICS: {
      DASHBOARD: `${BASE_URL}/admin/analytics/dashboard`,
      REVENUE_TREND: `${BASE_URL}/admin/analytics/financial/revenue-trend`,
      WALLET_TOPUPS: `${BASE_URL}/admin/analytics/financial/wallet-topups`,
      STATION_PERFORMANCE: `${BASE_URL}/admin/analytics/operations/station-performance`,
      CHARGER_UTILIZATION: `${BASE_URL}/admin/analytics/operations/charger-utilization`,
      TIME_SERIES: `${BASE_URL}/admin/analytics/operations/time-series`,
      BOOKINGS: `${BASE_URL}/admin/analytics/bookings`,
      USER_GROWTH: `${BASE_URL}/admin/analytics/customers/user-growth`,
      MEMBERSHIP_DISTRIBUTION: `${BASE_URL}/admin/analytics/customers/membership-distribution`,
      VOUCHER_PERFORMANCE: `${BASE_URL}/admin/analytics/marketing/voucher-performance`,
      REVENUE_SUMMARY: `${BASE_URL}/admin/analytics/financial/revenue-summary`,
      PRICING: `${BASE_URL}/admin/analytics/pricing`,
      NOTIFICATIONS: `${BASE_URL}/admin/analytics/notifications`,
      EXPORT: `${BASE_URL}/admin/analytics/export`,

    },
    PRICING: {
      RULES: `${BASE_URL}/admin/pricing-rules`,
      RULE_DETAILS: (id: string) => `${BASE_URL}/admin/pricing-rules/${id}`,
      CLONE: (id: string) => `${BASE_URL}/admin/pricing-rules/${id}/clone`,
      TOGGLE_ACTIVE: (id: string) => `${BASE_URL}/admin/pricing-rules/${id}/active`,

      TIME_WINDOWS: (ruleId: string) => `${BASE_URL}/admin/pricing-rules/${ruleId}/time-windows`,
      TIME_WINDOW_DETAILS: (id: string) => `${BASE_URL}/admin/pricing-time-windows/${id}`,

      OCCUPANCY_RULES: (ruleId: string) => `${BASE_URL}/admin/pricing-rules/${ruleId}/occupancy-rules`,
      OCCUPANCY_RULE_DETAILS: (id: string) => `${BASE_URL}/admin/pricing-occupancy-rules/${id}`,

      HOLIDAYS: (ruleId: string) => `${BASE_URL}/admin/pricing-rules/${ruleId}/holidays`,
      HOLIDAY_DETAILS: (id: string) => `${BASE_URL}/admin/pricing-holidays/${id}`,

      PREVIEW: `${BASE_URL}/admin/pricing/preview`,
      LOGS: `${BASE_URL}/admin/pricing-calculation-logs`,
      LOG_DETAILS: (id: string) => `${BASE_URL}/admin/pricing-calculation-logs/${id}`,

      STATION_DYNAMIC: (stationId: string) => `${BASE_URL}/admin/stations/${stationId}/dynamic-pricing`,
      CHARGER_DYNAMIC: (chargerId: string) => `${BASE_URL}/admin/chargers/${chargerId}/dynamic-pricing`,
    }
  },
};
