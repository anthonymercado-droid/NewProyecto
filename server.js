require("dotenv").config();

const express = require("express");
const path = require("path");
const { obtenerConexion } = require("./Datos/conexion");
<<<<<<< HEAD
const salaDatos = require("./Datos/Sala_db")
=======
const salaDatos = require("./Datos/Sala_db");
const inventarioDatos = require("./Datos/inventario_db");
>>>>>>> 1b726fdc71c0a44ae9c6235d1780a16ae75dffa0

const app = express();
const PORT = process.env.PORT || 3000;

// 2. Permitir que el servidor reciba datos en formato JSON
app.use(express.json());

// 3. Servir tus carpetas actuales (Presentacion y Negocio)
app.use(express.static(path.join(__dirname, "Presentacion")));
app.use("/Negocio", express.static(path.join(__dirname, "Negocio")));

// 4. Al entrar a http://localhost:3000/ abre Index.html
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Presentacion", "Index.html"));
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

<<<<<<< HEAD
=======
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
>>>>>>> 1b726fdc71c0a44ae9c6235d1780a16ae75dffa0

// 6. Encender el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});