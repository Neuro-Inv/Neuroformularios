/* ============================================================================
 * pdf.js — Generación del PDF institucional (capa de máximo rigor)
 * ----------------------------------------------------------------------------
 * Documento vertical A4, texto vectorial (seleccionable). Reproduce el
 * encabezado institucional de referencia con el COLOR DE LA ETAPA correcto,
 * numeración de página y pie configurable. Sin motion ni lenguaje informal.
 *
 * Depende de: jsPDF (vendor/jspdf.umd.min.js) + AutoTable, config.js, logos.js.
 * La lógica de layout no requiere edición para cambios de contenido: los textos
 * institucionales provienen de CONFIG; los campos, del schema del formulario.
 * ========================================================================== */
(function () {
  "use strict";

  const MM = { pageW: 210, pageH: 297, margin: 14 };
  const INK = [27, 31, 36], SLATE = [61, 71, 83], MUTED = [105, 117, 133], LINE = [193, 201, 210];

  const hexToRgb = (h) => {
    h = h.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const stripAccents = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

  function fmtDateHuman(v) {
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : v;
  }
  function fmtDateFile(v) {
    if (!v) return new Date().toISOString().slice(0, 10);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : new Date().toISOString().slice(0, 10);
  }

  /* ======================================================================= */
  function PdfBuilder(stageId, values, schema) {
    const { jsPDF } = window.jspdf;
    this.doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    this.stage = CONFIG.etapas[stageId];
    this.values = values;
    this.schema = schema;
    this.stageRgb = hexToRgb(this.stage.color);
    this.stageStrongRgb = hexToRgb(this.stage.colorStrong);
    this.tintRgb = hexToRgb(this.stage.tint);
    this.headers = new Set();          // páginas que ya tienen encabezado
    this.contentTopCont = 52;          // margen superior en páginas de continuación (bajo el marco completo)
    this.y = 0;
  }

  /* ---- Marco institucional completo (idéntico en TODAS las páginas) ------
   * Requisito institucional: el mismo encabezado de la página 1 se repite en
   * cada página. Devuelve la Y inferior del marco.                           */
  PdfBuilder.prototype.drawHeaderGrid = function () {
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2, top = 12, H = 34;
    const leftW = 40, rightW = 30, centerW = W - leftW - rightW;
    const cx = m + leftW;                // inicio zona central
    const rx = m + leftW + centerW;      // inicio zona derecha

    // marco externo + divisiones verticales
    d.setDrawColor(...LINE); d.setLineWidth(0.4);
    d.rect(m, top, W, H);
    d.line(cx, top, cx, top + H);
    d.line(rx, top, rx, top + H);

    // Zona izquierda: logos
    try {
      const s = 15, ly = top + (H - s) / 2;
      d.addImage(window.LOGOS.neurodinamia, "PNG", m + 3, ly, s, s);
      d.addImage(window.LOGOS.neuroinnova, "JPEG", m + 3 + s + 2, ly, s, s);
    } catch (e) { /* logos opcionales */ }

    // Zona central — banda de título con color de etapa (tinte + texto oscuro = AA)
    const bandH = 12;
    d.setFillColor(...this.tintRgb);
    d.rect(cx, top, centerW, bandH, "F");
    d.setDrawColor(...this.stageRgb); d.setLineWidth(0.6);
    d.line(cx, top + bandH, cx + centerW, top + bandH);
    d.setTextColor(...INK); d.setFont("helvetica", "bold"); d.setFontSize(11.5);
    d.text(`${CONFIG.documento.tituloBase} – ${this.stage.nombre}`, cx + centerW / 2, top + bandH / 2 + 0.4,
      { align: "center", baseline: "middle", maxWidth: centerW - 6 });

    // Zona central — proceso / dependencia
    const pdY = top + bandH;
    d.setFont("helvetica", "normal"); d.setFontSize(7.6); d.setTextColor(...SLATE);
    d.text(`PROCESO: ${CONFIG.documento.proceso}`, cx + centerW / 2, pdY + 4.6, { align: "center" });
    d.text(`DEPENDENCIA: ${CONFIG.documento.dependencia}`, cx + centerW / 2, pdY + 8.4, { align: "center" });
    d.line(cx, pdY + 10.5, cx + centerW, pdY + 10.5);

    // Zona central — revisó / aprobó
    const raY = pdY + 10.5, half = centerW / 2;
    d.line(cx + half, raY, cx + half, top + H);
    d.setFontSize(6.9);
    const revText = `Revisó: ${CONFIG.documento.reviso.nombre}\n${CONFIG.documento.reviso.cargo}`;
    const aprText = `Aprobó: ${CONFIG.documento.aprobo.nombre}\n${CONFIG.documento.aprobo.cargo}`;
    d.text(d.splitTextToSize(revText, half - 6), cx + half / 2, raY + 4.5, { align: "center" });
    d.text(d.splitTextToSize(aprText, half - 6), cx + half + half / 2, raY + 4.5, { align: "center" });

    // Zona derecha — metadatos
    d.setFont("helvetica", "bold"); d.setFontSize(7.4); d.setTextColor(...SLATE);
    const rcx = rx + rightW / 2;
    d.text("CÓDIGO", rcx, top + 6, { align: "center" });
    d.setFont("helvetica", "normal");
    d.text(CONFIG.documento.codigo, rcx, top + 11, { align: "center" });
    d.text(CONFIG.documento.version, rcx, top + 16, { align: "center" });
    d.text(CONFIG.documento.vigencia, rcx, top + 21, { align: "center" });

    return top + H; // Y inferior del marco
  };

  /* ---- Página 1: marco + subtítulo + iniciativa -------------------------- */
  PdfBuilder.prototype.headerFull = function () {
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2;
    let sy = this.drawHeaderGrid() + 6;
    d.setFont("helvetica", "italic"); d.setFontSize(8.4); d.setTextColor(...MUTED);
    d.text(d.splitTextToSize(this.stage.pdfSubtitulo, W), m, sy);
    const ini = this._raw(this.schema.docNameKey);
    if (ini) {
      sy += 5.4;
      d.setFont("helvetica", "bold"); d.setFontSize(9.5); d.setTextColor(...INK);
      d.text(d.splitTextToSize(`Iniciativa: ${ini}`, W), m, sy);
    }
    this.headers.add(1);
    return sy + 6;
  };

  /* ---- Páginas siguientes: el MISMO marco institucional ------------------ */
  PdfBuilder.prototype.headerRepeat = function (pageNo) {
    this.drawHeaderGrid();
    this.headers.add(pageNo);
  };

  PdfBuilder.prototype.ensureHeader = function (pageNo) {
    if (this.headers.has(pageNo)) return;
    if (pageNo === 1) this.headerFull(); else this.headerRepeat(pageNo);
  };

  /* ---- Paginación de flujo ---------------------------------------------- */
  PdfBuilder.prototype.pageBottom = function () { return MM.pageH - 18; };
  PdfBuilder.prototype.need = function (h) {
    if (this.y + h > this.pageBottom()) {
      this.doc.addPage();
      this.ensureHeader(this.doc.getNumberOfPages());
      this.y = this.contentTopCont;
    }
  };

  /* ---- Utilidades de texto ---------------------------------------------- */
  PdfBuilder.prototype._raw = function (key) {
    const v = this.values[key];
    return typeof v === "string" ? v : "";
  };
  PdfBuilder.prototype.para = function (text, opts) {
    opts = opts || {};
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2;
    d.setFont("helvetica", opts.bold ? "bold" : (opts.italic ? "italic" : "normal"));
    d.setFontSize(opts.size || 9.5);
    d.setTextColor(...(opts.color || INK));
    const lines = d.splitTextToSize(text, opts.width || W);
    const lh = (opts.size || 9.5) * 0.42 + 0.6;
    lines.forEach(ln => {
      this.need(lh);
      d.text(ln, m + (opts.indent || 0), this.y);
      this.y += lh;
    });
    if (opts.gap !== false) this.y += (opts.gap || 1.2);
  };

  /* ---- Encabezado de sección -------------------------------------------- */
  PdfBuilder.prototype.sectionHead = function (num, title) {
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2, h = 8;
    this.need(h + 3);
    d.setFillColor(...this.tintRgb); d.rect(m, this.y, W, h, "F");
    d.setDrawColor(...this.stageRgb); d.setLineWidth(0.5);
    d.line(m, this.y, m, this.y + h);        // acento lateral
    d.setTextColor(...INK); d.setFont("helvetica", "bold"); d.setFontSize(9.8);
    d.text(`${num ? num + ". " : ""}${title}`, m + 3, this.y + h / 2 + 0.2, { baseline: "middle" });
    this.y += h + 3;
  };

  PdfBuilder.prototype.phaseBanner = function (title) {
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2, h = 7.5;
    this.need(h + 4); this.y += 1;
    d.setFillColor(...this.stageStrongRgb); d.rect(m, this.y, W, h, "F");
    d.setTextColor(255, 255, 255); d.setFont("helvetica", "bold"); d.setFontSize(8.6);
    d.text(String(title).toUpperCase(), m + 3, this.y + h / 2 + 0.2, { baseline: "middle" });
    this.y += h + 4;
  };

  /* ---- Bloque etiqueta + valor ------------------------------------------ */
  PdfBuilder.prototype.labelValue = function (label, value) {
    this.para(label, { bold: true, size: 8.6, color: SLATE, gap: 0.4 });
    this.para(value && value.trim() ? value : "—", { size: 9.5, color: INK, gap: 2.6 });
  };

  /* ---- Tabla (AutoTable) ------------------------------------------------- */
  PdfBuilder.prototype.table = function (field, val) {
    const d = this.doc, m = MM.margin;
    const numbered = !!field.numbered;
    const head = [[]];
    if (numbered) head[0].push("#");
    val.columns.forEach(c => head[0].push(c.label));
    const body = val.rows
      .filter(r => val.columns.some(c => (r[c.key] || "").trim() !== ""))
      .map((r, i) => {
        const row = [];
        if (numbered) row.push(String(i + 1));
        val.columns.forEach(c => row.push(r[c.key] || ""));
        return row;
      });
    if (body.length === 0) body.push(val.columns.map(() => "—").concat(numbered ? ["—"] : []));

    this.need(18);
    const self = this;
    d.autoTable({
      head, body, startY: this.y,
      margin: { top: this.contentTopCont, left: m, right: m, bottom: 18 },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8.4, cellPadding: 2.2, textColor: INK, lineColor: LINE, lineWidth: 0.2, overflow: "linebreak", valign: "top" },
      headStyles: { fillColor: this.tintRgb, textColor: INK, fontStyle: "bold", lineColor: this.stageRgb, lineWidth: 0.25 },
      alternateRowStyles: { fillColor: [250, 251, 252] },
      columnStyles: numbered ? { 0: { cellWidth: 8, halign: "center", fontStyle: "bold", textColor: MUTED } } : {},
      didDrawPage: () => self.ensureHeader(d.getNumberOfPages())
    });
    this.y = d.lastAutoTable.finalY + 4;
  };

  /* ---- Render de un campo ------------------------------------------------ */
  PdfBuilder.prototype.field = function (field) {
    const v = this.values[field.key];
    switch (field.type) {
      case "text":
        this.labelValue(field.label, field.key === "fecha" ? fmtDateHuman(v) : v); break;
      case "date":
        this.labelValue(field.label, fmtDateHuman(v)); break;
      case "textarea":
        this.labelValue(field.label, v); break;
      case "checkboxGroup": {
        const sel = (v && v.seleccion) ? v.seleccion.slice() : [];
        let txt = sel.filter(x => x !== "Otro").join("; ");
        if (sel.includes("Otro")) txt += (txt ? "; " : "") + "Otro: " + ((v && v.otro) || "—");
        this.labelValue(field.label, txt);
        break;
      }
      case "yesNoDetail": {
        this.para(field.label, { bold: true, size: 8.6, color: SLATE, gap: 0.4 });
        this.para("Respuesta: " + ((v && v.respuesta) || "—"), { size: 9.5, gap: (v && v.detalle) ? 1 : 2.6 });
        if (v && v.detalle) this.para("Detalle: " + v.detalle, { size: 9.5, gap: 2.6 });
        break;
      }
      case "hypothesis": {
        (v || []).forEach(part => {
          this.para(part.label, { bold: true, size: 8.6, color: SLATE, gap: 0.4 });
          this.para(part.value || "—", { size: 9.5, gap: 2.2 });
        });
        break;
      }
      case "table":
        if (field.label) this.para(field.label, { bold: true, size: 8.6, color: SLATE, gap: 1 });
        this.table(field, v); break;
      default:
        this.labelValue(field.label, typeof v === "string" ? v : "");
    }
  };

  /* ---- Documento completo ------------------------------------------------ */
  PdfBuilder.prototype.build = function () {
    this.y = this.headerFull();
    this.schema.sections.forEach(section => {
      if (section.banner) { this.phaseBanner(section.title); return; }
      if (section.title && section.title !== "Datos generales") this.sectionHead(section.num, section.title);
      else if (section.title === "Datos generales") this.sectionHead("", "Datos generales");
      if (section.note) this.para(section.note, { italic: true, size: 8.2, color: MUTED, gap: 2.4 });
      section.fields.forEach(f => this.field(f));
      this.y += 2.5;
    });

    if (CONFIG.documento.mostrarEspacioFirma) this.signatureBlock();
    this.paintFootersAndWatermark();
    return this;
  };

  PdfBuilder.prototype.signatureBlock = function () {
    const d = this.doc, m = MM.margin, W = MM.pageW - m * 2;
    this.need(34); this.y += 8;
    const colW = (W - 20) / 2;
    [0, 1].forEach(i => {
      const x = m + i * (colW + 20);
      d.setDrawColor(...SLATE); d.setLineWidth(0.3);
      d.line(x, this.y, x + colW, this.y);
      d.setFont("helvetica", "normal"); d.setFontSize(8); d.setTextColor(...MUTED);
      d.text(i === 0 ? "Firma de quien diligencia" : "Firma de quien revisa", x, this.y + 5);
    });
    this.y += 14;
  };

  PdfBuilder.prototype.paintFootersAndWatermark = function () {
    const d = this.doc, total = d.getNumberOfPages(), m = MM.margin, W = MM.pageW - m * 2;
    const wm = CONFIG.documento.marcaDeAgua, pie = CONFIG.documento.pieDocumento, conf = CONFIG.documento.avisoConfidencialidad;
    for (let p = 1; p <= total; p++) {
      d.setPage(p);
      if (wm) {
        d.saveGraphicsState && d.saveGraphicsState();
        d.setTextColor(225, 228, 232); d.setFont("helvetica", "bold"); d.setFontSize(58);
        d.text(String(wm), MM.pageW / 2, MM.pageH / 2, { align: "center", angle: 32, baseline: "middle" });
        d.restoreGraphicsState && d.restoreGraphicsState();
      }
      const fy = MM.pageH - 12;
      d.setDrawColor(...LINE); d.setLineWidth(0.3); d.line(m, fy - 3, m + W, fy - 3);
      d.setFont("helvetica", "normal"); d.setFontSize(6.8); d.setTextColor(...MUTED);
      if (pie) d.text(d.splitTextToSize(pie, W - 40), m, fy);
      d.text(`Página ${p} de ${total}`, m + W, fy, { align: "right" });
      if (conf) d.text(d.splitTextToSize(conf, W), m, fy + 3.6);
    }
  };

  /* ---- Nombre de archivo ------------------------------------------------- */
  PdfBuilder.prototype.filename = function () {
    const clean = (s, max) => {
      let out = stripAccents(String(s)).replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_").replace(/_+/g, "_");
      if (max) out = out.slice(0, max).replace(/_+$/, "");
      return out;
    };
    const ini = clean(this._raw(this.schema.docNameKey) || "documento", 45) || "documento";
    const fecha = fmtDateFile(this._raw("fecha"));
    const name = CONFIG.nombreArchivoPDF
      .replace("{etapa}", this.stage.nombre)
      .replace("{iniciativa}", ini)
      .replace("{fecha}", fecha);
    return clean(name).replace(/_+/g, "_") + ".pdf";
  };

  /* ======================================================================= */
  window.generarPDF = function (stageId, values, schema) {
    const b = new PdfBuilder(stageId, values, schema).build();
    return { doc: b.doc, filename: b.filename() };
  };
})();
