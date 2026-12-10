"use strict";

const KEYS = { REPORTES: "pulso_urbano_reportes_v1_limpio", BORRADOR: "pulso_urbano_borrador_v1", TEMA: "pulso_urbano_tema_v1" };
const CENTRO_CCS = [10.4806, -66.8850];
const LIMITES_CCS = [[10.3850, -67.0950], [10.5450, -66.7150]];

let listaReportes = [], codigoEnEdicion = null, reporteComprobanteActual = null, fotosAdjuntas2 = [];
let mapaLeaflet = null, capaSatelital = null, capaParroquias = null, capaPines = null, marcadorPin = null, marcaCercanaLayer = null;
let verParroquias = true, referenciaCercanaActual = null;
let pinCoords = { lat: "10.4806° N", lng: "-66.8850° O", latNum: 10.4806, lngNum: -66.8850 };

const MUNICIPIOS_CCS = {
  "Libertador": {
    lat: 10.4950, lng: -66.9250, zoom: 13, alcaldia: "Alcaldía de Libertador", aseo: "Supra Caracas",
    parroquias: [
      ["23 de Enero", 10.5090, -66.9350, "Monte Piedad, La Cañada, Sierra Maestra"],
      ["Altagracia", 10.5085, -66.9165, "Altagracia, Carmelitas, Foro Libertador"],
      ["Antímano", 10.4645, -66.9825, "Carapita, Mamera, Las Adjuntas"],
      ["Candelaria", 10.5065, -66.9015, "Plaza Candelaria, Parque Carabobo, Bellas Artes"],
      ["Caricuao", 10.4280, -66.9740, "UD-1 a UD-7, Ruiz Pineda, Zoológico"],
      ["Catedral", 10.5035, -66.9130, "Plaza Bolívar, Capitolio, El Silencio"],
      ["Coche", 10.4430, -66.9185, "Mercado de Coche, Delgado Chalbaud, La Rinconada"],
      ["El Junquito", 10.4650, -67.0750, "Km 4 al Km 23 El Junquito, Luis Hurtado"],
      ["El Paraíso", 10.4855, -66.9345, "Av. Páez, Las Fuentes, La Paz, Montalbán"],
      ["El Recreo", 10.4995, -66.8825, "Sabana Grande, Plaza Venezuela, La Florida"],
      ["El Valle", 10.4640, -66.9050, "Los Jardines, Longaray, San Antonio"],
      ["La Pastora", 10.5175, -66.9185, "Puerta de Caracas, Lídice, Manicomio"],
      ["La Vega", 10.4745, -66.9525, "Montalbán I-III, Juan Pablo II, Casco La Vega"],
      ["Macarao", 10.4220, -67.0125, "Kennedy, Las Adjuntas, Santa Cruz de Macarao"],
      ["San Agustín", 10.4970, -66.9025, "San Agustín Norte/Sur, Parque Central"],
      ["San Bernardino", 10.5135, -66.8980, "Av. Vollmer, Panteón, Anauco"],
      ["San José", 10.5145, -66.9090, "Cotiza, Av. Panteón, San José"],
      ["San Juan", 10.4955, -66.9255, "Av. San Martín, Quinta Crespo, Capuchinos"],
      ["San Pedro", 10.4835, -66.8940, "Los Chaguaramos, Santa Mónica, Valle Abajo, UCV"],
      ["Santa Rosalía", 10.4885, -66.9110, "El Cementerio, Prado de María, Los Rosales"],
      ["Santa Teresa", 10.5005, -66.9155, "Centro Simón Bolívar, Teatro Municipal"],
      ["Sucre (Catia)", 10.5170, -66.9420, "Propatria, Pérez Bonalde, Los Flores, Magallanes"]
    ]
  },
  "Chacao": {
    lat: 10.4968, lng: -66.8536, zoom: 14, alcaldia: "Alcaldía de Chacao", aseo: "Fospuca Chacao",
    parroquias: [["Chacao (Altamira / El Rosal / La Castellana)", 10.4968, -66.8536, "Altamira, La Castellana, El Rosal, Los Palos Grandes, Bello Campo"]]
  },
  "Baruta": {
    lat: 10.4480, lng: -66.8680, zoom: 13, alcaldia: "Alcaldía de Baruta", aseo: "Fospuca Baruta",
    parroquias: [
      ["El Cafetal", 10.4720, -66.8320, "Chuao, Caurimare, Santa Paula, San Luis"],
      ["Las Minas de Baruta", 10.4350, -66.8760, "Las Minas, Santa Cruz del Este, San Román"],
      ["Nuestra Señora del Rosario de Baruta", 10.4320, -66.8750, "Las Mercedes, Bello Monte, Prados del Este, La Trinidad"]
    ]
  },
  "Sucre": {
    lat: 10.4833, lng: -66.8050, zoom: 13, alcaldia: "Alcaldía del Municipio Sucre", aseo: "IMAPSAS / Sabenpe",
    parroquias: [
      ["Caucagüita", 10.4880, -66.7680, "Turumo, Parque Caiza, Carretera Petare-Guarenas"],
      ["Filas de Mariche", 10.4680, -66.7350, "Km 1 al Km 18 Carretera Petare-Santa Lucía"],
      ["La Dolorita", 10.4640, -66.7740, "La Lira, El Llanito Sur, La Dolorita"],
      ["Leoncio Martínez (Los Dos Caminos / La California)", 10.4995, -66.8280, "Los Dos Caminos, La California, Boleíta, Los Ruices"],
      ["Petare", 10.4765, -66.8095, "Casco Colonial Petare, Palo Verde, El Llanito, La Urbina"]
    ]
  },
  "El Hatillo": {
    lat: 10.4236, lng: -66.8247, zoom: 14, alcaldia: "Alcaldía de El Hatillo", aseo: "Fospuca El Hatillo",
    parroquias: [["Santa Rosalía de Palermo (El Hatillo / La Lagunita)", 10.4236, -66.8247, "Pueblo de El Hatillo, La Lagunita, Los Naranjos, Alto Hatillo, Oripoto"]]
  }
};

