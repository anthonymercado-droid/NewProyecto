const { sql, obtenerConexion } = require("./conexion");

// Busca un usuario por nombre y devuelve sus datos junto con el hash de la contraseña.
// La columna de la contraseña se detecta por nombre (Contraseña / Contrasena / Clave / Password)
// para no depender de cómo la nombraste en la tabla Usuarios.
async function buscarUsuario(nombre) {
    const pool = await obtenerConexion();
    const resultado = await pool.request()
        .input("Usuario", sql.VarChar, nombre)
        .query("SELECT * FROM Usuarios WHERE RTRIM(Nombre_Usuario) = @Usuario");

    const fila = resultado.recordset[0];
    if (!fila) return null;

    const columnaHash = Object.keys(fila).find((k) => /contrase|clave|password|hash/i.test(k));

    return {
        id: fila.ID_usuario,
        nombre: String(fila.Nombre_Usuario || "").trim(),
        rol: String(fila.Rol || "").trim(),
        estado: String(fila.Estado || "Activo").trim(),
        hash: columnaHash ? String(fila[columnaHash] || "").trim() : "",
    };
}

module.exports = { buscarUsuario };