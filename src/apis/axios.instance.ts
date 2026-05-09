import axios from "axios";
import { ACCESS_TOKEN } from "../constants/cookies";
import { ENV } from "../constants/env";
import Cookies from "js-cookie";
import queryString from "query-string";
import { store } from "../redux/store";
import { logOut } from "../redux/slices/authSlice";

const baseURL = ENV.END_POINT;

const axiosClient = axios.create({
    baseURL,
    withCredentials: true,
    paramsSerializer: (params) => queryString.stringify(params),
})

axiosClient.interceptors.request.use(async (config: any) => {
    const access_token = Cookies.get(ACCESS_TOKEN);
    config.headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...config.headers,
    };

    if (access_token) {
        config.headers.Authorization = `Bearer ${access_token}`;
    }

    return config;
});

axiosClient.interceptors.response.use(
    (response) => {
        if (response.status >= 200 && response.status < 300) {
            return response.data;
        }
        return Promise.reject(response.data);
    },

    (error) => {
        const { response } = error;

        if (response?.status === 401) {
            // Check if logOut should be dispatched
            if (store) {
                store.dispatch(logOut());
            }
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
            return Promise.reject(response.data);
        }
        return Promise.reject(response?.data || error);
    }
);

export default axiosClient;