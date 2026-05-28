import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { VehicleModel, CreateVehiclePayload, UpdateVehiclePayload } from "../types/vehicle";

export const getVehicles = async (params?: { brand?: string }) => {
    const URL = API_ROUTES.VEHICLES.GET_ALL;
    return await callApi<VehicleModel[]>(URL, params, 'get');
};

export const getVehicleById = async (id: string) => {
    const URL = API_ROUTES.VEHICLES.DETAILS(id);
    return await callApi<VehicleModel>(URL, undefined, 'get');
};

export const createVehicle = async (data: CreateVehiclePayload) => {
    const URL = API_ROUTES.VEHICLES.CREATE;
    return await callApi<VehicleModel>(URL, data, 'post');
};

export const updateVehicle = async (id: string, data: UpdateVehiclePayload) => {
    const URL = API_ROUTES.VEHICLES.UPDATE(id);
    return await callApi<VehicleModel>(URL, data, 'put');
};

export const deleteVehicle = async (id: string) => {
    const URL = API_ROUTES.VEHICLES.DELETE(id);
    return await callApi<{ success: boolean; message: string }>(URL, undefined, 'delete');
};

export const uploadVehicleImage = async (id: string, file: File) => {
    const URL = API_ROUTES.VEHICLES.UPLOAD_IMAGE(id);
    const formData = new FormData();
    formData.append('file', file);
    return await callApi<VehicleModel>(URL, formData, 'post');
};

export const deleteVehicleImage = async (id: string) => {
    const URL = API_ROUTES.VEHICLES.DELETE_IMAGE(id);
    return await callApi<VehicleModel>(URL, undefined, 'delete');
};
