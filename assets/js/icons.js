/* ============================================================================
 * icons.js — Íconos temáticos por etapa (decorativos, marca de agua)
 * ----------------------------------------------------------------------------
 * SVG de línea, sin relleno, que heredan el color de la etapa vía currentColor.
 * Se usan como recurso visual translúcido detrás de las tarjetas (inicio) y de
 * los pasos (asistente inmersivo). Puramente decorativos: aria-hidden.
 *   RETAR       → diana (nombrar/identificar el problema con precisión)
 *   INGENIAR    → bombillo (imaginar la solución)
 *   IMPLEMENTAR → cohete (poner la idea en movimiento / piloto)
 *   VALIDAR     → escudo con check (cierre, validación y respaldo)
 * ========================================================================== */
window.STAGE_ICONS = {
  retar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.3"/>' +
    '<circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>',
  ingeniar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9 18h6"/><path d="M10 21h4"/>' +
    '<path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>',
  implementar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>' +
    '<path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>' +
    '<path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>' +
    '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
  validar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
};
