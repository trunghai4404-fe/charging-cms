import callApi from "@/apis/handleApi";
import { API_ROUTES } from "@/constants/api-routes";
import type { InvoiceDetail } from "@/features/invoices/types/invoices";

export const getInvoiceById = async (id: string) => {
    const URL = API_ROUTES.ADMIN.INVOICES.DETAILS(id);
    return await callApi<InvoiceDetail>(URL, null, 'get');
}
