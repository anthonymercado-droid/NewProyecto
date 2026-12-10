
require("dotenv").config();
const { hashClave, ROLES } = require("../Seguridad/auth");
const { CrearUsuario } = require("./conexion");

(async () => {
    const [usuario, clave, rol, nombre] = process.argv.slice(2);

    if (!usuario || !clave || !ROLES.includes(rol)) {
        console.log('Uso: node Datos/crear_usuario.js <usuario> <clave> <administrador|tecnico> "<Nombre>"');
        process.exit(1);
    }
    if (clave.length < 8) {
        console.log("La clave debe tener al menos 8 caracteres.");
        process.exit(1);
    }

    try {
        await CrearUsuario({
            usuario,
            nombre: nombre || usuario,
            claveHash: await hashClave(clave),
            rol,
        });
        console.log(`Usuario "${usuario}" creado con rol ${rol}.`);
        process.exit(0);
    } catch (error) {
        console.error("No se pudo crear el usuario:", error.message);
        process.exit(1);
    }
})();