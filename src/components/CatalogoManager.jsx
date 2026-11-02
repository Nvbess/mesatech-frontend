import React, { useEffect, useState, useCallback } from 'react';
import { useMsal } from '@azure/msal-react';
import { useAccessToken } from '../auth/AccessTokenContext';
import { createApiClient } from '../services/api';
import { obtenerMensajeError } from '../services/errores';

const CatalogoSection = ({ title, resourcePath, api, hasNivel = false, syncPath = null }) => {
    const emptyForm = hasNivel ? { nombre: "", nivel: "" } : { nombre: "" };

    const [items, setItems] = useState([]);
    const [sincronizados, setSincronizados] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(resourcePath);
            setItems(res.data);
            if (syncPath) {
                const sync = await api.get(syncPath);
                setSincronizados(new Set(sync.data.map(c => c.categoriaId)));
            }
        } catch (err) {
            console.error(`Error al cargar ${resourcePath}:`, err);
            setError(obtenerMensajeError(err, "No se pudo cargar la lista."));
        } finally {
            setLoading(false);
        }
    }, [api, resourcePath, syncPath]);

    useEffect(() => {
        load();
    }, [load]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: name === 'nivel' ? parseInt(value, 10) : value });
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        setFormData(hasNivel ? { nombre: item.nombre, nivel: item.nivel } : { nombre: item.nombre });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        const payload = { ...formData, activo: true };
        try {
            if (editingId) {
                await api.put(`${resourcePath}/${editingId}`, payload);
            } else {
                await api.post(resourcePath, payload);
            }
            setFormData(emptyForm);
            setEditingId(null);
            await load();
        } catch (err) {
            console.error(`Error al guardar en ${resourcePath}:`, err);
            if (err.response?.status === 502) {
                setError(err.response.data?.mensaje || "La categoría se guardó, pero no se pudo publicar el evento.");
                setFormData(emptyForm);
                await load();
            } else {
                setError("No se pudo guardar. Verifica los datos e intenta nuevamente.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Eliminar este elemento? Esta acción no se puede deshacer.")) return;
        setError(null);
        try {
            await api.delete(`${resourcePath}/${id}`);
            await load();
        } catch (err) {
            console.error(`Error al eliminar en ${resourcePath}:`, err);
            setError(obtenerMensajeError(err, "No se pudo eliminar el elemento."));
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
            <div className="border-b border-slate-100 px-8 py-5">
                <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            </div>

            {error && (
                <div className="px-8 py-3 bg-red-50 border-b border-red-100 text-red-700 text-sm font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="p-8 border-b border-slate-100 bg-slate-50/50 flex gap-4 items-end">
                <div className="flex-1">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Nombre</label>
                    <input
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                        placeholder="Ej. Hardware"
                    />
                </div>
                {hasNivel && (
                    <div className="w-32">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Nivel</label>
                        <input
                            type="number"
                            name="nivel"
                            value={formData.nivel}
                            onChange={handleChange}
                            required
                            min="1"
                            className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            placeholder="Ej. 1"
                        />
                    </div>
                )}
                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#e24a27] hover:bg-[#c93e1f] disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg text-sm font-semibold shadow-md transition-colors"
                >
                    {submitting ? "Guardando..." : editingId ? "Actualizar" : "Agregar"}
                </button>
                {editingId && (
                    <button
                        type="button"
                        onClick={cancelEdit}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
                    >
                        Cancelar
                    </button>
                )}
            </form>

            <div className="p-4">
                {loading ? (
                    <div className="py-8 text-center text-sm text-slate-400">Cargando...</div>
                ) : items.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-400">Sin elementos registrados.</div>
                ) : (
                    <table className="min-w-full text-left text-sm text-slate-600">
                        <thead className="text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                            <tr>
                                <th className="px-4 py-3 border-b border-slate-100">ID</th>
                                <th className="px-4 py-3 border-b border-slate-100">Nombre</th>
                                {hasNivel && <th className="px-4 py-3 border-b border-slate-100">Nivel</th>}
                                {syncPath && <th className="px-4 py-3 border-b border-slate-100">En Solicitudes</th>}
                                <th className="px-4 py-3 border-b border-slate-100">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {items.map(item => (
                                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{item.id}</td>
                                    <td className="px-4 py-3 font-semibold text-slate-800">{item.nombre}</td>
                                    {hasNivel && <td className="px-4 py-3 text-slate-600">{item.nivel}</td>}
                                    {syncPath && (
                                        <td className="px-4 py-3">
                                            {sincronizados.has(item.id)
                                                ? <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">Disponible</span>
                                                : <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-full">Pendiente</span>}
                                        </td>
                                    )}
                                    <td className="px-4 py-3 flex gap-2">
                                        <button
                                            onClick={() => startEdit(item)}
                                            className="text-blue-600 hover:text-blue-800 font-semibold text-xs bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="text-red-600 hover:text-red-800 font-semibold text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-md transition-colors"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export const CatalogoManager = () => {
    const { instance, accounts } = useMsal();
    const account = accounts[0];
    const { roles } = useAccessToken();

    if (!roles.includes('ADMINISTRADOR')) return null;

    const api = createApiClient(instance, account);

    return (
        <div className="space-y-8">
            <CatalogoSection title="Categorías" resourcePath="/v1/catalogo/categorias" api={api} syncPath="/v1/solicitudes/categorias" />
            <CatalogoSection title="Prioridades" resourcePath="/v1/catalogo/prioridades" api={api} hasNivel />
        </div>
    );
};
