import React from 'react';
import { useMsal } from '@azure/msal-react';
import { useAccessToken } from '../auth/AccessTokenContext';

const formatearFecha = (segundos) => segundos ? new Date(segundos * 1000).toLocaleString() : 'N/A';

const TablaClaims = ({ filas }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700">
                <tr>
                    <th className="px-4 py-2 border-b">Claim</th>
                    <th className="px-4 py-2 border-b">Valor</th>
                    <th className="px-4 py-2 border-b">Descripción</th>
                </tr>
            </thead>
            <tbody>
                {filas.map(([claim, valor, descripcion]) => (
                    <tr key={claim}>
                        <td className="px-4 py-2 border-b font-mono text-blue-600">{claim}</td>
                        <td className="px-4 py-2 border-b font-medium break-all">{valor}</td>
                        <td className="px-4 py-2 border-b">{descripcion}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const Roles = ({ roles }) => roles?.length ? (
    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">{roles.join(', ')}</span>
) : (
    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">Sin roles asignados</span>
);

const JsonClaims = ({ titulo, claims }) => (
    <>
        <h3 className="text-sm font-bold text-gray-800 mt-6 mb-2">{titulo}</h3>
        <pre className="bg-slate-900 text-emerald-300 text-xs p-4 rounded-lg overflow-x-auto">
            {JSON.stringify(claims, null, 2)}
        </pre>
    </>
);

export const ClaimsViewer = () => {
    const { accounts } = useMsal();
    const { claims: access } = useAccessToken();

    if (accounts.length === 0) return null;

    const id = accounts[0].idTokenClaims;

    return (
        <div className="space-y-6 mt-6">
            <div className="bg-blue-50 border border-blue-200 text-blue-900 text-sm p-4 rounded-lg">
                La aplicación maneja dos tokens: el <strong>ID Token</strong> identifica al usuario ante la SPA,
                y el <strong>Access Token</strong> es el que se envía en <code>Authorization: Bearer</code> a
                API Gateway. Gateway valida su firma, <code>iss</code>, <code>aud</code> y expiración; el BFF vuelve
                a validarlos y además autoriza con <code>scp</code> y <code>roles</code>.
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-1">Access Token (se envía a la API)</h2>
                <p className="text-sm text-gray-500 mb-4">Emitido para la API <code>api-mesatech-cloud</code>.</p>
                <TablaClaims filas={[
                    ['aud', access.aud, 'Audiencia: la API para la que se emitió. La validan API Gateway y el BFF.'],
                    ['iss', access.iss, 'Emisor (tenant de Entra ID). Lo validan API Gateway y el BFF.'],
                    ['scp', access.scp, 'Scope delegado. El BFF exige access_mesatech.'],
                    ['roles', <Roles key="roles" roles={access.roles} />, 'App Roles de la API. El BFF autoriza cada ruta según el rol.'],
                    ['azp', access.azp, 'Aplicación cliente que pidió el token (registro de la SPA).'],
                    ['oid', access.oid, 'Object ID del usuario. El BFF lo usa para validar el dueño de una solicitud.'],
                    ['ver', access.ver, 'Versión del token (v2.0 → issuer .../v2.0).'],
                    ['exp', formatearFecha(access.exp), 'Expiración. Un token vencido es rechazado (401).'],
                ]} />
                <JsonClaims titulo="JSON completo del Access Token" claims={access} />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-1">ID Token (identidad en la SPA)</h2>
                <p className="text-sm text-gray-500 mb-4">Emitido para la SPA; no se envía a la API.</p>
                <TablaClaims filas={[
                    ['name', id.name, 'Nombre del usuario'],
                    ['preferred_username', id.preferred_username || id.email || 'N/A', 'Correo o identificador principal'],
                    ['oid', id.oid, 'Object ID único en Entra ID'],
                    ['aud', id.aud, 'Audiencia: el Client ID de la SPA (distinto al aud del Access Token).'],
                ]} />
                <JsonClaims titulo="JSON completo del ID Token" claims={id} />
            </div>
        </div>
    );
};
