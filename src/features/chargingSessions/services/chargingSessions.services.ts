import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { PaginatedResponse } from "@/types/types";
import type { ActiveSession, ChargingSessionStatus, SessionDetail } from "../types/chargingSessions";

export const getListChargingSessions = async (params: any) => {
    // API_ROUTES doesn't have an exact matching GET_ALL right now, but we can use the same pattern.
    const URL = API_ROUTES.CHARGING_SESSIONS.GET_ALL;
    return await callApi<PaginatedResponse<ActiveSession>>(URL, params, 'get');
}

export const getChargingSessionById = async (id: string) => {
    const URL = API_ROUTES.CHARGING_SESSIONS.DETAILS(id);
    return await callApi<SessionDetail>(URL, null, 'get');
}
export const getChargingSessionsSummary = async () => {
    const URL = API_ROUTES.CHARGING_SESSIONS.SUMMARY;
    return await callApi<Record<string, number>>(URL, undefined, 'get');
}
