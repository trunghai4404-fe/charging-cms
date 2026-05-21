import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { InvoiceDetailResponse, InvoiceListResponse, InvoiceParams } from "@/features/invoices/types/invoices";



export const getAllInvoices = async (params?: InvoiceParams) => {
    const URL = API_ROUTES.ADMIN.INVOICES.GET_ALL;
    return await callApi<InvoiceListResponse>(URL, params, 'get');
}

export const getInvoiceById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.INVOICES.DETAILS(id);
    return await callApi<InvoiceDetailResponse>(URL, null, 'get');
}
