/* ============================================================================
 * forms/ingeniar.js — Estructura del formulario INGENIAR (formulación de la solución)
 * ========================================================================== */
window.FORM_SCHEMAS = window.FORM_SCHEMAS || {};
window.FORM_SCHEMAS.ingeniar = {
  id: "ingeniar",
  docNameKey: "iniciativa",
  intro: "Formula la solución propuesta y cómo evaluarás si funciona. Los campos con “*” son obligatorios.",
  sections: [
    {
      title: "Datos generales",
      fields: [
        { type: "text", key: "iniciativa", label: "Nombre de la iniciativa", required: true,
          help: "El mismo nombre con el que identificaste la problemática en RETAR.",
          placeholder: "Escribe aquí el nombre de la iniciativa…" },
        { type: "date", key: "fecha", label: "Fecha de diligenciamiento", required: true,
          help: "La fecha en la que estás llenando este formato." }
      ]
    },
    {
      num: "1", title: "Solución propuesta",
      fields: [
        { type: "textarea", key: "solucion", label: "¿Qué propones hacer para resolver esta problemática?", required: true,
          help: "Describe la solución de forma sencilla. Explica qué se haría, cómo funcionaría y qué cambiaría frente a la situación actual.",
          example: "Implementar un sistema de turnos digitales con priorización clínica para el área de triage.",
          rows: 5 }
      ]
    },
    {
      num: "2", title: "Comparación: situación actual vs. situación esperada",
      note: "Completa brevemente el cuadro pensando en el cambio que se espera lograr. Puedes editar los aspectos y adaptarlos a tu proyecto.",
      fields: [
        { type: "table", key: "comparacion", required: true, stackMobile: true,
          columns: [
            { key: "aspecto", label: "Aspecto", input: "text", width: 22, placeholder: "Ej.: Comunicación" },
            { key: "actual", label: "Situación actual", input: "textarea", width: 39, placeholder: "Ej.: Espera promedio de 40 min" },
            { key: "futura", label: "Situación futura", input: "textarea", width: 39, placeholder: "Ej.: Espera menor a 20 min" }
          ],
          rows: [
            { aspecto: "Tiempos" },
            { aspecto: "Experiencia del paciente" },
            { aspecto: "Trabajo del equipo" },
            { aspecto: "Riesgos o errores" }
          ],
          addLabel: "Agregar aspecto", min: 1, max: 10 }
      ]
    },
    {
      num: "3", title: "¿A quién beneficia esta solución?",
      fields: [
        { type: "checkboxGroup", key: "beneficiarios", label: "Marca quiénes se beneficiarían con la solución", required: true,
          cols: true,
          options: ["Pacientes", "Familiares o cuidadores", "Equipo clínico / asistencial",
                    "Personal administrativo", "La institución"],
          otherSpecify: { key: "beneficiariosOtro", label: "Si tu respuesta fue “Otro”, especifica…" } },
        { type: "textarea", key: "porQueBenefician", label: "Explica por qué se benefician", required: true,
          help: "Describe brevemente el beneficio para cada grupo marcado.",
          example: "Los pacientes reducen su espera; el equipo clínico organiza mejor su carga; la institución mejora sus indicadores.", rows: 4 }
      ]
    },
    {
      num: "4", title: "Valor que aporta la solución propuesta",
      note: "Si esta solución se implementa, ¿qué mejoras concretas esperas generar? Completa por cada área.",
      fields: [
        { type: "table", key: "valorPorArea", required: true, stackMobile: true,
          columns: [
            { key: "area", label: "Área", input: "text", width: 30, placeholder: "Ej.: Otra área" },
            { key: "mejora", label: "Mejora", input: "textarea", width: 70, placeholder: "Ej.: Menos congestión y mejor información al usuario" }
          ],
          rows: [
            { area: "Atención al usuario" },
            { area: "Equipo clínico" },
            { area: "Operación / Procesos" },
            { area: "Institución" }
          ],
          addLabel: "Agregar área", min: 1, max: 10 }
      ]
    },
    {
      num: "5", title: "¿Qué riesgos o dificultades podrían presentarse?",
      fields: [
        { type: "textarea", key: "riesgos", label: "Piensa en todo aquello que podría impedir que la solución funcione", required: true,
          help: "Considera barreras técnicas, de personal, de recursos o de adopción.",
          example: "Resistencia al cambio del personal, fallas del sistema de turnos o falta de tiempo para la capacitación.",
          rows: 4 },
        { type: "textarea", key: "manejoRiesgos", label: "Explica cómo se manifiestan y cómo se podrían manejar estos riesgos", required: true,
          help: "Describe cómo se podrían manifestar y qué harías para reducir o manejar estas dificultades.",
          example: "Socializar el cambio con el equipo antes del piloto y definir un plan alterno manual si el sistema falla.", rows: 4 }
      ]
    },
    {
      num: "6", title: "¿Cómo sabemos que la solución funciona?",
      note: "Propón entre 3 y 5 formas sencillas de medir si la solución genera mejora. Ejemplos: reducción de tiempos, menos quejas, menos reprocesos, mayor satisfacción.",
      fields: [
        { type: "table", key: "indicadores", required: true, numbered: true, stackMobile: true,
          columns: [
            { key: "indicador", label: "Indicador o señal de mejora", input: "text", width: 45,
              placeholder: "Ej.: Tiempo promedio de espera en triage" },
            { key: "medicion", label: "¿Cómo se podría medir?", input: "textarea", width: 55,
              placeholder: "Ej.: Registro de hora de llegada y de atención durante 2 semanas" }
          ],
          rows: [ {}, {}, {} ],
          addLabel: "Agregar indicador", min: 3, max: 5 }
      ]
    }
  ]
};
