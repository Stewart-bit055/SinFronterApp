// script.js (versión robusta para modales, documentos y reuniones)
// Reemplaza todo tu script.js con este archivo.
// Diseñado para tolerar variantes de IDs en tu HTML.

document.addEventListener("DOMContentLoaded", () => {
  console.log("script.js cargado (robust modal handlers) ✅");

  // ---------- Helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const firstExisting = (...idsOrSelectors) => {
    for (const s of idsOrSelectors) {
      if (!s) continue;
      // allow passing raw id (no #) or selector
      const sel = s.startsWith("#") || s.startsWith(".") ? s : `#${s}`;
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  };

  // Show/hide (use flex if modal uses center align)
  const showModal = (modal) => {
    if (!modal) return;
    const style = window.getComputedStyle(modal);
    // prefer flex if modal CSS uses it (modal likely uses justify-content/align-items)
    modal.style.display = style.display === "flex" || modal.classList.contains("modal") ? "flex" : "block";
  };
  const hideModal = (modal) => { if (!modal) return; modal.style.display = "none"; };

  // Close modal on ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $$(".modal, .modal-doc, .modal-wrap, .modal-overlay").forEach(m => { if (m) m.style.display = "none"; });
    }
  });

  // Click outside modal to close
  document.addEventListener("click", (e) => {
    // If click target is a modal backdrop, hide it
    const modals = $$(".modal, .modal-doc, .modal-wrap, .modal-overlay");
    modals.forEach(m => {
      if (m && e.target === m) hideModal(m);
    });
  });

  // ---------- Generic modal wiring ----------
  // Accept arrays of possible selectors for each modal type to be tolerant with different HTML versions.

  function wireModal(options) {
    // options:
    // { openSelectors:[], modalSelectors:[], closeSelectors:[], cancelSelectors:[], saveSelectors:[], onSave: fn(formFields) }
    const modals = options.modalSelectors.map(s => firstExisting(s)).filter(Boolean);
    const opens = options.openSelectors.map(s => $$(s)).flat().filter(Boolean);
    const closes = options.closeSelectors.map(s => $$(s)).flat().filter(Boolean);
    const cancels = options.cancelSelectors.map(s => $$(s)).flat().filter(Boolean);
    const saves = options.saveSelectors.map(s => $$(s)).flat().filter(Boolean);

    // Connect open buttons -> first modal found
    opens.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        // show first available modal
        if (modals.length === 0) return;
        showModal(modals[0]);
      });
    });

    // Connect any close (X) to its closest modal
    closes.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const modal = btn.closest(".modal, .modal-doc, .modal-wrap, .modal-overlay");
        hideModal(modal);
      });
    });

    // Connect cancel buttons to their closest modal
    cancels.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const modal = btn.closest(".modal, .modal-doc, .modal-wrap, .modal-overlay");
        hideModal(modal);
      });
    });

    // Connect saves
    saves.forEach(btn => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        // find modal form area
        const modal = btn.closest(".modal, .modal-doc, .modal-wrap, .modal-overlay");
        // extract fields using provided field selectors if any
        try {
          const formData = {};
          if (options.fieldSelectors) {
            for (const [key, selList] of Object.entries(options.fieldSelectors)) {
              // selList can be string or array of possibilities
              const sels = Array.isArray(selList) ? selList : [selList];
              let val = null;
              for (const s of sels) {
                const el = firstExisting(s);
                if (!el) continue;
                if (el.type === "file") {
                  // if file input, try to read first file as dataURL (optional)
                  const file = el.files && el.files[0];
                  if (file) {
                    // read as data URL
                    val = await new Promise((res, rej) => {
                      const r = new FileReader();
                      r.onload = () => res({ name: file.name, type: file.type, size: file.size, dataUrl: r.result });
                      r.onerror = () => res(null);
                      r.readAsDataURL(file);
                    });
                  } else {
                    val = null;
                  }
                } else {
                  val = el.value;
                }
                if (val !== null && val !== undefined && String(val).trim() !== "") break;
              }
              formData[key] = val;
            }
          } else {
            // fallback: collect inputs inside modal
            const inputs = Array.from(modal.querySelectorAll("input, textarea, select"));
            inputs.forEach(i => {
              if (i.type === "file") {
                formData[i.id || i.name || "file"] = i.files && i.files[0] ? i.files[0].name : "";
              } else formData[i.id || i.name || i.placeholder || "field"] = i.value;
            });
          }

          // call save handler
          if (typeof options.onSave === "function") {
            const ok = options.onSave(formData, modal);
            // if onSave returns truthy, close modal
            if (ok !== false) hideModal(modal);
          }
        } catch (err) {
          console.error("Error saving modal data:", err);
          alert("Ocurrió un error al guardar. Revisa la consola.");
        }
      });
    });
  }

  // ---------- Wire UP "Subir Documento" (simple modal del panel) ----------
  wireModal({
    openSelectors: ["#btnAbrirModalDoc", ".btn-add-doc", "#btnAddDoc", 'button[id^="btnAddDoc"]'],
    modalSelectors: ["#modalDocumento", "#modalDocumentoSimple", ".modal#modalDocumento"],
    closeSelectors: ["#btnCerrarModalDocX", "#btnCerrarModalDocSimple", ".close[aria-label='close']", ".modal .close"],
    cancelSelectors: ["#btnCancelarDoc", "#btnCerrarModalDocSimple", ".btn-cancel", ".btn-cancelar"],
    saveSelectors: ["#btnGuardarDoc", "#btnGuardarDocSimple", ".btn-guardar", ".save-document"],
    fieldSelectors: {
      nombre: ["#nombreDocumento", "#nombreDocumentoSimple", "#docNombre", "input[name='nombreDocumento']"],
      fecha: ["#fechaDocumento", "#fechaDocumentoSimple", "#docFecha", "input[name='fechaDocumento']"],
      archivo: ["#archivoDocumentoSimple", "#archivoDocumento", "#docArchivo", "input[type='file']"]
    },
    onSave: (formData, modal) => {
      // validate minimal
      const nombre = (formData.nombre || "").toString().trim();
      const fecha = formData.fecha || "";
      // archivo info may be object or null
      if (!nombre || !fecha) {
        alert("Por favor completa nombre y fecha del documento.");
        return false;
      }
      // save into localStorage key 'documentos' (array)
      const docs = JSON.parse(localStorage.getItem("documentos") || "[]");
      // build doc object
      const docObj = { id: Date.now(), nombre, fecha };
      if (formData.archivo && typeof formData.archivo === "object" && formData.archivo.dataUrl) {
        // small file stored as dataURL
        docObj.file = { name: formData.archivo.name, size: formData.archivo.size, type: formData.archivo.type, dataUrl: formData.archivo.dataUrl };
      }
      docs.unshift(docObj);
      localStorage.setItem("documentos", JSON.stringify(docs));
      renderDocumentosPanel();
      return true;
    }
  });

  // ---------- Wire UP "Agendar Reunión" (simple modal del panel) ----------
  wireModal({
    openSelectors: ["#btnAbrirModalReunion", ".btn-add-reunion", "#btnAddReunion", 'button[id^="btnAddReunion"]'],
    modalSelectors: ["#modalReunionSimple", "#modalReunion", ".modal#modalReunion"],
    closeSelectors: ["#btnCerrarModalReunionSimple", "#btnCerrarModalReunion", ".modal .close"],
    cancelSelectors: ["#btnCancelarReunionSimple", "#btnCerrarModalReunionSimple", ".btn-cancel", ".btn-cancelar"],
    saveSelectors: ["#btnGuardarReunionSimple", "#btnGuardarReunion", ".btn-guardar-reunion", ".save-reunion"],
    fieldSelectors: {
      tipo: ["#tipoReunionSimple", "#tipoReunion", "select[name='tipoReunion']"],
      fechaHora: ["#fechaReunionSimple", "#fechaReunion", "input[name='fechaReunion']"],
      descripcion: ["#descripcionReunionSimple", "#descripcionReunion", "textarea[name='descripcionReunion']"]
    },
    onSave: (formData, modal) => {
      const tipo = (formData.tipo || "").toString().trim();
      const fechaHora = (formData.fechaHora || "").toString().trim();
      const descripcion = (formData.descripcion || "").toString().trim();
      if (!tipo || !fechaHora || !descripcion) {
        alert("Por favor completa tipo, fecha y descripción de la reunión.");
        return false;
      }
      const reuniones = JSON.parse(localStorage.getItem("reuniones") || "[]");
      reuniones.unshift({ id: Date.now(), tipo, fechaHora, descripcion });
      localStorage.setItem("reuniones", JSON.stringify(reuniones));
      renderReunionesPanel();
      return true;
    }
  });

  // ---------- Render functions for the panel lists ----------
  function renderDocumentosPanel() {
    // try multiple possible containers
    const targets = [
      "#listaDocumentosPanel", "#listaDocumentos", "#panelTramites #listaDocumentos",
      ".lista-items #listaDocumentos", ".document-list", "#listaDocumentosSimple"
    ];
    let container = null;
    for (const t of targets) {
      const el = document.querySelector(t);
      if (el) { container = el; break; }
    }
    if (!container) return;
    const docs = JSON.parse(localStorage.getItem("documentos") || "[]");
    container.innerHTML = "";
    if (docs.length === 0) {
      container.innerHTML = "<p style='padding:12px;color:rgba(255,255,255,0.8)'>No hay documentos guardados.</p>";
      return;
    }
    docs.forEach((d, idx) => {
      const row = document.createElement("div");
      row.className = "doc-row";
      row.innerHTML = `
        <div><strong>${escapeHtml(d.nombre)}</strong> <small style="display:block">${escapeHtml(d.fecha)}</small></div>
        <div>
          <button class="ver-doc" data-idx="${idx}">Ver</button>
          <button class="del-doc" data-idx="${idx}">Eliminar</button>
        </div>
      `;
      container.appendChild(row);
    });

    // listeners for ver / eliminar
    container.querySelectorAll(".del-doc").forEach(b => b.addEventListener("click", (e) => {
      const i = parseInt(e.target.dataset.idx, 10);
      const docs = JSON.parse(localStorage.getItem("documentos") || "[]");
      docs.splice(i, 1);
      localStorage.setItem("documentos", JSON.stringify(docs));
      renderDocumentosPanel();
    }));

    container.querySelectorAll(".ver-doc").forEach(b => b.addEventListener("click", (e) => {
      const i = parseInt(e.target.dataset.idx, 10);
      const docs = JSON.parse(localStorage.getItem("documentos") || "[]");
      const doc = docs[i];
      if (!doc) return;
      if (doc.file && doc.file.dataUrl) {
        // show dataUrl in a new window or in iframe modal
        const previewModal = firstExisting("#modalPDF", "#modalPreview");
        if (previewModal) {
          const iframe = previewModal.querySelector("iframe") || previewModal.querySelector("iframe#visorPDF");
          if (iframe) {
            iframe.src = doc.file.dataUrl;
            showModal(previewModal);
            return;
          }
        }
        // fallback: open in new tab
        const w = window.open("");
        w.document.write(`<h3>${escapeHtml(doc.nombre)}</h3><iframe src="${doc.file.dataUrl}" style="width:100%;height:90vh;border:none"></iframe>`);
      } else {
        alert(`Documento: ${doc.nombre}\nFecha: ${doc.fecha}\n(No hay archivo adjunto)`);
      }
    }));
  }

  function renderReunionesPanel() {
    const targets = ["#listaReunionesPanel", "#listaReuniones", "#panelTramites #listaReuniones", ".lista-items #listaReuniones"];
    let container = null;
    for (const t of targets) {
      const el = document.querySelector(t);
      if (el) { container = el; break; }
    }
    if (!container) return;
    const reuniones = JSON.parse(localStorage.getItem("reuniones") || "[]");
    container.innerHTML = "";
    if (reuniones.length === 0) {
      container.innerHTML = "<p style='padding:12px;color:rgba(255,255,255,0.8)'>No hay reuniones agendadas.</p>";
      return;
    }
    reuniones.forEach((r, idx) => {
      const row = document.createElement("div");
      row.className = "reunion-row";
      row.innerHTML = `
        <div><strong>${escapeHtml(r.tipo)}</strong><small style="display:block">${escapeHtml(r.fechaHora || r.fecha)}</small><div style="margin-top:6px">${escapeHtml(r.descripcion)}</div></div>
        <div><button class="del-reunion" data-idx="${idx}">Eliminar</button></div>
      `;
      container.appendChild(row);
    });

    container.querySelectorAll(".del-reunion").forEach(b => b.addEventListener("click", (e) => {
      const i = parseInt(e.target.dataset.idx, 10);
      const list = JSON.parse(localStorage.getItem("reuniones") || "[]");
      list.splice(i, 1);
      localStorage.setItem("reuniones", JSON.stringify(list));
      renderReunionesPanel();
    }));
  }

  // small helper to avoid XSS
  function escapeHtml(s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // Initial render
  renderDocumentosPanel();
  renderReunionesPanel();

  // ---------- Also keep your original app logic if present (safe)_ ----------
  // If you have other functions defined previously in this file (checklist, comercio, login),
  // they will still run if present. This robust script focuses on fixing modal + save issues.

});
