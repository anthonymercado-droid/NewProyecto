//botones de los lados

const btn_inventario = document.getElementById("inventarioBtn");
const btn_volver = document.getElementById("volverBtn");
const btn_tienda = document.getElementById("TiendaBtn");
const btn_Salas = document.getElementById("SalasBtn");
const btn_taller = document.getElementById("tallerBtn");
const btn_registro = document.getElementById("registroBtn");


if (btn_inventario)
    btn_inventario.addEventListener("click", () => {
        console.log("Se presiono el boton de inventario");
        window.location.href = "inventario.html";
    });

if (btn_volver)
    btn_volver.addEventListener("click", () => {
        console.log("Se presiono el boton de volver");
        window.location.href = "index.html";
    });

if (btn_tienda)
    btn_tienda.addEventListener("click", () => {
        console.log("Se presiono el boton de tienda");
        window.location.href = "Tienda.html";
    });

if (btn_Salas)
    btn_Salas.addEventListener("click", () => {
        console.log("Se presiono el boton de la sala de Juegos;")
        window.location.href = "Sala.html";
    });

if (btn_taller)
    btn_taller.addEventListener("click", () => {
        console.log("Se presiono el boton del taller");
        window.location.href = "taller.html";
    });

if (btn_registro)
    btn_registro.addEventListener("click", () => {
        console.log("Se presiono el boton del registro");
        window.location.href = "Registro.html";
    });

    // Botón de sesión: muestra "Cerrar sesión (usuario)" y cierra la sesión
const btn_usuario = document.getElementById("Usuario");

if (btn_usuario) {
    fetch("/api/sesion")
        .then((res) => (res.ok ? res.json() : null))
        .then((u) => {
            if (u && u.nombre) btn_usuario.textContent = `Cerrar sesión (${u.nombre})`;
        })
        .catch(() => {});

    btn_usuario.addEventListener("click", async () => {
        try {
            await fetch("/api/logout", { method: "POST" });
        } finally {
            window.location.href = "/login.html";
        }
    });
}