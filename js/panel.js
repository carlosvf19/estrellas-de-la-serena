// PANEL DE ELENA: noches, reservas, dudas sin responder y las cifras para saber si las ideas funcionan.
// Versión de clase: sin contraseña, porque los datos solo están en este navegador.
(function () {
  const caja = document.getElementById("panel");
  const limpio = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const euros = n => n.toLocaleString("es-ES", { useGrouping: "always" }) + " €";
  const suma = lista => lista.reduce((n, r) => n + r.personas, 0);

  function pintar(mensaje = "") {
    const rs = reservas(), vivas = rs.filter(activa), noches = leer(CLAVE_NOCHES, {}), dudas = leer(CLAVE_DUDAS);
    const fechas = [...new Set(vivas.map(r => r.fecha))].sort();
    const entre = fechas.filter(esEntreSemana);
    const media = entre.length ? suma(vivas.filter(r => esEntreSemana(r.fecha))) / entre.length : 0;
    const movidas = rs.filter(r => r.fechaOriginal), devueltas = rs.filter(r => r.estado === "devuelta");
    const salvado = movidas.filter(activa).reduce((n, r) => n + r.precio, 0);
    const porCodigo = {}; rs.forEach(r => { if (r.codigo) porCodigo[r.codigo] = (porCodigo[r.codigo] || 0) + 1; });
    const filasNoches = fechas.map(f => {
      const n = suma(vivas.filter(r => r.fecha === f)), b = suma(vivas.filter(r => r.nocheB === f));
      const botones = noches[f] === "confirmada" ? "Despejado, confirmada" : `<button class="mini" data-ok="${f}">Despejado: salimos</button><button class="mini" data-nubes="${f}">Nublado: cancelar</button>`;
      return `<tr><td>${bonita(f, "es")}</td><td>${n}${n > 15 ? ` (turnos de ${Math.ceil(n / 2)} y ${Math.floor(n / 2)})` : " de 15"}</td><td>${b}</td><td>${botones}</td></tr>`;
    }).join("");
    const filasReservas = rs.map(r => `<tr><td>${r.id}</td><td>${r.fecha}</td><td>${r.nocheB || (r.fechaOriginal ? "usada" : "no")}</td><td>${limpio(r.nombre)}${r.empresa ? ` (${limpio(r.empresa)})` : ""}${r.idioma === "en" ? " · inglés" : ""}</td><td>${r.personas}</td><td>${euros(r.precio)}</td><td>${r.estado}</td></tr>`).join("");

    caja.innerHTML = `<h1>Panel de Elena</h1><p>Las reservas guardadas en este navegador. ${rs.some(r => r.muestra) ? '<span class="muestra">Hay datos de muestra</span>' : ""}</p><p role="status"><b>${mensaje}</b></p>
      <div class="cifras"><div><b>${vivas.length}</b>reservas activas</div><div><b>${media.toFixed(1).replace(".", ",")}</b>personas por salida entre semana</div>
      <div><b>${euros(salvado)}</b>salvados con la noche B (${movidas.length} reservas movidas, ${devueltas.length} devueltas)</div><div><b>${vivas.filter(r => r.personas > 15).length}</b>grupos en dos turnos</div></div>
      <h2>Noches</h2><div class="tabla"><table><thead><tr><th>Noche</th><th>Personas</th><th>Plazas guardadas como noche B</th><th>Cielo</th></tr></thead><tbody>${filasNoches || '<tr><td colspan="4">Todavía no hay reservas.</td></tr>'}</tbody></table></div>
      <h2>Reservas</h2><div class="tabla"><table><thead><tr><th>Código</th><th>Noche</th><th>Noche B</th><th>Quién</th><th>Personas</th><th>Total</th><th>Estado</th></tr></thead><tbody>${filasReservas || '<tr><td colspan="7">Ninguna.</td></tr>'}</tbody></table></div>
      <h2>De qué publicación vienen</h2><p>${Object.entries(porCodigo).map(([c, n]) => `${limpio(c)}: ${n}`).join(" · ") || "Ninguna reserva con código todavía."}</p>
      <h2>Dudas que el asistente no supo contestar</h2>${dudas.length ? `<ul>${dudas.map(d => `<li>${limpio(d.q)} (${d.f})</li>`).join("")}</ul>` : "<p>Ninguna.</p>"}
      <p style="margin-top:34px"><button class="mini" id="muestra">Cargar datos de muestra</button><button class="mini" id="csv">Descargar reservas (CSV)</button><button class="mini" id="vaciar">Vaciar todo</button></p>`;

    caja.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => { confirmarNoche(b.dataset.ok); pintar("Noche confirmada. Las noches B de ese grupo quedan libres."); });
    caja.querySelectorAll("[data-nubes]").forEach(b => b.onclick = () => { const x = cancelarPorNubes(b.dataset.nubes); pintar(`Noche cancelada. Pasan a su noche B: ${x.movidas}. Devueltas: ${x.devueltas}.`); });
    const v = caja.querySelector("#vaciar");
    v.onclick = () => {
      if (!v.dataset.seguro) { v.dataset.seguro = 1; v.textContent = "¿Seguro? Pulsa otra vez"; return; }
      guardar(CLAVE, []); guardar(CLAVE_DUDAS, []); guardar(CLAVE_NOCHES, {}); pintar("Vacío.");
    };
    caja.querySelector("#muestra").onclick = () => {
      const s = nochesDespues(aTexto(sumarDias(new Date(), 2)), 5, 2);
      [[2, "cena", "LANZA", 0], [4, "estrellas", "", 0], [3, "cena", "NOCHEB", 1]].forEach(([n, e, c, i], k) => crearReserva({
        muestra: true, tipo: "salida", experiencia: e, fecha: s[i], nocheB: k === 1 ? null : nochesDespues(s[i], n, 1)[0] || null, personas: n,
        precio: n * NEGOCIO.precios[e], nombre: `Muestra ${k + 1}`, email: "muestra@example.com", empresa: "", idioma: k ? "es" : "en", codigo: c
      }));
      pintar("Datos de muestra cargados.");
    };
    caja.querySelector("#csv").onclick = () => {
      const cols = ["id", "estado", "fecha", "nocheB", "experiencia", "personas", "precio", "nombre", "email", "empresa", "idioma", "codigo", "creada"];
      // El apóstrofo evita que una hoja de cálculo ejecute un texto que empiece por = + - @
      const celda = x => `"${String(x ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + [cols.join(";"), ...rs.map(r => cols.map(c => celda(r[c])).join(";"))].join("\n")], { type: "text/csv" }));
      a.download = "reservas.csv"; a.click();
    };
  }
  pintar();
})();
