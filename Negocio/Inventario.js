const cuerpoTabla = document.querySelector("#cuerpo-tabla");
const filtroBtn = document.getElementById("filtroBtn");
const menuFiltro = document.getElementById("menuFiltro");
const filtroTipo = document.getElementById("filtroTipo");
const filtroEstado = document.getElementById("filtroEstado");
const limpiarFiltroBtn = document.getElementById("limpiarFiltroBtn");
const buscarInput = document.getElementById("buscarInput");
const buscarBtn = document.getElementById("buscarBtn");

let listaMaquinas = [];
let listaRepuestos = [];

function normalizar(texto) {
    return String(texto || "").trim().toLowerCase();
}

function renderizarTabla() {
    const tipo = filtroTipo.value;
    const estado = normalizar(filtroEstado.value);
    const busqueda = normalizar(buscarInput.value);

    cuerpoTabla.innerHTML = "";

    const mostrarMaquinas = tipo === "todos" || tipo === "maquinas";
    const mostrarRepuestos = tipo === "todos" || tipo === "repuestos";

    let totalFilas = 0;

    if (mostrarMaquinas) {
        listaMaquinas
            .filter((m) => estado === "todos" || normalizar(m.Estado) === estado)
            .filter((m) => !busqueda || `${m.Serial_Maquina} ${m.Nombre_Maquina}`.toLowerCase().includes(busqueda))
            .forEach((m) => {
                const fila = document.createElement("tr");
                fila.innerHTML = `
                    <td><input type="checkbox" class="check-item" data-tipo="maquina" data-id="${m.Serial_Maquina}"></td>
                    <td>${m.Serial_Maquina}</td>
                    <td>${m.Nombre_Maquina}</td>
                    <td>${m.Estado}</td>
                    <td>${m.Cantidad ?? 1}</td>
                    <td>${m.Ubicacion || "—"}</td>
                    <td>${m.Proveedor || "—"}</td>
                `;
                cuerpoTabla.appendChild(fila);
                totalFilas++;
            });
    }

    if (mostrarRepuestos) {
        listaRepuestos
            .filter((r) => estado === "todos" || normalizar(r.Estado) === estado)
            .filter((r) => !busqueda || `${r.Serial_Repuesto} ${r.Nombre_Repuesto}`.toLowerCase().includes(busqueda))
            .forEach((r) => {
                const fila = document.createElement("tr");
                fila.innerHTML = `
                    <td><input type="checkbox" class="check-item" data-tipo="repuesto" data-id="${r.Serial_Repuesto}"></td>
                    <td>${r.Serial_Repuesto}</td>
                    <td>${r.Nombre_Repuesto}</td>
                    <td>${r.Estado}</td>
                    <td>${r.Cantidad}</td>
                    <td>${r.Ubicacion || "—"}</td>
                    <td>${r.Proveedor || "—"}</td>
                `;
                cuerpoTabla.appendChild(fila);
                totalFilas++;
            });
    }

    if (totalFilas === 0) {
        cuerpoTabla.innerHTML = `<tr><td colspan="7">No se encontraron elementos con ese filtro.</td></tr>`;
    }
}

async function cargarInventario() {
    try {
        const res = await fetch("/api/inventario");
        const { maquinas, repuestos } = await res.json();

        listaMaquinas = maquinas || [];
        listaRepuestos = repuestos || [];

        renderizarTabla();
    } catch (error) {
        console.error("Error al cargar inventario:", error);
    }
}

// Abrir / cerrar menú de filtros
filtroBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    menuFiltro.hidden = !menuFiltro.hidden;
});

document.addEventListener("click", (e) => {
    if (!menuFiltro.hidden && !menuFiltro.contains(e.target) && e.target !== filtroBtn) {
        menuFiltro.hidden = true;
    }
});

// Aplicar filtros al cambiar cualquier opción o escribir en el buscador
filtroTipo.addEventListener("change", renderizarTabla);
filtroEstado.addEventListener("change", renderizarTabla);
buscarInput.addEventListener("input", renderizarTabla);
buscarBtn.addEventListener("click", renderizarTabla);

limpiarFiltroBtn.addEventListener("click", () => {
    filtroTipo.value = "todos";
    filtroEstado.value = "todos";
    buscarInput.value = "";
    renderizarTabla();
});

cargarInventario();
