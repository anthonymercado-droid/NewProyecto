require("dotenv").config();

const express = require("express");
const path = require("path");
const { obtenerConexion } = require("./Datos/conexion");
const salaDatos = require("./Datos/Sala_db");
const inventarioDatos = require("./Datos/Inventario_db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const session = require("express-session");
const loginDatos = require("./Datos/Login");
const registroDatos = require("./Datos/Registro");
const indexDatos = require("./Datos/index");

const app = express();
const PORT = process.env.PORT || 3000;

// 2. Permitir que el servidor reciba datos en formato JSON
app.use(express.json());

// Sesiones: guardan quién inició sesión (cookie httpOnly)
app.use(session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 8 }, // 8 horas
}));

// Que el navegador no guarde en caché las páginas (evita ver el sistema con el botón "atrás" tras cerrar sesión)
app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// Rutas que se pueden abrir SIN haber iniciado sesión
const RUTAS_PUBLICAS = new Set([
    "/login.html",
    "/style.css",
    "/negocio/login.js",
    "/negocio/modals.js",
    "/api/login",
]);

// 3. Guardia: sin sesión solo se ve el login; todo lo demás redirige a /login.html
app.use((req, res, next) => {
    const ruta = req.path.toLowerCase();
    const haySesion = Boolean(req.session && req.session.usuario);

    // Si ya inició sesión y abre el login, lo mandamos a la página principal
    if (haySesion && ruta === "/login.html") {
        return res.redirect("/Index.html");
    }
    if (haySesion || RUTAS_PUBLICAS.has(ruta)) {
        return next();
    }
    if (ruta.startsWith("/api/")) {
        return res.status(401).json({ error: "Sesión no iniciada" });
    }
    return res.redirect("/login.html");
});

// 4. Servir tus carpetas actuales (Presentacion y Negocio)
// index:false -> "/" lo decide la ruta de abajo (login primero), no Index.html automáticamente
app.use(express.static(path.join(__dirname, "Presentacion"), { index: false }));
app.use("/Negocio", express.static(path.join(__dirname, "Negocio")));

// Al entrar a http://localhost:3000/ : con sesión -> principal, sin sesión -> login
app.get("/", (req, res) => {
    res.redirect(req.session.usuario ? "/Index.html" : "/login.html");
});

/* Login / Logout */

// Hash falso para que el tiempo de respuesta sea parecido exista o no el usuario
const HASH_FALSO = bcrypt.hashSync("clave-falsa", 10);

app.post("/api/login", async (req, res) => {
    try {
        const { usuario, clave } = req.body || {};

        if (!usuario || !clave) {
            return res.status(400).json({ error: "Escribe tu usuario y contraseña" });
        }

        const encontrado = await loginDatos.buscarUsuario(String(usuario).trim());

        let claveCorrecta = false;
        try {
            claveCorrecta = await bcrypt.compare(String(clave), (encontrado && encontrado.hash) || HASH_FALSO);
        } catch (e) {
            claveCorrecta = false; // el hash guardado no es un hash bcrypt válido
        }

        if (!encontrado || !encontrado.hash || !claveCorrecta) {
            return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }

        if (encontrado.estado.toLowerCase() !== "activo") {
            return res.status(403).json({ error: "Este usuario está inactivo. Contacta al administrador." });
        }

        // regenerate = nueva sesión limpia al autenticarse
        req.session.regenerate((err) => {
            if (err) {
                console.error("Error al crear sesión:", err);
                return res.status(500).json({ error: "No se pudo iniciar la sesión" });
            }
            req.session.usuario = { id: encontrado.id, nombre: encontrado.nombre, rol: encontrado.rol };
            req.session.save(() => res.json({ ok: true, destino: "/Index.html" }));
        });
    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ error: "Error del servidor al iniciar sesión" });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ ok: true, destino: "/login.html" });
    });
});

// Datos del usuario con sesión activa (para mostrar su nombre en el menú)
app.get("/api/sesion", (req, res) => {
    res.json(req.session.usuario);
});

