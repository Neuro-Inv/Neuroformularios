/* ============================================================================
 * render.js — Motor de render + validación de formularios a partir de un schema
 * ----------------------------------------------------------------------------
 * No requiere edición para cambios de contenido. Construye el DOM del formulario
 * desde el objeto schema (assets/js/forms/*.js), valida por campo (mensajes
 * específicos, sin depender solo del color), conserva los datos escritos y
 * entrega los valores estructurados para la generación del PDF.
 * ========================================================================== */
(function () {
  "use strict";

  const el = (tag, attrs, children) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k in n && k !== "list") { try { n[k] = attrs[k]; } catch (e) { n.setAttribute(k, attrs[k]); } }
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(c => c != null && n.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return n;
  };
  const clearInvalid = (fieldEl) => fieldEl && fieldEl.classList.remove("field--invalid");

  function FormRenderer(schema, mountEl) {
    this.schema = schema;
    this.mount = mountEl;
    this.fields = [];        // {field, wrapperEl, getValue, validate}
  }

  FormRenderer.prototype.render = function () {
    const s = this.schema;
    if (s.intro) this.mount.appendChild(el("p", { class: "form-intro", text: s.intro }));

    s.sections.forEach(section => {
      if (section.banner) { this.mount.appendChild(this._phaseBanner(section.title)); return; }

      const head = el("div", { class: "section__head" }, [
        section.num ? el("span", { class: "section__num", text: section.num }) : null,
        el("span", { class: "section__title", text: section.title })
      ]);
      const legend = el("legend", null, [head]);
      const body = el("div", { class: "section__body" });
      if (section.note) body.appendChild(el("div", { class: "section__note", text: section.note }));

      section.fields.forEach(field => {
        const built = this._buildField(field);
        if (built) { body.appendChild(built.wrapper); this.fields.push(built); }
      });

      this.mount.appendChild(el("fieldset", { class: "section" }, [legend, body]));
    });
  };

  FormRenderer.prototype._phaseBanner = function (title) {
    return el("div", { class: "phase-banner reveal",
      style: "margin:8px 0 16px;padding:11px 18px;border-radius:10px;background:var(--stage-strong);color:#fff;font-weight:700;letter-spacing:.5px;text-transform:uppercase;font-size:.86rem;" },
      [title]);
  };

  /* ---- Construcción de un campo según su tipo ---------------------------- */
  FormRenderer.prototype._buildField = function (field) {
    const id = "f_" + field.key;
    const wrapper = el("div", { class: "field" });

    // Etiqueta + ayuda (los tipos con estructura propia gestionan su etiqueta).
    const withLabel = !["hypothesis"].includes(field.type) && field.label;
    if (withLabel) {
      const label = el("label", { class: "field__label", for: id }, [ field.label ]);
      if (field.required) label.appendChild(el("span", { class: "field__req", text: "*", "aria-hidden": "true", title: "Obligatorio" }));
      else label.appendChild(el("span", { class: "field__opt", text: "(opcional)" }));
      wrapper.appendChild(label);
    }
    if (field.help) wrapper.appendChild(el("p", { class: "field__help", id: id + "_help", text: field.help }));
    if (field.example) wrapper.appendChild(this._example(field.example));

    const errId = id + "_err";
    const err = el("p", { class: "error-msg", id: errId, role: "alert" });

    let api;
    switch (field.type) {
      case "text":         api = this._text(field, id, "text"); break;
      case "date":         api = this._text(field, id, "date"); break;
      case "textarea":     api = this._textarea(field, id); break;
      case "checkboxGroup":api = this._checkboxGroup(field, id); break;
      case "table":        api = this._table(field, id); break;
      case "yesNoDetail":  api = this._yesNoDetail(field, id); break;
      case "hypothesis":   api = this._hypothesis(field, id); break;
      default:             api = this._text(field, id, "text");
    }
    wrapper.appendChild(api.node);
    wrapper.appendChild(err);

    const setErr = (msg) => { err.textContent = msg; wrapper.classList.add("field--invalid"); };
    api.node.addEventListener("input", () => clearInvalid(wrapper));
    api.node.addEventListener("change", () => clearInvalid(wrapper));

    return {
      field, wrapper,
      getValue: api.getValue,
      check: () => api.validate().ok,   // completitud SIN efectos secundarios (para el progreso)
      focusEl: () => (api.focusEl ? api.focusEl() : api.node).focus && (api.focusEl ? api.focusEl() : wrapper.querySelector("input,textarea,select") || wrapper).focus(),
      validate: () => {
        const res = api.validate();
        if (!res.ok) setErr(res.msg); else clearInvalid(wrapper);
        return res.ok;
      }
    };
  };

  /* ---- Bloque "Ejemplo:" (guía visible bajo la pregunta) ------------------ */
  FormRenderer.prototype._example = function (text) {
    const box = el("div", { class: "field__example" });
    box.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.55 1 1.34 1 2.5h6c0-1.16.4-1.95 1-2.5A6 6 0 0 0 12 3z"/></svg>';
    box.appendChild(el("p", null, [ el("b", { text: "Ejemplo: " }), text ]));
    return box;
  };

  /* ---- text / date ------------------------------------------------------- */
  FormRenderer.prototype._text = function (field, id, inputType) {
    const input = el("input", {
      class: "control", id, type: inputType, name: field.key,
      placeholder: field.placeholder || "",
      "aria-describedby": field.help ? id + "_help" : null,
      "aria-required": field.required ? "true" : null
    });
    return {
      node: input,
      getValue: () => input.value.trim(),
      validate: () => (field.required && !input.value.trim())
        ? { ok: false, msg: inputType === "date" ? "Selecciona una fecha." : "Este campo es obligatorio." }
        : { ok: true }
    };
  };

  /* ---- textarea ---------------------------------------------------------- */
  FormRenderer.prototype._textarea = function (field, id) {
    const ta = el("textarea", {
      class: "control", id, name: field.key, rows: field.rows || 4,
      placeholder: field.placeholder || "",
      "aria-describedby": field.help ? id + "_help" : null,
      "aria-required": field.required ? "true" : null
    });
    return {
      node: ta,
      getValue: () => ta.value.trim(),
      validate: () => (field.required && !ta.value.trim())
        ? { ok: false, msg: "Este campo es obligatorio." } : { ok: true }
    };
  };

  /* ---- checkboxGroup (+ Otro, especifique) ------------------------------- */
  FormRenderer.prototype._checkboxGroup = function (field, id) {
    const group = el("div", { class: "optgroup" + (field.cols ? " optgroup--cols" : ""), role: "group",
      "aria-labelledby": null });
    const opts = field.options.slice();
    const hasOther = !!field.otherSpecify;
    if (hasOther) opts.push("Otro");

    const boxes = [];
    opts.forEach((label, i) => {
      const cb = el("input", { type: "checkbox", value: label, name: field.key, id: id + "_" + i });
      boxes.push(cb);
      group.appendChild(el("label", { class: "opt" }, [ cb, el("span", { class: "opt__text", text: label }) ]));
    });

    let otherInput = null, otherWrap = null;
    if (hasOther) {
      otherInput = el("input", { class: "control", type: "text", id: field.otherSpecify.key,
        name: field.otherSpecify.key, placeholder: field.otherSpecify.label });
      otherWrap = el("div", { class: "otherspec", hidden: true }, [
        el("label", { class: "field__label", for: field.otherSpecify.key, style: "font-weight:500;font-size:.85rem;color:var(--muted)" }, [ field.otherSpecify.label ]),
        otherInput
      ]);
      const otherBox = boxes[boxes.length - 1];
      const sync = () => {
        const on = otherBox.checked;
        otherWrap.hidden = !on;
        if (on) { otherWrap.classList.add("reveal"); setTimeout(() => otherInput.focus(), 30); }
      };
      otherBox.addEventListener("change", sync);
    }

    const node = el("div", null, [ group, otherWrap ]);
    const selected = () => boxes.filter(b => b.checked).map(b => b.value);
    return {
      node,
      focusEl: () => boxes[0],
      getValue: () => ({ seleccion: selected(), otro: otherInput ? otherInput.value.trim() : "" }),
      validate: () => {
        if (field.required && selected().length === 0) return { ok: false, msg: "Marca al menos una opción." };
        if (hasOther && boxes[boxes.length - 1].checked && !otherInput.value.trim())
          return { ok: false, msg: "Especifica la opción “Otro”." };
        return { ok: true };
      }
    };
  };

  /* ---- yesNoDetail ------------------------------------------------------- */
  FormRenderer.prototype._yesNoDetail = function (field, id) {
    const mk = (val) => {
      const r = el("input", { type: "radio", name: field.key, value: val, id: id + "_" + val });
      return { r, node: el("label", { class: "opt" }, [ r, el("span", { class: "opt__text", text: val }) ]) };
    };
    const si = mk("Sí"), no = mk("No");
    const radios = el("div", { class: "yesno" }, [ si.node, no.node ]);

    const detailInput = el("textarea", { class: "control", id: field.detailKey, name: field.detailKey,
      rows: 3, placeholder: field.detailLabel });
    const detailWrap = el("div", { class: "otherspec", hidden: true }, [
      el("label", { class: "field__label", for: field.detailKey, style: "font-weight:500;font-size:.85rem;color:var(--muted)" }, [ field.detailLabel ]),
      detailInput
    ]);
    const sync = () => {
      const on = si.r.checked;
      detailWrap.hidden = !on;
      if (on) detailWrap.classList.add("reveal");
    };
    si.r.addEventListener("change", sync); no.r.addEventListener("change", sync);

    const node = el("div", null, [ radios, detailWrap ]);
    const pick = () => (si.r.checked ? "Sí" : no.r.checked ? "No" : "");
    return {
      node,
      focusEl: () => si.r,
      getValue: () => ({ respuesta: pick(), detalle: detailInput.value.trim() }),
      validate: () => {
        if (field.required && !pick()) return { ok: false, msg: "Selecciona “Sí” o “No”." };
        if (pick() === field.detailWhen && !detailInput.value.trim())
          return { ok: false, msg: "Describe los detalles solicitados." };
        return { ok: true };
      }
    };
  };

  /* ---- hypothesis (3 frases) --------------------------------------------- */
  FormRenderer.prototype._hypothesis = function (field, id) {
    const box = el("div", { class: "hypo" });
    const inputs = {};
    field.parts.forEach((p, i) => {
      const pid = id + "_" + p.key;
      const ta = el("textarea", { class: "control", id: pid, name: p.key, rows: 2, placeholder: p.placeholder || "" });
      inputs[p.key] = ta;
      box.appendChild(el("div", { class: "field", style: "margin-bottom:12px" }, [
        el("label", { class: "field__label", for: pid }, [
          p.label, field.required ? el("span", { class: "field__req", text: "*", "aria-hidden": "true" }) : null
        ]),
        ta
      ]));
    });
    return {
      node: box,
      focusEl: () => inputs[field.parts[0].key],
      getValue: () => field.parts.map(p => ({ label: p.label, value: inputs[p.key].value.trim() })),
      validate: () => {
        if (field.required && field.parts.some(p => !inputs[p.key].value.trim()))
          return { ok: false, msg: "Completa las tres frases de la hipótesis." };
        return { ok: true };
      }
    };
  };

  /* ---- table (fija / dinámica / numerada) -------------------------------- */
  FormRenderer.prototype._table = function (field, id) {
    const cols = field.columns;
    const numbered = !!field.numbered;
    const min = field.min || 1, max = field.max || 99;

    const wrap = el("div", { class: "table-wrap" });
    const table = el("table", { class: "grid" + (field.stackMobile ? " stack" : "") });
    const thead = el("thead");
    const htr = el("tr");
    if (numbered) htr.appendChild(el("th", { text: "#", style: "width:42px" }));
    cols.forEach(c => htr.appendChild(el("th", { text: c.label, style: c.width ? "width:" + c.width + "%" : null })));
    htr.appendChild(el("th", { text: "", "aria-label": "Acciones", style: "width:44px" }));
    thead.appendChild(htr);
    const tbody = el("tbody");
    table.append(thead, tbody);
    wrap.appendChild(table);

    const rowsData = [];  // array of {cells:{colKey:inputEl}}

    const renumber = () => {
      Array.from(tbody.children).forEach((tr, i) => {
        const numCell = tr.querySelector(".rownum");
        if (numCell) numCell.textContent = i + 1;
        const del = tr.querySelector(".rowdel");
        if (del) del.disabled = tbody.children.length <= min;
      });
    };

    const addRow = (seed, isNew) => {
      if (tbody.children.length >= max) return;
      const tr = el("tr");
      if (isNew) tr.classList.add("row-new");
      const cells = {};
      if (numbered) tr.appendChild(el("td", { class: "rownum", "data-col": "#", text: String(tbody.children.length + 1) }));
      cols.forEach(c => {
        const input = c.input === "textarea"
          ? el("textarea", { class: "control", rows: 2, placeholder: c.placeholder || "" })
          : el("input", { class: "control", type: "text", placeholder: c.placeholder || "" });
        if (seed && seed[c.key] != null) input.value = seed[c.key];
        input.addEventListener("input", () => clearInvalid(wrap.closest(".field")));
        cells[c.key] = input;
        tr.appendChild(el("td", { "data-col": c.label }, [ input ]));
      });
      const del = el("button", { type: "button", class: "rowdel", title: "Eliminar fila", "aria-label": "Eliminar fila", html: "&times;" });
      del.addEventListener("click", () => {
        if (tbody.children.length <= min) return;
        const idx = rowsData.findIndex(r => r.tr === tr);
        if (idx >= 0) rowsData.splice(idx, 1);
        tr.remove(); renumber();
      });
      tr.appendChild(el("td", null, [ del ]));
      tbody.appendChild(tr);
      rowsData.push({ tr, cells });
      renumber();
    };

    (field.rows && field.rows.length ? field.rows : [{}]).forEach(seed => addRow(seed));

    const addBtn = el("button", { type: "button", class: "btn btn--ghost", style: "padding:8px 14px;font-size:.86rem" },
      [ "＋ " + (field.addLabel || "Agregar fila") ]);
    addBtn.addEventListener("click", () => { addRow({}, true); const last = tbody.lastChild; if (last) { const inp = last.querySelector(".control"); inp && inp.focus(); } });
    const actions = el("div", { class: "table-actions" }, [ addBtn ]);
    addBtn.style.display = max > (field.rows ? field.rows.length : 1) || field.numbered ? "" : "";

    const node = el("div", null, [ wrap, actions ]);

    const readRows = () => rowsData.map(r => {
      const o = {};
      cols.forEach(c => o[c.key] = (r.cells[c.key].value || "").trim());
      return o;
    });

    return {
      node,
      focusEl: () => rowsData[0] && rowsData[0].cells[cols[0].key],
      getValue: () => ({ columns: cols.map(c => ({ key: c.key, label: c.label })), rows: readRows() }),
      validate: () => {
        const rows = readRows();
        let complete = 0, incomplete = 0;
        rows.forEach(r => {
          const filled = cols.filter(c => r[c.key] !== "").length;
          if (filled === 0) return;
          if (filled === cols.length) complete++; else incomplete++;
        });
        if (!field.required) return { ok: true };
        if (incomplete > 0) return { ok: false, msg: "Completa todas las columnas de cada fila diligenciada." };
        if (complete < min) return { ok: false, msg: "Diligencia al menos " + min + (min === 1 ? " fila." : " filas completas.") };
        return { ok: true };
      }
    };
  };

  /* ---- API pública ------------------------------------------------------- */
  FormRenderer.prototype.validateAll = function () {
    let firstInvalid = null, invalidCount = 0;
    this.fields.forEach(f => {
      const ok = f.validate();
      if (!ok) { invalidCount++; if (!firstInvalid) firstInvalid = f; }
    });
    return { valid: invalidCount === 0, invalidCount, firstInvalid };
  };

  FormRenderer.prototype.collect = function () {
    const values = {};
    this.fields.forEach(f => { values[f.field.key] = f.getValue(); });
    return values;
  };

  window.FormRenderer = FormRenderer;
})();