const GUIAS_24 = [
  ["Crear reporte paso a paso", "Escribe nombre del vecino o vocero, elige municipio, parroquia, servicio, días (1-365), esquina, descripción y hasta 2 fotos."],
  ["Editar reporte", "En 'Reportes Generales' o en el mapa pulsa '✏️' para actualizar datos conservando el código PU-XXXX."],
  ["Llenar formulario", "Usa los desplegables de Municipio, Parroquia y Tipo de Problema en 'Realizar Reporte'."],
  ["Redactar descripción", "Indica: 1) Qué ocurre exactamente, 2) Desde cuándo afecta y 3) Cuántas familias están afectadas."],
  ["Rastrear código PU-XXXX", "Abre 'Reportes Generales' y escribe tu código en el buscador superior."],
  ["Teléfonos de emergencia", "VEN 911: 911 · Bomberos Caracas: 0212-545.45.45 · Protección Civil: 0800-PCIVIL1."],
  ["Agua — Hidrocapital", "Atención hídrica: 0800-POTABLE (0800-7682253) y canales de Hidrocapital en Caracas."],
  ["Luz — Corpoelec", "Averías eléctricas: *502 desde móvil y línea 0212-502.00.00."],
  ["Gas — PDVSA Gas", "PDVSA Gas Comunal. Ante olor o fuga de gas llama de inmediato al 911 o Bomberos."],
  ["Aseo y 5 Alcaldías", "Libertador (Supra Caracas), Chacao/Baruta/El Hatillo (Fospuca) y Sucre (IMAPSAS)."],
  ["Organismo por falla", "Agua -> Hidrocapital · Aseo -> Supra/Fospuca/IMAPSAS · Gas -> PDVSA Gas · Luz -> Corpoelec."],
  ["Recaudos previos", "Ten a mano: municipio, parroquia, esquina exacta, días afectados, código PU-XXXX y fotos."],
  ["Cortes de luz", "Desconecta equipos sensibles, mantén linternas cargadas y evita abrir la nevera."],
  ["Falta de agua", "Almacena agua limpia en envases tapados y cierra llaves para evitar fugas al volver."],
  ["Lluvias fuertes", "No arrojes basura a quebradas/drenajes; ante cables caídos o deslaves llama al 911."],
  ["Ubicar en mapa", "Coloca el marcador en cualquier parte del mapa para marcar la parroquia más cercana y reportar fácil."],
  ["Estadísticas generales", "Revisa las 4 tarjetas superiores con los totales en tiempo real."],
  ["Resumen del día", "RESUMEN_DIA"],
  ["Descargar documento PDF", "Abre el comprobante de cualquier reporte y pulsa 'Descargar PDF' con el logo de Pulso Urbano."],
  ["Compartir WhatsApp", "Pulsa 'WhatsApp' para enviar el resumen con enlace directo a Google Maps."],
  ["Recuperar borrador", "Pulsa '📂 Recuperar borrador' en 'Realizar Reporte' para restaurar tus datos guardados."],
  ["Reportes arreglados", "(Resueltos) 😊 y (No resueltos) 😟 manteniendo su número de nivel."],
  ["Escala de 5 niveles", "1–2d 🟢 Baja · 3–7d ⚠️ Moderada · 8–15d 🔔 Alta · 16–30d ❗ Crítica · 31–365d 🚨 Emergencia."],
  ["5 Municipios (32 Parroquias)", "Libertador (22), Chacao (1), Baruta (3), Sucre (5) y El Hatillo (1)."]
];

const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", () => {
  aplicarTema(localStorage.getItem(KEYS.TEMA) === "oscuro");
  try { listaReportes = JSON.parse(localStorage.getItem(KEYS.REPORTES)) || []; } catch { listaReportes = []; }

  $("inp-dias")?.addEventListener("input", function () {
    const n = this.value.replace(/[^0-9]/g, "");
    if (n) { this.value = Math.min(365, Math.max(1, parseInt(n, 10))); actualizarUrgencia5Niveles(); guardarBorradorAutomatico(); }
  });

  poblarParroquiasFiltroMapa("TODOS");
  $("grilla-24-opciones").innerHTML = GUIAS_24.map((g, i) => `<button type="button" class="btn-op-24" onclick="ejecutarOpcion24(${i})">${i + 1}. ${g[0]}</button>`).join("");
  inicializarMapaCaracas();
  $("formulario-pulso")?.addEventListener("submit", manejarEnvioFormulario);
  actualizarUrgencia5Niveles();
  renderizarTodo();
});

/* PARROQUIA MÁS CERCANA + MARCA EN VERDE CLARO */
function detectarParroquiaMasCercana(lat, lng) {
  let mejor = null, distMin = Infinity;
  Object.entries(MUNICIPIOS_CCS).forEach(([muni, info]) => {
    info.parroquias.forEach(([parr, pLat, pLng, sectores]) => {
      const d = Math.hypot(lat - pLat, lng - pLng) * 111.32;
      if (d < distMin) {
        distMin = d;
        const parrLimpia = parr.split("(")[0].trim();
        mejor = {
          municipio: muni, parroquia: parr, pLat, pLng, sectores, distanciaKm: d,
          referenciaTexto: `Sector ${sectores.split(",")[0].trim()}, Parroquia ${parrLimpia}, Mun. ${muni} (${d.toFixed(2)} km)`
        };
      }
    });
  });
  return mejor;
}

function marcarZonaVerdeClara(lat, lng, ref) {
  if (!mapaLeaflet || typeof L === "undefined") return;
  if (marcaCercanaLayer) { mapaLeaflet.removeLayer(marcaCercanaLayer); marcaCercanaLayer = null; }
  const capas = [
    L.circle([lat, lng], { radius: 420, color: "#16a34a", fillColor: "#bbf7d0", fillOpacity: 0.45, weight: 2.5 })
  ];
  if (ref) {
    const parrCorta = ref.parroquia.split("(")[0].trim();
    capas.push(L.circle([ref.pLat, ref.pLng], { radius: 520, color: "#15803d", fillColor: "#bbf7d0", fillOpacity: 0.35, weight: 2, dashArray: "5,5" }));
    capas.push(L.polyline([[lat, lng], [ref.pLat, ref.pLng]], { color: "#16a34a", weight: 2.5, dashArray: "6,6" }));
  }
  marcaCercanaLayer = L.layerGroup(capas).addTo(mapaLeaflet);
}

