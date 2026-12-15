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

async function eliminarUsuario(id) {
    const pool = await obtenerConexion();
    await pool.request()
        .input("ID_usuario", sql.Int, id)
        .execute("Eliminar_Usuario");
}

async function editarUsuario(id, rol, estado) {
    const pool = await obtenerConexion();
    await pool.request()
        .input("ID_usuario", sql.Int, id)
        .input("Rol", sql.VarChar, rol)
        .input("Estado", sql.VarChar, estado)
        .execute("Editar_Usuario");
}

module.exports = { crearUsuario, obtenerUsuarios, eliminarUsuario, editarUsuario };


