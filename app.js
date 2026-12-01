// ==========================================
// 1. UTILIDADES DE FECHA Y MEMORIA (localStorage)
// ==========================================
const STORAGE_PERFIL = 'appfit_perfil_v1';
const STORAGE_REGISTROS = 'appfit_registros_v1';
const STORAGE_CATALOGO_EXTRA = 'appfit_catalogo_extra_v1';

function obtenerFechaISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

// Fecha seleccionada actualmente (inicia en hoy)
let fechaActiva = new Date();
fechaActiva.setHours(12, 0, 0, 0);

// Estado global de la app
let perfilGuardado = {
  peso: '',
  estatura: '',
  edad: '',
  sexo: 'hombre',
  actividad: '1.55',
  objetivo: 'mantenimiento',
  textoObjetivo: 'Ve a Perfil para calcular tus calorías y macros.',
  metas: { calorias: 0, proteina: 0, carbs: 0, grasas: 0 }
};

let registrosPorFecha = {};
let catalogoExtra = [];
let alimentoSeleccionado = null;

// Catálogo base de alimentos (puedes agregar o modificar los que quieras)
const catalogoBase = [
  { id: 1, nombre: 'Pechuga de pollo asada (100 g)', cal: 165, prot: 31, carb: 0, grasa: 3.6 },
  { id: 2, nombre: 'Bistec de res a la plancha (100 g)', cal: 215, prot: 27, carb: 0, grasa: 11 },
  { id: 3, nombre: 'Huevo entero cocido/estrellado (1 pza)', cal: 72, prot: 6.3, carb: 0.4, grasa: 4.8 },
  { id: 4, nombre: 'Claras de huevo (100 ml / 3 claras)', cal: 52, prot: 11, carb: 0.7, grasa: 0.2 },
  { id: 5, nombre: 'Atún en agua drenado (1 lata)', cal: 110, prot: 24, carb: 0, grasa: 1 },
  { id: 6, nombre: 'Proteína Whey (1 scoop)', cal: 120, prot: 24, carb: 3, grasa: 1.5 },
  { id: 7, nombre: 'Yogurt griego sin azúcar (150 g)', cal: 95, prot: 15, carb: 6, grasa: 0.5 },
  { id: 8, nombre: 'Leche deslactosada light (250 ml)', cal: 95, prot: 8, carb: 12, grasa: 2 },
  { id: 9, nombre: 'Queso panela light (50 g)', cal: 90, prot: 10, carb: 1.5, grasa: 5 },
  { id: 10, nombre: 'Queso Oaxaca light (50 g)', cal: 115, prot: 12, carb: 1, grasa: 7 },
  { id: 11, nombre: 'Arroz blanco cocido (100 g)', cal: 130, prot: 2.7, carb: 28, grasa: 0.3 },
  { id: 12, nombre: 'Avena en hojuelas (50 g)', cal: 190, prot: 6.5, carb: 33, grasa: 3.5 },
  { id: 13, nombre: 'Tortilla de maíz (1 pieza)', cal: 55, prot: 1.4, carb: 11.5, grasa: 0.7 },
  { id: 14, nombre: 'Tostada horneada (1 pieza)', cal: 45, prot: 1, carb: 9.5, grasa: 0.4 },
  { id: 15, nombre: 'Pan integral (1 rebanada)', cal: 70, prot: 3.5, carb: 12, grasa: 1 },
  { id: 16, nombre: 'Frijoles de la olla (1 taza)', cal: 225, prot: 15, carb: 40, grasa: 1 },
  { id: 17, nombre: 'Papa cocida o al horno (150 g)', cal: 130, prot: 3, carb: 30, grasa: 0.2 },
  { id: 18, nombre: 'Plátano mediano (1 pieza)', cal: 105, prot: 1.3, carb: 27, grasa: 0.4 },
  { id: 19, nombre: 'Manzana mediana (1 pieza)', cal: 95, prot: 0.5, carb: 25, grasa: 0.3 },
  { id: 20, nombre: 'Aguacate (1/2 pieza / 75 g)', cal: 120, prot: 1.5, carb: 6, grasa: 11 },
  { id: 21, nombre: 'Crema de cacahuate (1 cda / 16 g)', cal: 95, prot: 4, carb: 3.5, grasa: 8 },
  { id: 22, nombre: 'Chilaquiles con pollo (1 plato)', cal: 490, prot: 32, carb: 48, grasa: 18 },
  { id: 23, nombre: 'Taco de carne asada (1 pieza)', cal: 180, prot: 14, carb: 13, grasa: 8 }
];

