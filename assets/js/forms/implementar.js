/* ============================================================================
 * forms/implementar.js — Estructura del formulario IMPLEMENTAR (piloto y resultados)
 * ========================================================================== */
window.FORM_SCHEMAS = window.FORM_SCHEMAS || {};
window.FORM_SCHEMAS.implementar = {
  id: "implementar",
  docNameKey: "iniciativa",
  intro: "Documenta la planeación del piloto (antes) y sus resultados (después). Los campos con “*” son obligatorios.",
  sections: [
    {
      title: "Datos generales",
      fields: [
        { type: "text", key: "iniciativa", label: "Nombre de la iniciativa", required: true,
          placeholder: "Escribe aquí el nombre de la iniciativa…",
          help: "El mismo nombre definido en RETAR e INGENIAR." },
        { type: "date", key: "fecha", label: "Fecha de diligenciamiento", required: true,
          help: "La fecha en la que estás llenando este formato." }
      ]
    },

    { banner: true, title: "Pre-implementación" },

    {
      num: "1", title: "Planeación del piloto",
      note: "Define dónde, con quién y cuándo se realizará la prueba antes de empezar.",
      fields: [
        { type: "text", key: "areaPiloto", label: "Área o servicio piloto", required: true,
          placeholder: "Ej.: Consulta externa — triage" },
        { type: "textarea", key: "personas", label: "Personas involucradas", required: true,
          placeholder: "Ej.: 2 enfermeras del área, 1 auxiliar administrativo y la coordinadora del servicio", rows: 2 },
        { type: "text", key: "tipoUsuarios", label: "Tipo de pacientes o usuarios", required: true,
          placeholder: "Ej.: Pacientes ambulatorios de consulta externa en la mañana" },
        { type: "date", key: "fechaInicio", label: "Fecha de inicio", required: true,
          help: "¿Cuándo comienza la prueba piloto?" },
        { type: "date", key: "fechaFin", label: "Fecha de finalización", required: true,
          help: "¿Cuándo termina la prueba piloto?" },
        { type: "text", key: "responsable", label: "Responsable principal", required: true,
          placeholder: "Ej.: Nombre y cargo de quien lidera el piloto" }
      ]
    },
    {
      num: "2", title: "Alcance de la prueba",
      fields: [
        { type: "textarea", key: "alcance", label: "¿Qué parte de la solución se pondrá a prueba?", required: true,
          help: "Describe qué parte específica de la solución se pondrá a prueba.",
          example: "Se probará únicamente el módulo de asignación de turnos en la sede principal, durante dos semanas.", rows: 4 }
      ]
    },
    {
      num: "3", title: "Hipótesis: ¿qué se espera demostrar con esta prueba?",
      note: "Completa las tres frases. Te ayudará a tener claro qué éxito significa para esta prueba.",
      fields: [
        { type: "hypothesis", key: "hipotesis", required: true,
          parts: [
            { key: "probamos", label: "Creemos que si probamos:", placeholder: "Ej.: el sistema de turnos digitales en triage" },
            { key: "mejorara", label: "entonces mejorará:", placeholder: "Ej.: el tiempo de espera y la percepción del servicio" },
            { key: "esperamos", label: "porque esperamos que ocurra:", placeholder: "Ej.: que los pacientes sean priorizados según su condición clínica" }
          ] }
      ]
    },

    { banner: true, title: "Post-implementación" },

    {
      num: "4", title: "Resultados obtenidos durante la prueba piloto",
      note: "Copia aquí los indicadores que definiste en INGENIAR (sección 6) y registra los resultados reales. La tabla se llena en dos momentos: el indicador y la meta ANTES de iniciar el piloto; el resultado y el aprendizaje AL FINALIZAR la prueba.",
      fields: [
        { type: "table", key: "resultados", required: true, stackMobile: true,
          columns: [
            { key: "indicador", label: "Indicador (¿qué medías?)", input: "textarea", width: 25,
              placeholder: "Ej.: Tiempo promedio de espera" },
            { key: "meta", label: "Meta esperada", input: "textarea", width: 25,
              placeholder: "Ej.: Menos de 20 minutos" },
            { key: "resultado", label: "Resultado obtenido", input: "textarea", width: 25,
              placeholder: "Ej.: El promedio quedó en 25 minutos" },
            { key: "aprendizaje", label: "¿Qué aprendimos?", input: "textarea", width: 25,
              placeholder: "Ej.: Falta ajustar el registro de datos; la meta requiere más tiempo" }
          ],
          rows: [ {}, {} ],
          addLabel: "Agregar indicador", min: 1, max: 12 }
      ]
    },
    {
      num: "5", title: "Situaciones no previstas identificadas",
      fields: [
        { type: "yesNoDetail", key: "noPrevistas",
          label: "Durante el piloto, ¿aparecieron dificultades, barreras o riesgos que no se habían considerado?",
          required: true,
          detailWhen: "Sí", detailKey: "noPrevistasDetalle",
          detailLabel: "Si respondiste “Sí”, describe los detalles de las situaciones no previstas." }
      ]
    },
    {
      num: "6", title: "Impacto producido por la solución piloto y aspectos a mejorar",
      fields: [
        { type: "textarea", key: "impacto",
          label: "Describe la señal preliminar de impacto y los aspectos a mejorar", required: true,
          help: "Describe brevemente qué señal preliminar de impacto se pudo evidenciar en esta prueba y, si se presentan aspectos a mejorar o cambios, anótalos.",
          example: "El tiempo de espera bajó de 40 a 26 minutos; se debe mejorar el registro de datos en horas pico.",
          rows: 5 }
      ]
    }
  ]
};
