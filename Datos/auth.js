// =====================================================
//  SEGURIDAD: contraseñas, roles y permisos
//  (esta carpeta NO se sirve al navegador)
// =====================================================
const crypto = require("crypto");
const { promisify } = require("util");
const scrypt = promisify(crypto.scrypt);

const ROLES = ["administrador", "tecnico"];

/* ---------- Contraseñas (scrypt, viene incluido en Node) ---------- */

async function hashClave(clave) {
    const salt = crypto.randomBytes(16);
    const hash = await scrypt(clave, salt, 64);
    return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

async function verificarClave(clave, guardado) {
    try {
        const [algoritmo, saltHex, hashHex] = String(guardado).split("$");
        if (algoritmo !== "scrypt") return false;
        const esperado = Buffer.from(hashHex, "hex");
        const calculado = await scrypt(clave, Buffer.from(saltHex, "hex"), esperado.length);
        return crypto.timingSafeEqual(calculado, esperado);
    } catch {
        return false;
    }
}

/* ---------- Permisos por rol ---------- */
// El administrador entra a todo.
// El técnico SOLO entra a estas páginas (todo lo demás se le niega por defecto).
// Si quieres darle o quitarle una página al técnico, edita esta lista.
const PAGINAS_TECNICO = new Set([
    "/",
    "/index.html",
    "/taller.html",
    "/sala.html",
    "/tienda.html",
]);

function puedeAccederARuta(rol, ruta) {
    if (rol === "administrador") return true;
    if (rol === "tecnico") {
        return (
            PAGINAS_TECNICO.has(ruta) ||
            ruta === "/style.css" ||
            ruta.startsWith("/negocio/") || // scripts del navegador
            ruta.startsWith("/api/")        // cada API se protege con requireRol
        );
    }
    return false;
}

/* ---------- Middlewares para las rutas /api ---------- */

function requireLogin(req, res, next) {
    if (req.session && req.session.usuario) return next();
    res.status(401).json({ error: "No autenticado" });
}

function requireRol(...rolesPermitidos) {
    return (req, res, next) => {
        const usuario = req.session && req.session.usuario;
        if (!usuario) return res.status(401).json({ error: "No autenticado" });
        if (!rolesPermitidos.includes(usuario.rol)) {
            return res.status(403).json({ error: "No tienes permiso para esto" });
        }
        next();
    };
}

/* ---------- Límite de intentos de login (en memoria) ---------- */
const MAX_INTENTOS = 5;
const BLOQUEO_MS = 10 * 60 * 1000; // 10 minutos
const intentos = new Map();

function estaBloqueado(clave) {
    const r = intentos.get(clave);
    if (!r) return false;
    if (r.hasta && r.hasta > Date.now()) return true;
    if (r.hasta && r.hasta <= Date.now()) intentos.delete(clave);
    return false;
}

function registrarFallo(clave) {
    const r = intentos.get(clave) || { n: 0, hasta: 0 };
    r.n++;
    if (r.n >= MAX_INTENTOS) r.hasta = Date.now() + BLOQUEO_MS;
    intentos.set(clave, r);
}

function limpiarIntentos(clave) {
    intentos.delete(clave);
}

module.exports = {
    ROLES,
    hashClave,
    verificarClave,
    puedeAccederARuta,
    requireLogin,
    requireRol,
    estaBloqueado,
    registrarFallo,
    limpiarIntentos,
};