// Banco de comidas recomendadas para la pestaña Ideas
const bancoIdeas = [
  {
    nombre: 'Batido de proteína Whey con agua',
    desc: 'Rápido y casi pura proteína para cerrar tu meta sin pasarte de calorías.',
    cal: 120, prot: 24, carb: 3, grasa: 1.5, tipo: 'proteina'
  },
  {
    nombre: 'Atún en agua con 2 tostadas horneadas',
    desc: '1 lata drenada con limón, pico de gallo o salsa y 2 tostadas.',
    cal: 200, prot: 26, carb: 19, grasa: 2, tipo: 'proteina'
  },
  {
    nombre: 'Bowl de yogurt griego sin azúcar con manzana',
    desc: '200 g de yogurt griego sin azúcar con 1 manzana picada y canela.',
    cal: 220, prot: 21, carb: 33, grasa: 1, tipo: 'ligero'
  },
  {
    nombre: 'Omelette de 1 huevo + 4 claras con panela',
    desc: 'Alto en proteína y muy saciante para cena o desayuno ligero.',
    cal: 235, prot: 31, carb: 3, grasa: 10, tipo: 'proteina'
  },
  {
    nombre: '150 g de pechuga asada con ensalada verde',
    desc: 'Opción súper limpia si te falta bastante proteína pero pocas calorías.',
    cal: 265, prot: 46, carb: 4, grasa: 6, tipo: 'proteina'
  },
  {
    nombre: 'Queso panela light (100 g) con 2 tortillas de maíz',
    desc: 'Quesadillas ligeras prácticas para la noche.',
    cal: 290, prot: 23, carb: 26, grasa: 11, tipo: 'balanceado'
  },
  {
    nombre: 'Avena proteica (50 g avena + 1 scoop whey)',
    desc: 'Excelente combinación de proteína y carbohidratos antes o después de entrenar.',
    cal: 310, prot: 31, carb: 36, grasa: 5, tipo: 'balanceado'
  },
  {
    nombre: 'Sándwich doble de pollo o atún',
    desc: '2 rebanadas de pan integral con 120 g de pechuga o 1 lata de atún y verduras.',
    cal: 340, prot: 38, carb: 25, grasa: 6, tipo: 'balanceado'
  },
  {
    nombre: 'Plato fitness: 180 g de pollo + 150 g de arroz blanco',
    desc: 'Clásico de gimnasio: gran golpe de proteína y carbohidratos limpios.',
    cal: 495, prot: 60, carb: 42, grasa: 7, tipo: 'completo'
  },
  {
    nombre: 'Bistec a la plancha (180 g) + 150 g arroz + 1/4 aguacate',
    desc: 'Comida completa y contundente para recuperar energía y sumar macros.',
    cal: 640, prot: 53, carb: 45, grasa: 26, tipo: 'completo'
  },
  {
    nombre: 'Licuado de volumen (leche + avena + plátano + whey + crema de cacahuate)',
    desc: 'Ideal si estás en volumen y aún te faltan muchas calorías y carbs.',
    cal: 605, prot: 44, carb: 79, grasa: 15, tipo: 'volumen'
  },
  {
    nombre: 'Chilaquiles con pollo (porción moderada)',
    desc: 'Totopos horneados, salsa verde/roja, 120 g de pollo deshebrado y queso panela.',
    cal: 460, prot: 38, carb: 44, grasa: 14, tipo: 'completo'
  },
  {
    nombre: '1 plátano con 1 cucharada de crema de cacahuate',
    desc: 'Energía rápida si ya cubriste proteína y te faltan carbohidratos y grasas.',
    cal: 200, prot: 5, carb: 31, grasa: 8, tipo: 'carbs'
  },
  {
    nombre: '150 g de arroz blanco cocido',
    desc: 'Carbohidratos limpios si ya cumpliste tu proteína y solo te falta energía.',
    cal: 195, prot: 4, carb: 42, grasa: 0.5, tipo: 'carbs'
  }
];

