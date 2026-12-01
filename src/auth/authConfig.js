// Registro de la SPA (cliente): inicia sesión y solicita tokens para la API.
// Registro de la API (api-mesatech-cloud): expone el scope access_mesatech y los App Roles.
export const msalConfig = {
    auth: {
        clientId: import.meta.env.VITE_ENTRA_SPA_CLIENT_ID,
        authority: "https://login.microsoftonline.com/f835c75a-03d1-4c3e-a56b-9250587659ea/v2.0",
        redirectUri: window.location.origin,
        postLogoutRedirectUri: window.location.origin,
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    }
};

export const apiRequest = {
    scopes: ["api://978232ea-0c51-4b2e-a1ab-72892a6a693d/access_mesatech"]
};

// Se incluye el scope de la API en el login para que el consentimiento se pida en ese momento.
export const loginRequest = {
    scopes: ["openid", "profile", "email", ...apiRequest.scopes]
};
