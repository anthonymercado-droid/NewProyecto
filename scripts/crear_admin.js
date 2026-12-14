// Crea el primer usuario administrador (necesario para poder iniciar sesión la primera vez).
// Uso:  node scripts/crear_admin.js <usuario> <contraseña>
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcrypt");
const registroDatos = require("../Datos/Registro");

(async () => {
    const [usuario, clave] = process.argv.slice(2);
    if (!usuario || !clave || clave.length < 6) {
        console.log("Uso: node scripts/crear_admin.js <usuario> <contraseña de 6+ caracteres>");
        process.exit(1);
    }
    try {
        const hash = await bcrypt.hash(clave, 10);
        await registroDatos.crearUsuario(usuario.trim(), hash, "Admin");
        console.log(`Usuario "${usuario}" creado con rol Admin.`);
        process.exit(0);
    } catch (error) {
        console.error("No se pudo crear el usuario:", error.message);
        process.exit(1);
    }
})();