function aplicarMarcadorEnFormulario() {
  if (!referenciaCercanaActual) return;
  cambiarVistaPrincipal("vista-reportar");
  $("sel-municipio").value = referenciaCercanaActual.municipio;
  onMunicipioFormularioChange(false);
  $("sel-parroquia").value = referenciaCercanaActual.parroquia;
  $("inp-esquina").value = referenciaCercanaActual.referenciaTexto;
  actualizarTextoPin();
  guardarBorradorAutomatico();
  mostrarAviso(`Marcado para reporte: ${referenciaCercanaActual.municipio} / ${referenciaCercanaActual.parroquia}.`, "ok");
}

/* MAPA EXCLUSIVO DE CARACAS */
function inicializarMapaCaracas() {
  if (!$("mapa-leaflet-caracas") || typeof L === "undefined") return;

  capaSatelital = L.layerGroup([
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }),
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png", { maxZoom: 19, subdomains: "abcd" })
  ]);

  mapaLeaflet = L.map("mapa-leaflet-caracas", {
    center: CENTRO_CCS, zoom: 12, minZoom: 12, maxZoom: 18,
    maxBounds: LIMITES_CCS, maxBoundsViscosity: 1.0, zoomControl: false, layers: [capaSatelital]
  });

  L.control.zoom({ position: "bottomright" }).addTo(mapaLeaflet);
  L.control.scale({ imperial: false, position: "bottomleft" }).addTo(mapaLeaflet);
  capaParroquias = L.layerGroup().addTo(mapaLeaflet);
  capaPines = L.layerGroup().addTo(mapaLeaflet);
  dibujarParroquiasCCS();

  mapaLeaflet.on("mousemove", (e) => { $("hud-coords-cursor").textContent = `${e.latlng.lat.toFixed(4)}° N, ${e.latlng.lng.toFixed(4)}° O`; });
  mapaLeaflet.on("click", (e) => colocarPinUsuario(e.latlng.lat, e.latlng.lng));
}

function colocarPinUsuario(lat, lng) {
  pinCoords = { lat: `${lat.toFixed(4)}° N`, lng: `${lng.toFixed(4)}° O`, latNum: lat, lngNum: lng };
  referenciaCercanaActual = detectarParroquiaMasCercana(lat, lng);
  actualizarTextoPin();
  posicionarPinMapa(lat, lng, referenciaCercanaActual ? `${referenciaCercanaActual.municipio} · ${referenciaCercanaActual.parroquia}` : "MARCADOR");
  marcarZonaVerdeClara(lat, lng, referenciaCercanaActual);
  guardarBorradorAutomatico();

  const refHtml = referenciaCercanaActual
    ? `<div class="texto-sub-sm"><strong>Municipio y parroquia más cercana:</strong> <strong>${escaparHTML(referenciaCercanaActual.municipio)}</strong> — ${escaparHTML(referenciaCercanaActual.parroquia)} · ${escaparHTML(referenciaCercanaActual.referenciaTexto)}</div>`
    : "";

  $("detalle-pin-box").innerHTML =
    `<div class="urgencia-fila-top"><strong>🟢 Marcador en zona verde clara: ${pinCoords.lat}, ${pinCoords.lng}</strong>
      <div class="fila-acciones-form">
        <button type="button" class="btn-accion btn-primario btn-mini" onclick="aplicarMarcadorEnFormulario()">✍️ Marcar y reportar aquí</button>
        <button type="button" class="btn-accion btn-peligro btn-mini" onclick="quitarMarcadorManual()">🗑️ Quitar marcador</button>
      </div></div>${refHtml}`;
}

function ponerMarcadorManual() {
  if (!mapaLeaflet) return;
  const c = mapaLeaflet.getCenter();
  colocarPinUsuario(c.lat, c.lng);
  mostrarAviso("Marcador colocado en verde claro. Muévelo o haz clic donde quieras.", "ok");
}

function quitarMarcadorManual() {
  if (marcadorPin && mapaLeaflet) { mapaLeaflet.removeLayer(marcadorPin); marcadorPin = null; }
  if (marcaCercanaLayer && mapaLeaflet) { mapaLeaflet.removeLayer(marcaCercanaLayer); marcaCercanaLayer = null; }
  referenciaCercanaActual = null;
  $("hud-marcador-info").textContent = "Marcador: Sin colocar";
  mostrarAviso("Marcador quitado del mapa.", "info");
}

function posicionarPinMapa(lat, lng, etiqueta) {
  if (!mapaLeaflet || typeof L === "undefined") return;
  if (marcadorPin) mapaLeaflet.removeLayer(marcadorPin);
  marcadorPin = L.marker([lat, lng], {
    icon: L.divIcon({ className: "", html: `<div class="pin-marcador-verde-claro" title="${escaparHTML(etiqueta)}">🟢 Zona</div>`, iconSize: [64, 26], iconAnchor: [32, 13] }),
    draggable: true
  }).bindTooltip(etiqueta).addTo(mapaLeaflet);

  $("hud-marcador-info").textContent = `Marcador: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° O`;
  marcadorPin.on("dragend", (e) => colocarPinUsuario(e.target.getLatLng().lat, e.target.getLatLng().lng));
}

function dibujarParroquiasCCS() {
  if (!capaParroquias) return;
  capaParroquias.clearLayers();
  if (!verParroquias) return;
  const fM = $("filtro-mapa-muni")?.value || "TODOS", fP = $("filtro-mapa-parr")?.value || "TODAS";

  Object.entries(MUNICIPIOS_CCS).forEach(([muni, info]) => {
    if (fM !== "TODOS" && fM !== muni) return;
    info.parroquias.forEach(([nombre, lat, lng]) => {
      if (fP !== "TODAS" && fP !== nombre) return;
      const m = L.marker([lat, lng], {
        icon: L.divIcon({ className: "", html: `<div class="pin-parroquia-ccs">🏛️ ${escaparHTML(nombre.split("(")[0].trim())}</div>`, iconAnchor: [40, 12] })
      }).addTo(capaParroquias);
      m.on("click", (ev) => {
        ev?.originalEvent?.stopPropagation();
        colocarPinUsuario(lat, lng);
        mapaLeaflet.setView([lat, lng], 15);
      });
    });
  });
}

function alternarCapaParroquias() {
  verParroquias = !verParroquias;
  $("btn-guia-parroquias").classList.toggle("activo", verParroquias);
  dibujarParroquiasCCS();
}

