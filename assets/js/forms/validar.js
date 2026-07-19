/* ============================================================================
 * forms/validar.js — Estructura del formulario VALIDAR (cierre y proyección)
 * ========================================================================== */
window.FORM_SCHEMAS = window.FORM_SCHEMAS || {};
window.FORM_SCHEMAS.validar = {
  id: "validar",
  docNameKey: "iniciativa",
  intro: "Cierra el ciclo: consolida resultados, impacto, requerimientos y aprendizajes. Los campos con “*” son obligatorios.",
  sections: [
    {
      title: "Datos generales",
      fields: [
        { type: "text", key: "iniciativa", label: "Nombre de la iniciativa", required: true,
          placeholder: "Escribe aquí el nombre de la iniciativa…",
          help: "El mismo nombre con el que vienes trabajando desde RETAR." },
        { type: "date", key: "fecha", label: "Fecha de diligenciamiento", required: true,
          help: "La fecha en la que estás llenando este formato." }
      ]
    },
    {
      num: "1", title: "Resumen ejecutivo de los resultados",
      fields: [
        { type: "textarea", key: "resumen", label: "Narrativa general de los hallazgos del piloto", required: true,
          help: "Describe de forma breve los principales hallazgos. No repitas los datos de la tabla; aquí va la narrativa general.",
          example: "El piloto mostró una reducción sostenida de los tiempos de espera y buena aceptación del equipo.",
          rows: 4 },
        { type: "textarea", key: "resultadosClave", label: "¿Qué resultados claves obtuviste en la iniciativa?", required: true,
          help: "Describe brevemente los principales hallazgos obtenidos durante la prueba.",
          example: "Espera promedio de 26 min (antes 40), cero quejas en el periodo y adherencia del 90 % al nuevo proceso.", rows: 4 },
        { type: "textarea", key: "significado", label: "¿Qué significan estos resultados?", required: true,
          help: "Explica qué te dicen los resultados sobre la solución.",
          example: "La solución funciona y es viable; requiere ajustes menores en el registro de datos.", rows: 4 }
      ]
    },
    {
      num: "2", title: "Impacto logrado",
      note: "Con base en el análisis completo, ¿el impacto observado durante el piloto se confirmó, superó o quedó por debajo de lo esperado? Explica por área.",
      fields: [
        { type: "table", key: "impacto", required: true, stackMobile: true,
          columns: [
            { key: "area", label: "Área beneficiada", input: "text", width: 22 },
            { key: "mejora", label: "¿Qué mejora y beneficios se identificaron?", input: "textarea", width: 43,
              placeholder: "Ej.: Espera reducida en 35 %" },
            { key: "evidencia", label: "Evidencia que lo respalda", input: "textarea", width: 35,
              placeholder: "Ej.: Registros del sistema de turnos, encuesta de salida" }
          ],
          rows: [
            { area: "Pacientes" },
            { area: "Equipo clínico" },
            { area: "Operación / procesos" },
            { area: "Institución" },
            { area: "Otra (si aplica)" }
          ],
          addLabel: "Agregar área", min: 1, max: 10 }
      ]
    },
    {
      num: "3", title: "Requerimientos para una implementación ampliada",
      fields: [
        { type: "textarea", key: "requerimientos",
          label: "Si la iniciativa fuera aprobada para continuar o escalarse, ¿qué sería necesario?", required: true,
          help: "Explica qué se necesitaría concretamente para escalar la solución.",
          example: "Licencias adicionales del sistema, capacitación en 3 sedes y ajuste del procedimiento institucional.", rows: 4 }
      ]
    },
    {
      num: "4", title: "Propuesta de continuidad",
      fields: [
        { type: "textarea", key: "propuesta", label: "Acciones necesarias para avanzar", required: true,
          help: "En caso de continuar con la iniciativa, indica las acciones necesarias para avanzar.",
          example: "Escalar la solución a las demás sedes en el próximo trimestre.", rows: 3 },
        { type: "table", key: "acciones", required: true, stackMobile: true,
          columns: [
            { key: "accion", label: "Acción requerida", input: "text", width: 40,
              placeholder: "Ej.: Capacitar al personal de la sede 2" },
            { key: "responsable", label: "Responsable sugerido", input: "text", width: 32,
              placeholder: "Ej.: Coordinación de calidad" },
            { key: "fecha", label: "Fecha estimada", input: "text", width: 28,
              placeholder: "Ej.: 15/09/2026" }
          ],
          rows: [ {}, {} ],
          addLabel: "Agregar acción", min: 1, max: 12 }
      ]
    },
    {
      num: "5", title: "Riesgos activos o pendientes de gestionar",
      fields: [
        { type: "yesNoDetail", key: "riesgosActivos",
          label: "¿Quedan riesgos sin resolver que deban tenerse en cuenta si la iniciativa continúa?",
          required: true,
          help: "Pueden ser riesgos que aparecieron durante el piloto y no se resolvieron, o nuevos riesgos identificados al analizar los resultados.",
          detailWhen: "Sí", detailKey: "riesgosActivosDetalle",
          detailLabel: "Si respondiste “Sí”, describe los detalles de estos riesgos activos." }
      ]
    },
    {
      num: "6", title: "Aprendizajes del proceso completo",
      fields: [
        { type: "textarea", key: "aprendizajes",
          label: "¿Qué aprendizajes consideras importantes para futuras iniciativas o para la implementación de esta solución?",
          required: true,
          help: "Incluye tanto lo que funcionó como lo que no. Describe los aprendizajes más importantes del proceso completo.",
          example: "Involucrar al equipo desde el diseño facilitó la adopción; faltó tiempo para la capacitación inicial.",
          rows: 5 }
      ]
    }
  ]
};