function cargarDesdeMemoria() {
  try {
    const p = localStorage.getItem(STORAGE_PERFIL);
    if (p) perfilGuardado = JSON.parse(p);

    const r = localStorage.getItem(STORAGE_REGISTROS);
    if (r) registrosPorFecha = JSON.parse(r);

    const c = localStorage.getItem(STORAGE_CATALOGO_EXTRA);
    if (c) catalogoExtra = JSON.parse(c);
  } catch (err) {
    console.warn('No se pudo leer localStorage:', err);
  }
}

function guardarPerfil() {
  localStorage.setItem(STORAGE_PERFIL, JSON.stringify(perfilGuardado));
}

function guardarRegistros() {
  localStorage.setItem(STORAGE_REGISTROS, JSON.stringify(registrosPorFecha));
}

function guardarCatalogoExtra() {
  localStorage.setItem(STORAGE_CATALOGO_EXTRA, JSON.stringify(catalogoExtra));
}

function obtenerComidasDelDia() {
  const clave = obtenerFechaISO(fechaActiva);
  if (!registrosPorFecha[clave]) registrosPorFecha[clave] = [];
  return registrosPorFecha[clave];
}

function obtenerCatalogoCompleto() {
  return [...catalogoExtra, ...catalogoBase];
}

// ==========================================
// 2. NAVEGACIÓN ENTRE PESTAÑAS Y FECHAS
// ==========================================
const botonesMenu = document.querySelectorAll('.tab-btn');
const pantallas = document.querySelectorAll('.view');
const badgeSuperior = document.getElementById('header-badge');

botonesMenu.forEach((boton) => {
  boton.addEventListener('click', () => {
    botonesMenu.forEach((b) => b.classList.remove('active'));
    pantallas.forEach((p) => p.classList.remove('active'));

    boton.classList.add('active');
    const idPantalla = boton.dataset.view;
    document.getElementById(idPantalla).classList.add('active');
    badgeSuperior.textContent = boton.dataset.titulo;

    if (idPantalla === 'view-ideas') {
      actualizarIdeas();
    }
  });
});

