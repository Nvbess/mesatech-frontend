import axios from 'axios';
import { apiRequest } from '../auth/authConfig';

// Apunta al BFF en AWS (API Gateway aún pendiente de desplegar)
const API_GATEWAY_URL = import.meta.env.VITE_API_URL || "http://44.223.144.78:8080";

export const createApiClient = (instance, account) => {
    const api = axios.create({
        baseURL: API_GATEWAY_URL,
        headers: {
            'Content-Type': 'application/json'
        }
    });

    // Interceptor para agregar dinámicamente el Token JWT en cada request
    api.interceptors.request.use(async (config) => {
        try {
            const request = {
                scopes: apiRequest.scopes,
                account: account
            };
            
            // Obtener un token silencioso desde la sesión activa de MSAL
            const response = await instance.acquireTokenSilent(request);
            config.headers.Authorization = `Bearer ${response.accessToken}`;

            // DEBUG temporal: muestra los claims reales del access token enviado al backend
            try {
                const payload = JSON.parse(atob(response.accessToken.split('.')[1]));
                console.log('[DEBUG] Access token claims enviados al BFF:', payload);
            } catch (decodeError) {
                console.warn('[DEBUG] No se pudo decodificar el access token:', decodeError);
            }
        } catch (error) {
            console.error("Error al obtener el token de acceso de forma silenciosa:", error);
        }
        return config;
    }, (error) => {
        return Promise.reject(error);
    });

    return api;
};
