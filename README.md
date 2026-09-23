# MesaTech Cloud - Frontend Técnico

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.x-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Azure AD / Entra ID](https://img.shields.io/badge/Microsoft_Entra_ID-MSAL-0078D4?style=flat-square&logo=microsoft-azure&logoColor=white)](https://learn.microsoft.com/entra/identity/)
[![AWS API Gateway](https://img.shields.io/badge/AWS-API_Gateway-FF9900?style=flat-square&logo=amazon-aws&logoColor=white)](https://aws.amazon.com/api-gateway/)

---

## 📌 Descripción del Proyecto

**MesaTech Cloud** es una aplicación web Single Page Application (SPA) desarrollada en **React 18** y empaquetada con **Vite**, diseñada para resolver la centralización y trazabilidad de requerimientos e incidentes de soporte tecnológico B2B.

El frontend cumple dos funciones neurálgicas en la arquitectura Cloud Native:
1. **Autenticación Delegada:** Integra **Microsoft Entra ID (Azure AD)** mediante la librería oficial **MSAL (Microsoft Authentication Library)** para gobernar el inicio de sesión, el cierre de sesión y la emisión de tokens JWT de identidad y acceso utilizando el flujo *OAuth2 Authorization Code con PKCE*.
2. **Consumo Seguro de APIs:** Todo el tráfico de negocio va protegido con tokens Bearer válidos. La URL base se configura en `.env` (`VITE_API_URL`) - hoy apunta directo al BFF (`http://localhost:8080`) mientras AWS API Gateway está pendiente de desplegar; cuando exista, bastará con cambiar esa variable para que las solicitudes pasen a canalizarse 100% a través de **AWS API Gateway (HTTP API)**, sin tocar código.

---

## 🏛️ Flujo Arquitectónico

```mermaid
sequenceDiagram
    autonumber
    actor Usuario as Usuario
    participant React as Frontend SPA (React + Vite)
    participant EntraID as Microsoft Entra ID (Azure AD)
    participant APIGW as AWS API Gateway (HTTP API)
    participant BFF as Backend for Frontend (Spring Boot)
    participant MS as Microservicios (EC2 / RDS)

    Usuario->>React: Abre navegador (http://localhost:5173)
    React->>EntraID: Redirección de login (MSAL PKCE)
    EntraID-->>React: Retorna Access Token & ID Token con Claims
    Usuario->>React: Crea o consulta ticket
    Note over React: Interceptor Axios inyecta Bearer Token
    React->>APIGW: Request con Header Authorization: Bearer <token>
    Note over APIGW: Valida CORS & JWT Authorizer
    APIGW->>BFF: Reenvía petición autorizada
    Note over BFF: Valida Token y autoriza por Rol (Spring Security)
    BFF->>MS: Llama microservicio de negocio
    MS-->>React: Respuesta HTTP con datos persistidos
```

> **Estado actual vs. objetivo**: el diagrama muestra la arquitectura objetivo de la pauta. Hoy, mientras AWS API Gateway está pendiente de desplegar, React llama **directo al BFF** (`VITE_API_URL` en `.env`) sin pasar por API Gateway. El resto del flujo (Entra ID → BFF → microservicios) ya funciona como se describe.

---

## 📋 Estado Actual de los Componentes

| Componente | Archivo Fuente | Estado | Descripción / Cobertura Funcional |
| :--- | :--- | :---: | :--- |
| **Autenticación MSAL** | `src/auth/authConfig.js`<br>`src/main.jsx` | ✅ **Listo** | Inicialización del cliente `PublicClientApplication`, configuración del tenant de Azure AD, persistencia en `sessionStorage` y plantillas condicionales (`AuthenticatedTemplate` / `UnauthenticatedTemplate`). |
| **Vistas por Rol** | `src/components/Navbar.jsx`<br>`src/components/TicketsManager.jsx` | ✅ **Listo** | Segmentación dinámica de la interfaz basada en el claim `roles` del JWT (`ADMINISTRADOR`, `OPERADOR`, `CLIENTE`). Cambia títulos, accesos y columnas visibles. |
| **Interceptor de Axios** | `src/services/api.js` | ✅ **Listo** | Instancia centralizada de cliente HTTP que obtiene de forma silenciosa el token fresco (`acquireTokenSilent`) e inyecta la cabecera `Authorization: Bearer <token>`. |
| **Gestión de Requerimientos** | `src/components/TicketsManager.jsx` | ✅ **Listo** | Bandeja de tickets con soporte para estados (`CREADA`, `ASIGNADA`, `EN_PROCESO`, `RESUELTA`, `CERRADA`, `CANCELADA`), badges semánticos y formulario de alta de incidencias. |
| **Detalle y cambio de estado** | `src/components/TicketDetalleModal.jsx` | ✅ **Listo** | Modal que consume el endpoint v2 (`GET /v2/solicitudes/{id}`, detalle + historial en una sola llamada). Para `OPERADOR`/`ADMINISTRADOR` permite cambiar el estado (`PATCH /v1/solicitudes/{id}/estado`). |
| **Gestión de Catálogo** | `src/components/CatalogoManager.jsx` | ✅ **Listo** | CRUD de categorías y prioridades, visible solo para `ADMINISTRADOR`. Reutiliza un mismo componente (`CatalogoSection`) para ambas listas. |
| **Inspección de Claims (Auditoría)** | `src/components/ClaimsViewer.jsx` | ✅ **Listo** | Componente técnico para visualizar los claims decodificados en vivo (`name`, `preferred_username`, `oid`, `roles`) durante demostraciones y pruebas de integración. |

---

## 🛠️ Requisitos y Tecnologías

### Requisitos del Sistema:
* **Node.js**: Versión 18.0.0 o superior (recomendado v20.x).
* **npm**: Gestor de paquetes oficial (v9.x o superior).

### Stack Tecnológico:
* **React 18**: Biblioteca frontend para renderizado declarativo y gestión del estado reactivo.
* **Vite 8**: Servidor de desarrollo con compilación HMR ultra rápida basada en ES Modules.
* **Tailwind CSS v4**: Motor CSS moderno de última generación cargado mediante `@import "tailwindcss"` para un diseño corporativo estilizado y responsivo.
* **Azure MSAL (`@azure/msal-browser` & `@azure/msal-react`)**: SDK oficial de Microsoft para integración OIDC/OAuth2 sobre Single Page Applications.
* **Axios**: Cliente HTTP para el consumo de servicios REST con soporte de interceptores asíncronos.

---

## ⚡ Instrucciones para Levantar el Entorno

Sigue estos pasos desde una terminal para ejecutar el proyecto en tu máquina local:

### 1. Clonar el repositorio y posicionarse en la raíz del frontend:
```bash
git clone https://github.com/Nvbess/mesatech-frontend.git
cd mesatech-frontend
```

### 2. Instalar dependencias del proyecto:
```bash
npm install
```

### 3. Configurar variables de entorno:
```bash
cp .env.example .env
```
Por defecto `VITE_API_URL=http://localhost:8080` apunta al BFF corriendo en local (ver README del backend). Cuando exista API Gateway, solo hay que cambiar este valor - el archivo `.env` no se versiona (está en `.gitignore`).

### 4. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

El servidor quedará disponible en:
```text
  VITE v8.3.0  ready in 180 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

> [!WARNING]
> ### ⚠️ RESTRICCIÓN OBLIGATORIA DE PUERTO
> La aplicación **DEBE CORRER ESTRICTAMENTE EN EL PUERTO `5173`** (`http://localhost:5173`).
> 
> **Motivo técnico:** Microsoft Entra ID valida la URL de retorno contra el registro oficial de la aplicación (*App Registration*). Si el puerto cambia (por ejemplo a `5174` o `3000`), el proveedor de identidad **bloqueará la autenticación** arrojando el error `AADSTS50011: The reply URL specified in the request does not match the reply URLs configured for the application`.

### 5. Compilación para Producción:
```bash
npm run build
npm run preview
```

## 🌐 Notas de Integración (Backend & AWS)

La integración entre la SPA de React, AWS API Gateway y el Backend for Frontend (BFF) implementa las siguientes consideraciones técnicas críticas:

### 1. Política de CORS (Cross-Origin Resource Sharing)
Mientras AWS API Gateway está pendiente de desplegar, el CORS lo resuelve **el propio BFF** (`SecurityConfig.corsConfigurationSource`, ver README del backend), configurado con:
* **Access-Control-Allow-Origin:** `http://localhost:5173` (configurable vía `CORS_ALLOWED_ORIGINS` en el BFF, sin tocar código)
* **Access-Control-Allow-Methods:** `GET, POST, PUT, PATCH, DELETE, OPTIONS`
* **Access-Control-Allow-Headers:** `Authorization, Content-Type, Accept`
* **Access-Control-Max-Age:** `300`

Cuando se despliegue API Gateway, esta configuración debería trasladarse ahí (es el único punto que React debería tocar directamente en producción).

### 2. Inyección Automática del Token JWT (Interceptor Axios)
En [`src/services/api.js`](file:///src/services/api.js), todas las peticiones salientes pasan por un interceptor de Axios antes de salir a la red. El flujo implementado:
1. Solicita silenciosamente el token vigente a MSAL mediante `instance.acquireTokenSilent`.
2. Si el token está por expirar, MSAL lo refresca en segundo plano sin interrumpir al usuario.
3. Inyecta la cabecera estándar de autorización:
```javascript
config.headers.Authorization = `Bearer ${response.accessToken}`;
```
4. Hoy el BFF (Spring Security OAuth2 Resource Server) valida firma, emisor (`issuer`), audiencia, expiración, scope y rol antes de procesar la petición - si el token no está presente o es inválido, responde `401`; si es válido pero el rol no alcanza, `403`. Cuando exista API Gateway, este será el primer punto de validación (JWT Authorizer) antes de que la petición llegue siquiera al BFF, que hará una segunda validación.

### 3. Envío de Identificadores Numéricos (`categoriaId` y `prioridadId`)
Para asegurar la total compatibilidad con las entidades JPA y la base de datos relacional del backend de microservicios, el formulario de creación en [`src/components/TicketsManager.jsx`](file:///src/components/TicketsManager.jsx) garantiza la conversión estricta de tipos de datos en el evento `onChange`:
```javascript
const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Convierte automáticamente a entero si el campo corresponde a un ID relacional
    setFormData({ 
        ...formData, 
        [name]: name.includes('Id') ? parseInt(value, 10) : value 
    });
};
```

**Payload JSON exacto generado hacia la API:**
```json
{
  "titulo": "Falla intermitente en conexión VPN",
  "descripcion": "El cliente de VPN corporativo pierde paquetes cada 10 minutos.",
  "categoriaId": 3,
  "prioridadId": 2
}
```
* `categoriaId`: `1` (Hardware), `2` (Software), `3` (Redes), `4` (Cuentas y Accesos).
* `prioridadId`: `1` (Baja), `2` (Media), `3` (Alta), `4` (Crítica).

Esta tipificación previene errores `400 Bad Request` por incompatibilidad de tipos entre String y Long/Integer en los controladores Spring Boot.