function actualizarEtiquetaFecha() {
  const hoy = new Date();
  hoy.setHours(12, 0, 0, 0);
  const diffDias = Math.round((fechaActiva - hoy) / (1000 * 60 * 60 * 24));

  const label = document.getElementById('fecha-actual-label');
  if (diffDias === 0) {
    label.textContent = 'Hoy';
  } else if (diffDias === -1) {
    label.textContent = 'Ayer';
  } else if (diffDias === 1) {
    label.textContent = 'Mañana';
  } else {
    label.textContent = fechaActiva.toLocaleDateString('es-MX', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }
}

document.getElementById('btn-dia-anterior').addEventListener('click', () => {
  fechaActiva.setDate(fechaActiva.getDate() - 1);
  actualizarTodo();
});

document.getElementById('btn-dia-siguiente').addEventListener('click', () => {
  fechaActiva.setDate(fechaActiva.getDate() + 1);
  actualizarTodo();
});

// ==========================================
// 3. PERFIL Y CALCULADORA DE METAS
// ==========================================
function rellenarFormularioPerfil() {
  if (perfilGuardado.peso) document.getElementById('input-peso').value = perfilGuardado.peso;
  if (perfilGuardado.estatura) document.getElementById('input-estatura').value = perfilGuardado.estatura;
  if (perfilGuardado.edad) document.getElementById('input-edad').value = perfilGuardado.edad;
  document.getElementById('input-sexo').value = perfilGuardado.sexo || 'hombre';
  document.getElementById('input-actividad').value = perfilGuardado.actividad || '1.55';
  document.getElementById('input-objetivo').value = perfilGuardado.objetivo || 'mantenimiento';

  if (perfilGuardado.metas.calorias > 0) {
    document.getElementById('meta-manual-cal').value = perfilGuardado.metas.calorias;
    document.getElementById('meta-manual-prot').value = perfilGuardado.metas.proteina;
    document.getElementById('meta-manual-carb').value = perfilGuardado.metas.carbs;
    document.getElementById('meta-manual-grasa').value = perfilGuardado.metas.grasas;
  }
}

document.getElementById('perfil-form').addEventListener('submit', (evento) => {
  evento.preventDefault();

  const peso = parseFloat(document.getElementById('input-peso').value);
  const estatura = parseFloat(document.getElementById('input-estatura').value);
  const edad = parseInt(document.getElementById('input-edad').value, 10);
  const sexo = document.getElementById('input-sexo').value;
  const actividad = parseFloat(document.getElementById('input-actividad').value);
  const objetivo = document.getElementById('input-objetivo').value;

  let tmb = (10 * peso) + (6.25 * estatura) - (5 * edad);
  tmb = (sexo === 'hombre') ? tmb + 5 : tmb - 161;

  let calorias = tmb * actividad;
  let textoObjetivo = '';

  if (objetivo === 'deficit') {
    calorias = calorias * 0.82;
    textoObjetivo = 'Objetivo: Déficit calórico (-18%)';
  } else if (objetivo === 'volumen') {
    calorias = calorias * 1.12;
    textoObjetivo = 'Objetivo: Volumen (+12%)';
  } else {
    textoObjetivo = 'Objetivo: Mantenimiento';
  }

  calorias = Math.round(calorias);
  const proteina = Math.round(peso * 2);
  const grasas = Math.round(peso * 0.8);
  const carbs = Math.max(0, Math.round((calorias - (proteina * 4) - (grasas * 9)) / 4));

  perfilGuardado = {
    peso,
    estatura,
    edad,
    sexo,
    actividad: String(actividad),
    objetivo,
    textoObjetivo,
    metas: { calorias, proteina, carbs, grasas }
  };

  guardarPerfil();
  rellenarFormularioPerfil();
  actualizarTodo();

  document.getElementById('perfil-feedback').textContent =
    `✅ Guardado: ${calorias} kcal (${proteina}g P · ${carbs}g C · ${grasas}g G).`;
});

// Ajuste manual directo de metas
document.getElementById('manual-metas-form').addEventListener('submit', (evento) => {
  evento.preventDefault();

  const calorias = Math.round(parseFloat(document.getElementById('meta-manual-cal').value) || 0);
  const proteina = Math.round(parseFloat(document.getElementById('meta-manual-prot').value) || 0);
  const carbs = Math.round(parseFloat(document.getElementById('meta-manual-carb').value) || 0);
  const grasas = Math.round(parseFloat(document.getElementById('meta-manual-grasa').value) || 0);

  perfilGuardado.metas = { calorias, proteina, carbs, grasas };
  perfilGuardado.textoObjetivo = 'Objetivo: Metas personalizadas';

  guardarPerfil();
  actualizarTodo();

  document.getElementById('metas-manual-feedback').textContent =
    `✅ Metas manuales guardadas (${calorias} kcal).`;
});

// ==========================================
// 4. CATÁLOGO Y REGISTRO DE COMIDAS
// ==========================================
const buscador = document.getElementById('buscador-alimento');
const listaCatalogo = document.getElementById('lista-catalogo');
const cajaSeleccion = document.getElementById('caja-seleccion');
const inputPorciones = document.getElementById('input-porciones');
const previewMacros = document.getElementById('preview-macros');
const btnAgregarCatalogo = document.getElementById('btn-agregar-catalogo');
const registrarFeedback = document.getElementById('registrar-feedback');

function renderizarCatalogo(textoFiltro = '') {
  listaCatalogo.innerHTML = '';
  const filtroLimpio = textoFiltro.toLowerCase().trim();
  const todos = obtenerCatalogoCompleto();

  const filtrados = todos.filter((item) =>
    item.nombre.toLowerCase().includes(filtroLimpio)
  );

  if (filtrados.length === 0) {
    listaCatalogo.innerHTML = '<p class="empty-state">No se encontró ese alimento. Agrégalo en Entrada manual abajo.</p>';
    return;
  }

  filtrados.forEach((item) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'catalog-item';

    if (alimentoSeleccionado && alimentoSeleccionado.id === item.id) {
      boton.classList.add('selected');
    }

    boton.innerHTML = `
      <div>
        <strong>${escaparHTML(item.nombre)}</strong>
        <span>P: ${item.prot}g · C: ${item.carb}g · G: ${item.grasa}g</span>
      </div>
      <div class="catalog-cal">${item.cal} kcal</div>
    `;

    boton.addEventListener('click', () => {
      alimentoSeleccionado = item;
      document.getElementById('alimento-seleccionado-nombre').textContent = item.nombre;
      inputPorciones.value = 1;
      cajaSeleccion.classList.remove('hidden');
      actualizarPreviewCatalogo();
      renderizarCatalogo(buscador.value);
    });

    listaCatalogo.appendChild(boton);
  });
}

