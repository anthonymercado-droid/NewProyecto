<<<<<<< HEAD
const {sql, obtenerConexion} = require("./conexion"); 

async function ObtenerMaquinas()

=======
const { sql, obtenerConexion } = require("./conexion");

async function ObtenerMaquinas() {

    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .query("select * from Maquina")
    return resultado.recordset;
}

async function ObtenerRepuestos() {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .query("select * from Repuestos")
    return resultado.recordset;
}

module.exports = { ObtenerMaquinas, ObtenerRepuestos }
>>>>>>> 1b726fdc71c0a44ae9c6235d1780a16ae75dffa0
