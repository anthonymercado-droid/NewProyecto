const sql = require("mssql");

const config = {
    server: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 1433,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    options: {
        encrypt: false,
        trustServerCertificate: true,
    },
};

let pool;

async function obtenerConexion() {
    if (!pool || !pool.connected) {
        pool = await sql.connect(config)
    }
    return pool;
}

module.exports = { sql, obtenerConexion }