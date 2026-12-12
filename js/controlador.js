/**

 * Capa Controladora: Gestiona pestañas, validación, CRUD, CSV y sesión.

 */

const Controlador = (() => {

  let pestanaActiva = 'Eventos';

  let registrosPorPestana = {

    Eventos: [],

    EDAN_Desastres: [],

    Vigilancia_Pandemias: [],

    Registro_Accidentes: []

  };

  const CLAVE_SESION = 'mvp_ong_sesion_multitab';



  function val(id) {

    const el = document.getElementById(id);

    return el ? el.value.trim() : '';

  }



  function num(id) {

    const n = Number(val(id));

    return Number.isFinite(n) && n >= 0 ? n : 0;

  }



  function fechaHoraStr(id) {

    const raw = val(id);

    return raw.includes('T') ? raw.replace('T', ' ') : raw;

  }



  function obtenerDatosPorPestana(pestana) {

    if (pestana === 'Eventos') {

      return {

        ID_Evento: val('ev_ID_Evento').toUpperCase(),

        Categoria: val('ev_Categoria'),

        Subtipo: val('ev_Subtipo'),

        Fecha_Hora_Inicio: fechaHoraStr('ev_Fecha_Hora_Inicio'),

        Ubicacion_Geografica: val('ev_Ubicacion_Geografica'),

        Nivel_Alerta: val('ev_Nivel_Alerta'),

        Estado_Evento: val('ev_Estado_Evento')

      };

    }



    if (pestana === 'EDAN_Desastres') {

      return {

        ID_Reporte: val('ed_ID_Reporte').toUpperCase(),

        ID_Evento: val('ed_ID_Evento').toUpperCase(),

        Fecha_Corte: fechaHoraStr('ed_Fecha_Corte'),

        Fallecidos: num('ed_Fallecidos'),

        Heridos: num('ed_Heridos'),

        Desaparecidos: num('ed_Desaparecidos'),

        Damnificados: num('ed_Damnificados'),

        En_Albergues: num('ed_En_Albergues'),

        Viviendas_Afectadas: num('ed_Viviendas_Afectadas'),

        Viviendas_Destruidas: num('ed_Viviendas_Destruidas'),

        Vias_Bloqueadas: val('ed_Vias_Bloqueadas'),

        Agua: val('ed_Agua'),

        Electricidad: val('ed_Electricidad'),

        Comunicaciones: val('ed_Comunicaciones'),

        Salud: val('ed_Salud'),

        Necesidades_Prioritarias: val('ed_Necesidades_Prioritarias')

      };

    }



    if (pestana === 'Vigilancia_Pandemias') {

      return {

        ID_Corte: val('vp_ID_Corte').toUpperCase(),

        ID_Evento: val('vp_ID_Evento').toUpperCase(),

        Fecha_Reporte: val('vp_Fecha_Reporte'),

        Zona_Sector: val('vp_Zona_Sector'),

        Sospechosos: num('vp_Sospechosos'),

        Confirmados_Nuevos: num('vp_Confirmados_Nuevos'),

        Confirmados_Acumulados: num('vp_Confirmados_Acumulados'),

        Activos: num('vp_Activos'),

        Recuperados: num('vp_Recuperados'),

        Fallecidos: num('vp_Fallecidos'),

        Camas_Generales_Ocupadas: num('vp_Camas_Generales_Ocupadas'),

        Camas_Generales_Totales: num('vp_Camas_Generales_Totales'),

        Camas_UCI_Ocupadas: num('vp_Camas_UCI_Ocupadas'),

        Camas_UCI_Totales: num('vp_Camas_UCI_Totales')

      };

    }



    return {

      ID_Siniestro: val('ac_ID_Siniestro').toUpperCase(),

      ID_Evento: val('ac_ID_Evento').toUpperCase(),

      Hora_Llamada: val('ac_Hora_Llamada'),

      Hora_Arribo_Sitio: val('ac_Hora_Arribo_Sitio'),

      Triaje_Rojo: num('ac_Triaje_Rojo'),

      Triaje_Amarillo: num('ac_Triaje_Amarillo'),

      Triaje_Verde: num('ac_Triaje_Verde'),

      Triaje_Negro: num('ac_Triaje_Negro'),

      Vehiculos_Involucrados: num('ac_Vehiculos_Involucrados'),

      Materiales_Peligrosos: val('ac_Materiales_Peligrosos'),

      Hospitales_Destino: val('ac_Hospitales_Destino'),

      Unidades_Desplegadas: val('ac_Unidades_Desplegadas')

    };

  }



  function validarDatos(pestana, datos) {

    if (pestana === 'Eventos') {

      if (!datos.ID_Evento || !datos.Categoria || !datos.Subtipo || !datos.Fecha_Hora_Inicio || !datos.Ubicacion_Geografica) {

        return 'Complete todos los campos obligatorios de Eventos.';

      }

    } else if (pestana === 'EDAN_Desastres') {

      if (!datos.ID_Reporte || !datos.ID_Evento || !datos.Fecha_Corte) {

        return 'ID_Reporte, ID_Evento y Fecha_Corte son obligatorios en EDAN_Desastres.';

      }

    } else if (pestana === 'Vigilancia_Pandemias') {

      if (!datos.ID_Corte || !datos.ID_Evento || !datos.Fecha_Reporte || !datos.Zona_Sector) {

        return 'ID_Corte, ID_Evento, Fecha_Reporte y Zona_Sector son obligatorios en Vigilancia_Pandemias.';

      }

    } else if (pestana === 'Registro_Accidentes') {

      if (!datos.ID_Siniestro || !datos.ID_Evento || !datos.Hora_Llamada || !datos.Hora_Arribo_Sitio) {

        return 'ID_Siniestro, ID_Evento, Hora_Llamada y Hora_Arribo_Sitio son obligatorios en Registro_Accidentes.';

      }

    }

    return null;

  }



  function verificarSesion() {

    const cred = ApiService.obtenerCredenciales();

    if (!cred.correo) {

      Vistas.mostrarMensaje('Inicie sesión con un correo de la lista blanca para operar.', 'error');

      Vistas.el.panelLogin.classList.remove('oculto');

      return false;

    }

    return true;

  }



  async function manejarLogin(e) {

    e.preventDefault();

    const correo = Vistas.el.loginCorreo.value.trim().toLowerCase();

    const clave = Vistas.el.loginClave.value.trim();



    if (!correo || !clave) {

      Vistas.mostrarMensaje('Ingrese correo y clave operativa.', 'error');

      return;

    }



    ApiService.configurarCredenciales(correo, clave);

    sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ correo, clave }));

    Vistas.actualizarEstadoSesion(correo);

    await cargarPestana(pestanaActiva);

  }



  function manejarCerrarSesion() {

    ApiService.limpiarCredenciales();

    sessionStorage.removeItem(CLAVE_SESION);

    registrosPorPestana = {

      Eventos: [],

      EDAN_Desastres: [],

      Vigilancia_Pandemias: [],

      Registro_Accidentes: []

    };

    Vistas.actualizarEstadoSesion('');

    Vistas.renderizarTabla(pestanaActiva, []);

    Vistas.mostrarMensaje('Sesión cerrada.', 'info');

  }



  async function seleccionarPestana(nuevaPestana) {

    pestanaActiva = nuevaPestana;

    Vistas.cambiarPestanaVisual(pestanaActiva);



    if (registrosPorPestana[pestanaActiva].length > 0) {

      Vistas.renderizarTabla(pestanaActiva, registrosPorPestana[pestanaActiva]);

    } else if (ApiService.obtenerCredenciales().correo) {

      await cargarPestana(pestanaActiva);

    } else {

      Vistas.renderizarTabla(pestanaActiva, []);

    }

  }



  async function cargarPestana(pestana) {

    if (!verificarSesion()) return;



    Vistas.mostrarCargando(true, `Cargando ${pestana}...`);

    try {

      const resp = await ApiService.listarRegistros(pestana);

      if (!resp.ok) {

        Vistas.mostrarMensaje(resp.mensaje || `Error al cargar ${pestana}.`, 'error');

        return;

      }



      registrosPorPestana[pestana] = resp.datos || [];

      if (pestana === 'Eventos') {

        Vistas.actualizarOpcionesEventos(registrosPorPestana.Eventos);

      }



      if (pestana === pestanaActiva) {

        Vistas.renderizarTabla(pestana, registrosPorPestana[pestana]);

      }

      Vistas.mostrarMensaje(`Pestaña ${pestana} sincronizada (${registrosPorPestana[pestana].length}).`, 'exito');

    } catch (err) {

      Vistas.mostrarMensaje(`Error de conexión en ${pestana}: ${err.message}`, 'error');

    } finally {

      Vistas.mostrarCargando(false);

    }

  }



  async function manejarGuardar(e) {

    e.preventDefault();

    if (!verificarSesion()) return;



    const datos = obtenerDatosPorPestana(pestanaActiva);

    const error = validarDatos(pestanaActiva, datos);

    if (error) {

      Vistas.mostrarMensaje(error, 'error');

      return;

    }



    const idOriginal = Vistas.el.idOriginalEdicion.value.trim();

    const esEdicion = Boolean(idOriginal);



    Vistas.mostrarCargando(true, esEdicion ? 'Actualizando...' : 'Guardando...');

    try {

      const resp = esEdicion

        ? await ApiService.actualizarRegistro(pestanaActiva, idOriginal, datos)

        : await ApiService.crearRegistro(pestanaActiva, datos);



      if (!resp.ok) {

        Vistas.mostrarMensaje(resp.mensaje || 'No se pudo guardar.', 'error');

        return;

      }



      Vistas.mostrarMensaje(resp.mensaje || 'Registro guardado.', 'exito');

      Vistas.limpiarFormulario(pestanaActiva);

      await cargarPestana(pestanaActiva);

    } catch (err) {

      Vistas.mostrarMensaje(`Error al guardar: ${err.message}`, 'error');

    } finally {

      Vistas.mostrarCargando(false);

    }

  }



  async function manejarAccionTabla(e) {

    const btn = e.target.closest('button[data-accion]');

    if (!btn) return;



    const accion = btn.dataset.accion;

    const id = btn.dataset.id;

    const esquema = Vistas.ESQUEMAS_UI[pestanaActiva];

    const lista = registrosPorPestana[pestanaActiva] || [];



    if (accion === 'editar') {

      const encontrado = lista.find((item) => String(item[esquema.idCampo]) === id);

      if (encontrado) {

        Vistas.cargarFormularioParaEditar(pestanaActiva, encontrado);

        Vistas.mostrarMensaje(`Editando ${id} en ${pestanaActiva}.`, 'info');

      }

      return;

    }



    if (accion === 'eliminar') {

      if (!verificarSesion()) return;

      if (!window.confirm(`¿Eliminar el registro ${id} de ${pestanaActiva}?`)) return;



      Vistas.mostrarCargando(true, 'Eliminando...');

      try {

        const resp = await ApiService.eliminarRegistro(pestanaActiva, id);

        if (!resp.ok) {

          Vistas.mostrarMensaje(resp.mensaje || 'No se pudo eliminar.', 'error');

          return;

        }

        Vistas.mostrarMensaje(resp.mensaje || `Registro ${id} eliminado.`, 'exito');

        await cargarPestana(pestanaActiva);

      } catch (err) {

        Vistas.mostrarMensaje(`Error al eliminar: ${err.message}`, 'error');

      } finally {

        Vistas.mostrarCargando(false);

      }

    }

  }



  function exportarCsvActual() {

    const lista = registrosPorPestana[pestanaActiva] || [];

    if (!lista.length) {

      Vistas.mostrarMensaje(`No hay datos cargados en ${pestanaActiva} para exportar.`, 'info');

      return;

    }



    const cols = Vistas.ESQUEMAS_UI[pestanaActiva].columnas;

    const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;

    const contenido = [

      cols.join(','),

      ...lista.map((fila) => cols.map((c) => esc(fila[c])).join(','))

    ].join('\n');



    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `respaldo_${pestanaActiva}_${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);



    Vistas.mostrarMensaje(`CSV exportado para ${pestanaActiva}.`, 'exito');

  }



  function inicializar() {

    Vistas.cambiarPestanaVisual(pestanaActiva);



    const guardada = sessionStorage.getItem(CLAVE_SESION);

    if (guardada) {

      try {

        const parsed = JSON.parse(guardada);

        if (parsed.correo && parsed.clave) {

          ApiService.configurarCredenciales(parsed.correo, parsed.clave);

          Vistas.el.loginCorreo.value = parsed.correo;

          Vistas.actualizarEstadoSesion(parsed.correo);

        }

      } catch (_) {

        sessionStorage.removeItem(CLAVE_SESION);

      }

    }



    Vistas.el.btnAbrirLogin.addEventListener('click', Vistas.alternarPanelLogin);

    Vistas.el.formLogin.addEventListener('submit', manejarLogin);

    Vistas.el.btnCerrarSesion.addEventListener('click', manejarCerrarSesion);

    Vistas.el.tabsBar.addEventListener('click', (e) => {

      const btn = e.target.closest('button[data-pestana]');

      if (btn) seleccionarPestana(btn.dataset.pestana);

    });

    Vistas.el.formDinamico.addEventListener('submit', manejarGuardar);

    Vistas.el.btnCancelarEdicion.addEventListener('click', () => Vistas.limpiarFormulario(pestanaActiva));

    Vistas.el.btnMostrar.addEventListener('click', () => cargarPestana(pestanaActiva));

    Vistas.el.btnExportarCsv.addEventListener('click', exportarCsvActual);

    Vistas.el.cuerpoTablaDinamica.addEventListener('click', manejarAccionTabla);

  }



  document.addEventListener('DOMContentLoaded', inicializar);

  return { inicializar };

})();
