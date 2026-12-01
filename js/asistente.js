// ASISTENTE: responde las dudas que más llegan al correo. Solo contesta lo que está en esta lista.
// Si no lo sabe, lo dice, y apunta la pregunta para que Elena la vea en el panel.
(function () {
  const en = IDIOMA === "en";
  const base = RAIZ + (en ? "en/" : "");
  const enPortada = !!document.getElementById(en ? "clouds" : "nubes");
  const ir = (es, ing) => (enPortada ? "" : base + "index.html") + "#" + (en ? ing : es);
  const DUDAS = [
    { b: en ? "What if it's cloudy?" : "¿Y si está nublado?", re: /nub|nieb|lluv|llov|llue|tiempo|cloud|rain|weather/i, a: ir("nubes", "clouds"),
      r: en ? "Elena decides at 16:00 that day. If it is cloudy you move to your night B, or get a full refund if you chose that." : "Elena decide ese día a las 16:00. Si está nublado pasas a tu noche B; si elegiste devolución, te devolvemos todo el dinero." },
    { b: en ? "Groups and companies" : "Grupos y empresas", re: /grupo|empresa|equipo|group|compan|team/i, a: base + (en ? "groups.html" : "grupos.html"),
      r: en ? "Up to 30 people on Wednesdays or Thursdays, in two groups of 15 at most: one stargazes while the other has dinner, then you swap. €60 per person." : "Hasta 30 personas, miércoles o jueves, en dos turnos de 15 como mucho: uno mira estrellas mientras el otro cena y después os cambiáis. 60 € por persona." },
    { b: en ? "How do I get there?" : "¿Cómo se llega?", re: /llegar|dónde|donde|punto|encuentro|mapa|ubicaci|where|get there|meeting|\bmap|direction/i, a: ir("llegar", "getting-there"),
      r: en ? "In La Serena, Badajoz. Your booking page shows the meeting point with a map and directions, so you are not searching for it at night." : "En La Serena, Badajoz. La página de tu reserva tiene el punto de encuentro con mapa e indicaciones, para que no lo busques de noche." },
    { b: en ? "Can children come?" : "¿Pueden ir niños?", re: /niñ|hij|famil|bebé|\bedad|child|kid|\bage\b/i, a: "correo",
      r: en ? "Yes, families come. Elena has not set out a minimum age here: if they are very small, ask her first." : "Sí, vienen familias. Aquí no consta una edad mínima: si son muy pequeños, pregúntale antes a Elena." },
    { b: en ? "Is it in English?" : "¿Se hace en inglés?", re: /ingl|idioma|engl|language/i, a: ir("reservar", "book"),
      r: en ? "You can book in English and ask for the visit in English. Elena confirms it with you." : "Puedes reservar en inglés y pedir la visita en inglés. Elena te lo confirma." },
    { re: /anul|cambi|cancel|change|refund|devol/i, a: RAIZ + "mi-reserva.html" + (en ? "?l=en" : ""),
      r: en ? "You can change the night or cancel on your booking page, with your code." : "Puedes cambiar de noche o anular en «Mi reserva», con tu código." },
    { re: /preci|cuest|cuánto|cuanto|price|cost|much/i, a: ir("reservar", "book"),
      r: en ? "Per person: stargazing €35, guided route €25, stargazing with dinner €60." : "Por persona: observación 35 €, ruta 25 €, observación con cena 60 €." },
    { re: /luna|moon/i, a: ir("reservar", "book"),
      r: en ? "We do not go out on full moon nights: the moonlight hides the stars. They are blocked on the calendar." : "Las noches de luna llena no salimos: su luz tapa las estrellas. En el calendario salen bloqueadas." }
  ];
  const caja = document.createElement("div"); caja.className = "asis";
  caja.innerHTML = `<button type="button" class="asis-b" aria-expanded="false" aria-controls="asis-p">${en ? "Questions?" : "¿Dudas?"}</button>
    <section id="asis-p" hidden aria-label="${en ? "Questions assistant" : "Asistente de dudas"}"><p class="asis-t">${en ? "Automatic assistant. I only answer what I know." : "Asistente automático. Solo respondo lo que sé."}</p>
    <div class="asis-m" aria-live="polite"></div><div class="asis-c">${DUDAS.filter(d => d.b).map(d => `<button type="button" class="chip">${d.b}</button>`).join("")}</div>
    <form><label class="sr" for="asis-i">${en ? "Your question" : "Tu pregunta"}</label><input id="asis-i" maxlength="140" autocomplete="off" placeholder="${en ? "Write your question" : "Escribe tu duda"}"><button>${en ? "Ask" : "Preguntar"}</button></form></section>`;
  document.body.append(caja);
  const p = caja.querySelector("section"), b = caja.querySelector(".asis-b"), m = caja.querySelector(".asis-m");
  b.onclick = () => { p.hidden = !p.hidden; b.setAttribute("aria-expanded", !p.hidden); if (!p.hidden && innerWidth > 700) p.querySelector("input").focus(); };
  caja.onkeydown = e => { if (e.key === "Escape" && !p.hidden) { b.onclick(); b.focus(); } };
  function linea(texto, clase, enlace) {
    const d = document.createElement("p"); d.className = clase; d.textContent = texto + " ";
    if (enlace) {
      const a = document.createElement("a"), correo = enlace === "correo";
      a.textContent = correo ? (en ? "Email Elena" : "Escribir a Elena") : (en ? "Show me" : "Enséñamelo");
      a.href = correo ? "mailto:" + NEGOCIO.email : enlace;
      if (!correo) a.onclick = () => { p.hidden = true; b.setAttribute("aria-expanded", false); };
      d.append(a);
    }
    m.append(d); m.scrollTop = m.scrollHeight;
  }
  function responder(q) {
    linea(q, "yo");
    const d = DUDAS.find(x => x.b === q) || DUDAS.find(x => x.re.test(q));
    if (d) return linea(d.r, "el", d.a);
    guardar(CLAVE_DUDAS, [...leer(CLAVE_DUDAS), { q, f: aTexto(new Date()) }].slice(-50));
    linea(en ? "I don't know that, and I won't make it up. I have noted your question." : "Eso no lo sé y no me lo voy a inventar. He apuntado tu pregunta.", "el", "correo");
  }
  caja.querySelectorAll(".chip").forEach(x => x.onclick = () => responder(x.textContent));
  caja.querySelector("form").onsubmit = e => { e.preventDefault(); const i = e.target.querySelector("input"); if (i.value.trim()) responder(i.value.trim()); i.value = ""; };
})();
