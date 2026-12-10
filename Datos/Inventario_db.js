const {sql, obtenerConexion} = require("./conexion"); 

async function ObtenerMaquinas() {

        const pool = await ObtenerConexion();
        const resultado = await pool.request()
            .query("select * from ")
        return resultado.recordset;
    }


