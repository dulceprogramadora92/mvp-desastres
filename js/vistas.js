/**

 * Capa de Vista: Manipulación del DOM para múltiples pestañas y CRUD.

 */

const Vistas = (() => {

  const ESQUEMAS_UI = {

    Eventos: {

      idCampo: 'ID_Evento',

      columnas: [

        'ID_Evento', 'Categoria', 'Subtipo', 'Fecha_Hora_Inicio',

        'Ubicacion_Geografica', 'Nivel_Alerta', 'Estado_Evento'

      ]

    },

    EDAN_Desastres: {

      idCampo: 'ID_Reporte',

      columnas: [

        'ID_Reporte', 'ID_Evento', 'Fecha_Corte', 'Fallecidos', 'Heridos',

        'Desaparecidos', 'Damnificados', 'En_Albergues', 'Viviendas_Afectadas',

        'Viviendas_Destruidas', 'Vias_Bloqueadas', 'Agua', 'Electricidad',

        'Comunicaciones', 'Salud', 'Necesidades_Prioritarias'

      ]

    },

    Vigilancia_Pandemias: {

      idCampo: 'ID_Corte',

      columnas: [

        'ID_Corte', 'ID_Evento', 'Fecha_Reporte', 'Zona_Sector',

        'Sospechosos', 'Confirmados_Nuevos', 'Confirmados_Acumulados',

        'Activos', 'Recuperados', 'Fallecidos',

        'Camas_Generales_Ocupadas', 'Camas_Generales_Totales',

        'Camas_UCI_Ocupadas', 'Camas_UCI_Totales'

      ]

    },

    Registro_Accidentes: {

      idCampo: 'ID_Siniestro',

      columnas: [

        'ID_Siniestro', 'ID_Evento', 'Hora_Llamada', 'Hora_Arribo_Sitio',

        'Tiempo_Respuesta', 'Triaje_Rojo', 'Triaje_Amarillo',

        'Triaje_Verde', 'Triaje_Negro', 'Vehiculos_Involucrados',

        'Materiales_Peligrosos', 'Hospitales_Destino', 'Unidades_Desplegadas'

      ]

    }

  };



  const el = {

    panelLogin: document.getElementById('panelLogin'),

    formLogin: document.getElementById('formLogin'),

    loginCorreo: document.getElementById('loginCorreo'),

    loginClave: document.getElementById('loginClave'),

    btnAbrirLogin: document.getElementById('btnAbrirLogin'),

    btnCerrarSesion: document.getElementById('btnCerrarSesion'),

    estadoSesion: document.getElementById('estadoSesion'),



    mensajeSistema: document.getElementById('mensajeSistema'),

    etiquetaPestanaActiva: document.getElementById('etiquetaPestanaActiva'),

    contadorRegistros: document.getElementById('contadorRegistros'),

    estadoCarga: document.getElementById('estadoCarga'),



    tabsBar: document.querySelector('.tabs-bar'),

    btnMostrar: document.getElementById('btnMostrar'),

    btnExportarCsv: document.getElementById('btnExportarCsv'),



    formDinamico: document.getElementById('formDinamico'),

    idOriginalEdicion: document.getElementById('idOriginalEdicion'),

    tituloForm: document.getElementById('tituloForm'),

    indicadorModo: document.getElementById('indicadorModo'),

    btnGuardar: document.getElementById('btnGuardar'),

    btnCancelarEdicion: document.getElementById('btnCancelarEdicion'),

    datalistEventos: document.getElementById('datalistEventos'),



    cabeceraTablaDinamica: document.getElementById('cabeceraTablaDinamica'),

    cuerpoTablaDinamica: document.getElementById('cuerpoTablaDinamica')

  };



  function escaparTexto(valor) {

    const span = document.createElement('span');

    span.textContent = valor == null ? '' : String(valor);

    return span.innerHTML;

  }



  function mostrarMensaje(texto, tipo = 'info') {

    el.mensajeSistema.textContent = texto;

    el.mensajeSistema.className = `alert-box alert-${tipo}`;

  }



  function actualizarEstadoSesion(correo) {

    if (correo) {

      el.estadoSesion.textContent = `Operador: ${correo}`;

      el.btnCerrarSesion.classList.remove('oculto');

      el.panelLogin.classList.add('oculto');

    } else {

      el.estadoSesion.textContent = 'Sesión: No iniciada';

      el.btnCerrarSesion.classList.add('oculto');

      el.panelLogin.classList.remove('oculto');

    }

  }



  function alternarPanelLogin() {

    el.panelLogin.classList.toggle('oculto');

  }



  function mostrarCargando(activo, texto = 'Procesando...') {

    el.estadoCarga.textContent = activo ? texto : 'Listo';

    el.btnGuardar.disabled = activo;

    el.btnMostrar.disabled = activo;

  }



  function cambiarPestanaVisual(pestana) {

    el.etiquetaPestanaActiva.textContent = pestana;



    document.querySelectorAll('.tab-btn').forEach((btn) => {

      btn.classList.toggle('activa', btn.dataset.pestana === pestana);

    });



    document.querySelectorAll('.campos-pestana').forEach((bloque) => {

      bloque.classList.toggle('oculto', bloque.dataset.campos !== pestana);

    });



    limpiarFormulario(pestana);

    renderizarCabeceraTabla(pestana);

  }



  function renderizarCabeceraTabla(pestana) {

    const cols = (ESQUEMAS_UI[pestana] && ESQUEMAS_UI[pestana].columnas) || [];

    el.cabeceraTablaDinamica.innerHTML = `

      <tr>

        ${cols.map((c) => `<th>${escaparTexto(c)}</th>`).join('')}

        <th>Acciones</th>

      </tr>`;

  }



  function actualizarOpcionesEventos(listaEventos) {

    const ids = (Array.isArray(listaEventos) ? listaEventos : [])

      .map((ev) => String(ev.ID_Evento || '').trim())

      .filter(Boolean);



    el.datalistEventos.innerHTML = ids

      .map((id) => `<option value="${escaparTexto(id)}"></option>`)

      .join('');

  }



  function limpiarFormulario(pestana = 'Eventos') {

    el.formDinamico.reset();

    el.idOriginalEdicion.value = '';

    el.tituloForm.textContent = `Registrar en ${pestana}`;

    el.indicadorModo.textContent = 'Nuevo';

    el.btnGuardar.textContent = 'Guardar';

    el.btnCancelarEdicion.classList.add('oculto');

  }



  function setValorCampo(id, valor) {

    const campo = document.getElementById(id);

    if (!campo) return;

    if (campo.type === 'datetime-local') {

      const limpio = String(valor || '').trim();

      campo.value = limpio.includes(' ') ? limpio.replace(' ', 'T').slice(0, 16) : limpio.slice(0, 16);

    } else {

      campo.value = valor == null ? '' : String(valor);

    }

  }



  function cargarFormularioParaEditar(pestana, registro) {

    const esquema = ESQUEMAS_UI[pestana];

    const idReal = registro[esquema.idCampo] || '';



    el.idOriginalEdicion.value = idReal;

    el.tituloForm.textContent = `Editar en ${pestana} (${idReal})`;

    el.indicadorModo.textContent = 'Editando';

    el.btnGuardar.textContent = 'Actualizar';

    el.btnCancelarEdicion.classList.remove('oculto');



    if (pestana === 'Eventos') {

      setValorCampo('ev_ID_Evento', registro.ID_Evento);

      setValorCampo('ev_Categoria', registro.Categoria);

      setValorCampo('ev_Subtipo', registro.Subtipo);

      setValorCampo('ev_Fecha_Hora_Inicio', registro.Fecha_Hora_Inicio);

      setValorCampo('ev_Ubicacion_Geografica', registro.Ubicacion_Geografica);

      setValorCampo('ev_Nivel_Alerta', registro.Nivel_Alerta);

      setValorCampo('ev_Estado_Evento', registro.Estado_Evento);

    } else if (pestana === 'EDAN_Desastres') {

      setValorCampo('ed_ID_Reporte', registro.ID_Reporte);

      setValorCampo('ed_ID_Evento', registro.ID_Evento);

      setValorCampo('ed_Fecha_Corte', registro.Fecha_Corte);

      setValorCampo('ed_Fallecidos', registro.Fallecidos);

      setValorCampo('ed_Heridos', registro.Heridos);

      setValorCampo('ed_Desaparecidos', registro.Desaparecidos);

      setValorCampo('ed_Damnificados', registro.Damnificados);

      setValorCampo('ed_En_Albergues', registro.En_Albergues);

      setValorCampo('ed_Viviendas_Afectadas', registro.Viviendas_Afectadas);

      setValorCampo('ed_Viviendas_Destruidas', registro.Viviendas_Destruidas);

      setValorCampo('ed_Vias_Bloqueadas', registro.Vias_Bloqueadas);

      setValorCampo('ed_Agua', registro.Agua);

      setValorCampo('ed_Electricidad', registro.Electricidad);

      setValorCampo('ed_Comunicaciones', registro.Comunicaciones);

      setValorCampo('ed_Salud', registro.Salud);

      setValorCampo('ed_Necesidades_Prioritarias', registro.Necesidades_Prioritarias);

    } else if (pestana === 'Vigilancia_Pandemias') {

      setValorCampo('vp_ID_Corte', registro.ID_Corte);

      setValorCampo('vp_ID_Evento', registro.ID_Evento);

      setValorCampo('vp_Fecha_Reporte', registro.Fecha_Reporte);

      setValorCampo('vp_Zona_Sector', registro.Zona_Sector);

      setValorCampo('vp_Sospechosos', registro.Sospechosos);

      setValorCampo('vp_Confirmados_Nuevos', registro.Confirmados_Nuevos);

      setValorCampo('vp_Confirmados_Acumulados', registro.Confirmados_Acumulados);

      setValorCampo('vp_Activos', registro.Activos);

      setValorCampo('vp_Recuperados', registro.Recuperados);

      setValorCampo('vp_Fallecidos', registro.Fallecidos);

      setValorCampo('vp_Camas_Generales_Ocupadas', registro.Camas_Generales_Ocupadas);

      setValorCampo('vp_Camas_Generales_Totales', registro.Camas_Generales_Totales);

      setValorCampo('vp_Camas_UCI_Ocupadas', registro.Camas_UCI_Ocupadas);

      setValorCampo('vp_Camas_UCI_Totales', registro.Camas_UCI_Totales);

    } else if (pestana === 'Registro_Accidentes') {

      setValorCampo('ac_ID_Siniestro', registro.ID_Siniestro);

      setValorCampo('ac_ID_Evento', registro.ID_Evento);

      setValorCampo('ac_Hora_Llamada', registro.Hora_Llamada);

      setValorCampo('ac_Hora_Arribo_Sitio', registro.Hora_Arribo_Sitio);

      setValorCampo('ac_Triaje_Rojo', registro.Triaje_Rojo);

      setValorCampo('ac_Triaje_Amarillo', registro.Triaje_Amarillo);

      setValorCampo('ac_Triaje_Verde', registro.Triaje_Verde);

      setValorCampo('ac_Triaje_Negro', registro.Triaje_Negro);

      setValorCampo('ac_Vehiculos_Involucrados', registro.Vehiculos_Involucrados);

      setValorCampo('ac_Materiales_Peligrosos', registro.Materiales_Peligrosos);

      setValorCampo('ac_Hospitales_Destino', registro.Hospitales_Destino);

      setValorCampo('ac_Unidades_Desplegadas', registro.Unidades_Desplegadas);

    }

  }



  function renderizarTabla(pestana, datos) {

    const esquema = ESQUEMAS_UI[pestana];

    const lista = Array.isArray(datos) ? datos : [];

    const totalCols = esquema.columnas.length + 1;



    el.contadorRegistros.textContent = `• ${lista.length} registro(s) cargado(s)`;



    if (lista.length === 0) {

      el.cuerpoTablaDinamica.innerHTML = `

        <tr>

          <td colspan="${totalCols}" class="celda-vacia">No hay registros en ${escaparTexto(pestana)}.</td>

        </tr>`;

      return;

    }



    el.cuerpoTablaDinamica.innerHTML = lista.map((fila) => {

      const idClave = escaparTexto(fila[esquema.idCampo] || '');



      const celdas = esquema.columnas.map((col) => {

        const val = fila[col];

        if (col === 'Nivel_Alerta' && val) {

          const safeAlerta = escaparTexto(val);

          return `<td><span class="badge-alerta alerta-${safeAlerta}">${safeAlerta}</span></td>`;

        }

        const claseMono = col.startsWith('ID_') ? ' class="mono-text"' : '';

        return `<td${claseMono}>${escaparTexto(val)}</td>`;

      }).join('');



      return `

        <tr>

          ${celdas}

          <td>

            <div class="acciones-celda">

              <button type="button" class="btn btn-outline btn-sm" data-accion="editar" data-id="${idClave}">Editar</button>

              <button type="button" class="btn btn-danger btn-sm" data-accion="eliminar" data-id="${idClave}">Eliminar</button>

            </div>

          </td>

        </tr>`;

    }).join('');

  }



  return {

    ESQUEMAS_UI,

    el,

    mostrarMensaje,

    actualizarEstadoSesion,

    alternarPanelLogin,

    mostrarCargando,

    cambiarPestanaVisual,

    actualizarOpcionesEventos,

    limpiarFormulario,

    cargarFormularioParaEditar,

    renderizarTabla

  };

})();
