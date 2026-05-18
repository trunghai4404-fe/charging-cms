import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { ChargerListParams, Charger, ChargerPayload, UpdateStatusCharger, ChargerStatus } from "@/features/chargers/types/chargers";
import type { PaginatedResponse } from "@/types/types";

export const getListChargers = async (params?: ChargerListParams) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.GET_ALL;
    return await callApi<PaginatedResponse<Charger>>(URL, params, 'get');
}

export const createCharger = async (payload: ChargerPayload) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.CREATE;
    return await callApi<Charger>(URL, payload, 'post');
}

export const updateCharger = async (id: string, payload: ChargerPayload) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.UPDATE(id);
    return await callApi<Charger>(URL, payload, 'put');
}

export const deleteCharger = async (id: string) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.DELETE(id);
    return await callApi<Charger>(URL, null, 'delete');
}

export const updateStatusCharger = async (id: string, payload: UpdateStatusCharger) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.UPDATE_STATUS(id);
    return await callApi<Charger>(URL, payload, 'put');
}

export const getSummaryChargers = async () => {
    const URL = API_ROUTES.ADMIN.CHARGERS.SUMMARY;
    return await callApi<Array<{ status: ChargerStatus, count: number }>>(URL, undefined, 'get');
}

export const getChargerById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.CHARGERS.DETAILS(id);
    return await callApi<Charger>(URL, null, 'get');
}

