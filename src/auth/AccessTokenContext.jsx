import React, { createContext, useContext, useEffect, useState } from 'react';
import { useMsal } from '@azure/msal-react';
import { InteractionRequiredAuthError } from '@azure/msal-browser';
import { apiRequest } from './authConfig';

// Access Token emitido para la API (aud = api-mesatech-cloud). Es el que viaja a API Gateway
// y el que contiene los App Roles; el ID token pertenece a la SPA y no trae esos roles.
const AccessTokenContext = createContext(null);

const decodificarJwt = (token) => {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
        atob(payload).split('').map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
    );
    return JSON.parse(json);
};

export const AccessTokenProvider = ({ children }) => {
    const { instance, accounts } = useMsal();
    const account = accounts[0];
    const [estado, setEstado] = useState({ claims: null, error: null });

    useEffect(() => {
        if (!account) return;
        const request = { scopes: apiRequest.scopes, account };

        instance.acquireTokenSilent(request)
            .then(response => setEstado({ claims: decodificarJwt(response.accessToken), error: null }))
            .catch(error => {
                if (error instanceof InteractionRequiredAuthError) {
                    instance.acquireTokenRedirect(request);
                    return;
                }
                console.error("No se pudo obtener el Access Token de la API:", error);
                setEstado({ claims: null, error: "No se pudo obtener el token de acceso a la API." });
            });
    }, [instance, account]);

    if (estado.error) {
        return <div className="p-8 text-center text-red-700">{estado.error}</div>;
    }
    if (!estado.claims) {
        return <div className="p-8 text-center text-slate-500">Cargando sesión...</div>;
    }

    return (
        <AccessTokenContext.Provider value={{ claims: estado.claims, roles: estado.claims.roles || [] }}>
            {children}
        </AccessTokenContext.Provider>
    );
};

export const useAccessToken = () => useContext(AccessTokenContext);
