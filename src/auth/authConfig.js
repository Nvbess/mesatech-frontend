export const msalConfig = {
    auth: {
        clientId: "978232ea-0c51-4b2e-a1ab-72892a6a693d",
        authority: "https://login.microsoftonline.com/f835c75a-03d1-4c3e-a56b-9250587659ea/v2.0",
        redirectUri: "http://localhost:5173",
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    }
};

export const loginRequest = {
    scopes: ["openid", "profile", "email"]
};

export const apiRequest = {
    scopes: ["api://978232ea-0c51-4b2e-a1ab-72892a6a693d/access_mesatech"]
};
