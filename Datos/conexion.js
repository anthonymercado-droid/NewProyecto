require("dotenv").config();
const sql = require("mssql");

const config = {
    server: process.env.DB_SERVER || "localhost",
    port: Number(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: { encrypt: false, trustServerCertificate: true },
};

let pool;
async function obtenerConexion() {
    if (!pool) pool = await sql.connect(config);
    return pool;
}

module.exports = { sql, obtenerConexion };