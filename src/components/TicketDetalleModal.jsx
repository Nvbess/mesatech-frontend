import React, { useEffect, useState, useCallback } from 'react';
import { obtenerMensajeError } from '../services/errores';

const ESTADOS = ["CREADA", "ASIGNADA", "EN_PROCESO", "RESUELTA", "CERRADA", "CANCELADA"];
const ESTADOS_TERMINALES = ["CERRADA", "CANCELADA"];

const badgeStyles = {
    CREADA: "bg-slate-100 text-slate-700 border-slate-200",
    ASIGNADA: "bg-indigo-50 text-indigo-700 border-indigo-200",
    EN_PROCESO: "bg-amber-50 text-amber-700 border-amber-200",
    RESUELTA: "bg-emerald-50 text-emerald-700 border-emerald-200",
    CERRADA: "bg-gray-100 text-gray-500 border-gray-200",
    CANCELADA: "bg-red-50 text-red-700 border-red-200"
};

const EstadoBadge = ({ estado }) => (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeStyles[estado] || badgeStyles.CREADA}`}>{estado}</span>
);

export const TicketDetalleModal = ({ ticketId, api, isOperatorOrAdmin, categorias, prioridades, onClose, onEstadoCambiado }) => {
    const [solicitud, setSolicitud] = useState(null);
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [nuevoEstado, setNuevoEstado] = useState("");
    const [cambiando, setCambiando] = useState(false);
    const [cambioError, setCambioError] = useState(null);

    const cargarDetalle = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/v2/solicitudes/${ticketId}`);
            setSolicitud(res.data.solicitud);
            setHistorial(res.data.historial || []);
        } catch (err) {
            console.error("Error al cargar el detalle de la solicitud:", err);
            setError(obtenerMensajeError(err, "No se pudo cargar el detalle de esta solicitud."));
        } finally {
            setLoading(false);
        }
    }, [api, ticketId]);

    useEffect(() => {
        cargarDetalle();
    }, [cargarDetalle]);

    const handleCambiarEstado = async (e) => {
        e.preventDefault();
        if (!nuevoEstado) return;
        setCambiando(true);
        setCambioError(null);
        try {
            await api.patch(`/v1/solicitudes/${ticketId}/estado`, { estado: nuevoEstado });
            setNuevoEstado("");
            await cargarDetalle();
            onEstadoCambiado?.();
        } catch (err) {
            console.error("Error al cambiar el estado de la solicitud:", err);
            const mensaje = err.response?.data?.mensaje || "No se pudo cambiar el estado. Verifica que la transición sea válida.";
            setCambioError(mensaje);
        } finally {
            setCambiando(false);
        }
    };

    const nombreCategoria = (id) => categorias?.find(c => c.id === id)?.nombre || `#${id}`;
    const nombrePrioridad = (id) => prioridades?.find(p => p.id === id)?.nombre || `#${id}`;

    const esTerminal = solicitud && ESTADOS_TERMINALES.includes(solicitud.estado);

    return (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div
                className="bg-white rounded-2xl shadow-xl border border-slate-200/60 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                    <h2 className="text-lg font-bold text-slate-800">Detalle de la solicitud #{ticketId}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {loading ? (
                    <div className="py-16 text-center text-sm text-slate-400">Cargando detalle...</div>
                ) : error ? (
                    <div className="px-8 py-6 text-sm text-red-700 bg-red-50">{error}</div>
                ) : (
                    <div className="p-8 space-y-6">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-bold text-slate-900">{solicitud.titulo}</h3>
                                <EstadoBadge estado={solicitud.estado} />
                            </div>
                            <p className="text-sm text-slate-600 whitespace-pre-wrap">{solicitud.descripcion}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wide">Categoría</span>
                                <span className="text-slate-700">{nombreCategoria(solicitud.categoriaId)}</span>
                            </div>
                            <div>
                                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wide">Prioridad</span>
                                <span className="text-slate-700">{nombrePrioridad(solicitud.prioridadId)}</span>
                            </div>
                            <div>
                                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wide">Solicitante</span>
                                <span className="text-slate-700">{solicitud.usuarioSolicitanteNombre || solicitud.usuarioSolicitante}</span>
                            </div>
                            <div>
                                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wide">Creada</span>
                                <span className="text-slate-700">{solicitud.fechaCreacion}</span>
                            </div>
                        </div>

                        {isOperatorOrAdmin && (
                            <div className="border-t border-slate-100 pt-6">
                                <h4 className="text-sm font-bold text-slate-800 mb-3">Cambiar estado</h4>
                                {esTerminal ? (
                                    <p className="text-sm text-slate-400">Esta solicitud está en un estado final y ya no admite cambios.</p>
                                ) : (
                                    <form onSubmit={handleCambiarEstado} className="flex gap-3 items-end">
                                        <div className="flex-1">
                                            <select
                                                value={nuevoEstado}
                                                onChange={(e) => setNuevoEstado(e.target.value)}
                                                required
                                                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            >
                                                <option value="">Selecciona un estado...</option>
                                                {ESTADOS.filter(e => e !== solicitud.estado).map(e => (
                                                    <option key={e} value={e}>{e}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={cambiando || !nuevoEstado}
                                            className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-md transition-colors"
                                        >
                                            {cambiando ? "Guardando..." : "Actualizar"}
                                        </button>
                                    </form>
                                )}
                                {cambioError && (
                                    <p className="text-sm text-red-600 mt-2">{cambioError}</p>
                                )}
                            </div>
                        )}

                        <div className="border-t border-slate-100 pt-6">
                            <h4 className="text-sm font-bold text-slate-800 mb-3">Historial de cambios</h4>
                            {historial.length === 0 ? (
                                <p className="text-sm text-slate-400">Sin cambios de estado registrados.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {historial.map(h => (
                                        <li key={h.id} className="flex items-center gap-3 text-sm">
                                            <EstadoBadge estado={h.estadoAnterior} />
                                            <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                                            <EstadoBadge estado={h.estadoNuevo} />
                                            <span className="text-xs text-slate-400 ml-auto">{h.fecha}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
