const { sql, obtenerConexion } = require("./conexion");

async function ObtenerUsuarioPorNombre(usuario) {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .input("Usuario", sql.NVarChar(50), usuario)
        .query(`SELECT Id, Usuario, Nombre, Clave_Hash, Rol, Activo
                FROM Usuarios WHERE Usuario = @Usuario`);
    return resultado.recordset[0] || null;
}

async function ListarUsuarios() {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .query("SELECT Id, Usuario, Nombre, Rol, Activo FROM Usuarios ORDER BY Usuario");
    return resultado.recordset;
}

async function CrearUsuario({ usuario, nombre, claveHash, rol }) {
    const pool = await obtenerConexion();
    await pool.request()
        .input("Usuario", sql.NVarChar(50), usuario)
        .input("Nombre", sql.NVarChar(100), nombre)
        .input("Clave_Hash", sql.NVarChar(255), claveHash)
        .input("Rol", sql.NVarChar(20), rol)
        .query(`INSERT INTO Usuarios (Usuario, Nombre, Clave_Hash, Rol)
                VALUES (@Usuario, @Nombre, @Clave_Hash, @Rol)`);
}

module.exports = { ObtenerUsuarioPorNombre, ListarUsuarios, CrearUsuario };