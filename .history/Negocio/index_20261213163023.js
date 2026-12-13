const totalMaquinas = document.getElementById("ID-Maquinas");
const maquinasDanadas = document.getElementById("Estado-MaquinasD");
const maquinasFuncionando = document.getElementById("Estado-MaquinasF");

async function cargarDashboard() {
    if (!totalMaquinas) return; // Por si app.js se carga en otra página sin estas tarjetas

    try {
        const res = await fetch("/api/dashboard");
        const datos = await res.json();

        totalMaquinas.textContent = datos.total ?? 0;
        maquinasFuncionando.textContent = datos.funcionando ?? 0;
        maquinasDanadas.textContent = datos.danadas ?? 0;
    } catch (error) {
        console.error("Error al cargar el dashboard:", error);
    }
}

cargarDashboard();