function actualizarPreviewCatalogo() {
  if (!alimentoSeleccionado) return;
  const porciones = parseFloat(inputPorciones.value) || 0;
  const cal = Math.round(alimentoSeleccionado.cal * porciones);
  const prot = Math.round(alimentoSeleccionado.prot * porciones);
  const carb = Math.round(alimentoSeleccionado.carb * porciones);
  previewMacros.textContent = `${cal} kcal · ${prot}g P · ${carb}g C`;
}

function registrarComida(comida) {
  const comidasDia = obtenerComidasDelDia();
  comidasDia.push(comida);
  guardarRegistros();
  actualizarTodo();
}

buscador.addEventListener('input', () => renderizarCatalogo(buscador.value));
inputPorciones.addEventListener('input', actualizarPreviewCatalogo);

btnAgregarCatalogo.addEventListener('click', () => {
  if (!alimentoSeleccionado) return;
  const porciones = parseFloat(inputPorciones.value);
  if (!porciones || porciones <= 0) return;

  registrarComida({
    nombre: porciones === 1 ? alimentoSeleccionado.nombre : `${alimentoSeleccionado.nombre} × ${porciones}`,
    cal: Math.round(alimentoSeleccionado.cal * porciones),
    prot: Math.round(alimentoSeleccionado.prot * porciones),
    carb: Math.round(alimentoSeleccionado.carb * porciones),
    grasa: Math.round(alimentoSeleccionado.grasa * porciones)
  });

  registrarFeedback.textContent = `✅ Agregado: ${alimentoSeleccionado.nombre} (×${porciones})`;
});

document.getElementById('manual-form').addEventListener('submit', (evento) => {
  evento.preventDefault();

  const nombre = document.getElementById('manual-nombre').value.trim();
  const cal = Math.round(parseFloat(document.getElementById('manual-cal').value) || 0);
  const prot = Math.round(parseFloat(document.getElementById('manual-prot').value) || 0);
  const carb = Math.round(parseFloat(document.getElementById('manual-carb').value) || 0);
  const grasa = Math.round(parseFloat(document.getElementById('manual-grasa').value) || 0);
  const guardarEnCatalogo = document.getElementById('manual-guardar-catalogo').checked;

  registrarComida({ nombre, cal, prot, carb, grasa });

  if (guardarEnCatalogo) {
    catalogoExtra.unshift({
      id: Date.now(),
      nombre,
      cal,
      prot,
      carb,
      grasa
    });
    guardarCatalogoExtra();
    renderizarCatalogo(buscador.value);
  }

  evento.target.reset();
  registrarFeedback.textContent = guardarEnCatalogo
    ? `✅ Agregado y guardado en tu catálogo: ${nombre}`
    : `✅ Agregado manualmente: ${nombre}`;
});

// ==========================================
// 5. CÁLCULO DE TOTALES Y PANTALLA "HOY"
// ==========================================
function calcularTotalesDelDia() {
  return obtenerComidasDelDia().reduce(
    (acc, comida) => {
      acc.cal += comida.cal;
      acc.prot += comida.prot;
      acc.carb += comida.carb;
      acc.grasa += comida.grasa;
      return acc;
    },
    { cal: 0, prot: 0, carb: 0, grasa: 0 }
  );
}

function actualizarBarra(idTexto, idBarra, consumido, meta, unidad) {
  document.getElementById(idTexto).textContent = `${consumido} / ${meta} ${unidad}`;
  const barra = document.getElementById(idBarra);
  const porcentaje = meta > 0 ? Math.min((consumido / meta) * 100, 100) : 0;
  barra.style.width = `${porcentaje}%`;

  if (meta > 0 && consumido > meta) {
    barra.classList.add('excedido');
  } else {
    barra.classList.remove('excedido');
  }
}

