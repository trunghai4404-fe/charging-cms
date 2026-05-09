import type { AxiosRequestConfig } from "axios";
import axiosClient from "./axios.instance";

interface ApiResponse<T> {
    isSuccess?: boolean;
    data: T;
    error?: string | null;
    errorCode?: string | null;
    validationErrors?: unknown;
}

const callApi = async <T>(
    url: string,
    payload?: unknown,
    method: 'post' | 'put' | 'get' | 'delete' = 'get',
): Promise<ApiResponse<T>> => {
    const config: AxiosRequestConfig = {
        method,
        url,
    };

    if (method === 'get') {
        config.params = payload;
    } else {
        config.data = payload;
    }

    return await axiosClient(config);
};

export default callApi;
