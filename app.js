const SUPABASE_URL = "https://cxpdshvadmndbahvimpd.supabase.co";
const SUPABASE_KEY = "sb_publishable_epu924EgByQjeBqI-t5lBw_eJwHrqd1"


async function cargarServicios() {
  const selector = document.getElementById("servicio");
  const lista = document.getElementById("lista-servicios");

  try {
    const respuesta = await fetch(
      `${SUPABASE_URL}/rest/v1/services?select=name,price_clp,duration_minutes&active=eq.true&order=name.asc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    if (!respuesta.ok) throw new Error("No se pudieron cargar los servicios.");

    const servicios = await respuesta.json();

    selector.innerHTML = '<option value="">Selecciona un servicio</option>';

    servicios.forEach(servicio => {
      const opcion = document.createElement("option");
      opcion.value = servicio.name;
      opcion.textContent =
        `${servicio.name} - $${servicio.price_clp.toLocaleString("es-CL")} (${servicio.duration_minutes} min)`;
      opcion.dataset.minutos = servicio.duration_minutes;
      selector.appendChild(opcion);
    });

    if (lista) {
      lista.innerHTML = "";
      servicios.forEach(servicio => {
        const elemento = document.createElement("p");
        elemento.textContent =
          `${servicio.name}: $${servicio.price_clp.toLocaleString("es-CL")} · ${servicio.duration_minutes} min`;
        lista.appendChild(elemento);
      });
    }
  } catch (error) {
    console.error(error);
    selector.innerHTML = '<option value="">Error al cargar servicios</option>';
  }
}

const fecha = document.getElementById("fecha");
const hora = document.getElementById("hora");
const selector = document.getElementById("servicio");

function actualizarHorarios() {
  if (!hora || !selector) return;

  hora.innerHTML = '<option value="">Selecciona una hora</option>';

  const opcion = selector.options[selector.selectedIndex];
  const minutos = Number(opcion?.dataset.minutos || 0);

  if (!minutos) return;

  for (let h = 9; h < 20; h++) {
    if (h * 60 + minutos > 20 * 60) continue;

    const valor = `${String(h).padStart(2, "0")}:00`;
    const item = document.createElement("option");
    item.value = valor;
    item.textContent = valor;
    hora.appendChild(item);
  }
}

if (selector) {
  selector.addEventListener("change", actualizarHorarios);
}

if (fecha) {
  const minimo = new Date(Date.now() + 24 * 60 * 60 * 1000);
  fecha.min = [
    minimo.getFullYear(),
    String(minimo.getMonth() + 1).padStart(2, "0"),
    String(minimo.getDate()).padStart(2, "0")
  ].join("-");
}

const formulario = document.getElementById("form-reserva");

if (formulario) {
  formulario.addEventListener("submit", async function(event) {
    event.preventDefault();

    const mensaje = document.getElementById("mensaje");
    const boton = formulario.querySelector('button[type="submit"]');

    const datos = {
      customer_name: document.getElementById("nombre").value.trim(),
      customer_phone: document.getElementById("telefono").value.trim(),
      service: selector.value,
      booking_date: fecha.value,
      booking_time: hora.value
    };

    if (!datos.service || !datos.booking_date || !datos.booking_time) {
      mensaje.textContent = "Completa todos los campos.";
      return;
    }

    const fechaHora = new Date(`${datos.booking_date}T${datos.booking_time}:00`);
    if (fechaHora.getTime() < Date.now() + 24 * 60 * 60 * 1000) {
      mensaje.textContent = "Debes reservar con al menos 24 horas de anticipación.";
      return;
    }

    boton.disabled = true;
    mensaje.textContent = "Enviando tu solicitud...";

    try {
      const respuesta = await fetch(
        `${SUPABASE_URL}/rest/v1/rpc/create_booking`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ payload: datos })
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          typeof resultado.message === "string"
            ? resultado.message
            : "No fue posible completar la reserva. Verifica el horario."
        );
      }

      mensaje.textContent =
        "¡Reserva confirmada! 🌷 Te esperamos en Amapola Beauty Nails.";

      formulario.reset();
      actualizarHorarios();

    } catch (error) {
      mensaje.textContent = error.message;
    } finally {
      boton.disabled = false;
    }
  });
}

cargarServicios();
