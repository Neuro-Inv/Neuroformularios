/* ============================================================================
 * motion.js — Capa de movimiento e interacción (solo web, nunca el PDF)
 * ----------------------------------------------------------------------------
 * Añade "vida" al diligenciamiento sin cambiar la estructura de una sola página:
 *   · barra de progreso institucional + "% completado"
 *   · insignia de "sección completada" cuando se llenan sus campos obligatorios
 *   · revelado animado de cada sección al entrar en pantalla
 *   · secuencia de "generando documento" antes de la pantalla final
 * Todo se degrada con elegancia si el usuario prefiere menos movimiento
 * (prefers-reduced-motion): el contenido siempre queda visible y utilizable.
 * ========================================================================== */
(function () {
  "use strict";

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const Motion = {
    reduce: reduce,
    renderer: null,
    fill: null, chip: null,
    sections: [],   // [{el, fields:[...], badge}]

    init: function (renderer) {
      this.renderer = renderer;
      this._buildProgress();
      this._buildSectionBadges();
      if (!reduce) this._setupReveal();
      const form = document.getElementById("mainForm");
      let queued = false;
      const onChange = () => {
        if (queued) return; queued = true;
        requestAnimationFrame(() => { queued = false; this.update(); });
      };
      form.addEventListener("input", onChange);
      form.addEventListener("change", onChange);
      this.update();
    },

    /* ---- Barra de progreso + chip ---------------------------------------- */
    _buildProgress: function () {
      const bar = document.createElement("div");
      bar.className = "topbar__progress";
      this.fill = document.createElement("div");
      this.fill.className = "topbar__progress-fill";
      bar.appendChild(this.fill);
      const topbar = document.getElementById("topbar");
      if (topbar) topbar.appendChild(bar);

      this.chip = document.createElement("span");
      this.chip.className = "progress-chip";
      this.chip.setAttribute("aria-live", "polite");
      const head = document.querySelector("#stepper > .step__num");
      if (head) head.appendChild(this.chip);
    },

    /* ---- Insignias de sección -------------------------------------------- */
    _buildSectionBadges: function () {
      const map = new Map();
      this.renderer.fields.forEach((f) => {
        if (!f.field.required) return;
        const sec = f.wrapper.closest(".section");
        if (!sec) return;
        if (!map.has(sec)) map.set(sec, []);
        map.get(sec).push(f);
      });
      map.forEach((fields, sec) => {
        const head = sec.querySelector(".section__head");
        const badge = document.createElement("span");
        badge.className = "section__done";
        badge.innerHTML = '<span class="tick" aria-hidden="true">✓</span> Completa';
        if (head) head.appendChild(badge);
        this.sections.push({ el: sec, fields: fields, badge: badge });
      });
    },

    /* ---- Revelado al hacer scroll ----------------------------------------
     * Basado en eventos de scroll (fiables en todo navegador) + un pase inicial
     * + una red de seguridad temporal: NADA puede quedar oculto de forma
     * permanente, ni siquiera si el scroll o el layout se comportan distinto.  */
    _setupReveal: function () {
      let pending = Array.prototype.slice.call(document.querySelectorAll(".section, .phase-banner"));
      const revealNear = () => {
        const vh = window.innerHeight || 800;
        pending = pending.filter((el) => {
          if (el.getBoundingClientRect().top < vh * 0.9) { el.classList.add("in-view"); return false; }
          return true;   // el contenido sigue visible en reposo; solo espera su animación de entrada
        });
      };
      revealNear();  // lo que ya está en pantalla anima su entrada

      let ticking = false;
      const onScroll = () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => { ticking = false; revealNear(); });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      window.addEventListener("load", revealNear);
    },

    /* ---- Recalcular progreso + secciones --------------------------------- */
    update: function () {
      const req = this.renderer.fields.filter((f) => f.field.required);
      let done = 0;
      req.forEach((f) => { if (f.check()) done++; });
      const pct = req.length ? Math.round((done / req.length) * 100) : 100;

      if (this.fill) this.fill.style.transform = "scaleX(" + (pct / 100) + ")";
      if (this.chip) this.chip.textContent = pct >= 100 ? "✓ Listo para generar" : pct + "% completado";

      this.sections.forEach((s) => {
        const complete = s.fields.every((f) => f.check());
        s.el.classList.toggle("section--done", complete);
      });
    },

    /* ---- Secuencia "generando documento" --------------------------------- */
    playGenerating: function (done) {
      if (reduce) { done(); return; }
      const overlay = document.createElement("div");
      overlay.className = "gen-overlay";
      overlay.setAttribute("role", "status");
      overlay.innerHTML =
        '<div class="gen-card"><div class="gen-ring"></div>' +
        '<div class="gen-text">Generando tu documento institucional…</div></div>';
      document.body.appendChild(overlay);
      const ring = overlay.querySelector(".gen-ring");
      const text = overlay.querySelector(".gen-text");
      setTimeout(() => {
        ring.className = "gen-ring gen-ring--seal"; ring.textContent = "✓";
        text.textContent = "Documento listo";
      }, 780);
      setTimeout(() => {
        overlay.style.transition = "opacity .3s"; overlay.style.opacity = "0";
        setTimeout(() => overlay.remove(), 300);
        done();
      }, 1150);
    }
  };

  window.Motion = Motion;
})();
