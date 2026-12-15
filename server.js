require("dotenv").config();

const express = require("express");
const path = require("path");
const { obtenerConexion } = require("./Datos/conexion");
const salaDatos = require("./Datos/Sala_db");
const inventarioDatos = require("./Datos/inventario_db");
const bcrypt = require("bcrypt");
const registroDatos = require("./Datos/Registro");
const indexDatos = require("./Datos/index");
const session = require("express-session");
const loginDatos = require("./Datos/login");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Permitir JSON y activar sesiones antes de cualquier ruta
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || "coinova_secreto",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, // La cookie no se puede leer desde JS del navegador
        maxAge: 1000 * 60 * 60 * 8 // Dura 8 horas
    }
}));

// 2. Guardia: revisa si hay sesión antes de entregar cualquier página o API privada
function verificarSesion(req, res, next) {
    const rutasPublicas = ["/login.html", "/style.css", "/Negocio/login.js", "/api/login"];
    if (rutasPublicas.includes(req.path)) {
        return next(); // Estas sí se pueden ver sin estar logueado
    }

    if (req.session && req.session.usuario) {
        return next(); // Tiene sesión activa, puede pasar
    }

    // Si pedía datos de la API, responde 401; si pedía una página, lo manda a login.html
    if (req.path.startsWith("/api/")) {
        return res.status(401).json({ error: "Debes iniciar sesión" });
    }
    return res.redirect("/login.html");
}

app.use(verificarSesion);

// 3. Al entrar a http://localhost:3000/ abre login.html (o Index.html si ya inició sesión)
app.get("/", (req, res) => {
    if (req.session && req.session.usuario) {
        return res.redirect("/Index.html");
    }
    res.sendFile(path.join(__dirname, "Presentacion", "login.html"));
});

// 4. Servir tus carpetas actuales (Presentacion y Negocio)
app.use(express.static(path.join(__dirname, "Presentacion")));
app.use("/Negocio", express.static(path.join(__dirname, "Negocio")));

/* 5. Ruta de prueba para comprobar que Node responde
app.get("/api/prueba", (req, res) => {
    res.json({
        ok: true,
        mensaje: "Servidor COINOVA funcionando correctamente"
    });
});

Probar la base de datos 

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

/* Sala y sus Cards */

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
        res.status(500).json({ error: error.message });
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
        res.status(500).json({ error: error.message });
    }
});

/* Registro de usuarios */

app.post("/api/registro", async (req, res) => {
    try {
        const { usuario, rol, clave, confirmarClave } = req.body;

        if (!usuario || !clave || !confirmarClave) {
            return res.status(400).json({ error: "Completa todos los campos" });
        };

        if (clave.length < 6) {
            return res.status(400).json({ error: "la contraseña debe tener al menos 6 caracteres" });
        }

        if (clave !== confirmarClave) {
            return res.status(400).json({ error: "las contraseñas no coinciden" });
        };


        const claveHash = await bcrypt.hash(clave, 10);

        await registroDatos.crearUsuario(usuario.trim(), claveHash, rol || "Tecnico");
        res.status(201).json({ ok: true, mensaje: "Usuario Creado Correctamente" });
    } catch (error) {
        console.error("Error al Registrar Usuario", error);
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({ error: "Ese nombre de usuario ya existe" });
        }
        res.status(500).json({ error: error.message });
    }
});

//Lista de Usuarios || Registro
app.get("/api/usuarios", async (req, res) => {
    try {
        const usuarios = await registroDatos.obtenerUsuarios();
        res.json(usuarios);
    } catch (error) {
        console.error("Error al obtener usuarios", error);
        res.status(500).json({ error: error.message });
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

//Botones de registro
app.delete("/api/usuarios/:id", async (req, res) => {
    try {
        await registroDatos.eliminarUsuario(Number(req.params.id));
        res.json({ ok: true, mensaje: "Usuario eliminado" });
    } catch (error) {
        console.error("Error al eliminar usuario:", error);
        res.status(500).json({ error: error.message });
    }
});

app.put("/api/usuarios/:id", async (req, res) => {
    try {
        const { rol, estado } = req.body;
        if (!rol || !estado) {
            return res.status(400).json({ error: "Rol y estado son obligatorios" });
        }
        await registroDatos.editarUsuario(Number(req.params.id), rol, estado);
        res.json({ ok: true, mensaje: "Usuario actualizado" });
    } catch (error) {
        console.error("Error al editar usuario:", error);
        res.status(500).json({ error: error.message });
    }
});

//login rutas

app.post("/api/login", async (req, res) => {
    try {
        const { usuario, clave } = req.body;
        if (!usuario || !clave) {
            return res.status(400).json({ error: "Escribe tu usuario y contraseña" });
        }

        const user = await loginDatos.buscarUsuarioLogin(usuario.trim());
        if (!user) {
            return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }

        const coincide = await bcrypt.compare(clave, user.Contraseña);
        if (!coincide) {
            return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
        }

        // Guardamos los datos del usuario en la sesión (usando .trim() por si hay espacios)
        req.session.usuario = {
            id: user.ID_usuario,
            nombre: String(user.Nombre_Usuario).trim(),
            rol: String(user.Rol).trim(),
        };

        res.json({ ok: true, destino: "/Index.html" });
    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
        res.json({ ok: true });
    });
});

app.get("/api/sesion", (req, res) => {
    res.json({ usuario: req.session?.usuario || null });
});

// 6. Encender el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});