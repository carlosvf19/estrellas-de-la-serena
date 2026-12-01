// MI RESERVA: ver, cambiar de noche o anular con el código. También da el punto de encuentro.
(function () {
  const en = IDIOMA === "en", caja = document.getElementById("mi"), t = (es, ing) => en ? ing : es;
  if (en) { // es la misma página: en inglés se cambia el menú y el pie
    document.title = "My booking | Estrellas de La Serena";
    document.querySelector(".cab nav").innerHTML = '<a href="en/index.html#clouds">Cloudy?</a><a href="en/groups.html">Groups</a><a class="lang" href="mi-reserva.html" lang="es">Español</a><a class="boton" href="en/index.html#book">Book</a>';
    document.querySelector(".marca").href = "en/index.html";
    document.querySelector(".saltar").textContent = "Skip to content";
    document.querySelector(".pie .ancho").innerHTML = '<div><p><strong>Estrellas de La Serena</strong></p><p>Class project: fictional business, simulated payment.</p></div><div><a href="en/groups.html">Groups and companies</a><br><a href="privacidad.html#en">Privacy</a></div>';
  }
  const limpio = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const ESTADOS = {
    confirmada: t("Reservada", "Booked"), movida: t("Pasada a tu noche B por nubes", "Moved to your night B because of clouds"),
    anulada: t("Anulada, con devolución completa", "Cancelled, fully refunded"), devuelta: t("Cancelada por nubes, con devolución completa", "Cancelled because of clouds, fully refunded")
  };
  const MAPA = `<div class="mapa"><span class="muestra">${t("Ubicación de muestra", "Sample location")}</span><h2 style="margin:0">${t("Punto de encuentro", "Meeting point")}</h2>
    <ol style="padding-left:20px"><li>${t("Abre el mapa y descárgalo en tu móvil: en el campo puede no haber cobertura.", "Open the map and download it: there may be no signal in the countryside.")}</li><li>${t("Llega 15 minutos antes, con ropa de abrigo.", "Arrive 15 minutes early, with warm clothes.")}</li><li>${t("Al aparcar, apaga las luces: los ojos necesitan oscuridad.", "Once parked, turn off your lights: eyes need the dark.")}</li></ol>
    <a href="https://www.google.com/maps/search/?api=1&query=La+Serena+Badajoz" target="_blank" rel="noopener">${t("Abrir el mapa", "Open the map")}</a></div>`;

  function pintar(id, mensaje = "") {
    const r = id && buscar(id);
    let h = `<h1>${t("Mi reserva", "My booking")}</h1><form class="buscar"><label>${t("Tu código", "Your code")}<input name="id" placeholder="ES-XXXX" autocomplete="off" value="${limpio(id || "")}"></label><button class="boton oscuro">${t("Buscar", "Find")}</button></form><p role="status">${mensaje}</p>`;
    if (id && !r) h += `<p>${t("No encontramos ese código en este navegador. Comprueba que está bien escrito y que reservaste desde este dispositivo.", "We can't find that code in this browser. Check the spelling and that you booked on this device.")}</p>`;
    if (r) {
      const viva = activa(r) && aFecha(r.fecha) > new Date(); // hasta el día antes
      const otras = viva ? nochesDespues(aTexto(new Date()), r.personas, 8, r.tipo === "grupo").filter(s => s !== r.fecha) : [];
      const quienes = t(r.personas === 1 ? "persona" : "personas", r.personas === 1 ? "person" : "people");
      h += `<div class="ficha"><p class="rotulo">${r.id} · ${ESTADOS[r.estado]}</p><h2 class="noche" style="margin:0">${bonita(r.fecha)}</h2>
        <p>${T.nombres[r.experiencia]} · ${r.personas} ${quienes} · ${r.precio} € (${t("pago simulado", "simulated payment")})</p>
        ${activa(r) ? `<p>${r.nocheB ? `${T.nocheB}: <b>${bonita(r.nocheB)}</b>` : T.devolucion}</p>` : ""}
        ${viva ? `<label class="c">${t("Cambiar a otra noche", "Change to another night")}<select id="otra"><option value="">${t("Elige una noche", "Choose a night")}</option>${otras.map(s => `<option value="${s}">${bonita(s)}</option>`).join("")}</select></label>
        <div class="acc"><button class="boton" id="cambiar">${t("Cambiar de noche", "Change night")}</button><button class="boton borde" id="anular">${t("Anular y recuperar el dinero", "Cancel and get a refund")}</button></div>` : ""}</div>
        ${activa(r) ? MAPA : ""}${viva ? `<p style="margin-top:20px"><button class="boton oscuro" id="regalo">${t("Imprimir como regalo", "Print as a gift")}</button></p><div class="tarjeta"><p>Estrellas de La Serena</p><h2>${t("Te regalan una noche de estrellas", "Someone gave you a night of stars")}</h2><p>${T.nombres[r.experiencia]}</p><p>${bonita(r.fecha)}${r.nocheB ? ` · ${T.nocheB}: ${bonita(r.nocheB)}` : ""}</p><p>${r.id}</p></div>` : ""}`;
    }
    caja.innerHTML = h;
    caja.querySelector("form").onsubmit = e => { e.preventDefault(); pintar(caja.querySelector("[name=id]").value.trim().toUpperCase()); };
    const g = caja.querySelector("#regalo"); if (g) g.onclick = () => print();
    const c = caja.querySelector("#cambiar"), a = caja.querySelector("#anular");
    if (c) c.onclick = () => {
      const s = caja.querySelector("#otra").value;
      if (!s) return caja.querySelector("#otra").focus();
      // Si la noche B queda antes que la nueva noche, se le guarda la siguiente con sitio
      const b = !r.nocheB ? null : r.nocheB > s ? r.nocheB : nochesDespues(s, r.personas, 1, r.tipo === "grupo")[0] || null;
      cambiarReserva(r.id, { fecha: s, nocheB: b, estado: "confirmada" }, `el cliente cambia del ${r.fecha} al ${s}`);
      pintar(r.id, t("Cambio hecho. Tu plaza anterior queda libre.", "Changed. Your previous place is free again."));
    };
    if (a) a.onclick = () => {
      if (a.dataset.seguro) { anular(r.id); return pintar(r.id, t("Reserva anulada. Te devolvemos todo el dinero (simulado) y tu plaza queda libre.", "Booking cancelled. Full refund (simulated) and your place is free again.")); }
      a.dataset.seguro = 1; a.textContent = t("¿Seguro? Pulsa otra vez para anular", "Sure? Press again to cancel");
    };
  }
  pintar(new URLSearchParams(location.search).get("id"));
})();
