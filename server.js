require("dotenv").config();

const express = require("express");
const path = require("path");
const { obtenerConexion } = require("./Datos/conexion");
const salaDatos = require("./Datos/Sala_db");
const inventarioDatos = require("./Datos/inventario_db");
const bcrypt = require("bcrypt");
const registroDatos = require("./Datos/Registro");
const indexDatos = require("./Datos/index");

const app = express();
const PORT = process.env.PORT || 3000;

// 2. Permitir que el servidor reciba datos en formato JSON
app.use(express.json());

// 3. Servir archivos estáticos sin abrir index.html automáticamente
app.use(express.static(path.join(__dirname, "Presentacion"), {
    index: false
}));

app.use("/Negocio", express.static(path.join(__dirname, "Negocio")));

// 4. Página inicial: enviar al login
app.get("/", (req, res) => {
    res.redirect("/login");
});

// Mostrar formulario de inicio de sesión
app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "Presentacion", "login.html"));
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