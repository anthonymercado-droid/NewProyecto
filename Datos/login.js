const { sql, obtenerConexion } = require("./conexion");

async function buscarUsuarioLogin(usuario) {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .input("Usuario", sql.VarChar, usuario)
        .execute("Login_Usuario");
    return resultado.recordset[0]; // Devuelve el usuario o undefined si no existe
}

module.exports = { buscarUsuarioLogin };