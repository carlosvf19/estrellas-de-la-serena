// ALMACÉN: dónde se guardan las reservas.
// Se guardan en localStorage, es decir, en este navegador. Para usarlo de verdad solo habría que
// cambiar leer() y guardar() por una base de datos: el resto de la web no se toca.
const CLAVE = "estrellas-reservas", CLAVE_DUDAS = "estrellas-dudas", CLAVE_NOCHES = "estrellas-noches";
const memoria = {}; // por si el navegador no deja usar localStorage
function leer(clave, vacio = []) { try { return JSON.parse(localStorage.getItem(clave)) ?? memoria[clave] ?? vacio; } catch { return memoria[clave] ?? vacio; } }
function guardar(clave, v) { memoria[clave] = v; try { localStorage.setItem(clave, JSON.stringify(v)); } catch {} }

const reservas = () => leer(CLAVE);
const buscar = id => reservas().find(r => r.id === String(id).trim().toUpperCase());
const activa = r => r.estado === "confirmada" || r.estado === "movida";

// Plazas ocupadas una noche. Se cuentan al momento: por eso, al anular, la plaza queda libre sola.
// La noche B también cuenta como ocupada hasta que la noche A se confirma.
const ocupadas = (fecha, sinId) => reservas()
  .filter(r => activa(r) && r.id !== sinId && (r.fecha === fecha || r.nocheB === fecha))
  .reduce((n, r) => n + r.personas, 0);

// ¿Se puede vender esa noche a tantas personas?
function estadoNoche(fecha, personas = 1, sinId) {
  const f = aFecha(fecha), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  if (f <= hoy || f > sumarDias(hoy, NEGOCIO.diasVista) || !NEGOCIO.diasSalida.includes(f.getDay())) return { vale: false, motivo: "no", libres: 0 };
  if (lunaIluminada(f) >= NEGOCIO.lunaLlena) return { vale: false, motivo: "luna", libres: 0 };
  if (leer(CLAVE_NOCHES, {})[fecha] === "cancelada") return { vale: false, motivo: "completa", libres: 0 };
  const usadas = ocupadas(fecha, sinId);
  // Un grupo de más de 15 ocupa la noche entera (dos turnos) y solo entra entre semana
  if (personas > NEGOCIO.maxPersonas) {
    if (f < sumarDias(hoy, NEGOCIO.avisoGrupo) || !esEntreSemana(fecha) || personas > NEGOCIO.maxGrupo) return { vale: false, motivo: "no", libres: 0 };
    return { vale: usadas === 0, motivo: usadas ? "completa" : "", libres: usadas ? 0 : NEGOCIO.maxGrupo };
  }
  const libres = Math.max(0, NEGOCIO.maxPersonas - usadas);
  return { vale: libres >= personas, motivo: libres >= personas ? "" : "completa", libres };
}

// Las próximas noches con sitio después de una fecha (para ofrecer la noche B)
function nochesDespues(fecha, personas, cuantas = 5, soloEntreSemana = false) {
  const lista = [];
  for (let i = 1; i <= 21 && lista.length < cuantas; i++) {
    const s = aTexto(sumarDias(aFecha(fecha), i));
    if (soloEntreSemana && !esEntreSemana(s)) continue;
    if (estadoNoche(s, personas).vale) lista.push(s);
  }
  return lista;
}

function crearReserva(datos) {
  const todas = reservas(), letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id;
  do { id = "ES-" + Array.from({ length: 4 }, () => letras[Math.floor(Math.random() * letras.length)]).join(""); } while (todas.some(r => r.id === id));
  const r = { id, creada: new Date().toISOString(), estado: "confirmada", ...datos, consentimiento: new Date().toISOString(), historial: [`${aTexto(new Date())}: reserva creada (pago simulado)`] };
  guardar(CLAVE, [...todas, r]);
  return r;
}
function cambiarReserva(id, cambios, nota) {
  guardar(CLAVE, reservas().map(r => r.id === id ? { ...r, ...cambios, historial: [...r.historial, `${aTexto(new Date())}: ${nota}`] } : r));
}
const anular = id => cambiarReserva(id, { estado: "anulada", nocheB: null }, "anulada por el cliente; plaza liberada y devolución simulada");

// Botón de Elena: cancela la noche y cada reserva pasa sola a su noche B o a devolución
function cancelarPorNubes(fecha) {
  const noches = leer(CLAVE_NOCHES, {}); noches[fecha] = "cancelada"; guardar(CLAVE_NOCHES, noches);
  let movidas = 0, devueltas = 0;
  for (const r of reservas().filter(activa)) {
    if (r.fecha === fecha && r.nocheB) {
      cambiarReserva(r.id, { fecha: r.nocheB, fechaOriginal: fecha, nocheB: null, estado: "movida" }, `nubes el ${fecha}: pasa a su noche B, ${r.nocheB}`); movidas++;
    } else if (r.fecha === fecha) {
      cambiarReserva(r.id, { estado: "devuelta" }, `nubes el ${fecha}: devolución completa (simulada)`); devueltas++;
    } else if (r.nocheB === fecha) cambiarReserva(r.id, { nocheB: null }, `su noche B (${fecha}) se ha cancelado`);
  }
  return { movidas, devueltas };
}
// Noche despejada: se libera la noche B de todos los que salen hoy
function confirmarNoche(fecha) {
  const noches = leer(CLAVE_NOCHES, {}); noches[fecha] = "confirmada"; guardar(CLAVE_NOCHES, noches);
  for (const r of reservas().filter(r => activa(r) && r.fecha === fecha && r.nocheB)) cambiarReserva(r.id, { nocheB: null }, "noche despejada: se libera su noche B");
}