const centrarMapa = () => mapaLeaflet?.setView(CENTRO_CCS, 12);

function buscarDireccionCaracas() {
  const q = $("inp-buscar-direccion-ccs")?.value.trim();
  if (!q) return mostrarAviso("Escribe una calle o parroquia de Caracas.", "info");
  fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&viewbox=-67.095,10.545,-66.715,10.385&bounded=1&q=${encodeURIComponent(q + ", Caracas, Venezuela")}`)
    .then((r) => r.json()).then((d) => {
      if (!d?.length) return mostrarAviso("No se encontró dentro de Caracas.", "err");
      const lat = parseFloat(d[0].lat), lng = parseFloat(d[0].lon);
      colocarPinUsuario(lat, lng);
      $("inp-esquina").value = d[0].display_name.split(",").slice(0, 2).join(",");
      guardarBorradorAutomatico();
      mapaLeaflet?.setView([lat, lng], 16);
    }).catch(() => mostrarAviso("Sin conexión al buscador.", "err"));
}

function usarUbicacionActual() {
  navigator.geolocation?.getCurrentPosition((pos) => {
    colocarPinUsuario(pos.coords.latitude, pos.coords.longitude);
    mapaLeaflet?.setView([pos.coords.latitude, pos.coords.longitude], 15);
  }, () => mostrarAviso("GPS no disponible; marca tu punto en el mapa.", "info"));
}

/* NAVEGACIÓN, TEMA Y RECUPERAR BORRADOR */
function cambiarVistaPrincipal(id) {
  ["vista-reportar", "vista-generales", "vista-mapa"].forEach((v) => $(v)?.classList.toggle("activa", v === id));
  $("pestana-btn-reportar").classList.toggle("activa", id === "vista-reportar");
  $("pestana-btn-generales").classList.toggle("activa", id === "vista-generales");
  $("pestana-btn-mapa").classList.toggle("activa", id === "vista-mapa");
  if (id === "vista-mapa" && mapaLeaflet) setTimeout(() => mapaLeaflet.invalidateSize(), 100);
}

const alternarAsistenteFlotante = (f) => $("ventana-asistente")?.classList.toggle("abierto", typeof f === "boolean" ? f : undefined);

function alternarTemaClaroOscuro() {
  const osc = !document.documentElement.classList.contains("modo-oscuro");
  aplicarTema(osc);
  try { localStorage.setItem(KEYS.TEMA, osc ? "oscuro" : "claro"); } catch {}
}
function aplicarTema(osc) {
  document.documentElement.classList.toggle("modo-oscuro", osc);
  $("icono-tema").textContent = osc ? "☀️" : "🌙";
  $("texto-tema").textContent = osc ? "Modo Claro" : "Modo Oscuro";
}

function guardarBorradorAutomatico() {
  try {
    const b = {
      vecino: $("inp-vecino").value, municipio: $("sel-municipio").value, parroquia: $("sel-parroquia").value,
      servicio: $("sel-servicio").value, dias: $("inp-dias").value, esquina: $("inp-esquina").value,
      descripcion: $("txt-descripcion").value, pinCoords, fotos: fotosAdjuntas2.slice(0, 2)
    };
    if (b.vecino.trim() || b.municipio || b.servicio || b.esquina.trim() || b.descripcion.trim() || b.fotos.length) {
      localStorage.setItem(KEYS.BORRADOR, JSON.stringify(b));
    }
  } catch {}
}

function recuperarBorradorManual() {
  try {
    const b = JSON.parse(localStorage.getItem(KEYS.BORRADOR));
    if (!b || (!b.vecino && !b.esquina && !b.descripcion && !b.municipio && !b.servicio && !b.fotos?.length)) {
      return mostrarAviso("No hay borrador guardado todavía.", "info");
    }
    $("inp-vecino").value = b.vecino || "";
    if (MUNICIPIOS_CCS[b.municipio]) { $("sel-municipio").value = b.municipio; onMunicipioFormularioChange(false); $("sel-parroquia").value = b.parroquia || ""; }
    $("sel-servicio").value = b.servicio || "";
    $("inp-dias").value = b.dias || 1;
    $("inp-esquina").value = b.esquina || "";
    $("txt-descripcion").value = b.descripcion || "";
    if (b.pinCoords?.latNum) { pinCoords = b.pinCoords; actualizarTextoPin(); posicionarPinMapa(pinCoords.latNum, pinCoords.lngNum, "BORRADOR"); }
    fotosAdjuntas2 = Array.isArray(b.fotos) ? b.fotos.slice(0, 2) : [];
    renderizarVistaPrevia2Fotos(); actualizarUrgencia5Niveles();
    mostrarAviso("Borrador recuperado correctamente.", "ok");
  } catch { mostrarAviso("No se pudo recuperar el borrador.", "err"); }
}

const borrarBorradorStorage = () => { try { localStorage.removeItem(KEYS.BORRADOR); } catch {} };

/* URGENCIA 5 NIVELES */
function ajustarDiasPaso(d) {
  const inp = $("inp-dias");
  inp.value = Math.min(365, Math.max(1, (parseInt(inp.value, 10) || 1) + d));
  actualizarUrgencia5Niveles(); guardarBorradorAutomatico();
}

function calcularUrgencia5Niveles(diasIn, serv) {
  const dias = Math.min(365, Math.max(1, parseInt(diasIn, 10) || 1));
  let nivel = dias <= 2 ? 1 : dias <= 7 ? 2 : dias <= 15 ? 3 : dias <= 30 ? 4 : 5;
  if (serv === "Gas doméstico" && dias >= 3 && nivel < 4) nivel = 4;
  if ((serv === "Agua potable" || serv === "Electricidad/Luz") && dias >= 20 && nivel < 5) nivel = 5;
  const info = [
    ["🟢", "Nivel 1 · Baja (1–2 días)", "Afectación de 1 a 2 días. Nivel bajo."],
    ["⚠️", "Nivel 2 · Moderada (3–7 días)", "Afectación de 3 a 7 días. Nivel moderado."],
    ["🔔", "Nivel 3 · Alta (8–15 días)", "Afectación de 8 a 15 días. Nivel alto."],
    ["❗", "Nivel 4 · Crítica (16–30 días)", "Afectación crítica. Atención prioritaria."],
    ["🚨", "Nivel 5 · Emergencia (31–365 días)", `Afectación prolongada (${dias} días). Emergencia.`]
  ][nivel - 1];
  return { nivel, emoji: info[0], etiqueta: info[1], descripcion: info[2] };
}

function actualizarUrgencia5Niveles() {
  const u = calcularUrgencia5Niveles($("inp-dias").value, $("sel-servicio").value);
  const em = $("emoji-urgencia"), b = $("badge-urgencia");
  em.textContent = u.emoji;
  em.className = `emoji-urgencia anim-urg-${u.nivel}`;
  b.className = `badge-urgencia urg-${u.nivel}`;
  b.textContent = u.etiqueta;
  $("desc-urgencia").textContent = u.descripcion;
  const cols = ["#16a34a", "#0284c7", "#f59e0b", "#ea580c", "#dc2626"];
  for (let s = 1; s <= 5; s++) $(`seg-u-${s}`).style.backgroundColor = s <= u.nivel ? cols[u.nivel - 1] : "var(--border-main)";
}

function onMunicipioFormularioChange(guardar = true) {
  const m = $("sel-municipio").value, selP = $("sel-parroquia");
  if (!MUNICIPIOS_CCS[m]) { selP.disabled = true; selP.innerHTML = "<option value=''>-- Primero elija municipio --</option>"; if (guardar) guardarBorradorAutomatico(); return; }
  selP.disabled = false;
  selP.innerHTML = "<option value=''>-- Seleccione parroquia --</option>" + MUNICIPIOS_CCS[m].parroquias.map(([n]) => `<option value="${escaparHTML(n)}">${escaparHTML(n)}</option>`).join("");
  const { lat, lng, zoom } = MUNICIPIOS_CCS[m];
  pinCoords = { lat: `${lat.toFixed(4)}° N`, lng: `${lng.toFixed(4)}° O`, latNum: lat, lngNum: lng };
  actualizarTextoPin(); posicionarPinMapa(lat, lng, m.toUpperCase()); mapaLeaflet?.setView([lat, lng], zoom);
  if (guardar) guardarBorradorAutomatico();
}

function onParroquiaFormularioChange() {
  const m = $("sel-municipio").value, p = $("sel-parroquia").value;
  const f = MUNICIPIOS_CCS[m]?.parroquias.find(([n]) => n === p);
  if (f) {
    pinCoords = { lat: `${f[1].toFixed(4)}° N`, lng: `${f[2].toFixed(4)}° O`, latNum: f[1], lngNum: f[2] };
    actualizarTextoPin(); posicionarPinMapa(f[1], f[2], p); mapaLeaflet?.setView([f[1], f[2]], 15);
  }
  guardarBorradorAutomatico();
}

function poblarParroquiasFiltroMapa(m) {
  $("filtro-mapa-parr").innerHTML = "<option value='TODAS'>Todas las parroquias</option>" + (MUNICIPIOS_CCS[m]?.parroquias.map(([n]) => `<option value="${escaparHTML(n)}">${escaparHTML(n)}</option>`).join("") || "");
}

function onFiltroMapaMunicipioChange() {
  const m = $("filtro-mapa-muni").value;
  poblarParroquiasFiltroMapa(m);
  if (MUNICIPIOS_CCS[m]) mapaLeaflet?.setView([MUNICIPIOS_CCS[m].lat, MUNICIPIOS_CCS[m].lng], MUNICIPIOS_CCS[m].zoom); else centrarMapa();
  dibujarParroquiasCCS(); renderizarTodo();
}

function onFiltroMapaParroquiaChange() {
  const m = $("filtro-mapa-muni").value, p = $("filtro-mapa-parr").value;
  const f = MUNICIPIOS_CCS[m]?.parroquias.find(([n]) => n === p);
  if (f) mapaLeaflet?.setView([f[1], f[2]], 15);
  dibujarParroquiasCCS(); renderizarTodo();
}

const actualizarTextoPin = () => { $("coord-pin-texto").textContent = `${pinCoords.lat}, ${pinCoords.lng}`; };

function onSeleccionarHasta2Fotos(inp) {
  if (!inp.files?.length) return;
  fotosAdjuntas2 = [];
  Array.from(inp.files).slice(0, 2).forEach((arch) => {
    if (!arch.type.startsWith("image/") || arch.size > 2 * 1024 * 1024) return mostrarAviso(`Imagen '${arch.name}' inválida (>2MB).`, "err");
    const r = new FileReader();
    r.onload = (e) => { fotosAdjuntas2.push({ nombre: arch.name, dataUrl: e.target.result }); renderizarVistaPrevia2Fotos(); guardarBorradorAutomatico(); };
    r.readAsDataURL(arch);
  });
}

function renderizarVistaPrevia2Fotos() {
  const w = $("grid-vista-fotos");
  w.classList.toggle("oculto", !fotosAdjuntas2.length);
  w.innerHTML = fotosAdjuntas2.map((f, i) => `<div class="tarjeta-foto"><img src="${f.dataUrl}" /><div class="urgencia-fila-top" style="padding:0.3rem;"><span class="texto-sub-sm">${escaparHTML(f.nombre)}</span><button type="button" class="btn-accion btn-peligro btn-mini" onclick="fotosAdjuntas2.splice(${i},1);renderizarVistaPrevia2Fotos();guardarBorradorAutomatico()">×</button></div></div>`).join("");
}

function limpiarTodoElFormulario() {
  $("formulario-pulso").reset(); $("inp-dias").value = 1;
  onMunicipioFormularioChange(false); fotosAdjuntas2 = []; renderizarVistaPrevia2Fotos();
  actualizarUrgencia5Niveles(); borrarBorradorStorage();
}

function cancelarEdicion() {
  codigoEnEdicion = null;
  $("btn-guardar-reporte").textContent = "✅ Enviar Reporte (PU-XXXX)";
  $("btn-cancelar-edicion").classList.add("oculto");
  limpiarTodoElFormulario();
}

function cargarReporteParaEdicion(cod) {
  const r = listaReportes.find((x) => x.codigo === cod);
  if (!r) return;
  codigoEnEdicion = r.codigo; cambiarVistaPrincipal("vista-reportar");
  $("inp-vecino").value = r.vecino; $("sel-municipio").value = r.municipio; onMunicipioFormularioChange(false);
  $("sel-parroquia").value = r.parroquia; $("sel-servicio").value = r.servicio; $("inp-dias").value = r.dias;
  $("inp-esquina").value = r.esquina; $("txt-descripcion").value = r.descripcion;
  pinCoords = { lat: r.lat, lng: r.lng, latNum: r.latNum, lngNum: r.lngNum }; actualizarTextoPin();
  fotosAdjuntas2 = (r.fotos || []).slice(0, 2); renderizarVistaPrevia2Fotos(); actualizarUrgencia5Niveles();
  $("btn-guardar-reporte").textContent = `💾 Guardar (${r.codigo})`;
  $("btn-cancelar-edicion").classList.remove("oculto");
}

function alternarEstadoReporte(cod) {
  const r = listaReportes.find((x) => x.codigo === cod);
  if (!r) return;
  r.estado = r.estado === "Resuelto" ? "Activo" : "Resuelto";
  localStorage.setItem(KEYS.REPORTES, JSON.stringify(listaReportes));
  renderizarTodo();
  mostrarAviso(`Reporte ${cod}: ${r.estado === "Resuelto" ? "(Resuelto) 😊" : "(No resuelto) 😟"}.`, "ok");
}

function seleccionarFiltroEstadoRapido(estado) { $("filtro-gen-estado").value = estado; sincronizarTabsEstadoDesdeSelect(); }
function sincronizarTabsEstadoDesdeSelect() {
  const v = $("filtro-gen-estado").value;
  $("tab-estado-todos").classList.toggle("activo", v === "TODOS");
  $("tab-estado-activo").classList.toggle("activo", v === "Activo");
  $("tab-estado-resuelto").classList.toggle("activo", v === "Resuelto");
  renderizarTodo();
}

function manejarEnvioFormulario(ev) {
  ev.preventDefault();
  try {
    const vecino = $("inp-vecino").value.trim(), municipio = $("sel-municipio").value,
      parroquia = $("sel-parroquia").value, servicio = $("sel-servicio").value,
      dias = parseInt($("inp-dias").value, 10), esquina = $("inp-esquina").value.trim(),
      descripcion = $("txt-descripcion").value.trim();

    if (vecino.length < 2 || !MUNICIPIOS_CCS[municipio] || !parroquia || !servicio || dias < 1 || dias > 365 || esquina.length < 3 || descripcion.length < 10) {
      throw new Error("Completa todos los campos obligatorios correctamente.");
    }

    const urg = calcularUrgencia5Niveles(dias, servicio);
    const f = new Date();
    const fecha = `${f.toLocaleDateString("es-VE")} ${f.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}`;
    let rep;

    if (codigoEnEdicion) {
      rep = listaReportes.find((r) => r.codigo === codigoEnEdicion);
      Object.assign(rep, { vecino, municipio, parroquia, servicio, dias, nivelUrgencia: urg.nivel, etiquetaUrgencia: urg.etiqueta, esquina, descripcion, fotos: fotosAdjuntas2.slice(0, 2), lat: pinCoords.lat, lng: pinCoords.lng, latNum: pinCoords.latNum, lngNum: pinCoords.lngNum });
      cancelarEdicion();
    } else {
      rep = { codigo: `PU-${Math.floor(1000 + Math.random() * 9000)}`, fecha, vecino, municipio, parroquia, servicio, dias, nivelUrgencia: urg.nivel, etiquetaUrgencia: urg.etiqueta, esquina, descripcion, estado: "Activo", fotos: fotosAdjuntas2.slice(0, 2), lat: pinCoords.lat, lng: pinCoords.lng, latNum: pinCoords.latNum, lngNum: pinCoords.lngNum };
      listaReportes.unshift(rep);
      limpiarTodoElFormulario();
    }

    localStorage.setItem(KEYS.REPORTES, JSON.stringify(listaReportes));
    renderizarTodo(); mostrarDetallePin(rep); abrirModalComprobante(rep);
    mostrarAviso(`Reporte ${rep.codigo} guardado.`, "ok");
  } catch (err) { mostrarAviso(`Error: ${err.message}`, "err"); }
}

function renderizarTodo() {
  const total = listaReportes.length;
  const totalActivos = listaReportes.filter((r) => r.estado !== "Resuelto").length;
  const totalResueltos = listaReportes.filter((r) => r.estado === "Resuelto").length;

  $("contador-nav-generales").textContent = total;
  $("m-total").textContent = total;
  $("m-total-nota").textContent = `(Resueltos) 😊 ${totalResueltos} · (No resueltos) 😟 ${totalActivos}`;
  $("cnt-tab-todos").textContent = total;
  $("cnt-tab-activos").textContent = totalActivos;
  $("cnt-tab-resueltos").textContent = totalResueltos;

  if (!total) {
    $("m-urgencia").textContent = "Sin reportes";
    $("m-municipio").textContent = "Ninguno aún";
    $("m-servicio").textContent = "Ninguno aún";
  } else {
    const top = (fn) => Object.entries(listaReportes.reduce((a, r) => ((a[fn(r)] = (a[fn(r)] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0];
    const [uK, uC] = top((r) => r.nivelUrgencia);
    $("m-urgencia").textContent = ["1. Baja 🟢", "2. Moderada ⚠️", "3. Alta 🔔", "4. Crítica ❗", "5. Emergencia 🚨"][uK - 1];
    $("m-urgencia-nota").textContent = `${uC} reporte(s)`;
    const [mK, mC] = top((r) => r.municipio); $("m-municipio").textContent = mK; $("m-municipio-nota").textContent = `${mC} reporte(s)`;
    const [sK, sC] = top((r) => r.servicio); $("m-servicio").textContent = sK; $("m-servicio-nota").textContent = `${sC} reporte(s)`;
  }

  const fM = $("filtro-mapa-muni").value, fP = $("filtro-mapa-parr").value, fS = $("filtro-mapa-serv").value;
  capaPines?.clearLayers();
  const cols = { 1: "#16a34a", 2: "#0284c7", 3: "#f59e0b", 4: "#ea580c", 5: "#dc2626" };
  let visMapa = 0;

  listaReportes.forEach((rep) => {
    if ((fM === "TODOS" || rep.municipio === fM) && (fP === "TODAS" || rep.parroquia === fP) && (fS === "TODOS" || rep.servicio === fS)) {
      visMapa++;
      if (capaPines) {
        const ok = rep.estado === "Resuelto";
        const bgPin = ok ? "#16a34a" : cols[rep.nivelUrgencia];
        const carita = ok ? "😊" : "😟";
        const mk = L.marker([rep.latNum || MUNICIPIOS_CCS[rep.municipio].lat, rep.lngNum || MUNICIPIOS_CCS[rep.municipio].lng], {
          icon: L.divIcon({ className: "", html: `<div class="pin-marcador-pu" style="background:${bgPin};">${rep.nivelUrgencia}${carita}</div>`, iconSize: [42, 28], iconAnchor: [21, 14] })
        }).addTo(capaPines);
        mk.on("click", (e) => { e?.originalEvent?.stopPropagation(); mostrarDetallePin(rep); });
      }
    }
  });
  $("hud-pines-info").textContent = `Caracas: 5 Municipios · 32 Parroquias · ${visMapa} reporte(s)`;

  const q = $("filtro-gen-texto").value.trim().toLowerCase(), gM = $("filtro-gen-muni").value, gS = $("filtro-gen-serv").value, gE = $("filtro-gen-estado").value;
  const filtrados = listaReportes.filter((r) => (gM === "TODOS" || r.municipio === gM) && (gS === "TODOS" || r.servicio === gS) && (gE === "TODOS" || r.estado === gE) && (!q || `${r.codigo} ${r.vecino} ${r.esquina} ${r.municipio} ${r.parroquia} ${r.servicio}`.toLowerCase().includes(q)));
  $("cnt-visibles-gen").textContent = filtrados.length;
  $("estado-vacio-gen").classList.toggle("oculto", filtrados.length > 0);
  $("tabla-gen-wrap").classList.toggle("visible", filtrados.length > 0);
  $("tbody-reportes-generales").innerHTML = filtrados.map((r) => {
    const ok = r.estado === "Resuelto";
    return `<tr><td><span class="codigo-pu">${escaparHTML(r.codigo)}</span></td><td>${escaparHTML(r.fecha)}</td>
    <td><strong>${escaparHTML(r.servicio)}</strong><br><small>${escaparHTML(r.municipio)} · ${escaparHTML(r.parroquia)}</small></td>
    <td>${escaparHTML(r.esquina)}<br><small>${escaparHTML(r.vecino)}</small></td><td>${r.dias}d</td>
    <td><span class="badge-urgencia urg-${r.nivelUrgencia}">${escaparHTML(r.etiquetaUrgencia)}</span></td>
    <td><span class="pill-estado-rep ${ok ? "arreglado" : "pendiente"}">${ok ? "(Resuelto) 😊" : "(No resuelto) 😟"}</span></td>
    <td><div class="fila-acciones-form">
      <button type="button" class="btn-accion ${ok ? "btn-secundario" : "btn-estado-ok"} btn-mini" onclick="alternarEstadoReporte('${escaparHTML(r.codigo)}')">${ok ? "↩️ Reabrir" : "😊 Arreglado"}</button>
      <button type="button" class="btn-accion btn-secundario btn-mini" onclick="cargarReporteParaEdicion('${escaparHTML(r.codigo)}')">✏️</button>
      <button type="button" class="btn-accion btn-primario btn-mini" onclick="abrirModalComprobantePorCodigo('${escaparHTML(r.codigo)}')">📕</button>
      <a href="${crearEnlaceWhatsApp(r)}" target="_blank" rel="noopener noreferrer" class="btn-accion btn-whatsapp btn-mini">💬</a>
    </div></td></tr>`;
  }).join("");
}

function mostrarDetallePin(r) {
  const ok = r.estado === "Resuelto";
  const fotos = r.fotos?.length ? `<div class="grid-fotos-2">${r.fotos.map((f) => `<div class="tarjeta-foto"><img src="${f.dataUrl}" /></div>`).join("")}</div>` : "";
  $("detalle-pin-box").innerHTML =
    `<div class="urgencia-fila-top"><span class="codigo-pu">${escaparHTML(r.codigo)}</span><span class="badge-urgencia urg-${r.nivelUrgencia}">${escaparHTML(r.etiquetaUrgencia)}</span></div>
    <strong>${escaparHTML(r.servicio)} · ${escaparHTML(r.municipio)} (${escaparHTML(r.parroquia)})</strong>
    <div class="texto-sub-sm">Esquina: <strong>${escaparHTML(r.esquina)}</strong> · ${r.dias} día(s) · Estado: <span class="pill-estado-rep ${ok ? "arreglado" : "pendiente"}">${ok ? "(Reporte resueltos) 😊" : "(No resueltos) 😟"}</span></div><p class="texto-sm">${escaparHTML(r.descripcion)}</p>${fotos}
    <div class="fila-acciones-form">
      <button type="button" class="btn-accion btn-secundario btn-mini" onclick="cargarReporteParaEdicion('${escaparHTML(r.codigo)}')">✏️ Editar</button>
      <button type="button" class="btn-accion btn-primario btn-mini" onclick="abrirModalComprobantePorCodigo('${escaparHTML(r.codigo)}')">📕 Comprobante PDF</button>
      <a href="${crearEnlaceWhatsApp(r)}" target="_blank" rel="noopener noreferrer" class="btn-accion btn-whatsapp btn-mini">💬 WhatsApp</a>
    </div>`;
}

const crearEnlaceMaps = (r) => `https://www.google.com/maps/search/?api=1&query=${r.latNum || 10.4806},${r.lngNum || -66.8850}`;
const crearEnlaceWhatsApp = (r) => `https://wa.me/?text=${encodeURIComponent(`*Pulso Urbano Caracas*\nCódigo: *${r.codigo}*\nProblema: ${r.servicio} (${r.dias}d)\nUbicación: ${r.municipio} / ${r.parroquia} (${r.esquina})\nMaps: ${crearEnlaceMaps(r)}\nUrgencia: ${r.etiquetaUrgencia}\nDetalle: ${r.descripcion}`)}`;
const formatearComprobante = (r) => `PULSO URBANO — COMPROBANTE OFICIAL\nCódigo: ${r.codigo} | Fecha: ${r.fecha}\nVecino / Vocero: ${r.vecino}\nZona: ${r.municipio} / ${r.parroquia}\nProblema: ${r.servicio} (${r.dias} días)\nUrgencia: ${r.etiquetaUrgencia}\nEstado: ${r.estado === "Resuelto" ? "(Resuelto) 😊" : "(No resuelto) 😟"}\nEsquina: ${r.esquina}\nCoordenadas: ${r.lat}, ${r.lng}\nMaps: ${crearEnlaceMaps(r)}\nDetalle: ${r.descripcion}`;

function abrirModalComprobante(r) {
  reporteComprobanteActual = r;
  $("texto-comprobante").textContent = formatearComprobante(r);
  $("btn-wa-modal").href = crearEnlaceWhatsApp(r);
  $("modal-comprobante").classList.add("abierto");
}
const abrirModalComprobantePorCodigo = (c) => { const r = listaReportes.find((x) => x.codigo === c); if (r) abrirModalComprobante(r); };
const cerrarModalComprobante = () => $("modal-comprobante").classList.remove("abierto");

function descargarComprobantePdf() {
  if (!reporteComprobanteActual) return;
  const r = reporteComprobanteActual;
  if (!window.jspdf?.jsPDF) return window.print();

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFillColor(10, 25, 47); doc.rect(0, 0, 210, 38, "F");
  doc.setFillColor(20, 184, 166); doc.rect(0, 38, 210, 2, "F");

  doc.setFillColor(17, 42, 70); doc.setDrawColor(45, 212, 191); doc.setLineWidth(0.7);
  doc.roundedRect(14, 8, 22, 22, 4, 4, "FD");
  doc.setLineWidth(1.2);
  [[16.5,20.5,20.5,20.5],[20.5,20.5,23,13.5],[23,13.5,26.5,26.5],[26.5,26.5,29,18.5],[29,18.5,31,20.5],[31,20.5,34,20.5]].forEach((l) => doc.line(...l));
  doc.setFillColor(56, 189, 248); doc.circle(30.5, 13.5, 1.6, "F");

  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
  doc.text("Pulso Urbano", 42, 18);
  doc.setTextColor(204, 251, 241); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  doc.text("Comprobante Comunitario de Reporte — Caracas, Venezuela", 42, 25);
  doc.setFontSize(8.5); doc.text("Proyecto · Instituto Sitio Uno", 42, 31);

  doc.setFillColor(241, 245, 249); doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 47, 182, 18, 3, 3, "FD");
  doc.setTextColor(10, 25, 47); doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text(`Código de Rastreo: ${r.codigo}`, 20, 58);
  doc.setFontSize(9.5); doc.setTextColor(13, 148, 136);
  doc.text(`Estado: ${r.estado === "Resuelto" ? "Ya Resuelto" : "No Resuelto"}`, 135, 58);

  const filas = [
    ["Fecha y hora", r.fecha], ["Vecino o vocero", r.vecino], ["Municipio", r.municipio],
    ["Parroquia", r.parroquia], ["Tipo de problema", r.servicio], ["Días afectados", `${r.dias} día(s)`],
    ["Nivel de urgencia", r.etiquetaUrgencia], ["Esquina / Referencia", r.esquina], ["Coordenadas GPS", `${r.lat}, ${r.lng}`]
  ];

  let y = 74;
  filas.forEach(([etq, val]) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(51, 65, 85); doc.text(`${etq}:`, 16, y);
    doc.setFont("helvetica", "normal"); doc.setTextColor(10, 25, 47);
    const lns = doc.splitTextToSize(String(val), 130);
    doc.text(lns, 64, y);
    y += Math.max(8, lns.length * 5.5);
    doc.setDrawColor(226, 232, 240); doc.line(16, y - 3, 194, y - 3);
  });

  y += 4;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(10, 25, 47); doc.text("Descripción del problema:", 16, y);
  y += 6;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(51, 65, 85);
  const descLns = doc.splitTextToSize(r.descripcion, 178);
  doc.text(descLns, 16, y);
  y += descLns.length * 5.5 + 8;

  doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(13, 148, 136);
  doc.text("Ubicación en Google Maps:", 16, y);
  doc.setFont("helvetica", "normal"); doc.text(crearEnlaceMaps(r), 16, y + 5);

  doc.setDrawColor(203, 213, 225); doc.line(14, 278, 196, 278);
  doc.setFontSize(8.5); doc.setTextColor(100, 116, 139);
  doc.text("Documento generado por Pulso Urbano — Sistema Comunitario de Servicios Públicos de Caracas.", 105, 284, { align: "center" });

  doc.save(`PulsoUrbano_${r.codigo}.pdf`);
  mostrarAviso(`Documento PDF descargado: PulsoUrbano_${r.codigo}.pdf`, "ok");
}

