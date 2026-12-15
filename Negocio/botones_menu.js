//botones de los lados

const btn_inventario = document.getElementById("inventarioBtn");
const btn_volver = document.getElementById("volverBtn");
const btn_tienda = document.getElementById("TiendaBtn");
const btn_Salas = document.getElementById("SalasBtn");
const btn_taller = document.getElementById("tallerBtn");
const btn_registro = document.getElementById("registroBtn");
const btn_login = document.getElementById("SesionBtn");

if (btn_login)
    btn_login.addEventListener("click", async () => {
        try {
            await fetch("/api/logout", { method: "POST" });
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
        window.location.href = "login.html";
    });

async function mostrarUsuarioActivo() {
    const usuarioEl = document.getElementById("usuarioActivo");
    if (!usuarioEl) return;

    try {
        const res = await fetch("/api/sesion");
        if (!res.ok) return;
        const datos = await res.json();
        if (datos.usuario && datos.usuario.nombre) {
            usuarioEl.textContent = datos.usuario.nombre;
            usuarioEl.hidden = false;
        }
    } catch (error) {
        console.error("Error al consultar sesión:", error);
    }
}

mostrarUsuarioActivo();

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