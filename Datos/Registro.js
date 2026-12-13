const { sql, obtenerConexion } = require("./conexion");

async function crearUsuario(usuario, claveHash, rol) {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .input("Usuario", sql.Char, usuario)
        .input("Rol", sql.Char, rol)
        .input("Contraseña", sql.VarChar, claveHash)
        .execute("New_Usuario");
    return resultado;
}

async function obtenerUsuarios() {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .query("SELECT ID_usuario, Nombre_Usuario, Rol, Estado FROM Usuarios");
    return resultado.recordset;
}
module.exports = { crearUsuario, obtenerUsuarios };


