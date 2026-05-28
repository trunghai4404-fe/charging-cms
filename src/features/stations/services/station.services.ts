import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { Station, StationListParams, StationPayload, UpdateStationStatus } from "@/features/stations/types/station";
import type { PaginatedResponse } from "@/types/types";

export const getListStation = async (params: StationListParams) => {
    const URL = API_ROUTES.ADMIN.STATIONS.GET_ALL;
    return await callApi<PaginatedResponse<Station>>(URL, params, 'get');
}

export const getStationById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.STATIONS.DETAILS(id);
    return await callApi<Station>(URL, undefined, 'get');
}

export const createStation = async (data: StationPayload) => {
    const URL = API_ROUTES.ADMIN.STATIONS.CREATE;
    return await callApi(URL, data, 'post');
}

export const updateStation = async (id: string, data: StationPayload) => {
    const URL = API_ROUTES.ADMIN.STATIONS.UPDATE(id);
    return await callApi(URL, data, 'put');
}

export const deleteStation = async (id: string) => {
    const URL = API_ROUTES.ADMIN.STATIONS.DELETE(id);
    return await callApi(URL, undefined, 'delete');
}

export const updateStationStatus = async (id: string, data: UpdateStationStatus) => {
    const URL = API_ROUTES.ADMIN.STATIONS.UPDATE_STATUS(id);
    return await callApi(URL, data, 'put');
}