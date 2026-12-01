// CIELO: luna y puesta de sol. Se calcula, no hay que rellenar nada a mano.
const rad = g => g * Math.PI / 180;

// Parte de la luna iluminada (0 a 1) a las 21 h UTC de ese día. Fórmula abreviada de Meeus.
function lunaIluminada(fecha) {
  const t = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 21);
  const c = (t / 86400000 + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * c;   // elongación media
  const M = 357.5291092 + 35999.0502909 * c;    // anomalía del Sol
  const L = 134.9633964 + 477198.8675055 * c;   // anomalía de la Luna
  const i = 180 - D - 6.289 * Math.sin(rad(L)) + 2.1 * Math.sin(rad(M))
    - 1.274 * Math.sin(rad(2 * D - L)) - 0.658 * Math.sin(rad(2 * D))
    - 0.214 * Math.sin(rad(2 * L)) - 0.11 * Math.sin(rad(D));
  return (1 + Math.cos(rad(i))) / 2;
}
const creciente = f => lunaIluminada(sumarDias(f, 1)) > lunaIluminada(f);

// Puesta de sol, como momento exacto (Date)
function puestaDeSol(f) {
  const J = Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 86400000 - 10957) - NEGOCIO.lon / 360;
  const M = 357.5291 + 0.98560028 * J;
  const C = 1.9148 * Math.sin(rad(M)) + 0.02 * Math.sin(rad(2 * M));
  const lam = M + C + 282.9372;
  const transito = J + 0.0053 * Math.sin(rad(M)) - 0.0069 * Math.sin(rad(2 * lam));
  const dec = Math.asin(Math.sin(rad(lam)) * Math.sin(rad(23.44)));
  const w = Math.acos((Math.sin(rad(-0.833)) - Math.sin(rad(NEGOCIO.lat)) * Math.sin(dec)) / (Math.cos(rad(NEGOCIO.lat)) * Math.cos(dec)));
  return new Date(Date.UTC(2000, 0, 1, 12) + (transito + w / (2 * Math.PI)) * 86400000);
}
// Hora de la puesta de sol más unos minutos, redondeada al cuarto de hora
function hora(f, minutos) {
  const d = new Date(Math.round((puestaDeSol(f).getTime() + minutos * 60000) / 900000) * 900000);
  return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: NEGOCIO.zona });
}

// Fechas como texto "2026-12-10", sin líos de zona horaria
const aTexto = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const aFecha = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const sumarDias = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n);
const bonita = (s, lang = IDIOMA) => aFecha(s).toLocaleDateString(lang === "en" ? "en-GB" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
const esEntreSemana = s => NEGOCIO.diasEntreSemana.includes(aFecha(s).getDay());
