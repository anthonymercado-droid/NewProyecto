const { obtenerConexion } = require("./conexion");

async function obtenerResumenMaquinas() {
    const pool = await obtenerConexion();
    const resultado = await pool.request().query(`
        SELECT 
            COUNT(*) AS total,
            SUM(CASE WHEN Estado = 'Operativa' THEN 1 ELSE 0 END) AS funcionando,
            SUM(CASE WHEN Estado <> 'Operativa' THEN 1 ELSE 0 END) AS danadas
        FROM Maquina
    `);
    return resultado.recordset[0];
}

module.exports = { obtenerResumenMaquinas };

