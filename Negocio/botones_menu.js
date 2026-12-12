// Si la sesión expira, cualquier petición que responda 401 manda al login
const fetchOriginal = window.fetch.bind(window);
window.fetch = async (...args) => {
    const respuesta = await fetchOriginal(...args);
    if (respuesta.status === 401) window.location.href = "/login.html";
    return respuesta;
};

//botones de los lados

const btn_inventario = document.getElementById("inventarioBtn");
const btn_volver = document.getElementById("volverBtn");
const btn_tienda = document.getElementById("TiendaBtn");
const btn_Salas = document.getElementById("SalasBtn");
const btn_taller = document.getElementById("tallerBtn");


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


/* =========================================
   SESIÓN Y ROLES
   - Si no hay sesión, manda al login
   - Oculta lo que el rol no puede usar
   - Agrega el usuario y el botón "Cerrar sesión"
========================================= */
(async function iniciarSesionUI() {
    try {
        const respuesta = await fetch("/api/sesion");

        if (respuesta.status === 401) {
            window.location.href = "/login.html";
            return;
        }
        if (!respuesta.ok) return;

        const { usuario } = await respuesta.json();

        // El técnico no ve Inventario (el servidor también se lo bloquea)
        if (usuario.rol !== "administrador" && btn_inventario) {
            btn_inventario.style.display = "none";
        }

        const aside = document.querySelector("aside");
        if (!aside) return;

        const info = document.createElement("p");
        info.textContent = `${usuario.nombre} · ${usuario.rol === "administrador" ? "Administrador" : "Técnico"}`;
        info.style.cssText = "margin-top:auto;padding:8px 4px 0;font-size:0.8rem;color:var(--muted);";

        const btnSalir = document.createElement("button");
        btnSalir.type = "button";
        btnSalir.id = "logoutBtn";
        btnSalir.textContent = "Cerrar sesión";
        btnSalir.addEventListener("click", async () => {
            await fetch("/api/logout", { method: "POST" });
            window.location.href = "/login.html";
        });

        aside.appendChild(info);
        aside.appendChild(btnSalir);
    } catch (error) {
        console.error("No se pudo comprobar la sesión:", error);
    }
})();