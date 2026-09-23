import axios from 'axios';
import { apiRequest } from '../auth/authConfig';

const API_GATEWAY_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const createApiClient = (instance, account) => {
    const api = axios.create({
        baseURL: API_GATEWAY_URL,
        headers: {
            'Content-Type': 'application/json'
        }
    });

    api.interceptors.request.use(async (config) => {
        try {
            const request = {
                scopes: apiRequest.scopes,
                account: account
            };
            
            // Obtener un token silencioso desde la sesión activa de MSAL
            const response = await instance.acquireTokenSilent(request);
            config.headers.Authorization = `Bearer ${response.accessToken}`;
        } catch (error) {
            console.error("Error al obtener el token de acceso de forma silenciosa:", error);
        }
        return config;
    }, (error) => {
        return Promise.reject(error);
    });

    return api;
};