function actualizarPantallaHoy() {
  const metas = perfilGuardado.metas;
  const totales = calcularTotalesDelDia();

  document.getElementById('hoy-objetivo-texto').textContent = perfilGuardado.textoObjetivo;

  actualizarBarra('texto-cal', 'barra-cal', totales.cal, metas.calorias, 'kcal');
  actualizarBarra('texto-prot', 'barra-prot', totales.prot, metas.proteina, 'g');
  actualizarBarra('texto-carb', 'barra-carb', totales.carb, metas.carbs, 'g');
  actualizarBarra('texto-grasa', 'barra-grasa', totales.grasa, metas.grasas, 'g');

  const banner = document.getElementById('estado-calorias');
  banner.className = 'status-banner';

  if (metas.calorias === 0) {
    banner.textContent = 'Calcula tus metas en la pestaña Perfil para saber cuánto te falta.';
  } else {
    const restCal = metas.calorias - totales.cal;
    const restProt = metas.proteina - totales.prot;
    const restCarb = metas.carbs - totales.carb;

    if (restCal < 0) {
      banner.classList.add('excedido');
      banner.textContent = `⚠️ ¡Te pasaste por ${Math.abs(restCal)} kcal!`;
    } else if (restCal <= 80 && restProt <= 10) {
      banner.classList.add('ok');
      banner.textContent = `🎯 ¡Meta casi perfecta! Solo quedan ${restCal} kcal de margen.`;
    } else {
      const partes = [`Te faltan ${restCal} kcal`];
      if (restProt > 0) partes.push(`${restProt} g de proteína`);
      if (restCarb > 0) partes.push(`${restCarb} g de carbs`);
      banner.textContent = partes.join(' · ') + '.';
    }
  }

  // Renderizar comidas registradas
  const contenedorLista = document.getElementById('lista-comidas-hoy');
  const comidasDia = obtenerComidasDelDia();
  contenedorLista.innerHTML = '';

  if (comidasDia.length === 0) {
    contenedorLista.innerHTML = '<p class="empty-state">Aún no registras comidas este día.</p>';
    return;
  }

  comidasDia.forEach((comida, indice) => {
    const fila = document.createElement('div');
    fila.className = 'log-item';
    fila.innerHTML = `
      <div class="log-info">
        <strong>${escaparHTML(comida.nombre)}</strong>
        <span>${comida.cal} kcal · P: ${comida.prot}g · C: ${comida.carb}g · G: ${comida.grasa}g</span>
      </div>
      <button type="button" class="btn-delete" title="Eliminar">✕</button>
    `;

    fila.querySelector('.btn-delete').addEventListener('click', () => {
      comidasDia.splice(indice, 1);
      guardarRegistros();
      actualizarTodo();
    });

    contenedorLista.appendChild(fila);
  });
}

