/* ============================================================================
 * config.js — CONFIGURACIÓN CENTRAL DEL SISTEMA DE FORMULARIOS
 * ----------------------------------------------------------------------------
 * Este es el ÚNICO archivo que el equipo necesita editar para actualizar
 * contenido no estructural: institución, colores de etapa, datos del documento,
 * contacto, frases motivacionales y opciones del PDF.
 *
 * NO es necesario tocar la lógica de validación, el diseño ni la generación de
 * PDF para cambiar cualquiera de estos valores.
 *
 * (Para agregar/quitar campos o cambiar preguntas, edite el archivo de la etapa
 *  correspondiente en assets/js/forms/*.js — ver README.)
 * ========================================================================== */

window.CONFIG = {

  /* --- Institución -------------------------------------------------------- */
  institucion: {
    nombre: "Neurodinamia S.A.S.",
    submarca: "Neuro Innova Salud",
    // Los logos van embebidos en assets/js/logos.js (ver ese archivo para
    // reemplazarlos). Aquí solo se referencian por si se necesitan por ruta.
    logos: {
      neurodinamia: "assets/img/logo-neurodinamia.png",
      neuroinnova: "assets/img/logo-neuroinnova.jpg"
    }
  },

  /* --- Metadatos institucionales del documento (encabezado del PDF) -------- */
  documento: {
    tituloBase: "Formato de Módelo de Innovación", // (se conserva la grafía institucional original)
    codigo: "FR-IN-01",
    version: "VERSIÓN 01",
    vigencia: "01/04/2026",
    proceso: "DIRECCIONAMIENTO ESTRATÉGICO",
    dependencia: "INNOVACIÓN",
    reviso: {
      nombre: "Maria Cristina Bustillo",
      cargo: "Directora Administrativa, Innovación y Alianzas"
    },
    aprobo: {
      nombre: "Rafael Almeida Pérez",
      cargo: "Gerente"
    },
    // Pie de página institucional fijo (además de la numeración de página).
    // Deje "" para no mostrar texto de pie (la numeración se conserva).
    pieDocumento: "Documento de uso institucional · Neurodinamia S.A.S. — Neuro Innova Salud",
    // Elementos opcionales del PDF (activar cuando la institución lo requiera):
    mostrarEspacioFirma: false,     // reserva un bloque de firma al final del PDF
    marcaDeAgua: "",                // texto de marca de agua (p. ej. "BORRADOR"); "" = sin marca
    avisoConfidencialidad: ""       // línea de confidencialidad en el pie; "" = ninguna
  },

  /* --- Contacto institucional (pantalla final) ---------------------------- */
  contacto: {
    correo: "cinvestigaciones@neurodinamia.com.co",
    whatsapps: [
      { etiqueta: "WhatsApp 1", numero: "573044245572" },
      { etiqueta: "WhatsApp 2", numero: "573014621256" }
    ]
  },

  /* --- Patrón del nombre del archivo PDF ----------------------------------
   * Tokens disponibles: {etapa} {iniciativa} {fecha}
   *   {etapa}      -> RETAR / INGENIAR / IMPLEMENTAR / VALIDAR
   *   {iniciativa} -> valor del campo marcado como "nombreIniciativa" (o "documento")
   *   {fecha}      -> fecha de diligenciamiento en formato AAAA-MM-DD
   * El sistema limpia automáticamente acentos y caracteres no válidos.        */
  nombreArchivoPDF: "{etapa}_{iniciativa}_{fecha}",

  /* --- Definición de las 4 etapas ----------------------------------------
   * color        : acento vibrante (bordes, stepper, detalles)
   * colorStrong  : variante oscura para botones/enlaces (texto blanco AA)
   * tint         : fondo muy claro (banda de encabezado del PDF, cabeceras web)
   * tint2        : fondo claro alterno para tablas / franjas
   * El orden de este objeto define el orden del proceso en el stepper.        */
  etapas: {
    retar: {
      id: "retar",
      nombre: "RETAR",
      ruta: "/retar",
      color: "#C1272D",
      colorStrong: "#A81E24",
      tint: "#FBE4E5",
      tint2: "#FCEFF0",
      frase: "Todo cambio empieza por nombrar bien el problema. Gracias por ponerle palabras a lo que otros solo intuyen.",
      pdfSubtitulo: "Documento institucional de identificación del problema y justificación."
    },
    ingeniar: {
      id: "ingeniar",
      nombre: "INGENIAR",
      ruta: "/ingeniar",
      color: "#E07B1B",
      colorStrong: "#A85A0A",
      tint: "#FBEAD6",
      tint2: "#FCF2E4",
      frase: "Ya identificamos el reto. Ahora es momento de imaginar la solución con la que vamos a intentarlo.",
      pdfSubtitulo: "Formulación estructurada de la solución y su evaluación esperada."
    },
    implementar: {
      id: "implementar",
      nombre: "IMPLEMENTAR",
      ruta: "/implementar",
      color: "#7A3E9D",
      colorStrong: "#653386",
      tint: "#EEE3F5",
      tint2: "#F4ECF8",
      frase: "La idea ya está en movimiento. Aquí documentamos lo que realmente pasó al ponerla a prueba.",
      pdfSubtitulo: "Documento de seguimiento del piloto y sus resultados."
    },
    validar: {
      id: "validar",
      nombre: "VALIDAR",
      ruta: "/validar",
      color: "#159C97",
      colorStrong: "#0E7C78",
      tint: "#D9F1EF",
      tint2: "#E8F7F5",
      frase: "Llegamos al cierre de este ciclo. Este documento deja huella de lo que aprendimos y de hacia dónde seguimos.",
      pdfSubtitulo: "Documento institucional de cierre, validación y proyección."
    }
  },

  /* --- Texto de la pantalla final ----------------------------------------- */
  pantallaFinal: {
    titulo: "Tu formulario fue completado exitosamente",
    mensaje: "Ya puedes descargar el PDF institucional diligenciado. Luego, envíalo manualmente al correo institucional o comunícate por WhatsApp si necesitas apoyo.",
    instruccionEnvio: "Recuerda: este PDF es tu soporte documental. Envíalo manualmente al correo institucional para dejar constancia."
  }
};

/* Orden del proceso (para el stepper "usted está aquí"). */
window.CONFIG.ordenProceso = ["retar", "ingeniar", "implementar", "validar"];
