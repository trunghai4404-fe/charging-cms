import type { AxiosRequestConfig } from "axios";
import axiosClient from "./axios.instance";

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    isSuccess?: boolean;
    error?: string | null;
    errorCode?: string | null;
    validationErrors?: unknown;
}

const callApi = async <T>(
    url: string,
    payload?: unknown,
    method: 'post' | 'put' | 'get' | 'delete' | 'patch' = 'get',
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
