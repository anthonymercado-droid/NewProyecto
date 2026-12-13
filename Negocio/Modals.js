// Modales para agregar máquina y repuesto
const modal_maquina = document.getElementById("Modal_Maquina");
const modal_repuesto = document.getElementById("Modal_Repuesto");
const modal_reporte = document.getElementById("Modal_Reporte")
const modal_taller = document.getElementById("modal_orden")
const modal_registro = document.getElementById("Modal_Registro")

//Maquina
function abrir_modal_maquina() {
    if (modal_maquina) modal_maquina.style.display = "flex";
}

function cerrar_modal_maquina() {
    if (modal_maquina) modal_maquina.style.display = "none";
}

//Repuesto

function abrir_modal_repuesto() {
    if (modal_repuesto) modal_repuesto.style.display = "flex";
}

function cerrar_modal_repuesto() {
    if (modal_repuesto) modal_repuesto.style.display = "none";
}

//Reportes

function abrir_modal_reporte() {
    if (modal_reporte) modal_reporte.style.display = "flex";
}

function cerrar_modal_reporte() {
    if (modal_reporte) modal_reporte.style.display = "none";
}

//Taller

function abrir_modal_taller() {
    if (modal_taller) modal_taller.style.display = "flex";
}

function cerrar_modal_taller() {
    if (modal_taller) modal_taller.style.display = "none";
}

//Login

function abrir_modal_registro() {
    if (modal_registro) modal_registro.style.display = "flex";
}

function cerrar_modal_registro() {
    if (modal_registro) modal_registro.style.display = "none";
}


// Cerrar cualquier modal al hacer clic en el fondo oscuro
window.addEventListener("click", (e) => {
    if (e.target === modal_maquina) cerrar_modal_maquina();
    if (e.target === modal_repuesto) cerrar_modal_repuesto();
    if (e.target === modal_reporte) cerrar_modal_reporte();
    if (e.target === modal_taller) cerrar_modal_taller();
    if (e.target === modal_registro) cerrar_modal_registro();
});

//Maquinas

const agregar_maquina = document.getElementById("agregarBtn");
if (agregar_maquina) agregar_maquina.addEventListener("click", abrir_modal_maquina);

const cancelar_maquina = document.getElementById("cancelarBtn");
if (cancelar_maquina) cancelar_maquina.addEventListener("click", cerrar_modal_maquina);

//Repuestos

const agregar_repuesto = document.getElementById("agregarRepuestoBtn");
if (agregar_repuesto) agregar_repuesto.addEventListener("click", abrir_modal_repuesto);

const cancelar_repuesto = document.getElementById("cancelarRepuestoBtn");
if (cancelar_repuesto) cancelar_repuesto.addEventListener("click", cerrar_modal_repuesto);

//reporte

const abrir_reporte = document.getElementById("abrir_modal_reporte");
if (abrir_reporte) abrir_reporte.addEventListener("click", abrir_modal_reporte)

const cerrar_reporte = document.getElementById("cerrar_modal_reporte")
if (cerrar_reporte) cerrar_reporte.addEventListener("click", cerrar_modal_reporte)


//Taller

const abrir_taller = document.getElementById("nuevaOrdenBtn");
if (modal_taller) abrir_reporte.addEventListener("click", abrir_modal_reporte);

const cerrar_taller = document.getElementById("cancelar_orden");
if (modal_taller) cerrar_reporte.addEventListener("click", cerrar_modal_reporte);

//Login

const abrir_registro = document.getElementById("Registro");
if (abrir_registro) abrir_registro.addEventListener("click", abrir_modal_registro);

const cerrar_registro = document.getElementById("cerrar_modal_registro");
if (cerrar_registro) cerrar_registro.addEventListener("click", cerrar_modal_registro);
