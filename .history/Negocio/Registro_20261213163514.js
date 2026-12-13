const formRegistro = document.getElementById("formRegistro");
const errorRegistro = document.getElementById("errorRegistro");
const registrarBtn = document.getElementById("registrarBtn");
const limpiarBtn = document.getElementById("LimpiarBtn");
const tablaUsuarios = document.getElementById("tablaUsuarios");

function mostrarError(mensaje) {
    errorRegistro.textContent = mensaje;
    errorRegistro.hidden = false;
}

//Boton de limpiar

limpiarBtn.addEventListener("click", () => {
    formRegistro.reset();
    errorRegistro.hidden = true;
})

//Envio del Formulario

formRegistro.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorRegistro.hidden = true;

    const usuario = document.getElementById("regUsuario").value.trim();
    const rol = document.getElementById("regRol").value;
    const clave = document.getElementById("regClave").value;
    const confirmarClave = document.getElementById("regConfirmarClave").value;

        if (!usuario || !clave || !confirmarClave) {
            return mostrarError("Completa todos los campos.");
        };

        if (clave.length < 6) {
            return mostrarError("la contraseña debe tener al menos 6 caracteres");
        }

        if (clave !== confirmarClave) {
            return mostrarError("las contraseñas no coinciden");
       };

       registrarBtn.disabled = true;
       registrarBtn.textContent = "Creando...";

       try {
        const res = await fetch("/api/registro", {
            method: "POST",
            headers: {"Content-Type": "application/json" },
            body: JSON.stringify({ usuario, rol, clave, confirmarClave}),
        });

        const datos = await res.json();

        if (!res.ok) {
            return mostrarError(datos.error || "No se pudo registrar el usuario");
        }

        alert("Usuario creado correctamente")
        formRegistro.reset();
        cargarUsuarios();

        } catch (error) {
        mostrarError("Error de conexion con el servidor.");
        } finally {
            registrarBtn.disabled = false;
            registrarBtn.textContent = "Crear cuenta";
        }
    });   

//Lista de usuarios

function clasePorRol(rol) {
    if (rol === "Admin") return "badge-warn";
    if (rol === "Tecnico") return "badge-info";
    return "badge-ok";
}

async function cargarUsuarios() {
    try {
        const res = await fetch("/api/usuarios");
        const usuarios = await res.json();

        tablaUsuarios.innerHTML = "";

usuarios.forEach((u) => {
    const usuario = String(u.Nombre_Usuario || "").trim();
    const rol = String(u.Rol || "").trim();
    const estado = String(u.Estado || "Activo").trim();
    const esActivo = estado.toLowerCase() === "activo";

    const fila = document.createElement("tr");
    fila.innerHTML = `
        <td><strong>${usuario}</strong></td>
        <td><span class="badge ${clasePorRol(rol)}">${rol}</span></td>
        <td><span class="badge ${esActivo ? "badge-ok" : "badge-bad"}">${estado}</span></td>
    `;
    tablaUsuarios.appendChild(fila);
        });
    } catch (error) {
        console.error("Error al cargar usuarios", error);
    }
}

cargarUsuarios();


