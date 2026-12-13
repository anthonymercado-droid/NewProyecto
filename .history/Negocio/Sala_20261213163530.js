const contenedorSalas = document.getElementById("Salas");
const modalSala = document.getElementById("Modal_Sala");
const tituloModalSala = document.getElementById("tituloModalSala");
const listaMaquinasSala = document.getElementById("listaMaquinasSala");
const cerrarBtn = document.getElementById("cerrarModalSalaBtn");
const cerrarX = document.getElementById("cerrarModalSalaX");

// 1. Pedir las salas a Node y crear una card por cada una
async function cargarSalas() {
    const res = await fetch("/api/salas");
    const salas = await res.json();

    contenedorSalas.innerHTML = "";
    salas.forEach((sala) => crearTarjetaSala(sala));
}

// 2. Molde que crea cada card
function crearTarjetaSala(sala) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("card-sala");

    tarjeta.innerHTML = `
        <h2 class="nombre-sala">${sala.nombre}</h2>
        <p class="info-sala">Máquinas registradas: ${sala.cantidadMaquinas}</p>
        <p class="info-sala">Haz clic en el nombre para ver detalle</p>
    `;

    const titulo = tarjeta.querySelector(".nombre-sala");
    titulo.addEventListener("click", () => abrirModalSala(sala.nombre));

    contenedorSalas.appendChild(tarjeta);
}

// 3. Abrir el modal y cargar solo las máquinas de esa sala
async function abrirModalSala(nombreSala) {
    tituloModalSala.textContent = nombreSala;
    listaMaquinasSala.innerHTML = "<tr><td colspan='3'>Cargando...</td></tr>";
    modalSala.style.display = "flex";

    const res = await fetch(`/api/salas/${encodeURIComponent(nombreSala)}/maquinas`);
    const maquinas = await res.json();

    listaMaquinasSala.innerHTML = "";

    maquinas.forEach((m) => {
        const fila = document.createElement("tr");
        // Ajusta m.Maquina, m.Estado y m.Mantenimiento a los nombres de tu View
        const claseEstado = m.Estado === "Funcionando" ? "badge-ok" : "badge-bad";
        const claseMant = m.Mantenimiento === "Realizado" ? "badge-ok" : "badge-warn";

        fila.innerHTML = `
            <td>${m.Nombre_Maquina}</td>
            <td><span class="badge ${claseEstado}">${m.Estado}</span></td>
            <td><span class="badge ${claseMant}">${m.Mantenimiento}</span></td>
        `;
        listaMaquinasSala.appendChild(fila);
    });
}

function cerrarModalSala() {
    modalSala.style.display = "none";
}

cerrarBtn.addEventListener("click", cerrarModalSala);
cerrarX.addEventListener("click", cerrarModalSala);
window.addEventListener("click", (e) => {
    if (e.target === modalSala) cerrarModalSala();
});

cargarSalas();