// ════════════════════════════════════════════════
  //  ⚠️ REEMPLAZA ESTOS VALORES CON LOS TUYOS
  // ════════════════════════════════════════════════
  const SUPABASE_URL  = 'https://czuduxknjkjfdbnsnibb.supabase.co';
  const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6dWR1eGtuamtqZmRibnNuaWJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwMzgxNzEsImV4cCI6MjA5NjYxNDE3MX0.iI23TJxYO2mjkwLF3EoA-7v65ulIXrTE06NZbJSTPhg';
  // ════════════════════════════════════════════════

  const { createClient } = supabase;
  const db = createClient(SUPABASE_URL, SUPABASE_ANON);

  let catalogos = { especies: [], razas: [], tipos_atencion: [], condiciones_medicas: [] };

  // ── Cambiar de pestaña ──────────────────────────
  function cambiarTab(tab) {
    document.getElementById('tab-registro').classList.toggle('active', tab === 'registro');
    document.getElementById('tab-listado').classList.toggle('active', tab === 'listado');
    document.getElementById('view-registro').classList.toggle('active', tab === 'registro');
    document.getElementById('view-listado').classList.toggle('active', tab === 'listado');
    if (tab === 'listado') cargarListado();
  }

  // ── Cargar todos los catálogos ──────────────────
  async function cargarCatalogos() {
    const [esp, raz, ta, cm] = await Promise.all([
      db.from('especies').select('id, nombre').eq('activo', true).order('id'),
      db.from('razas').select('id, nombre').eq('activo', true).order('id'),
      db.from('tipos_atencion').select('id, nombre').eq('activo', true).order('id'),
      db.from('condiciones_medicas').select('id, nombre').eq('activo', true).order('id'),
    ]);

    catalogos.especies = esp.data || [];
    catalogos.razas = raz.data || [];
    catalogos.tipos_atencion = ta.data || [];
    catalogos.condiciones_medicas = cm.data || [];

    llenarSelect('especie_id', catalogos.especies);
    llenarSelect('raza_id', catalogos.razas);
    llenarSelect('tipo_atencion_id', catalogos.tipos_atencion);
    llenarSelect('condicion_medica_id', catalogos.condiciones_medicas);

    // Filtro del listado
    const filtro = document.getElementById('filtro_especie');
    filtro.innerHTML = '<option value="">Todas</option>';
    catalogos.especies.forEach(e => {
      filtro.innerHTML += `<option value="${e.id}">${e.nombre}</option>`;
    });
  }

  function llenarSelect(id, items) {
    const sel = document.getElementById(id);
    sel.innerHTML = '<option value="">— Seleccionar —</option>';
    items.forEach(item => {
      sel.innerHTML += `<option value="${item.id}">${item.nombre}</option>`;
    });
  }

  cargarCatalogos();

  // ── Validación en vivo: celular ──────────────────
  function validarCelularLive() {
    const cel = document.getElementById('celular');
    const cnt = document.getElementById('celular-count');
    const err = document.getElementById('err-celular');
    const len = cel.value.length;
    cnt.textContent = `${len}/9`;
    if (len === 0) {
      cel.className = ''; cnt.className = 'char-count'; err.textContent = ''; err.className = 'error-msg';
    } else if (len < 9) {
      cel.className = 'err'; cnt.className = 'char-count over';
      err.textContent = `Solo se permiten 9 dígitos (faltan ${9 - len})`; err.className = 'error-msg show';
    } else {
      cel.className = 'ok'; cnt.className = 'char-count exact'; err.textContent = ''; err.className = 'error-msg';
    }
  }

  // ── Validación en vivo: correo ───────────────────
  function validarCorreoLive() {
    const correo = document.getElementById('correo');
    const err = document.getElementById('err-correo');
    const val = correo.value.trim();
    if (val === '') { correo.className = ''; err.textContent = ''; err.className = 'error-msg'; return; }
    const tieneArroba = val.includes('@');
    const formatoOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (!tieneArroba) {
      correo.className = 'err'; err.textContent = 'El correo debe contener @'; err.className = 'error-msg show';
    } else if (!formatoOk) {
      correo.className = 'err'; err.textContent = 'Formato inválido (ej: nombre@correo.com)'; err.className = 'error-msg show';
    } else {
      correo.className = 'ok'; err.textContent = ''; err.className = 'error-msg';
    }
  }

  // ── Barra de progreso ────────────────────────────
  function updateProgress() {
    const campos = [
      document.getElementById('nombre_mascota').value.trim(),
      document.getElementById('especie_id').value,
      document.getElementById('nombre_dueno').value.trim(),
      document.getElementById('apellido_dueno').value.trim(),
      document.getElementById('dni_dueno').value.trim(),
      document.getElementById('celular').value.trim(),
      document.getElementById('correo').value.trim(),
      document.getElementById('tipo_atencion_id').value,
      document.getElementById('condicion_medica_id').value,
    ];
    const rellenos = campos.filter(v => v !== '').length;
    document.getElementById('progressBar').style.width = Math.round((rellenos / campos.length) * 100) + '%';
  }

  function setErr(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = msg ? 'error-msg show' : 'error-msg';
  }

  function mostrarMensaje(tipo, texto) {
    const div = document.getElementById('mensaje');
    div.className = tipo === 'ok' ? 'success' : 'error-box';
    div.textContent = texto;
    div.style.display = 'block';
    div.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ── Registrar mascota ───────────────────────────
  async function registrarMascota() {
    ['nombre_mascota','especie_id','nombre_dueno','apellido_dueno','dni_dueno',
     'celular','correo','tipo_atencion_id','condicion_medica_id'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.className = '';
    });
    ['err-nombre_mascota','err-especie','err-nombre_dueno','err-apellido_dueno',
     'err-dni_dueno','err-celular','err-correo','err-atencion','err-condicion'].forEach(id => setErr(id,''));
    document.getElementById('mensaje').style.display = 'none';

    const nombre_mascota  = document.getElementById('nombre_mascota').value.trim();
    const nombre_dueno    = document.getElementById('nombre_dueno').value.trim();
    const apellido_dueno  = document.getElementById('apellido_dueno').value.trim();
    const dni_dueno       = document.getElementById('dni_dueno').value.trim();
    const celular         = document.getElementById('celular').value.trim();
    const correo          = document.getElementById('correo').value.trim();
    const especieId       = document.getElementById('especie_id').value;
    const tipoAtencionId  = document.getElementById('tipo_atencion_id').value;
    const condicionId     = document.getElementById('condicion_medica_id').value;

    let ok = true;

    if (!nombre_mascota) { document.getElementById('nombre_mascota').className='err'; setErr('err-nombre_mascota','El nombre de la mascota es obligatorio.'); ok=false; }
    if (!nombre_dueno)   { document.getElementById('nombre_dueno').className='err'; setErr('err-nombre_dueno','El nombre del dueño es obligatorio.'); ok=false; }
    if (!apellido_dueno) { document.getElementById('apellido_dueno').className='err'; setErr('err-apellido_dueno','El apellido del dueño es obligatorio.'); ok=false; }
    if (!/^\d{8}$/.test(dni_dueno)) { document.getElementById('dni_dueno').className='err'; setErr('err-dni_dueno','El DNI debe tener exactamente 8 dígitos.'); ok=false; }
    if (!/^\d{9}$/.test(celular)) { document.getElementById('celular').className='err'; setErr('err-celular','El celular debe tener exactamente 9 dígitos.'); ok=false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      document.getElementById('correo').className='err';
      setErr('err-correo', correo.includes('@') ? 'Formato inválido (ej: nombre@correo.com)' : 'El correo debe contener @');
      ok=false;
    }
    if (!especieId) { document.getElementById('especie_id').className='err'; setErr('err-especie','Selecciona una especie.'); ok=false; }
    if (!tipoAtencionId) { document.getElementById('tipo_atencion_id').className='err'; setErr('err-atencion','Selecciona un tipo de atención.'); ok=false; }
    if (!condicionId) { document.getElementById('condicion_medica_id').className='err'; setErr('err-condicion','Selecciona una condición médica.'); ok=false; }

    if (!ok) {
      mostrarMensaje('error','No se pudo registrar la mascota. Verifique los datos ingresados.');
      return;
    }

    const btn = document.getElementById('btn-registrar');
    btn.disabled = true;
    btn.textContent = '⏳ Guardando...';

    const mascota = {
      nombre_mascota,
      edad                 : parseFloat(document.getElementById('edad').value) || null,
      peso                 : parseFloat(document.getElementById('peso').value) || null,
      nombre_dueno,
      apellido_dueno,
      dni_dueno,
      celular,
      correo,
      especie_id           : parseInt(especieId),
      raza_id              : document.getElementById('raza_id').value ? parseInt(document.getElementById('raza_id').value) : null,
      tipo_atencion_id     : parseInt(tipoAtencionId),
      condicion_medica_id  : parseInt(condicionId),
      observaciones        : document.getElementById('observaciones').value.trim() || null,
    };

    const { error } = await db.from('mascotas').insert([mascota]);

    btn.disabled = false;
    btn.innerHTML = '✅ Registrar Mascota';

    if (error) {
      console.error(error);
      mostrarMensaje('error','No se pudo registrar la mascota. Verifique los datos ingresados.');
    } else {
      mostrarMensaje('ok','✅ Mascota registrada correctamente.');
      limpiarFormulario();
    }
  }

  function limpiarFormulario() {
    ['nombre_mascota','edad','peso','nombre_dueno','apellido_dueno','dni_dueno',
     'celular','correo','observaciones'].forEach(id => {
      document.getElementById(id).value = '';
      document.getElementById(id).className = '';
    });
    ['especie_id','raza_id','tipo_atencion_id','condicion_medica_id'].forEach(id => {
      document.getElementById(id).value = '';
      document.getElementById(id).className = '';
    });
    document.getElementById('celular-count').textContent = '0/9';
    document.getElementById('celular-count').className = 'char-count';
    document.getElementById('progressBar').style.width = '0%';
  }

  // ── Listado con GET + filtro por especie ────────
  async function cargarListado() {
    const tbody = document.getElementById('tabla-body');
    const btnRefresh = document.getElementById('btn-refresh');
    btnRefresh.classList.add('spinning');
    tbody.innerHTML = '<tr class="skeleton-row"><td colspan="10">&nbsp;</td></tr><tr class="skeleton-row"><td colspan="10">&nbsp;</td></tr>';

    const filtroEspecie = document.getElementById('filtro_especie').value;

    let query = db
      .from('mascotas')
      .select(`
        id, nombre_mascota, edad, peso, nombre_dueno, apellido_dueno, dni_dueno, celular,
        especies ( nombre ),
        razas ( nombre ),
        tipos_atencion ( nombre ),
        condiciones_medicas ( nombre )
      `)
      .order('created_at', { ascending: false });

    if (filtroEspecie) {
      query = query.eq('especie_id', filtroEspecie);
    }

    const { data, error } = await query;
    btnRefresh.classList.remove('spinning');

    if (error) {
      console.error(error);
      tbody.innerHTML = `<tr><td colspan="10" class="empty-state"><span class="icon">⚠️</span>No se pudo cargar el listado.</td></tr>`;
      document.getElementById('contador').textContent = '0 mascotas';
      return;
    }

    document.getElementById('contador').textContent = `${data.length} mascota${data.length === 1 ? '' : 's'}`;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state"><span class="icon">🐾</span>No hay mascotas registradas todavía.</div></td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(m => `
      <tr>
        <td><strong>${m.nombre_mascota}</strong></td>
        <td>${m.edad ?? '—'}</td>
        <td>${m.peso ? m.peso + ' kg' : '—'}</td>
        <td>${m.nombre_dueno} ${m.apellido_dueno}</td>
        <td>${m.dni_dueno}</td>
        <td>${m.celular ? '+51 ' + m.celular : '—'}</td>
        <td><span class="pill pill-especie">${m.especies?.nombre ?? '—'}</span></td>
        <td>${m.razas?.nombre ?? '—'}</td>
        <td><span class="pill pill-atencion">${m.tipos_atencion?.nombre ?? '—'}</span></td>
        <td>${m.condiciones_medicas?.nombre ?? '—'}</td>
      </tr>
    `).join('');
  }