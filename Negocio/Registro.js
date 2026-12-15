const formRegistro = document.getElementById("formRegistro");
const errorRegistro = document.getElementById("errorRegistro");
const registrarBtn = document.getElementById("registrarBtn");
const limpiarBtn = document.getElementById("LimpiarBtn");
const tablaUsuarios = document.getElementById("tablaUsuarios");
const modalEditar = document.getElementById("Modal_EditarUsuario");
const formEditar = document.getElementById("formEditarUsuario");
const cancelarEditBtn = document.getElementById("cancelarEditBtn");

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
    <td class="acciones">
        <button type="button" class="btn_reporte"
            data-accion="editar"
            data-id="${u.ID_usuario}"
            data-nombre="${usuario}"
            data-rol="${rol}"
            data-estado="${estado}">Editar</button>
        <button type="button" class="btn_reporte"
            data-accion="eliminar"
            data-id="${u.ID_usuario}"
            data-nombre="${usuario}">Eliminar</button>
    </td>
`;
    tablaUsuarios.appendChild(fila);
        });
    } catch (error) {
        console.error("Error al cargar usuarios", error);
    }

}

// Escuchar clics en los botones Editar y Eliminar de la tabla
tablaUsuarios.addEventListener("click", async (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;

    const { accion, id, nombre, rol, estado } = boton.dataset;

    if (accion === "eliminar") {
        if (!confirm(`¿Seguro que deseas eliminar al usuario "${nombre}"?`)) return;

        const res = await fetch(`/api/usuarios/${id}`, { method: "DELETE" });
        if (res.ok) cargarUsuarios();
        else alert("No se pudo eliminar el usuario");
    }

    if (accion === "editar") {
        document.getElementById("editIdUsuario").value = id;
        document.getElementById("editNombre").value = nombre;
        document.getElementById("editRol").value = rol;
        document.getElementById("editEstado").value = estado;
        modalEditar.style.display = "flex";
    }
});

// Guardar cambios del modal de edición
formEditar.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("editIdUsuario").value;
    const rol = document.getElementById("editRol").value;
    const estado = document.getElementById("editEstado").value;

    const res = await fetch(`/api/usuarios/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rol, estado }),
    });

    if (res.ok) {
        modalEditar.style.display = "none";
        cargarUsuarios();
    } else {
        alert("Error al actualizar el usuario");
    }
});

cancelarEditBtn.addEventListener("click", () => {
    modalEditar.style.display = "none";
});

cargarUsuarios();


