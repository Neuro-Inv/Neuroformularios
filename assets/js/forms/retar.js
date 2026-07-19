/* ============================================================================
 * forms/retar.js — Estructura del formulario RETAR (identificación del problema)
 * ----------------------------------------------------------------------------
 * Para CAMBIOS ESTRUCTURALES (agregar/quitar campos, cambiar preguntas, editar
 * las opciones de "grupos afectados"), edite este archivo.
 * Tipos de campo disponibles: text, textarea, date, checkboxGroup, table,
 * yesNoDetail, hypothesis, subheading. (Ver assets/js/render.js.)
 * ========================================================================== */
window.FORM_SCHEMAS = window.FORM_SCHEMAS || {};
window.FORM_SCHEMAS.retar = {
  id: "retar",
  docNameKey: "iniciativa",          // campo usado como {iniciativa} en el nombre del PDF
  intro: "Diligencia cada apartado con la mayor claridad posible. Los campos marcados con “*” son obligatorios.",
  sections: [
    {
      title: "Datos generales",
      fields: [
        { type: "textarea", key: "colaboradores", label: "Nombres de colaboradores", required: true,
          help: "Escribe el nombre de quienes participan en esta iniciativa (uno por línea).",
          placeholder: "Ana Pérez — Enfermería\nLuis Gómez — Calidad", rows: 2 },
        { type: "text", key: "iniciativa", label: "Nombre de la iniciativa o problemática identificada", required: true,
          placeholder: "Escribe aquí el nombre de la iniciativa…",
          example: "“Reducción de tiempos de espera en triage de consulta externa”." },
        { type: "date", key: "fecha", label: "Fecha de diligenciamiento", required: true,
          help: "La fecha en la que estás llenando este formato." }
      ]
    },
    {
      num: "1", title: "Descripción de la problemática",
      fields: [
        { type: "textarea", key: "descripcion",
          label: "¿Qué situación has observado y consideras que debería mejorar?", required: true,
          help: "Describe de manera clara la situación actual. Ten en cuenta: ¿Qué está ocurriendo? ¿Dónde o en qué área ocurre? ¿Por qué consideras que es una dificultad para pacientes, colaboradores o procesos?",
          example: "En consulta externa, los pacientes esperan más de 40 minutos para el triage en horas pico, lo que genera insatisfacción y riesgo clínico.",
          rows: 5 }
      ]
    },
    {
      num: "2", title: "¿A quién afecta esta situación?",
      fields: [
        { type: "checkboxGroup", key: "gruposAfectados", label: "Marca todos los grupos afectados", required: true,
          cols: true,
          options: ["Pacientes", "Familiares o cuidadores", "Personal asistencial / equipo clínico",
                    "Personal administrativo", "Procesos o servicios", "La institución"],
          otherSpecify: { key: "gruposAfectadosOtro", label: "Si tu respuesta fue “Otro”, especifica…" } },
        { type: "textarea", key: "comoAfecta", label: "Explica cómo se ven afectados", required: true,
          help: "Describe el impacto o cómo les afecta de manera concisa.",
          example: "Los pacientes esperan más y se congestiona la sala; el equipo asistencial trabaja bajo presión y aumentan las quejas.", rows: 4 }
      ]
    },
    {
      num: "3", title: "Evidencia que sustenta la problemática",
      fields: [
        { type: "textarea", key: "evidencia", label: "Describe la evidencia encontrada", required: true,
          help: "Puedes basarte en: quejas o reclamos, encuestas de satisfacción, indicadores del servicio, eventos adversos, incidentes de seguridad, observación directa, comentarios de pacientes o colaboradores, entre otros. Si la evidencia es muy extensa, indícalo como anexo al final.",
          example: "12 quejas registradas en el último trimestre y encuesta de satisfacción con 68 % en oportunidad de atención.",
          rows: 5 }
      ]
    },
    {
      num: "4", title: "Consecuencias de la problemática",
      fields: [
        { type: "textarea", key: "consecuencias", label: "Explica brevemente las consecuencias observadas", required: true,
          help: "Describe qué está pasando como resultado de esta problemática.",
          example: "Congestión en sala de espera, reprocesos administrativos y percepción negativa del servicio.", rows: 4 }
      ]
    },
    {
      num: "5", title: "Beneficios esperados si esta problemática se resolviera",
      fields: [
        { type: "textarea", key: "beneficios",
          label: "¿Qué mejoraría para pacientes, colaboradores, procesos o la institución?", required: true,
          help: "Describe los beneficios esperados.",
          example: "Atención más oportuna, menos quejas, mejor clima laboral y uso más eficiente de los recursos.", rows: 4 }
      ]
    }
  ]
};
