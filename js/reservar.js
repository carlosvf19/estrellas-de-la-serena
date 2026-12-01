// RESERVAR: calendario con luna + noche B + pago simulado. Se usa en la portada y en la página de grupos.
(function () {
  const caja = document.getElementById("reserva");
  if (!caja) return;
  const grupo = caja.dataset.modo === "grupo";
  const url = new URLSearchParams(location.search);
  // Código de la publicación (?c=LANZA) para saber de dónde viene cada reserva
  const codigo = (url.get("c") || "").replace(/[^A-Z0-9]/gi, "").slice(0, 12).toUpperCase();
  const hoy = new Date();
  const est = { exp: "cena", personas: grupo ? 25 : 2, fecha: null, nocheB: null, mes: new Date(hoy.getFullYear(), hoy.getMonth(), 1) };
  if (!grupo && NEGOCIO.precios[url.get("e")]) est.exp = url.get("e");
  // Los anuncios abren la reserva ya preparada: ?e=cena (experiencia), ?p=4 (personas), ?d=semana (solo miércoles y jueves)
  const nPersonas = Number(url.get("p"));
  if (Number.isInteger(nPersonas) && nPersonas >= (grupo ? NEGOCIO.minGrupo : 1) && nPersonas <= (grupo ? NEGOCIO.maxGrupo : NEGOCIO.maxPersonas)) est.personas = nPersonas;
  let soloSemana = url.get("d") === "semana";
  const $ = s => caja.querySelector(s);
  const euros = n => n.toLocaleString(IDIOMA === "en" ? "en-GB" : "es-ES", { useGrouping: "always" }) + " €";
  const aviso = RAIZ + "privacidad.html" + (IDIOMA === "en" ? "#en" : "");

  const tarjetas = Object.keys(NEGOCIO.precios).map(k => `
    <label class="exp"><input type="radio" name="exp" value="${k}" ${k === est.exp ? "checked" : ""}>
      <span><b>${T.nombres[k]}</b><small>${T.notas[k]}</small></span><strong>${NEGOCIO.precios[k]} €</strong></label>`).join("");

  caja.innerHTML = `
    <div class="paso-izq">
      ${grupo ? "" : `<fieldset class="exps"><legend class="sr">${IDIOMA === "en" ? "Experience" : "Experiencia"}</legend>${tarjetas}</fieldset>`}
      <div class="linea"><span id="lp">${T.personas}</span>
        <div class="cuenta" role="group" aria-labelledby="lp">
          <button type="button" data-n="-1" aria-label="${T.menos}">−</button><output aria-live="polite">${est.personas}</output><button type="button" data-n="1" aria-label="${T.mas}">+</button>
        </div></div>
      ${grupo ? '<div class="turnos" aria-live="polite"></div>' : ""}
      <div class="cal"></div>
    </div>
    <div class="paso-der" aria-live="polite"></div>`;

  caja.querySelectorAll("[name=exp]").forEach(i => i.onchange = () => { est.exp = i.value; pintarDer(); });
  caja.querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    const min = grupo ? NEGOCIO.minGrupo : 1, max = grupo ? NEGOCIO.maxGrupo : NEGOCIO.maxPersonas;
    est.personas = Math.min(max, Math.max(min, est.personas + Number(b.dataset.n)));
    $("output").textContent = est.personas;
    if (est.fecha && !estadoNoche(est.fecha, est.personas).vale) est.fecha = est.nocheB = null;
    if (est.nocheB && est.nocheB !== "no" && !estadoNoche(est.nocheB, est.personas).vale) est.nocheB = null;
    pintarTurnos(); pintarCal(); pintarDer();
  });

  // Grupos de más de 15: dos turnos que se cambian
  function pintarTurnos() {
    if (!grupo) return;
    const n = est.personas, a = Math.ceil(n / 2);
    $(".turnos").innerHTML = n <= NEGOCIO.maxPersonas ? `<p>${T.unTurno}</p>` :
      `<p><b>${T.turno} 1 · ${a}</b>${T.miran}</p><p><b>${T.turno} 2 · ${n - a}</b>${T.cenan}</p><p class="cambio">${T.luego}</p>`;
  }

  function dibujoLuna(f) {
    const k = lunaIluminada(f), r = 7, x = (r * Math.abs(1 - 2 * k)).toFixed(1), lado = creciente(f) ? 1 : 0;
    return `<svg viewBox="-8 -8 16 16" aria-hidden="true"><circle r="7" fill="#33415e"/><path d="M0-7A7 7 0 0 ${lado} 0 7A${x} 7 0 0 ${k > .5 ? lado : 1 - lado} 0-7" fill="#f4e6c3"/></svg>`;
  }
  const calidad = k => k < .3 ? "oscuro" : k < .7 ? "medio" : "claro";

  function pintarCal() {
    const m = est.mes, limite = sumarDias(hoy, NEGOCIO.diasVista);
    const hueco = (m.getDay() + 6) % 7, dias = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let h = `<div class="cal-cab"><button type="button" class="ir" data-m="-1" aria-label="${T.anterior}" ${m <= hoy ? "disabled" : ""}>‹</button>
      <h3 aria-live="polite">${m.toLocaleDateString(IDIOMA === "en" ? "en-GB" : "es-ES", { month: "long", year: "numeric" })}</h3>
      <button type="button" class="ir" data-m="1" aria-label="${T.siguiente}" ${new Date(m.getFullYear(), m.getMonth() + 1, 1) > limite ? "disabled" : ""}>›</button></div>
      <div class="rejilla">${T.dias.map(d => `<span class="ds" aria-hidden="true">${d}</span>`).join("")}${"<i></i>".repeat(hueco)}`;
    for (let d = 1; d <= dias; d++) {
      const f = new Date(m.getFullYear(), m.getMonth(), d), s = aTexto(f), e = estadoNoche(s, est.personas), k = lunaIluminada(f);
      const vale = e.vale && (!soloSemana || esEntreSemana(s)) && (!grupo || (esEntreSemana(s) && f >= sumarDias(hoy, NEGOCIO.avisoGrupo)));
      if (vale) h += `<button type="button" class="dia ${calidad(k)}" data-f="${s}" aria-pressed="${s === est.fecha}" aria-label="${bonita(s)}, ${T[calidad(k)]}, ${e.libres} ${T.libres}">${d}${dibujoLuna(f)}</button>`;
      else if (e.motivo === "luna") h += `<span class="dia no llena" title="${T.llena}">${d}${dibujoLuna(f)}<span class="sr">${T.llena}</span></span>`;
      else h += `<span class="dia no"${e.motivo === "completa" ? ` title="${T.completa}"` : ""}>${d}</span>`;
    }
    h += `</div><p class="leyenda">${["oscuro", "medio", "claro", "llena"].map(c => `<span><i class="p ${c}"></i>${T[c]}</span>`).join("")}</p>`;
    if (soloSemana && !grupo) h += `<p class="leyenda">${T.semana} <button type="button" class="todas">${T.todas}</button></p>`;
    $(".cal").innerHTML = h;
    const todas = $(".todas"); if (todas) todas.onclick = () => { soloSemana = false; pintarCal(); };
    caja.querySelectorAll(".ir").forEach(b => b.onclick = () => { est.mes = new Date(m.getFullYear(), m.getMonth() + Number(b.dataset.m), 1); pintarCal(); });
    caja.querySelectorAll(".dia[data-f]").forEach(b => b.onclick = () => {
      est.fecha = b.dataset.f; est.nocheB = null;
      pintarCal(); pintarDer();
      caja.querySelector(`[data-f="${est.fecha}"]`)?.focus({ preventScroll: true });
      if (innerWidth < 860) $(".paso-der").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
  }

  function horas(s) {
    const f = aFecha(s);
    if (est.exp === "ruta") return `${T.rutaHora} ${hora(f, -180)}`;
    const obs = `${T.obsHora} ${hora(f, est.exp === "cena" ? 105 : 75)}`;
    return est.exp === "cena" ? `${T.cenaHora} ${hora(f, 0)} · ${obs}` : obs;
  }

  function pintarDer() {
    const der = $(".paso-der");
    if (!est.fecha) { der.innerHTML = `<p class="pista">${T.elige}</p>`; return; }
    // Guardar lo ya escrito por si se cambia la noche o las personas
    const antes = [...der.querySelectorAll("input:not([type=radio]),select")].map(i => [i.name, i.type === "checkbox" ? i.checked : i.value]);
    const k = lunaIluminada(aFecha(est.fecha)), opciones = nochesDespues(est.fecha, est.personas, 4, grupo);
    if (!opciones.length) est.nocheB = "no";
    const primera = grupo ? null : opciones.find(esEntreSemana);
    der.innerHTML = `<form novalidate>
      <p class="rotulo">${T.tuNoche}</p>
      <h3 class="noche">${bonita(est.fecha)}</h3>
      <p class="det">${horas(est.fecha)} <small>(${T.orientativa})</small><br>${T.luna} ${Math.round(k * 100)} % · ${T[calidad(k)]} · ${estadoNoche(est.fecha, est.personas).libres} ${T.libres}</p>
      <fieldset class="b"><legend>${T.tituloB}</legend><p>${opciones.length ? T.ayudaB : T.ningunaB}</p>
        ${opciones.map(o => `<label><input type="radio" name="b" value="${o}" ${est.nocheB === o ? "checked" : ""}><span>${bonita(o)}${o === primera ? ` <em>${T.recomendada}</em>` : ""}</span></label>`).join("")}
        <label><input type="radio" name="b" value="no" ${est.nocheB === "no" ? "checked" : ""}><span>${T.sinB}</span></label>
        <p class="err" data-e="b" role="alert"></p></fieldset>
      ${grupo ? `<label class="c">${T.empresa}<input name="empresa" autocomplete="organization"></label>` : ""}
      <label class="c">${T.nombre}<input name="nombre" autocomplete="name" required aria-describedby="e-n"></label><p class="err" id="e-n" data-e="nombre"></p>
      <label class="c">${T.email}<input name="email" type="email" autocomplete="email" required aria-describedby="e-m"></label><p class="err" id="e-m" data-e="email"></p>
      <label class="c">${T.idioma}<select name="idioma"><option value="es">Español</option><option value="en" ${IDIOMA === "en" ? "selected" : ""}>English</option></select></label>
      <label class="ok"><input type="checkbox" name="consent" required><span>${T.consent.replace("{p}", aviso)}</span></label><p class="err" data-e="consent"></p>
      <p class="total"><span>${T.total} <small>${est.personas} × ${NEGOCIO.precios[est.exp]} €</small></span><b>${euros(est.personas * NEGOCIO.precios[est.exp])}</b></p>
      <button class="boton" type="submit">${T.pagar}</button>
      <p class="sim">${T.simulado}</p></form>`;
    for (const [n, v] of antes) { const i = der.querySelector(`[name="${n}"]`); if (i) { if (i.type === "checkbox") i.checked = v; else i.value = v; } }
    der.querySelectorAll("[name=b]").forEach(i => i.onchange = () => est.nocheB = i.value);
    der.querySelector("form").onsubmit = enviar;
  }

  function enviar(ev) {
    ev.preventDefault();
    const f = ev.target, v = n => f.querySelector(`[name=${n}]`)?.value.trim() || "";
    const fallos = {};
    if (!est.nocheB) fallos.b = T.errB;
    if (!estadoNoche(est.fecha, est.personas).vale) fallos.b = T.errHueco.replace("{n}", est.personas);
    if (v("nombre").length < 2) fallos.nombre = T.errNombre;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) fallos.email = T.errEmail;
    if (!f.querySelector("[name=consent]").checked) fallos.consent = T.errConsent;
    f.querySelectorAll("[data-e]").forEach(p => p.textContent = fallos[p.dataset.e] || "");
    const primero = Object.keys(fallos)[0];
    if (primero) { f.querySelector(`[name=${primero}]`).focus(); return; }
    const r = crearReserva({
      tipo: grupo ? "grupo" : "salida", experiencia: est.exp, fecha: est.fecha, nocheB: est.nocheB === "no" ? null : est.nocheB,
      personas: est.personas, precio: est.personas * NEGOCIO.precios[est.exp], nombre: v("nombre"), email: v("email"), empresa: v("empresa"), idioma: v("idioma"), codigo
    });
    est.fecha = est.nocheB = null; pintarCal();
    $(".paso-der").innerHTML = `<div class="hecho" tabindex="-1"><p class="rotulo">${T.hecho}</p><h3 class="noche">${bonita(r.fecha)}</h3>
      <p>${T.codigo} <b class="cod">${r.id}</b></p>
      <p>${r.nocheB ? `${T.nocheB}: <b>${bonita(r.nocheB)}</b>` : T.devolucion}</p>
      <p>${T.avisaremos} ${T.encuentro}</p>
      <a class="boton" href="${RAIZ}mi-reserva.html?id=${r.id}${IDIOMA === "en" ? "&l=en" : ""}">${T.verReserva}</a></div>`;
    $(".hecho").focus();
  }
  pintarTurnos(); pintarCal(); pintarDer();
})();
