<<<<<<< HEAD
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
=======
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
>>>>>>> 1b726fdc71c0a44ae9c6235d1780a16ae75dffa0
