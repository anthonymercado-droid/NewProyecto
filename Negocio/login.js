const formLogin = document.getElementById("formLogin");
const errorLogin = document.getElementById("errorLogin");
const entrarBtn = document.getElementById("entrarBtn");
const Registrarse = document.getElementById("Registro")

function mostrarError(mensaje) {
    errorLogin.textContent = mensaje;
    errorLogin.hidden = false;
}

formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorLogin.hidden = true;

    const usuario = document.getElementById("usuario").value.trim();
    const clave = document.getElementById("clave").value;

    if (!usuario || !clave) {
        mostrarError("Escribe tu usuario y contraseña");
        return;
    }

    entrarBtn.disabled = true;
    entrarBtn.textContent = "Entrando...";

    try {
        const respuesta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, clave }),
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarError(datos.error || "No se pudo iniciar sesión");
            document.getElementById("clave").value = "";
            return;
        }

        window.location.href = datos.destino || "/Index.html";
    } catch (error) {
        mostrarError("No hay conexión con el servidor. ¿Está corriendo node server.js?");
    } finally {
        entrarBtn.disabled = false;
        entrarBtn.textContent = "Entrar";
    }
});
    