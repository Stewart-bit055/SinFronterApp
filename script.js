// ✅ Abrir y cerrar Modal de Login
const openLogin = document.getElementById("openLogin");
const loginModal = document.getElementById("loginModal");
const closeLogin = document.getElementById("closeLoginModal");

openLogin.onclick = () => loginModal.style.display = "flex";
closeLogin.onclick = () => loginModal.style.display = "none";

// ✅ Tabs (Iniciar Sesión / Registrarse)
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

loginTab.onclick = () => {
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
};

registerTab.onclick = () => {
    registerTab.classList.add('active');
    loginTab.classList.remove('active');
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
};

// ✅ Guardar datos temporales al iniciar sesión (simulado)
document.querySelector("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = loginForm.querySelector("input[type='email']").value;
    const password = loginForm.querySelector("input[type='password']").value;

    if (email && password) {
        localStorage.setItem("usuario", email);
        alert("✅ Sesión iniciada correctamente");
        loginModal.style.display = "none";
    } else {
        alert("❌ Por favor completa todos los campos");
    }
});

// ✅ Modal de Mascotas PENDIENTE EN ARREGLAR ATT JOSUE 
const openMascotas = document.getElementById("openMascotas");
const modalMascotas = document.getElementById("modalMascotas");
const closeMascotas = document.getElementById("closeMascotas");

openMascotas.onclick = () => modalMascotas.style.display = "flex";
closeMascotas.onclick = () => modalMascotas.style.display = "none";

const mascotaForm = document.getElementById("mascotaForm");

mascotaForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombreMascota").value;
  const tipo = document.getElementById("tipoMascota").value;
  const edad = document.getElementById("edadMascota").value;

  if (!nombre || !tipo || !edad) {
    alert("Por favor completa todos los campos");
    return;
  }

  const mascotas = JSON.parse(localStorage.getItem("mascotas") || "[]");

  mascotas.push({ nombre, tipo, edad, fechaRegistro: new Date().toISOString() });

  localStorage.setItem("mascotas", JSON.stringify(mascotas));

  alert("✅ Mascota guardada correctamente");
  modalMascotas.style.display = "none";
  mascotaForm.reset();
});

// ✅ Cerrar modales con tecla Escape
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        modalMascotas.style.display = "none";
        loginModal.style.display = "none";
    }
});

// ✅ Cerrar si se hace clic afuera del contenido del modal
window.onclick = (e) => {
    if (e.target === modalMascotas) {
        modalMascotas.style.display = "none";
    }
    if (e.target === loginModal) {
        loginModal.style.display = "none";
    }
};

const countrySelect = document.getElementById("countrySelect");
const checklistItems = document.getElementById("checklistItems");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const documents = {
  usa: ["Pasaporte vigente", "Visa americana", "Seguro de viaje", "Itinerario de vuelo"],
  spain: ["Pasaporte vigente", "Seguro médico internacional", "Comprobante de alojamiento", "Fondos económicos comprobables"],
  canada: ["Pasaporte vigente", "Visa o eTA", "Carta de invitación o reserva de hotel", "Comprobante financiero"]
};

countrySelect.addEventListener("change", () => {
  const selectedCountry = countrySelect.value;
  checklistItems.innerHTML = "";
  progressBar.style.width = "0%";
  progressText.textContent = "0% completado";

  documents[selectedCountry].forEach((doc, index) => {
    const item = document.createElement("label");
    item.innerHTML = `
      <input type="checkbox" class="doc-check" data-index="${index}"> ${doc}
    `;
    checklistItems.appendChild(item);
  });

  document.querySelectorAll(".doc-check").forEach(input => {
    input.addEventListener("change", updateProgress);
  });
});

