export const CodigosErrorFront = {
    SINCONEXION: "FALSE;No fue posible conectar con el servidor. Revise su conexión e intente nuevamente.;ERR-900",
    SESIONNOVALIDA: "FALSE;Su sesión no es válida o ha expirado. Inicie sesión nuevamente.;ERR-901",
    SINPERMISOS: "FALSE;No tiene permisos para realizar esta operación.;ERR-902",
    OPERACIONNOEXISTE: "FALSE;La operación solicitada no está disponible.;ERR-903",
    TIEMPOAGOTADO: "FALSE;El servidor tardó demasiado en responder. Intente nuevamente.;ERR-904",
};

const desdeCodigo = (constante) => {
    const [, mensaje, codigo] = constante.split(";");
    return { mensaje, codigo };
};

const porStatus = {
    401: CodigosErrorFront.SESIONNOVALIDA,
    403: CodigosErrorFront.SINPERMISOS,
    404: CodigosErrorFront.OPERACIONNOEXISTE,
    503: CodigosErrorFront.TIEMPOAGOTADO,
    504: CodigosErrorFront.TIEMPOAGOTADO,
};

/**
 * Traduce un error de axios a {mensaje, codigo} para mostrar al usuario.
 * `mensajePorDefecto` se usa cuando no hay un código conocido.
 */
export const obtenerError = (err, mensajePorDefecto) => {
    const data = err?.response?.data;
    if (data?.codigo && data?.mensaje) {
        return { mensaje: data.mensaje, codigo: data.codigo };
    }
    if (!err?.response) {
        return desdeCodigo(CodigosErrorFront.SINCONEXION);
    }
    const constante = porStatus[err.response.status];
    return constante ? desdeCodigo(constante) : { mensaje: mensajePorDefecto, codigo: null };
};

export const obtenerMensajeError = (err, mensajePorDefecto) => {
    const { mensaje, codigo } = obtenerError(err, mensajePorDefecto);
    return codigo ? `${mensaje} (${codigo})` : mensaje;
};
