// DATOS DEL NEGOCIO. Todo lo que el dueño puede querer cambiar está en este archivo.
const NEGOCIO = {
  // Precios por persona (salen de la ficha)
  precios: { cena: 60, estrellas: 35, ruta: 25 },
  maxPersonas: 15,            // lo que Elena no quiere superar en la observación
  maxGrupo: 30,               // dos turnos de 15
  minGrupo: 10,
  avisoGrupo: 7,              // días de antelación que necesita un grupo
  diasSalida: [3, 4, 5, 6],   // 0=domingo, 3=miércoles, 4=jueves, 5=viernes, 6=sábado
  diasEntreSemana: [3, 4],
  diasVista: 180,             // hasta cuándo se puede reservar
  lunaLlena: 0.97,            // a partir del 97 % de luna iluminada no se vende esa noche
  lat: 38.75, lon: -5.45,     // centro aproximado de la comarca de La Serena
  zona: "Europe/Madrid",
  email: "hola@estrellasdelaserena.example" // dato de muestra
};

const IDIOMA = document.documentElement.lang === "en" ? "en" : "es";
const RAIZ = location.pathname.includes("/en/") ? "../" : "";

const TEXTOS = {
  es: {
    nombres: { cena: "Estrellas con cena en el campo", estrellas: "Observación de estrellas", ruta: "Ruta" },
    notas: { cena: "La mejor valorada: 4,9", estrellas: "Valorada con un 4,6", ruta: "De día" },
    dias: ["L", "M", "X", "J", "V", "S", "D"],
    anterior: "Mes anterior", siguiente: "Mes siguiente",
    llena: "luna llena, no salimos", completa: "completa", libres: "plazas libres",
    oscuro: "cielo muy oscuro", medio: "luna a medias", claro: "luna brillante", luna: "Luna al",
    elige: "Toca una noche marcada en el calendario.",
    cenaHora: "Cena a las", obsHora: "Observación a las", rutaHora: "Salida a las", orientativa: "hora orientativa, calculada con la puesta de sol",
    tuNoche: "Tu noche", tituloB: "¿Y si se nubla? Elige tu noche B", ayudaB: "Te la guardamos sin coste. Solo se usa si Elena cancela la primera.",
    recomendada: "entre semana", sinB: "No puedo otro día: si se nubla, devolvedme el dinero",
    semana: "Solo miércoles y jueves.", todas: "Ver todas las noches",
    personas: "Personas", menos: "Una persona menos", mas: "Una persona más",
    nombre: "Nombre", email: "Correo electrónico", idioma: "Idioma de la visita", empresa: "Empresa o grupo (opcional)",
    consent: "He leído el <a href='{p}' target='_blank'>aviso de privacidad</a> y acepto que uséis mi nombre y mi correo solo para esta reserva.",
    total: "Total", pagar: "Pagar y reservar", simulado: "Pago simulado: esto es un trabajo de clase y no se cobra nada. No pedimos tarjeta.",
    errNombre: "Escribe tu nombre.", errEmail: "Revisa el correo: le falta algo.", errConsent: "Para reservar tienes que aceptar el aviso de privacidad.",
    errB: "Elige una noche B o marca que prefieres la devolución.", errHueco: "Esa noche ya no tiene sitio para {n}. Elige otra o baja el número.",
    hecho: "Reserva hecha", codigo: "Tu código es", verReserva: "Ver, cambiar o anular mi reserva", nocheB: "Noche B", devolucion: "Si se nubla: devolución completa",
    encuentro: "El punto de encuentro está en la página de tu reserva, con mapa.", avisaremos: "El día de la salida, a las 16:00, confirmamos si el cielo está despejado.",
    turno: "Turno", miran: "miran estrellas", cenan: "cenan en el campo", luego: "y después se cambian",
    unTurno: "Un solo turno: cabéis todos juntos.", ningunaB: "No hay otra noche con sitio cerca. Si se nubla, te devolvemos el dinero."
  },
  en: {
    nombres: { cena: "Stargazing with dinner in the countryside", estrellas: "Stargazing", ruta: "Guided route" },
    notas: { cena: "Best rated: 4.9", estrellas: "Rated 4.6", ruta: "Daytime" },
    dias: ["M", "T", "W", "T", "F", "S", "S"],
    anterior: "Previous month", siguiente: "Next month",
    llena: "full moon, no outing", completa: "fully booked", libres: "places left",
    oscuro: "very dark sky", medio: "half moon", claro: "bright moon", luna: "Moon",
    elige: "Tap a highlighted night on the calendar.",
    cenaHora: "Dinner at", obsHora: "Stargazing at", rutaHora: "Starts at", orientativa: "approximate, based on sunset",
    tuNoche: "Your night", tituloB: "What if it is cloudy? Pick your night B", ayudaB: "We hold it at no cost. It is only used if Elena cancels the first one.",
    recomendada: "midweek", sinB: "I can't come another day: refund me if it is cloudy",
    semana: "Wednesdays and Thursdays only.", todas: "See all nights",
    personas: "People", menos: "One person fewer", mas: "One more person",
    nombre: "Name", email: "Email", idioma: "Visit language", empresa: "Company or group (optional)",
    consent: "I have read the <a href='{p}' target='_blank'>privacy notice</a> and agree to my name and email being used for this booking only.",
    total: "Total", pagar: "Pay and book", simulado: "Simulated payment: this is a class project and nothing is charged. We do not ask for a card.",
    errNombre: "Please enter your name.", errEmail: "Please check your email address.", errConsent: "Please accept the privacy notice to book.",
    errB: "Pick a night B or choose the refund.", errHueco: "That night no longer has room for {n}. Pick another or reduce the group.",
    hecho: "You're booked", codigo: "Your code is", verReserva: "View, change or cancel my booking", nocheB: "Night B", devolucion: "If cloudy: full refund",
    encuentro: "The meeting point and map are on your booking page.", avisaremos: "On the day, at 16:00, we confirm whether the sky is clear.",
    turno: "Group", miran: "stargaze", cenan: "have dinner", luego: "then you swap",
    unTurno: "One group: you all fit together.", ningunaB: "There is no other night with room nearby. If it is cloudy, we refund you."
  }
};
const T = TEXTOS[IDIOMA];
