/* ============================================================================
 * immersive.js — Asistente inmersivo paso a paso (capa web, nunca el PDF)
 * ----------------------------------------------------------------------------
 * Toma el formulario ya renderizado (render.js) y lo convierte en un recorrido
 * guiado: portada de bienvenida → una sección por paso → generación del PDF.
 * Incluye fondo temático animado, progreso "Paso X de Y" y un interruptor claro
 * para alternar entre "Vista guiada" y "Formulario completo" (y volver).
 * Si algo falla, app.js retira la clase 'immersive-on' y la página clásica
 * sigue funcionando completa. El interruptor no pierde los datos escritos.
 * ========================================================================== */
(function () {
  "use strict";

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, attrs, kids) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(c => c != null && n.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return n;
  };

  const ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
  const ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 19l-7-7 7-7"/></svg>';
  const DOC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>';
  const ICON_GUIDED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16"/></svg>';
  const ICON_LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>';

  const Immersive = {
    active: false,
    mode: "guided",       // 'guided' | 'complete'
    steps: [],            // [{el, section|null, title}]
    idx: 0,
    visited: new Set([0]),
    renderer: null, form: null, stage: null,
    chrome: null, nav: null, btnNext: null, btnBack: null, msg: null,
    dots: [], label: null, barFill: null, modeLabel: null,
    swGuided: null, swComplete: null,
    _stepperEl: null, _stepperPlaceholder: null, _welcomeCardEl: null, _chipHome: null,

    init: function (renderer) {
      const stageId = document.body.dataset.stage;
      const stage = CONFIG.etapas[stageId];
      if (!stage) return;
      this.renderer = renderer;
      this.stage = stage;
      this.iconHTML = (window.STAGE_ICONS || {})[stageId] || "";
      this.form = document.getElementById("mainForm");

      document.body.classList.add("immersive-on");
      this._buildBackground();
      this._wrapSteps(stage);
      this._buildProgress();
      this._buildNav();
      this._autogrow();
      this.active = true;
      this._show(0, 1, true);
    },

    /* ---- Fondo temático --------------------------------------------------- */
    _buildBackground: function () {
      const bg = el("div", { class: "imm-bg", "aria-hidden": "true" }, [
        el("div", { class: "imm-orb imm-orb--1" }),
        el("div", { class: "imm-orb imm-orb--2" }),
        el("div", { class: "imm-orb imm-orb--3" })
      ]);
      document.body.prepend(bg);
    },

    _watermark: function () {
      if (!this.iconHTML) return null;
      const wm = el("span", { class: "imm-step__wm", "aria-hidden": "true" });
      wm.innerHTML = this.iconHTML;
      return wm;
    },

    /* ---- Portada + un paso por sección ------------------------------------ */
    _wrapSteps: function (stage) {
      const root = document.getElementById("formRoot");

      const welcome = el("div", { class: "imm-step imm-welcome-step" }, [ this._welcomeCard(stage) ]);
      const wm0 = this._watermark(); if (wm0) welcome.appendChild(wm0);
      root.prepend(welcome);
      this.steps.push({ el: welcome, section: null, title: "Bienvenida" });

      let pendingBanner = null;
      Array.from(root.children).forEach(child => {
        if (child === welcome) return;
        if (child.classList.contains("phase-banner")) { pendingBanner = child; return; }
        if (!child.classList.contains("section")) return;

        const step = el("div", { class: "imm-step" });
        root.insertBefore(step, child);

        const num = (child.querySelector(".section__num") || {}).textContent || "";
        const title = (child.querySelector(".section__title") || {}).textContent || "";
        const head = el("div", { class: "imm-step__head" }, []);
        if (pendingBanner) {
          head.appendChild(el("span", { class: "imm-step__banner", text: pendingBanner.textContent }));
          pendingBanner.remove(); pendingBanner = null;
        }
        head.appendChild(el("span", { class: "imm-step__chip",
          text: num ? "Sección " + num : "Para comenzar" }));
        step.appendChild(head);
        step.appendChild(child);
        const wm = this._watermark(); if (wm) step.appendChild(wm);

        this.steps.push({ el: step, section: child, title: title });
      });
    },

    _welcomeCard: function (stage) {
      const doc = CONFIG.documento;
      const card = el("div", { class: "imm-welcome" }, [
        el("p", { class: "imm-welcome__kicker", text: "Modelo de Innovación · Formato institucional" }),
        el("h1", { class: "imm-welcome__title", text: stage.nombre, tabindex: "-1" }),
        el("p", { class: "imm-welcome__sub", text: stage.pdfSubtitulo }),
        el("blockquote", { class: "imm-welcome__quote", text: stage.frase }),
        el("div", { class: "imm-welcome__meta" }, [
          el("span", { text: "Código " + doc.codigo }),
          el("span", { text: doc.version }),
          el("span", { text: "Vigencia " + doc.vigencia })
        ]),
        el("p", { class: "imm-welcome__count", id: "immCount" })
      ]);
      const stepper = document.getElementById("stepper");
      if (stepper) {
        this._stepperEl = stepper;
        this._stepperPlaceholder = document.createComment("stepper-home");
        stepper.parentNode.insertBefore(this._stepperPlaceholder, stepper);
        card.appendChild(stepper);
      }
      this._welcomeCardEl = card;
      return card;
    },

    /* ---- Interruptor Vista guiada / Formulario completo -------------------- */
    _buildSwitch: function () {
      this.swGuided = el("button", { type: "button", class: "imm-switch__opt is-on", "aria-pressed": "true", "aria-label": "Vista guiada, paso a paso" });
      this.swGuided.innerHTML = ICON_GUIDED + "<span>Vista guiada</span>";
      this.swComplete = el("button", { type: "button", class: "imm-switch__opt", "aria-pressed": "false", "aria-label": "Ver el formulario completo en una sola página" });
      this.swComplete.innerHTML = ICON_LIST + "<span>Formulario completo</span>";
      this.swGuided.addEventListener("click", () => this.enterGuided());
      this.swComplete.addEventListener("click", () => this.enterComplete());
      return el("div", { class: "imm-switch", role: "group", "aria-label": "Modo de visualización" },
        [ this.swGuided, this.swComplete ]);
    },

    /* ---- Progreso superior ------------------------------------------------- */
    _buildProgress: function () {
      const dots = el("div", { class: "imm-progress__dots", role: "tablist", "aria-label": "Pasos del formulario" });
      this.steps.forEach((s, i) => {
        const d = el("button", { type: "button", class: "imm-dot", title: s.title,
          "aria-label": "Ir al paso " + (i + 1) + ": " + s.title });
        d.addEventListener("click", () => {
          if (this.mode === "guided" && this.visited.has(i) && i !== this.idx)
            this._show(i, i > this.idx ? 1 : -1);
        });
        this.dots.push(d); dots.appendChild(d);
      });

      this.label = el("span", { class: "imm-progress__label", "aria-live": "polite" });
      this.modeLabel = el("span", { class: "imm-progress__mode", text: "Formulario completo" });
      this.barFill = el("i");

      this.chrome = el("div", { class: "imm-progress" }, [
        el("div", { class: "imm-progress__inner" }, [ this.label, this.modeLabel, dots, this._buildSwitch() ]),
        el("div", { class: "imm-progress__bar" }, [ this.barFill ])
      ]);
      const topbar = document.getElementById("topbar");
      topbar.parentNode.insertBefore(this.chrome, topbar.nextSibling);

      // Se ancla justo debajo de la barra superior (que es sticky).
      const setTop = () => { this.chrome.style.top = topbar.offsetHeight + "px"; };
      setTop(); window.addEventListener("resize", setTop);

      // El chip "% completado" (motion.js) se muda al cromo del asistente.
      const chip = document.querySelector(".progress-chip");
      if (chip) {
        this._chipHome = chip.parentNode;
        this.chrome.querySelector(".imm-progress__inner").insertBefore(chip, this.label.nextSibling);
      }
      const count = document.getElementById("immCount");
      if (count) count.textContent = (this.steps.length - 1) + " secciones breves · guardas el PDF al final";
    },

    /* ---- Navegación inferior ----------------------------------------------- */
    _buildNav: function () {
      this.msg = el("p", { class: "imm-nav__msg", role: "status" });
      this.btnBack = el("button", { type: "button", class: "imm-btn imm-btn--back", hidden: true });
      this.btnBack.innerHTML = ARROW_L + "<span>Atrás</span>";
      this.btnNext = el("button", { type: "button", class: "imm-btn imm-btn--next" });
      this.btnBack.addEventListener("click", () => { if (this.idx > 0) this._show(this.idx - 1, -1); });
      this.btnNext.addEventListener("click", () => this._next());
      this.nav = el("div", { class: "imm-nav" }, [
        el("div", { class: "imm-nav__inner" }, [ this.btnBack, this.msg, this.btnNext ])
      ]);
      document.body.appendChild(this.nav);
    },

    _stepFields: function (i) {
      const step = this.steps[i];
      if (!step.section) return [];
      return this.renderer.fields.filter(f => step.el.contains(f.wrapper));
    },

    _next: function () {
      this.msg.textContent = "";
      const fields = this._stepFields(this.idx);
      let firstBad = null;
      fields.forEach(f => { if (!f.validate() && !firstBad) firstBad = f; });
      if (firstBad) {
        this.msg.textContent = "Revisa los campos marcados en esta sección.";
        const card = this.steps[this.idx].el;
        card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        firstBad.wrapper.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        setTimeout(() => firstBad.focusEl(), reduce ? 0 : 250);
        return;
      }
      if (this.idx === this.steps.length - 1) { this.form.requestSubmit(); return; }
      this._show(this.idx + 1, 1);
    },

    /* ---- Mostrar un paso (solo en modo guiado) ----------------------------- */
    _show: function (i, dir, first) {
      const prev = this.steps[this.idx];
      if (prev && !first) prev.el.classList.remove("active", "from-back", "shake");
      this.idx = i; this.visited.add(i);
      const cur = this.steps[i];
      cur.el.classList.remove("from-back");
      if (dir < 0) cur.el.classList.add("from-back");
      cur.el.classList.add("active");

      const n = this.steps.length;
      this.label.innerHTML = "";
      this.label.appendChild(el("b", { text: "Paso " + (i + 1) + " de " + n }));
      this.label.appendChild(document.createTextNode(i === 0 ? "" : " · " + cur.title));
      this.barFill.style.width = (i / (n - 1)) * 100 + "%";
      this.dots.forEach((d, j) => {
        d.classList.toggle("imm-dot--current", j === i);
        d.classList.toggle("imm-dot--visited", this.visited.has(j) && j !== i);
      });

      this.msg.textContent = "";
      this.btnBack.hidden = i === 0;
      const last = i === n - 1;
      this.btnNext.innerHTML = i === 0
        ? "<span>Comenzar</span>" + ARROW_R
        : last ? DOC_ICON + "<span>Generar PDF institucional</span>"
               : "<span>Siguiente</span>" + ARROW_R;

      window.scrollTo({ top: 0, behavior: "auto" });
      const focusable = cur.el.querySelector("h1, .section__title") || cur.el;
      focusable.setAttribute("tabindex", "-1");
      setTimeout(() => focusable.focus({ preventScroll: true }), reduce ? 0 : 120);
    },

    /* ---- Alternar a "Formulario completo" (todo en una página) ------------- */
    enterComplete: function () {
      if (this.mode === "complete") return;
      this.mode = "complete";
      document.body.classList.remove("immersive-on");
      document.body.classList.add("immersive-complete");
      this._moveStepper(false);                 // el stepper vuelve a su lugar normal
      this.steps.forEach(s => s.el.classList.remove("active", "from-back", "shake"));
      this._setSwitch("complete");
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    },

    /* ---- Volver a "Vista guiada" ------------------------------------------- */
    enterGuided: function () {
      if (this.mode === "guided") return;
      this.mode = "guided";
      document.body.classList.remove("immersive-complete");
      document.body.classList.add("immersive-on");
      this._moveStepper(true);                  // el stepper vuelve a la portada
      this._setSwitch("guided");
      this._show(this.idx, 1);                  // reanuda en el paso donde estaba
    },

    _setSwitch: function (mode) {
      const g = mode === "guided";
      this.swGuided.classList.toggle("is-on", g);
      this.swComplete.classList.toggle("is-on", !g);
      this.swGuided.setAttribute("aria-pressed", g ? "true" : "false");
      this.swComplete.setAttribute("aria-pressed", g ? "false" : "true");
    },

    _moveStepper: function (toWelcome) {
      const st = this._stepperEl; if (!st) return;
      if (toWelcome) { if (this._welcomeCardEl) this._welcomeCardEl.appendChild(st); }
      else if (this._stepperPlaceholder && this._stepperPlaceholder.parentNode) {
        this._stepperPlaceholder.parentNode.insertBefore(st, this._stepperPlaceholder);
      }
    },

    /* Llevar al usuario al paso que contiene un campo (validación en guiado). */
    reveal: function (wrapper) {
      if (this.mode !== "guided") return;      // en modo completo no se salta de paso
      const i = this.steps.findIndex(s => s.el.contains(wrapper));
      if (i >= 0 && i !== this.idx) this._show(i, i > this.idx ? 1 : -1);
    },

    /* ---- Textareas que crecen con el contenido ------------------------------ */
    _autogrow: function () {
      const grow = (ta) => { ta.style.height = "auto"; ta.style.height = (ta.scrollHeight + 2) + "px"; };
      this.form.addEventListener("input", (e) => {
        if (e.target && e.target.tagName === "TEXTAREA") grow(e.target);
      });
    }
  };

  window.Immersive = Immersive;
})();
