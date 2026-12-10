const { sql, obtenerConexion } = require("./conexion");

async function ObtenerMaquinas() {

    const pool = await ObtenerConexion();
    const resultado = await pool.request()
        .query("select * from ")
    return resultado.recordset;
}

async function ObtenerRepuestos() {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .query("select * from ")
    return resultado.recordset;
}

module.exports = { ObtenerMaquinas, ObtenerRepuestos }