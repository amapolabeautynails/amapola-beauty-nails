const SUPABASE_URL = "https://cxpdshvadmndbahvimpd.supabase.co";
const SUPABASE_KEY = "sb_publishable_epu924EgByQjeBqI-t5lBw_eJwHrqd1"

const servicios = [
  { nombre: "Manicure permanente", precio: 15000, minutos: 90 },
  { nombre: "Soft gel", precio: 22000, minutos: 150 },
  { nombre: "Polygel", precio: 25000, minutos: 160 },
  { nombre: "Kapping", precio: 18000, minutos: 60 }
];

const selector = document.getElementById("servicio");

if (selector) {
  servicios.forEach(servicio => {
    const opcion = document.createElement("option");
    opcion.value = servicio.nombre;
    opcion.textContent =
      `${servicio.nombre} - $${servicio.precio.toLocaleString("es-CL")} (${servicio.minutos} min)`;
    selector.appendChild(opcion);
  });
}

const fecha = document.getElementById("fecha");

if (fecha) {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  fecha.min = manana.toISOString().split("T")[0];
}

const formulario = document.getElementById("form-reserva");

if (formulario) {
  formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const mensaje = document.getElementById("mensaje");

    mensaje.textContent =
      "Tu solicitud está preparada. Próximamente habilitaremos la confirmación de reservas.";
  });
}
