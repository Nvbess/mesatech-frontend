# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

MesaTech Cloud — React SPA (Vite) for a B2B IT support ticketing tool. Authenticates against Microsoft Entra ID (Azure AD) via MSAL and talks to a backend through AWS API Gateway.

## Commands

- `npm run dev` — start Vite dev server. **Must run on port 5173** — Entra ID's registered redirect URI is `http://localhost:5173`; any other port fails login with `AADSTS50011`.
- `npm run build` — production build.
- `npm run preview` — preview the production build.
- `npm run lint` — lint with oxlint (rules in `.oxlintrc.json`: `react/rules-of-hooks`, `react/only-export-components`).
- No test suite is configured.

## Architecture

Auth flow: `src/main.jsx` creates a single `PublicClientApplication` (config in `src/auth/authConfig.js`) and wraps `<App />` in `MsalProvider`. `App.jsx` branches the entire UI on auth state using MSAL's `AuthenticatedTemplate` / `UnauthenticatedTemplate` — there is no router-based route guarding.

Role-based UI: there's no role/permission abstraction — components read `accounts[0].idTokenClaims.roles` directly from MSAL (see `Navbar.jsx`, `TicketsManager.jsx`) and branch inline (`ADMINISTRADOR`, `OPERADOR`, `CLIENTE`). `ClaimsViewer.jsx` is a debug component for inspecting decoded token claims live; it's commented out in `App.jsx` and only meant to be re-enabled for demos.

API client: `src/services/api.js` exports `createApiClient(instance, account)`, a factory (not a singleton) that returns an Axios instance whose request interceptor calls `instance.acquireTokenSilent(...)` and injects `Authorization: Bearer <token>` on every outgoing request. Callers must pass the live MSAL `instance`/`account` from `useMsal()` — the client isn't created at module scope. Base URL comes from `VITE_API_URL`; requests are never sent directly to the backend, always through AWS API Gateway.

Numeric field convention: form fields whose name contains `Id` (e.g. `categoriaId`, `prioridadId`) must be sent as integers, not strings — the Spring Boot backend rejects string values for these JPA relational fields with `400 Bad Request`. See `handleInputChange` in `TicketsManager.jsx` for the conversion pattern (`parseInt` when `name.includes('Id')`).

`TicketsManager.jsx` currently uses mocked category/priority lists and mocked ticket data — form submission just logs the payload to console rather than calling the API client.

Styling: Tailwind CSS v4, loaded via `@import "tailwindcss"` (see `postcss.config.js`, `tailwind.config.js`), no CSS-in-JS.