// ==========================================
// 6. MOTOR DE RECOMENDACIONES ("IDEAS")
// ==========================================
function actualizarIdeas() {
  const metas = perfilGuardado.metas;
  const totales = calcularTotalesDelDia();
  const resumen = document.getElementById('ideas-resumen');
  const contenedor = document.getElementById('lista-ideas');

  contenedor.innerHTML = '';
  resumen.className = 'status-banner';

  if (metas.calorias === 0) {
    resumen.textContent = 'Primero ve a Perfil y calcula tus metas para recibir recomendaciones.';
    return;
  }

  const restCal = metas.calorias - totales.cal;
  const restProt = Math.max(0, metas.proteina - totales.prot);
  const restCarb = Math.max(0, metas.carbs - totales.carb);

  // Caso 1: Ya se pasó de calorías
  if (restCal <= 0) {
    resumen.classList.add('excedido');
    resumen.textContent = restCal === 0
      ? '🎯 Ya llegaste justo a tu tope de calorías hoy.'
      : `⚠️ Ya te pasaste por ${Math.abs(restCal)} kcal. Si aún tienes hambre, elige opciones casi sin calorías:`;

    const opcionesCero = [
      { nombre: 'Agua mineral con limón y sal', desc: 'Quita la ansiedad por comer con 0 kcal.', cal: 0, prot: 0, carb: 0, grasa: 0, tag: '0 kcal' },
      { nombre: 'Pepino o jícama con limón y Tajín', desc: 'Mucho volumen para saciar sin disparar tus calorías.', cal: 45, prot: 1, carb: 10, grasa: 0, tag: 'Muy ligero' },
      { nombre: 'Gelatina sin azúcar (1 taza)', desc: 'Ideal si traes antojo de algo dulce en la noche.', cal: 15, prot: 2, carb: 1, grasa: 0, tag: 'Antojo dulce' }
    ];

    renderizarTarjetasIdeas(opcionesCero);
    return;
  }

  // Caso 2: Todavía le faltan calorías
  resumen.textContent = `Te quedan ${restCal} kcal disponibles (${restProt}g P y ${restCarb}g C pendientes).`;

  // Filtramos opciones que quepan en su margen (+70 kcal de tolerancia)
  let candidatas = bancoIdeas.filter((idea) => idea.cal <= restCal + 70);

  // Si le quedan muy pocas calorías (menos de 120), mostramos las más ligeras
  if (candidatas.length === 0) {
    candidatas = [...bancoIdeas].sort((a, b) => a.cal - b.cal).slice(0, 3);
  }

  // Puntuamos cada opción según lo que más necesite hoy
  const calificadas = candidatas.map((idea) => {
    let puntos = 0;
    let tag = 'Buena opción';

    // Si falta mucha proteína, premiamos opciones ricas en proteína
    if (restProt >= 25 && idea.prot >= 24) {
      puntos += 35;
      tag = 'Alta en proteína';
    }

    // Si ya casi cubrió proteína pero le faltan carbs
    if (restProt < 15 && restCarb >= 25 && idea.carb >= 25) {
      puntos += 35;
      tag = 'Energía (Carbs)';
    }

    // Si aún le faltan muchas calorías, premiamos comidas completas
    if (restCal >= 450 && idea.cal >= 320) {
      puntos += 25;
      if (tag === 'Buena opción') tag = 'Comida completa';
    }

    // Si le quedan pocas calorías, premiamos snacks que encajen sin pasarse
    if (restCal < 320 && idea.cal <= restCal) {
      puntos += 25;
      if (tag === 'Buena opción') tag = 'Encaja perfecto';
    }

    // Penalizamos levemente si se pasa del restante
    if (idea.cal > restCal) {
      puntos -= 15;
    }

    return { ...idea, puntos, tag };
  });

  calificadas.sort((a, b) => b.puntos - a.puntos);
  renderizarTarjetasIdeas(calificadas.slice(0, 4));
}

function renderizarTarjetasIdeas(lista) {
  const contenedor = document.getElementById('lista-ideas');
  const feedback = document.getElementById('ideas-feedback');

  lista.forEach((idea) => {
    const card = document.createElement('div');
    card.className = 'idea-card';
    card.innerHTML = `
      <div class="idea-top">
        <h3>${escaparHTML(idea.nombre)}</h3>
        <span class="idea-tag">${escaparHTML(idea.tag)}</span>
      </div>
      <p class="idea-desc">${escaparHTML(idea.desc)}</p>
      <div class="idea-macros">${idea.cal} kcal · P: ${idea.prot}g · C: ${idea.carb}g · G: ${idea.grasa}g</div>
      <button type="button" class="btn-quick-add">➕ Registrar esto</button>
    `;

    card.querySelector('.btn-quick-add').addEventListener('click', () => {
      registrarComida({
        nombre: idea.nombre,
        cal: idea.cal,
        prot: idea.prot,
        carb: idea.carb,
        grasa: idea.grasa
      });
      feedback.textContent = `✅ Registrado: ${idea.nombre}`;
      actualizarIdeas();
    });

    contenedor.appendChild(card);
  });
}

// ==========================================
// 7. ARRANQUE DE LA APP
// ==========================================
function actualizarTodo() {
  actualizarEtiquetaFecha();
  actualizarPantallaHoy();
  actualizarIdeas();
}

cargarDesdeMemoria();
rellenarFormularioPerfil();
renderizarCatalogo();
actualizarTodo();