/* ============================================================================
 * app.js — Orquestación de cada página de formulario (capa web / interacción)
 * ----------------------------------------------------------------------------
 * Inyecta el tema de la etapa desde config.js, construye barra institucional,
 * encabezado, stepper "usted está aquí", frase motivacional, monta el formulario
 * (render.js) y conecta el flujo: validar → generar PDF (pdf.js) → descargar →
 * pantalla final. No requiere edición para cambios de contenido.
 * ========================================================================== */
(function () {
  "use strict";

  const h = (tag, attrs, kids) => {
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
  const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anim = (cls) => reduceMotion() ? "" : cls;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    const stageId = document.body.dataset.stage;
    const stage = CONFIG.etapas[stageId];
    if (!stage) return;
    document.title = `${stage.nombre} · ${CONFIG.institucion.nombre}`;
    applyTheme(stage);
    buildTopbar();
    buildHeader(stage);
    buildStepper(stageId);
    buildMotiv(stage);
    buildFooter();

    const schema = FORM_SCHEMAS[stageId];
    const mount = document.getElementById("formRoot");
    const renderer = new FormRenderer(schema, mount);
    renderer.render();
    buildActions(renderer, stageId, stage, schema);
    buildFinal(stage);

    if (!reduceMotion()) document.body.classList.add("can-animate");
    try { if (window.Motion) window.Motion.init(renderer); }
    catch (e) { console.error(e); document.body.classList.remove("can-animate"); } // ante cualquier fallo, contenido visible

    // Experiencia inmersiva paso a paso; si falla, la página clásica queda intacta.
    try { if (window.Immersive) window.Immersive.init(renderer); }
    catch (e) { console.error(e); document.body.classList.remove("immersive-on"); }
  }

  /* ---- Tema (variables CSS desde config) --------------------------------- */
  function applyTheme(stage) {
    const r = document.documentElement.style;
    r.setProperty("--stage", stage.color);
    r.setProperty("--stage-strong", stage.colorStrong);
    r.setProperty("--stage-tint", stage.tint);
    r.setProperty("--stage-tint-2", stage.tint2);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", stage.color);
  }

  /* ---- Barra institucional ---------------------------------------------- */
  function buildTopbar() {
    const L = window.LOGOS || {};
    const logos = h("div", { class: "topbar__logos" }, [
      L.neurodinamia ? h("img", { src: L.neurodinamia, alt: "Neurodinamia" }) : null,
      L.neuroinnova ? h("img", { src: L.neuroinnova, alt: "Neuro Innova Salud" }) : null
    ]);
    const name = h("div", { class: "topbar__name" }, [
      h("b", { text: CONFIG.institucion.nombre }),
      h("span", { text: CONFIG.institucion.submarca })
    ]);
    const back = h("a", { class: "topbar__back", href: "../index.html" }, [ "← Todos los formatos" ]);
    document.getElementById("topbar").appendChild(
      h("div", { class: "topbar__inner" }, [ logos, name, h("div", { class: "topbar__spacer" }), back ])
    );
  }

  /* ---- Encabezado de etapa ---------------------------------------------- */
  function buildHeader(stage) {
    const doc = CONFIG.documento;
    const meta = h("div", { class: "stage-head__meta" }, [
      h("div", null, [ h("b", { text: "Código: " }), doc.codigo ]),
      h("div", null, [ h("b", { text: "Versión: " }), doc.version.replace("VERSIÓN ", "") ]),
      h("div", null, [ h("b", { text: "Vigencia: " }), doc.vigencia ]),
      h("div", { style: "margin-top:6px" }, [ "Proceso: " + titleCase(doc.proceso) ]),
      h("div", null, [ "Dependencia: " + titleCase(doc.dependencia) ])
    ]);
    const left = h("div", null, [
      h("p", { class: "stage-head__kicker", text: "Modelo de Innovación" }),
      h("h1", { class: "stage-head__title" }, [ "Formato ", h("span", { class: "stage-name", text: stage.nombre }) ]),
      h("p", { class: "stage-head__sub", text: stage.pdfSubtitulo })
    ]);
    document.getElementById("stageHead").appendChild(
      h("div", { class: "stage-head " + anim("anim-rise") }, [
        h("div", { class: "stage-head__row" }, [ left, meta ])
      ])
    );
  }

  /* ---- Stepper "usted está aquí" ---------------------------------------- */
  function buildStepper(stageId) {
    const track = h("ol", { class: "stepper__track" });
    CONFIG.ordenProceso.forEach((id, i) => {
      const st = CONFIG.etapas[id];
      const active = id === stageId;
      const li = h("li", {
        class: "step" + (active ? " step--active " + anim("anim-rise") : ""),
        "aria-current": active ? "step" : null
      }, [
        h("span", { class: "step__dot", text: active ? "●" : String(i + 1), "aria-hidden": "true" }),
        h("span", { class: "step__label" }, [
          h("span", { class: "step__num", text: "Paso " + (i + 1) }),
          h("span", { class: "step__name", text: st.nombre }),
          active ? h("span", { class: "step__here", text: "◉ Usted está aquí" }) : null
        ])
      ]);
      if (active && anim("x")) li.style.animationDelay = (i * 0.05) + "s";
      track.appendChild(li);
    });
    const nav = document.getElementById("stepper");
    nav.appendChild(h("p", { class: "step__num", style: "margin:0 0 8px;color:var(--muted)", text: "Proceso de innovación" }));
    nav.appendChild(track);
  }

  /* ---- Frase motivacional ----------------------------------------------- */
  function buildMotiv(stage) {
    document.getElementById("motiv").appendChild(
      h("div", { class: "motiv " + anim("anim-rise d1"), role: "note" }, [ h("p", { text: stage.frase }) ])
    );
  }

  /* ---- Botones de acción ------------------------------------------------- */
  function buildActions(renderer, stageId, stage, schema) {
    const submit = h("button", { class: "btn btn--primary btn--lg", type: "submit" }, [
      h("span", { class: "spin", "aria-hidden": "true" }),
      h("span", { text: "Generar PDF institucional" })
    ]);
    document.getElementById("actions").appendChild(h("div", { class: "actions" }, [ submit ]));

    const form = document.getElementById("mainForm");
    const alertBox = document.getElementById("formAlert");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = renderer.validateAll();
      if (!res.valid) {
        alertBox.innerHTML = "";
        alertBox.appendChild(h("b", { text: "Revisa los campos marcados. " }));
        alertBox.appendChild(document.createTextNode(
          `Hay ${res.invalidCount} ${res.invalidCount === 1 ? "campo pendiente" : "campos pendientes"} por completar o corregir.`));
        alertBox.classList.add("is-visible");
        if (res.firstInvalid) {
          if (window.Immersive && window.Immersive.active) window.Immersive.reveal(res.firstInvalid.wrapper);
          res.firstInvalid.wrapper.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
          setTimeout(() => res.firstInvalid.focusEl(), reduceMotion() ? 0 : 300);
        }
        return;
      }
      alertBox.classList.remove("is-visible");
      submit.classList.add("is-loading"); submit.disabled = true;

      const run = () => {
        try {
          const values = renderer.collect();
          const out = window.generarPDF(stageId, values, schema);
          showFinal(out, stage);
        } catch (err) {
          console.error(err);
          submit.classList.remove("is-loading"); submit.disabled = false;
          alertBox.innerHTML = "";
          alertBox.appendChild(h("b", { text: "No se pudo generar el PDF. " }));
          alertBox.appendChild(document.createTextNode("Intenta nuevamente; si persiste, avísanos por WhatsApp."));
          alertBox.classList.add("is-visible");
        }
      };
      if (window.Motion) window.Motion.playGenerating(run); else run();
    });
  }

  /* ---- Descarga compatible iOS / Android -------------------------------- */
  function downloadDoc(out) {
    const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && "ontouchend" in document);
    const blob = out.doc.output("blob");
    const url = URL.createObjectURL(blob);
    if (isIOS) {
      // Safari abre la vista previa; el usuario guarda con “Compartir → Archivos”.
      window.open(url, "_blank");
    } else {
      const a = h("a", { href: url, download: out.filename });
      document.body.appendChild(a); a.click(); a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  /* ---- Pantalla final ---------------------------------------------------- */
  function buildFinal(stage) {
    const pf = CONFIG.pantallaFinal, c = CONFIG.contacto;
    const dlBtn = h("button", { class: "btn btn--primary btn--lg", id: "btnDownload", type: "button" }, [ "⬇  Descargar PDF" ]);
    const again = h("button", { class: "btn btn--ghost", id: "btnAgain", type: "button" }, [ "Llenar otro formato" ]);

    const contactRows = [
      h("div", { class: "contact-row" }, [
        h("a", { class: "contact-chip", href: "mailto:" + c.correo }, [
          h("span", { class: "ic", text: "✉", "aria-hidden": "true" }), c.correo
        ])
      ])
    ];
    const waRow = h("div", { class: "contact-row" }, c.whatsapps.map(w =>
      h("a", { class: "contact-chip", href: "https://wa.me/" + w.numero, target: "_blank", rel: "noopener" }, [
        h("span", { class: "ic", text: "✆", "aria-hidden": "true" }),
        "WhatsApp +" + w.numero
      ])
    ));

    const check = h("div", { class: "final-check", "aria-hidden": "true" });
    check.innerHTML = '<svg viewBox="0 0 52 52">' +
      '<circle class="chk-circle" cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="3"/>' +
      '<path class="chk-mark" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M15 27 l7 7 l15 -16"/></svg>';

    const card = h("div", { class: "final-card" }, [
      check,
      h("h2", { text: pf.titulo }),
      h("p", { text: pf.mensaje }),
      h("div", { class: "final-seal", text: "Documento generado" }),
      h("div", { class: "final-actions" }, [ dlBtn, again ]),
      h("div", { class: "final-note", text: pf.instruccionEnvio }),
      h("div", { class: "contact-block" }, [
        h("h3", { text: "Contacto institucional" }),
        ...contactRows, waRow
      ])
    ]);
    document.getElementById("final").appendChild(card);
    document.getElementById("btnAgain").addEventListener("click", () => location.href = "../index.html");
  }

  function showFinal(out, stage) {
    const finalEl = document.getElementById("final");
    document.body.classList.add("wizard-done");   // retira el cromo del asistente
    document.getElementById("mainForm").style.display = "none";
    document.getElementById("stepper").style.display = "none";
    document.getElementById("motiv").style.display = "none";
    document.getElementById("formAlert").classList.remove("is-visible");
    finalEl.classList.add("is-visible", anim("reveal"));
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    setTimeout(() => finalEl.focus(), 50);

    document.getElementById("btnDownload").onclick = () => downloadDoc(out);
    // Primera descarga automática (gesto de envío del formulario).
    downloadDoc(out);
  }

  /* ---- Pie global -------------------------------------------------------- */
  function buildFooter() {
    const d = CONFIG.documento;
    document.getElementById("siteFoot").textContent =
      `${CONFIG.institucion.nombre} — ${CONFIG.institucion.submarca} · ${d.codigo} · ${d.version} · Vigencia ${d.vigencia}`;
  }

  function titleCase(s) {
    return s.toLowerCase().split(/\s+/)
      .map(w => w ? w.charAt(0).toUpperCase() + w.slice(1) : w).join(" ");
  }
})();