function updateProgress() {
  const checks = document.querySelectorAll(".doc-check");
  const total = checks.length;
  const checked = [...checks].filter(chk => chk.checked).length;
  const percentage = Math.round((checked / total) * 100);

  progressBar.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}% completado`;
}

/* ===== Parte 5 - Gestión de Documentos (JS) ===== */
(() => {
  const LS_KEY = 'sinfronter_docs';

  // DOM
  const buscarInput = document.getElementById('buscarDocumento');
  const btnSubir = document.getElementById('btnSubirDocumento');
  const listaCont = document.getElementById('listaDocumentos');
  const modalSubir = document.getElementById('modalSubirDocumento');
  const cerrarModalDoc = document.getElementById('cerrarModalDoc');
  const guardarBtn = document.getElementById('guardarDocumento');
  const nombreInput = document.getElementById('nombreDocumento');
  const archivoInput = document.getElementById('archivoDocumento');
  const fechaInput = document.getElementById('fechaVencimiento');

  const modalPDF = document.getElementById('modalPDF');
  const cerrarModalPDF = document.getElementById('cerrarModalPDF');
  const visorPDF = document.getElementById('visorPDF');

  const totalDocsEl = document.getElementById('totalDocs');
  const docsVencerEl = document.getElementById('docsVencer');
  const docsVigentesEl = document.getElementById('docsVigentes');

  // helpers
  const readLS = () => JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  const writeLS = (arr) => localStorage.setItem(LS_KEY, JSON.stringify(arr));

  const uid = () => 'd_' + Math.random().toString(36).slice(2,9);

  const daysDiff = (dateStr) => {
    if(!dateStr) return Infinity;
    const d = new Date(dateStr);
    const diff = Math.ceil((d - new Date()) / (1000*60*60*24));
    return diff;
  };

  // render
  function renderList(filter = '') {
    const docs = readLS();
    const filtered = docs.filter(d => d.name.toLowerCase().includes(filter.toLowerCase()));
    listaCont.innerHTML = '';
    if(filtered.length === 0){
      listaCont.innerHTML = '<p style="padding:18px;color:rgba(11,18,32,0.55)">No hay documentos.</p>';
    }
    filtered.forEach(doc => {
      const days = daysDiff(doc.expiry);
      let badge = '';
      if(days < 0) badge = `<span class="badge urgent">Vence en ${days} días</span>`;
      else if(days <= 7) badge = `<span class="badge urgent">Vence en ${days} días</span>`;
      else if(days <= 60) badge = `<span class="badge warning">Vence en ${days} días</span>`;
      else badge = `<span class="badge ok">Vigente</span>`;

      const sizeKb = Math.round((doc.size || 0) / 1024);
      const tr = document.createElement('div');
      tr.className = 'doc-item';
      tr.innerHTML = `
        <div class="doc-meta">
          <div class="doc-icon">PDF</div>
          <div class="doc-info">
            <h4>${escapeHtml(doc.name)} ${badge}</h4>
            <p>${doc.type || 'PDF'} • ${sizeKb} KB</p>
            <p style="margin-top:6px;color:rgba(11,18,32,0.45);font-size:13px">Vence: ${doc.expiry || '—'}</p>
          </div>
        </div>
        <div class="doc-actions">
          <button class="action-btn" data-action="view" data-id="${doc.id}" title="Ver"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5c4 0 7 3 9 7-2 4-5 7-9 7s-7-3-9-7c2-4 5-7 9-7z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="action-btn" data-action="download" data-id="${doc.id}" title="Descargar">⬇</button>
          <button class="action-btn" data-action="delete" data-id="${doc.id}" title="Eliminar">🗑</button>
        </div>
      `;
      listaCont.appendChild(tr);
    });
    updateCounters();
  }

  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function updateCounters(){
    const docs = readLS();
    totalDocsEl.textContent = docs.length;
    const vencer = docs.filter(d => {
      const days = daysDiff(d.expiry);
      return days <= 60;
    }).length;
    const vigentes = docs.filter(d => daysDiff(d.expiry) > 0).length;
    docsVencerEl.textContent = vencer;
    docsVigentesEl.textContent = vigentes;
  }

  // open/close modals
  btnSubir.addEventListener('click', ()=> modalSubir.style.display = 'flex');
  cerrarModalDoc.addEventListener('click', ()=> modalSubir.style.display = 'none');
  cerrarModalPDF.addEventListener('click', ()=> modalPDF.style.display = 'none');

  window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){ modalSubir.style.display='none'; modalPDF.style.display='none'; }
  });

  window.addEventListener('click', (e) => {
    if(e.target === modalSubir) modalSubir.style.display = 'none';
    if(e.target === modalPDF) modalPDF.style.display = 'none';
  });

  // save document
  guardarBtn.addEventListener('click', async () => {
    const name = (nombreInput.value || '').trim();
    const file = archivoInput.files[0];
    const expiry = fechaInput.value;
    if(!name || !file || !expiry){
      alert('Completa todos los campos');
      return;
    }
    // only allow pdfs (per your requirement) - but in case later, accept others
    if(!file.type.includes('pdf') && !file.type.includes('image')){
      alert('Solo se permiten PDFs e imágenes');
      return;
    }
    // read file as data URL
    const dataUrl = await readFileAsDataURL(file);
    const docs = readLS();
    const newDoc = {
      id: uid(),
      name,
      type: file.type,
      data: dataUrl,
      expiry,
      size: file.size,
      addedAt: new Date().toISOString()
    };
    docs.unshift(newDoc);
    writeLS(docs);
    // reset form
    nombreInput.value=''; archivoInput.value=''; fechaInput.value='';
    modalSubir.style.display='none';
    renderList(buscarInput.value || '');
  });

  // read file helper
  function readFileAsDataURL(file){
    return new Promise((res,rej)=>{
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = () => rej('error');
      r.readAsDataURL(file);
    });
  }

  // actions (view, download, delete)
  listaCont.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    const docs = readLS();
    const doc = docs.find(d=>d.id===id);
    if(!doc) return;

    if(action === 'view'){
      // show in pdf modal (iframe) - works for PDF and images
      visorPDF.src = doc.data;
      modalPDF.style.display='flex';
    } else if(action === 'download'){
      // create link and click
      const a = document.createElement('a');
      a.href = doc.data;
      a.download = doc.name.replace(/\s+/g,'_') + (doc.type.includes('pdf')?'.pdf':'');
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else if(action === 'delete'){
      if(!confirm('¿Eliminar documento?')) return;
      const newDocs = docs.filter(d=>d.id!==id);
      writeLS(newDocs);
      renderList(buscarInput.value || '');
    }
  });

  // search
  buscarInput.addEventListener('input', (e) => renderList(e.target.value || ''));

  // initial render
  renderList('');

})();

/* ===== Parte 6 - Comercio Exterior (JS) ===== */
(() => {
  const LS_KEY = 'sinfronter_commerce';

  // DOM refs
  const tabs = document.querySelectorAll('.commerce-tabs .tab');
  const panels = {
    carga: document.getElementById('tab-carga'),
    docs: document.getElementById('tab-docs'),
    tools: document.getElementById('tab-tools'),
    premium: document.getElementById('tab-premium')
  };

  const processListEl = document.getElementById('processList');
  const searchInput = document.getElementById('searchCommerce');
  const btnNew = document.getElementById('btnNewCommerce');

  const modalNew = document.getElementById('modalNewProcess');
  const closeNew = document.getElementById('closeNewProcess');
  const cancelNew = document.getElementById('cancelNewProcess');
  const saveNew = document.getElementById('saveNewProcess');
  const newName = document.getElementById('newName');
  const newLocation = document.getElementById('newLocation');
  const newType = document.getElementById('newType');
  const newProgress = document.getElementById('newProgress');
  const newProgressVal = document.getElementById('newProgressVal');

  const statsActive = document.getElementById('stat-active');
  const statsPend = document.getElementById('stat-await');
  const statsComplete = document.getElementById('stat-complete');

  // docs elements
  const commerceFileInput = document.getElementById('commerceFileInput');
  const commerceDocName = document.getElementById('commerceDocName');
  const commerceUploadBtn = document.getElementById('commerceUploadBtn');
  const commerceDocsList = document.getElementById('commerceDocsList');

  // tools
  const toolName = document.getElementById('toolName');
  const toolContact = document.getElementById('toolContact');
  const toolType = document.getElementById('toolType');
  const addToolBtn = document.getElementById('addToolBtn');
  const toolsListEl = document.getElementById('toolsList');

  // preview modal
  const modalPreview = document.getElementById('modalPreview');
  const closePreview = document.getElementById('closePreview');
  const previewFrame = document.getElementById('previewFrame');

  // helpers
  const readLS = () => JSON.parse(localStorage.getItem(LS_KEY) || '{"processes":[],"docs":[],"tools":[]}');
  const writeLS = (obj) => localStorage.setItem(LS_KEY, JSON.stringify(obj));
  const uid = () => 'id_' + Math.random().toString(36).slice(2,9);

  // init base object if missing
  function ensureBase(){
    let obj = readLS();
    if(!obj.processes) obj.processes = [];
    if(!obj.docs) obj.docs = [];
    if(!obj.tools) obj.tools = [];
    writeLS(obj);
    return obj;
  }

  // TAB SWITCH
  tabs.forEach(t => t.addEventListener('click', (e) => {
    tabs.forEach(x=>x.classList.remove('active'));
    e.currentTarget.classList.add('active');
    const key = e.currentTarget.dataset.tab;
    // hide all
    Object.keys(panels).forEach(k => panels[k.replace('tab-','') || k].classList.add('hidden'));
    // show selected panel
    if(key === 'tab-carga') panels.carga.classList.remove('hidden');
    if(key === 'tab-docs') panels.docs.classList.remove('hidden');
    if(key === 'tab-tools') panels.tools.classList.remove('hidden');
    if(key === 'tab-premium') panels.premium.classList.remove('hidden');
  }));

  // render functions
  function renderProcesses(filter=''){
    const obj = readLS();
    const list = obj.processes.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));
    processListEl.innerHTML = '';
    if(list.length === 0){
      processListEl.innerHTML = '<div class="muted">No hay procesos. Crea uno con "Nuevo Proceso".</div>';
    } else {
      list.forEach(proc => {
        const div = document.createElement('div');
        div.className = 'proceso-card';
        div.innerHTML = `
          <div class="proceso-left">${proc.type === 'importacion' ? 'I' : 'E'}</div>
          <div class="proceso-body">
            <div class="proceso-title"><span>${escapeHtml(proc.name)}</span><span class="badge ${proc.type==='importacion'?'import':'export'}">${proc.type==='importacion'?'Importación':'Exportación'}</span></div>
            <div class="muted">${escapeHtml(proc.location || '')}</div>
            <div class="progreso-row">
              <div class="progress-track"><div class="progress-fill" style="width:${proc.progress}%"></div></div>
              <div class="progress-percent">${proc.progress}%</div>
              <div class="proceso-actions">
                <button class="small-btn" data-action="dec" data-id="${proc.id}">−</button>
                <button class="small-btn" data-action="inc" data-id="${proc.id}">+</button>
                <button class="small-btn" data-action="details" data-id="${proc.id}">Ver</button>
              </div>
            </div>
          </div>
        `;
        processListEl.appendChild(div);
      });
    }
    updateStats();
  }

  function updateStats(){
    const obj = readLS();
    const procs = obj.processes || [];
    statsActive.textContent = procs.length;
    statsPend.textContent = procs.filter(p=>p.progress < 100).length;
    statsComplete.textContent = procs.filter(p=>p.progress >= 100).length;
  }

  // escape html helper
  function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // increment/decrement and details
  processListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const obj = ensureBase();
    const idx = obj.processes.findIndex(x=>x.id===id);
    if(idx === -1) return;
    if(action === 'inc'){ obj.processes[idx].progress = Math.min(100, (obj.processes[idx].progress||0) + 10); }
    if(action === 'dec'){ obj.processes[idx].progress = Math.max(0, (obj.processes[idx].progress||0) - 10); }
    if(action === 'details'){
      openProcessDetails(obj.processes[idx]);
    }
    writeLS(obj);
    renderProcesses(searchInput.value || '');
  });

  // new process modal controls
  btnNew.addEventListener('click', ()=> modalNew.style.display='flex');
  closeNew.addEventListener('click', ()=> modalNew.style.display='none');
  cancelNew.addEventListener('click', ()=> modalNew.style.display='none');
  newProgress.addEventListener('input', ()=> newProgressVal.textContent = newProgress.value);

  saveNew.addEventListener('click', ()=>{
    const name = (newName.value||'').trim();
    const loc = (newLocation.value||'').trim();
    const type = newType.value;
    let progress = parseInt(newProgress.value||'0',10);
    if(!name || !loc){ alert('Completa nombre y ubicación'); return; }
    const obj = ensureBase();
    obj.processes.unshift({ id: uid(), name, location: loc, type, progress: Math.max(0,Math.min(100,progress)), created: new Date().toISOString() });
    writeLS(obj);
    newName.value=''; newLocation.value=''; newProgress.value='0'; newProgressVal.textContent='0';
    modalNew.style.display='none';
    renderProcesses(searchInput.value || '');
  });

  // details modal
  const modalDetails = document.getElementById('modalDetails');
  const detailTitle = document.getElementById('detailTitle');
  const detailBody = document.getElementById('detailBody');
  const closeModalDetails = document.getElementById('closeModalDetails');
  const closeDetailBtn = document.getElementById('closeDetailBtn');

  function openProcessDetails(proc){
    detailTitle.textContent = proc.name;
    detailBody.innerHTML = `
      <p><strong>Tipo:</strong> ${proc.type}</p>
      <p><strong>Ubicación:</strong> ${escapeHtml(proc.location)}</p>
      <p><strong>Progreso:</strong> ${proc.progress}%</p>
      <p><strong>Creado:</strong> ${new Date(proc.created || Date.now()).toLocaleString()}</p>
    `;
    modalDetails.style.display='flex';
  }

  closeModalDetails && closeModalDetails.addEventListener('click', ()=> modalDetails.style.display='none');
  closeDetailBtn && closeDetailBtn.addEventListener('click', ()=> modalDetails.style.display='none');

  // search
  searchInput.addEventListener('input', (e)=> renderProcesses(e.target.value||''));

  // DOCUMENTS inside commerce
  commerceUploadBtn.addEventListener('click', async ()=>{
    const file = commerceFileInput.files[0];
    const name = (commerceDocName.value||'').trim() || (file && file.name) || 'Documento';
    if(!file){ alert('Selecciona un archivo'); return; }
    const data = await readFileAsDataURL(file);
    const obj = ensureBase();
    obj.docs.unshift({ id: uid(), name, type: file.type, data, size: file.size, added: new Date().toISOString() });
    writeLS(obj);
    commerceFileInput.value=''; commerceDocName.value='';
    renderDocs();
  });

  function renderDocs(){
    const obj = ensureBase();
    commerceDocsList.innerHTML = '';
    if(!obj.docs || obj.docs.length===0){ commerceDocsList.innerHTML = '<div class="muted">No hay documentos.</div>'; return; }
    obj.docs.forEach(d => {
      const node = document.createElement('div');
      node.className = 'commerce-doc';
      node.innerHTML = `
        <div class="doc-meta"><strong>${escapeHtml(d.name)}</strong><div class="muted small"> ${new Date(d.added).toLocaleString()}</div></div>
        <div class="doc-actions">
          <button class="btn" data-action="view" data-id="${d.id}">Ver</button>
          <button class="btn" data-action="download" data-id="${d.id}">Descargar</button>
          <button class="btn" data-action="del" data-id="${d.id}">Eliminar</button>
        </div>
      `;
      commerceDocsList.appendChild(node);
    });
  }

  commerceDocsList.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const action = btn.dataset.action, id = btn.dataset.id;
    const obj = ensureBase();
    const idx = (obj.docs||[]).findIndex(x=>x.id===id);
    if(action === 'view' && idx>-1){
      previewFrame.src = obj.docs[idx].data;
      modalPreview.style.display='flex';
    } else if(action === 'download' && idx>-1){
      const a = document.createElement('a'); a.href = obj.docs[idx].data; a.download = obj.docs[idx].name; document.body.appendChild(a); a.click(); a.remove();
    } else if(action === 'del' && idx>-1){
      if(!confirm('Eliminar documento?')) return;
      obj.docs.splice(idx,1); writeLS(obj); renderDocs();
    }
  });

  // tools (contacts)
  addToolBtn.addEventListener('click', ()=>{
    const name = (toolName.value||'').trim();
    const contact = (toolContact.value||'').trim();
    const type = toolType.value;
    if(!name || !contact){ alert('Completa nombre y contacto'); return; }
    const obj = ensureBase();
    obj.tools.unshift({ id: uid(), name, contact, type, added: new Date().toISOString() });
    writeLS(obj);
    toolName.value=''; toolContact.value=''; toolType.value='agente';
    renderTools();
  });

  function renderTools(){
    const obj = ensureBase();
    toolsListEl.innerHTML = '';
    if(!obj.tools || obj.tools.length===0){ toolsListEl.innerHTML = '<div class="muted">No hay contactos.</div>'; return; }
    obj.tools.forEach(t => {
      const div = document.createElement('div');
      div.className = 'tool-card';
      div.innerHTML = `<div><strong>${escapeHtml(t.name)}</strong><div class="muted small">${t.type} • ${new Date(t.added).toLocaleString()}</div></div><div><a class="btn" href="mailto:${escapeHtml(t.contact)}">Contactar</a> <button class="btn" data-action="del-tool" data-id="${t.id}">Eliminar</button></div>`;
      toolsListEl.appendChild(div);
    });
  }

  toolsListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    if(btn.dataset.action === 'del-tool'){
      const obj = ensureBase();
      obj.tools = obj.tools.filter(x=>x.id!==id);
      writeLS(obj);
      renderTools();
    }
  });

  // preview modal close handlers
  closePreview.addEventListener('click', ()=> modalPreview.style.display='none');

  // util read file
  function readFileAsDataURL(file){
    return new Promise((res,rej)=>{
      const r = new FileReader();
      r.onload = ()=> res(r.result);
      r.onerror = ()=> rej();
      r.readAsDataURL(file);
    });
  }

  // global modal close (click outside / ESC)
  document.addEventListener('click', (e) => {
    if(e.target === modalNew) modalNew.style.display='none';
    if(e.target === modalPreview) modalPreview.style.display='none';
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){ modalNew.style.display='none'; modalPreview.style.display='none'; const md = document.getElementById('modalDetails'); if(md) md.style.display='none'; }
  });

  // init render
  ensureBase();
  renderProcesses();
  renderDocs();
  renderTools();

})();

function openModal(plan) {
  document.getElementById("paymentModal").style.display = "block";
  document.getElementById("selected-plan").innerText = plan;
}

function closeModal() {
  document.getElementById("paymentModal").style.display = "none";
}

window.onclick = function(event) {
  if (event.target == document.getElementById("paymentModal")) {
    closeModal();
  }
}
 