function ejecutarOpcion24(idx) {
  const n = idx + 1, log = $("chat-historial");
  log.innerHTML += `<div class="burbuja-msg burbuja-usr">Opción ${n}: ${escaparHTML(GUIAS_24[idx][0])}</div>`;
  if ([1, 2, 21].includes(n)) cambiarVistaPrincipal("vista-reportar");
  else if ([5, 17, 22].includes(n)) cambiarVistaPrincipal("vista-generales");
  else if ([16, 24].includes(n)) cambiarVistaPrincipal("vista-mapa");
  else if ([19, 20].includes(n) && listaReportes.length) abrirModalComprobante(listaReportes[0]);
  const resp = GUIAS_24[idx][1] === "RESUMEN_DIA" ? `Resumen: ${listaReportes.length} reporte(s) registrados en Caracas.` : GUIAS_24[idx][1];
  log.innerHTML += `<div class="burbuja-msg burbuja-bot">${escaparHTML(resp)}</div>`;
  log.scrollTop = log.scrollHeight;
}

function mostrarAviso(msg, tipo) {
  const b = $("banner-aviso");
  b.className = `aviso-barra visible aviso-${tipo === "ok" ? "ok" : tipo === "err" ? "err" : "info"}`;
  $("texto-aviso").textContent = msg;
}
const ocultarAviso = () => $("banner-aviso").classList.remove("visible");
function escaparHTML(s) { const d = document.createElement("div"); d.textContent = String(s ?? ""); return d.innerHTML; }