/**

 * Capa API: Peticiones fetch parametrizadas por pestaña hacia Google Apps Script.

 */

const ApiService = (() => {

  const URL_WEB_APP = 'https://script.google.com/macros/s/AKfycbxlhSSSWdyaVpbUSoXR4me89q2VlNNaVwiN2msNjQ5Yj9nNnOWgLlLt5abnGR4kCiUZ/exec';



  let sesionActual = {

    correo: '',

    clave: ''

  };



  function configurarCredenciales(correo, clave) {

    sesionActual = {

      correo: String(correo || '').trim().toLowerCase(),

      clave: String(clave || '').trim()

    };

  }



  function limpiarCredenciales() {

    sesionActual = { correo: '', clave: '' };

  }



  function obtenerCredenciales() {

    return { ...sesionActual };

  }



  async function listarRegistros(hoja = 'Eventos') {

    const params = new URLSearchParams({

      accion: 'listar',

      hoja,

      correo: sesionActual.correo,

      clave: sesionActual.clave

    });



    const res = await fetch(`${URL_WEB_APP}?${params.toString()}`, {

      method: 'GET'

    });



    if (!res.ok) {

      throw new Error(`Error de red al listar ${hoja} (HTTP ${res.status})`);

    }

    return await res.json();

  }



  async function enviarPost(accion, hoja, payloadExtra) {
  const cuerpo = {
    accion,
    hoja,
    correo: sesionActual.correo,
    clave: sesionActual.clave,
    ...payloadExtra
  };

  const formData = new URLSearchParams();
  for (const key in cuerpo) {
    const valor = typeof cuerpo[key] === 'object' ? JSON.stringify(cuerpo[key]) : cuerpo[key];
    formData.append(key, valor);
  }

  await fetch(URL_WEB_APP, {
    method: 'POST',
    mode: 'no-cors',
    body: formData
  });
  

  return { ok: true, mensaje: 'Enviado (sin confirmación del servidor)' };
}


  async function crearRegistro(hoja, datos) {

    return await enviarPost('crear', hoja, { datos });

  }



  async function actualizarRegistro(hoja, id, datos) {

    return await enviarPost('editar', hoja, { id, datos });

  }



  async function eliminarRegistro(hoja, id) {

    return await enviarPost('eliminar', hoja, { id });

  }



  return {

    configurarCredenciales,

    limpiarCredenciales,

    obtenerCredenciales,

    listarRegistros,

    crearRegistro,

    actualizarRegistro,

    eliminarRegistro

  };

})();
