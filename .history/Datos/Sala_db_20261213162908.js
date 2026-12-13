 const {sql, obtenerConexion} = require("./conexion"); 

 async function ObtenerSalas() {
    const pool = await obtenerConexion();
    const resultado = await pool.request().query("SELECT * FROM Sala_Cards");
    return resultado.recordset;
}

async function ObtenerMaquinaPorsala(Nombre_Sala) {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .input("Nombre_Sala", sql.VarChar, Nombre_Sala)
        .query("Select * from Sala_Cards where Nombre_Sala = @Nombre_Sala");
    return resultado.recordset;
}

module.exports = {ObtenerSalas, ObtenerMaquinaPorsala};