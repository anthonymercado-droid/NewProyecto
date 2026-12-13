const cuerpoTabla = document.querySelector("#cuerpo-tabla");

async function cargarInventario() {
    try {
        const res = await fetch("/api/inventario");
        const { maquinas, repuestos } = await res.json();

        cuerpoTabla.innerHTML = "";

        maquinas.forEach((m) => {
            const fila = document.createElement("tr");
            fila.innerHTML = `
                <td><input type="checkbox" class="check-item" data-tipo="maquina" data-id="${m.Serial}"></td>
                <td>${m.Serial_Maquina}</td>
                <td>${m.Nombre_Maquina}</td>
                <td>${m.Estado}</td>
                <td>${m.Cantidad ?? 1}</td>
                <td>${m.Proveedor || "—"}</td>
            `;
            cuerpoTabla.appendChild(fila);
        });

        repuestos.forEach((r) => {
            const fila = document.createElement("tr");
            fila.innerHTML = `
                <td><input type="checkbox" class="check-item" data-tipo="repuesto" data-id="${r.Id}"></td>
                <td>${r.Serial_Repuesto}</td>
                <td>${r.Nombre_Repuesto}</td>
                <td>${r.Estado}</td>
                <td>${r.Cantidad}</td>
                <td>${r.Proveedor || "—"}</td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    } catch (error) {
        console.error("Error al cargar inventario:", error);
    }
}

cargarInventario();