// 5. Ruta de prueba para comprobar que Node responde
app.get("/api/prueba", (req, res) => {
    res.json({
        ok: true,
        mensaje: "Servidor COINOVA funcionando correctamente"
    });
});

/* Probar la base de datos 

app.get("/api/prueba-db", async (req, res) => {
    try {
        const pool = await obtenerConexion();
        const resultado = await pool.request().query("SELECT GETDATE() AS fechaServidor");
        res.json({
            ok: true,
            mensaje: "Conexión exitosa con SQL Server",
            fecha: resultado.recordset[0].fechaServidor,
        });
    } catch (error) {
        console.error("Error de conexión SQL:", error);
        res.status(500).json({ ok: false, error: error.message });
    }
}); */

/* Sala y sus Cards     */

app.get("/api/salas", async (req, res) => {
    try {
        const filas = await salaDatos.ObtenerSalas();

        // Agrupamos por sala para contar sus máquinas
        const mapaSalas = {};
        filas.forEach((fila) => {
            const nombre = fila.Nombre_Sala; // <-- cambia al nombre real de tu columna
            if (!mapaSalas[nombre]) {
                mapaSalas[nombre] = { nombre, cantidadMaquinas: 0 };
            }
            if (fila.Nombre_Maquina) {
                mapaSalas[nombre].cantidadMaquinas++;
            }
        });

        res.json(Object.values(mapaSalas));
    } catch (error) {
        console.error("Error al obtener salas:", error);
        res.status(500).json({ error: error.message });
    }
});

app.get("/api/salas/:nombre/maquinas", async (req, res) => {
    try {
        const maquinas = await salaDatos.ObtenerMaquinaPorsala(req.params.nombre);
        res.json(maquinas);
    } catch (error) {
        console.error("Error al obtener maquinas de la sala", error);
        res.status(500).json({error: error.message});
    } 
})

/* Inventario, Agregar, Eliminar y Editar Maquinas */

app.get("/api/inventario", async (req, res) => {
    try {
        const maquinas = await
        inventarioDatos.ObtenerMaquinas();

        const repuestos = await
        inventarioDatos.ObtenerRepuestos();
            res.json({ maquinas, repuestos })
    } catch (error) {
        console.error("Error al obtener inventario", error);
        res.status(500).json({error: error.message});
    }
});

/* Registro de usuarios */

app.post("/api/registro", async (req, res) => {
    try {
        const {usuario, rol, clave, confirmarClave } = req.body;

        if (!usuario || !clave || !confirmarClave) {
            return res.status(400).json({ error: "Completa todos los campos"});
        };

        if (clave.length < 6) {
            return res.status(400).json({ error: "la contraseña debe tener al menos 6 caracteres"});
        }

        if (clave !== confirmarClave) {
            return res.status(400).json({ error: "las contraseñas no coinciden"});
        };
    

    const claveHash = await bcrypt.hash(clave, 10);

    await registroDatos.crearUsuario(usuario.trim(), claveHash, rol || "Tecnico");
    res.status(201).json({ok: true, mensaje: "Usuario Creado Correctamente"});
   } catch (error) {
    console.error("Error al Registrar Usuario", error);
    if (error.number === 2627 || error.number === 2601) {
        return res.status(409).json({error: "Ese nombre de usuario ya existe"});
    } 
        res.status(500).json({error: error.message});
   }
});

//Lista de Usuarios || Registro
app.get ("/api/usuarios", async (req, res) => {
    try {
        const usuarios = await registroDatos.obtenerUsuarios();
        res.json(usuarios);
    } catch (error) {
        console.error("Error al obtener usuarios", error);
        res.status(500).json({error: error.message});
    }
});

//Dashboard de la pagina principal
app.get("/api/dashboard", async (req, res) => {
    try {
        const resumen = await indexDatos.obtenerResumenMaquinas();
        res.json(resumen);
    } catch (error) {
        console.error("Error al obtener resumen:", error);
        res.status(500).json({ error: error.message });
    }
});



// 6. Encender el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});