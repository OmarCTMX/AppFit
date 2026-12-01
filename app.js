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

function redondear1(valor) {
  return Math.round(valor * 10) / 10;
}

let fechaActiva = new Date();
fechaActiva.setHours(12, 0, 0, 0);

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
let buscandoEnWeb = false;

// ==========================================
// CATÁLOGO FIJO EN CÓDIGO (puedes editar o agregar aquí cuando quieras)
// ==========================================
const catalogoBase = [
  {
    id: 1,
    nombre: 'Pollo a la plancha (pechuga)',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'kg'],
    cal: 165, prot: 31, carb: 0, grasa: 3.6
  },
  {
    id: 2,
    nombre: 'Claras de huevo',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 100,
    unidades: ['g', 'mg', 'ml', 'L', 'kg'],
    cal: 52, prot: 11, carb: 0.7, grasa: 0.2
  },
  {
    id: 3,
    nombre: 'Huevos enteros',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 2,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 50,
    unidades: ['unidad', 'g', 'mg'],
    cal: 72, prot: 6.3, carb: 0.4, grasa: 4.8
  },
  {
    id: 4,
    nombre: 'Bistec de res a la plancha',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'kg'],
    cal: 215, prot: 27, carb: 0, grasa: 11
  },
  {
    id: 5,
    nombre: 'Atún en agua drenado',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 100,
    unidades: ['g', 'mg', 'kg'],
    cal: 110, prot: 24, carb: 0, grasa: 1
  },
  {
    id: 6,
    nombre: 'Proteína Whey',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 1,
    etiquetaSingular: 'scoop',
    etiquetaPlural: 'scoops',
    gramosPorUnidad: 30,
    unidades: ['unidad', 'g', 'mg'],
    cal: 120, prot: 24, carb: 3, grasa: 1.5
  },
  {
    id: 7,
    nombre: 'Yogurt griego sin azúcar',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'ml', 'L', 'kg'],
    cal: 63, prot: 10, carb: 4, grasa: 0.3
  },
  {
    id: 8,
    nombre: 'Leche deslactosada light',
    baseTipo: '100ml',
    unidadDefault: 'ml',
    cantidadDefault: 250,
    unidades: ['ml', 'L', 'g', 'mg'],
    cal: 38, prot: 3.2, carb: 4.8, grasa: 0.8
  },
  {
    id: 9,
    nombre: 'Queso panela light',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 50,
    unidades: ['g', 'mg', 'kg'],
    cal: 180, prot: 20, carb: 3, grasa: 10
  },
  {
    id: 10,
    nombre: 'Queso Oaxaca light',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 50,
    unidades: ['g', 'mg', 'kg'],
    cal: 230, prot: 24, carb: 2, grasa: 14
  },
  {
    id: 11,
    nombre: 'Arroz blanco cocido',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'kg'],
    cal: 130, prot: 2.7, carb: 28, grasa: 0.3
  },
  {
    id: 12,
    nombre: 'Avena en hojuelas (cruda)',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 50,
    unidades: ['g', 'mg', 'kg'],
    cal: 380, prot: 13, carb: 66, grasa: 7
  },
  {
    id: 13,
    nombre: 'Tortilla de maíz',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 2,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 30,
    unidades: ['unidad', 'g', 'mg'],
    cal: 55, prot: 1.4, carb: 11.5, grasa: 0.7
  },
  {
    id: 14,
    nombre: 'Tostada horneada',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 2,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 12,
    unidades: ['unidad', 'g', 'mg'],
    cal: 45, prot: 1, carb: 9.5, grasa: 0.4
  },
  {
    id: 15,
    nombre: 'Pan integral',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 2,
    etiquetaSingular: 'rebanada',
    etiquetaPlural: 'rebanadas',
    gramosPorUnidad: 28,
    unidades: ['unidad', 'g', 'mg'],
    cal: 70, prot: 3.5, carb: 12, grasa: 1
  },
  {
    id: 16,
    nombre: 'Frijoles de la olla',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'kg'],
    cal: 125, prot: 8.3, carb: 22, grasa: 0.6
  },
  {
    id: 17,
    nombre: 'Papa cocida o al horno',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 150,
    unidades: ['g', 'mg', 'kg'],
    cal: 87, prot: 2, carb: 20, grasa: 0.1
  },
  {
    id: 18,
    nombre: 'Plátano',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 1,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 118,
    unidades: ['unidad', 'g', 'mg'],
    cal: 105, prot: 1.3, carb: 27, grasa: 0.4
  },
  {
    id: 19,
    nombre: 'Manzana',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 1,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 180,
    unidades: ['unidad', 'g', 'mg'],
    cal: 95, prot: 0.5, carb: 25, grasa: 0.3
  },
  {
    id: 20,
    nombre: 'Aguacate',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 75,
    unidades: ['g', 'mg', 'kg'],
    cal: 160, prot: 2, carb: 8.5, grasa: 14.7
  },
  {
    id: 21,
    nombre: 'Crema de cacahuate',
    baseTipo: '100g',
    unidadDefault: 'g',
    cantidadDefault: 16,
    unidades: ['g', 'mg', 'kg'],
    cal: 594, prot: 25, carb: 22, grasa: 50
  },
  {
    id: 22,
    nombre: 'Chilaquiles con pollo',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 1,
    etiquetaSingular: 'plato',
    etiquetaPlural: 'platos',
    gramosPorUnidad: 300,
    unidades: ['unidad', 'g', 'mg'],
    cal: 490, prot: 32, carb: 48, grasa: 18
  },
  {
    id: 23,
    nombre: 'Taco de carne asada',
    baseTipo: 'unidad',
    unidadDefault: 'unidad',
    cantidadDefault: 2,
    etiquetaSingular: 'pieza',
    etiquetaPlural: 'piezas',
    gramosPorUnidad: 80,
    unidades: ['unidad', 'g', 'mg'],
    cal: 180, prot: 14, carb: 13, grasa: 8
  }
];

const etiquetasUnidadSelect = {
  g: 'Gramos (g)',
  mg: 'Miligramos (mg)',
  kg: 'Kilogramos (kg)',
  ml: 'Mililitros (ml)',
  L: 'Litros (L)'
};

const bancoIdeas = [
  {
    nombre: 'Batido de proteína Whey con agua',
    desc: 'Rápido y casi pura proteína para cerrar tu meta sin pasarte de calorías.',
    cal: 120, prot: 24, carb: 3, grasa: 1.5, tipo: 'proteina'
  },
  {
    nombre: 'Atún en agua con 2 tostadas horneadas',
    desc: '100 g drenados con limón, pico de gallo o salsa y 2 tostadas.',
    cal: 200, prot: 26, carb: 19, grasa: 2, tipo: 'proteina'
  },
  {
    nombre: 'Bowl de yogurt griego sin azúcar con manzana',
    desc: '200 g de yogurt griego sin azúcar con 1 manzana picada y canela.',
    cal: 220, prot: 21, carb: 33, grasa: 1, tipo: 'ligero'
  },
  {
    nombre: 'Omelette de 1 huevo entero + 150 g de claras con panela',
    desc: 'Alto en proteína y muy saciante para cena o desayuno ligero.',
    cal: 240, prot: 33, carb: 3, grasa: 10, tipo: 'proteina'
  },
  {
    nombre: '150 g de pollo a la plancha con ensalada verde',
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
    nombre: 'Sándwich doble de pollo a la plancha o atún',
    desc: '2 rebanadas de pan integral con 120 g de pollo o 100 g de atún y verduras.',
    cal: 340, prot: 38, carb: 25, grasa: 6, tipo: 'balanceado'
  },
  {
    nombre: 'Plato fitness: 180 g de pollo a la plancha + 150 g de arroz',
    desc: 'Clásico de gimnasio: gran golpe de proteína y carbohidratos limpios.',
    cal: 495, prot: 60, carb: 42, grasa: 7, tipo: 'completo'
  },
  {
    nombre: 'Bistec a la plancha (180 g) + 150 g arroz + 50 g aguacate',
    desc: 'Comida completa y contundente para recuperar energía y sumar macros.',
    cal: 660, prot: 54, carb: 46, grasa: 27, tipo: 'completo'
  },
  {
    nombre: 'Licuado de volumen (leche + avena + plátano + whey + crema de cacahuate)',
    desc: 'Ideal si estás en volumen y aún te faltan muchas calorías y carbs.',
    cal: 605, prot: 44, carb: 79, grasa: 15, tipo: 'volumen'
  },
  {
    nombre: 'Chilaquiles con pollo (porción moderada)',
    desc: 'Totopos horneados, salsa verde/roja, 120 g de pollo y queso panela.',
    cal: 460, prot: 38, carb: 44, grasa: 14, tipo: 'completo'
  },
  {
    nombre: '1 plátano con 16 g de crema de cacahuate',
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
// 4. CATÁLOGO, CONVERSIÓN DE UNIDADES Y REGISTRO
// ==========================================
const buscador = document.getElementById('buscador-alimento');
const listaCatalogo = document.getElementById('lista-catalogo');
const accionesBusqueda = document.getElementById('acciones-busqueda');
const panelWeb = document.getElementById('panel-web');
const webPanelTitulo = document.getElementById('web-panel-titulo');
const webStatus = document.getElementById('web-status');
const listaWeb = document.getElementById('lista-web');
const cajaSeleccion = document.getElementById('caja-seleccion');
const inputCantidad = document.getElementById('input-cantidad');
const selectUnidad = document.getElementById('input-unidad');
const previewMacros = document.getElementById('preview-macros');
const btnAgregarCatalogo = document.getElementById('btn-agregar-catalogo');
const registrarFeedback = document.getElementById('registrar-feedback');

document.getElementById('btn-cerrar-web').addEventListener('click', () => {
  panelWeb.classList.add('hidden');
});

function irAEntradaManual(nombrePrellenado = '') {
  const inputNombre = document.getElementById('manual-nombre');
  if (nombrePrellenado) {
    inputNombre.value = nombrePrellenado;
  }
  document.getElementById('card-manual').scrollIntoView({ behavior: 'smooth' });
  inputNombre.focus();
}

function obtenerEtiquetaReferencia(item) {
  const tipo = item.baseTipo || 'unidad';
  if (tipo === '100g') return 'Por 100 g';
  if (tipo === '100ml') return 'Por 100 ml';
  const sing = item.etiquetaSingular || 'porción';
  return `Por 1 ${sing}`;
}

function calcularFactor(item, cantidad, unidad) {
  if (!cantidad || cantidad <= 0) return 0;
  const tipo = item.baseTipo || 'unidad';

  if (tipo === '100g' || tipo === '100ml') {
    if (unidad === 'g' || unidad === 'ml') return cantidad / 100;
    if (unidad === 'mg') return (cantidad / 1000) / 100;
    if (unidad === 'kg' || unidad === 'L') return (cantidad * 1000) / 100;
    return 0;
  }

  if (unidad === 'unidad') return cantidad;
  const gramosBase = item.gramosPorUnidad || 100;
  if (unidad === 'g' || unidad === 'ml') return cantidad / gramosBase;
  if (unidad === 'mg') return (cantidad / 1000) / gramosBase;
  if (unidad === 'kg' || unidad === 'L') return (cantidad * 1000) / gramosBase;
  return 0;
}

function cargarUnidadesParaAlimento(item) {
  selectUnidad.innerHTML = '';
  const unidades = item.unidades || ['unidad'];

  unidades.forEach((u) => {
    const option = document.createElement('option');
    option.value = u;
    if (u === 'unidad') {
      const plural = item.etiquetaPlural || 'porciones';
      option.textContent = plural.charAt(0).toUpperCase() + plural.slice(1);
    } else {
      option.textContent = etiquetasUnidadSelect[u] || u;
    }
    selectUnidad.appendChild(option);
  });

  selectUnidad.value = item.unidadDefault || unidades[0];
  inputCantidad.value = item.cantidadDefault || (selectUnidad.value === 'unidad' ? 1 : 100);
}

function formatearTextoCantidad(item, cantidad, unidad) {
  if (unidad === 'unidad') {
    const sing = item.etiquetaSingular || 'porción';
    const plur = item.etiquetaPlural || 'porciones';
    return `${cantidad} ${cantidad === 1 ? sing : plur}`;
  }
  return `${cantidad} ${unidad}`;
}

function seleccionarAlimento(item) {
  alimentoSeleccionado = item;
  document.getElementById('alimento-seleccionado-nombre').textContent = item.nombre;
  cargarUnidadesParaAlimento(item);
  cajaSeleccion.classList.remove('hidden');
  actualizarPreviewCatalogo();
  renderizarCatalogo(buscador.value);
}

function renderizarAccionesBusqueda(terminoOriginal, encontrados) {
  const limpio = terminoOriginal.trim();

  if (limpio.length < 2) {
    accionesBusqueda.classList.add('hidden');
    accionesBusqueda.innerHTML = '';
    return;
  }

  accionesBusqueda.classList.remove('hidden');

  if (encontrados === 0) {
    accionesBusqueda.innerHTML = `
      <p>No encontré <strong>"${escaparHTML(limpio)}"</strong> en tu catálogo. ¿Qué quieres hacer?</p>
      <div class="search-prompt-actions">
        <button type="button" class="btn-web" id="btn-disparar-web">🌐 Buscar en internet</button>
        <button type="button" class="btn-outline" id="btn-ir-manual">✏️ Agregar manual</button>
      </div>
    `;
  } else {
    accionesBusqueda.innerHTML = `
      <p>¿No es el alimento o marca que buscas?</p>
      <div class="search-prompt-actions">
        <button type="button" class="btn-web" id="btn-disparar-web">🌐 Buscar "${escaparHTML(limpio)}"</button>
        <button type="button" class="btn-outline" id="btn-ir-manual">✏️ Agregar manual</button>
      </div>
    `;
  }

  document.getElementById('btn-disparar-web').addEventListener('click', () => {
    buscarEnInternet(limpio);
  });

  document.getElementById('btn-ir-manual').addEventListener('click', () => {
    irAEntradaManual(limpio);
  });
}

function renderizarCatalogo(textoFiltro = '') {
  listaCatalogo.innerHTML = '';
  const filtroLimpio = textoFiltro.toLowerCase().trim();
  const todos = obtenerCatalogoCompleto();

  const filtrados = todos.filter((item) =>
    item.nombre.toLowerCase().includes(filtroLimpio)
  );

  filtrados.forEach((item) => {
    const esGuardado = Boolean(item.esPersonalizado);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'catalog-item';

    if (alimentoSeleccionado && alimentoSeleccionado.id === item.id) {
      boton.classList.add('selected');
    }

    const refTexto = obtenerEtiquetaReferencia(item);

    boton.innerHTML = `
      <div>
        <strong>${escaparHTML(item.nombre)}</strong>
        <span>${refTexto} · P: ${item.prot}g · C: ${item.carb}g · G: ${item.grasa}g</span>
      </div>
      <div class="catalog-item-right">
        <div class="catalog-cal">${item.cal} kcal</div>
        ${esGuardado ? '<span class="btn-remove-catalog" title="Quitar del catálogo">✕</span>' : ''}
      </div>
    `;

    boton.addEventListener('click', (e) => {
      // Si tocó la X roja de un alimento guardado, lo quitamos del catálogo
      if (e.target.classList.contains('btn-remove-catalog')) {
        e.stopPropagation();
        catalogoExtra = catalogoExtra.filter((x) => x.id !== item.id);
        guardarCatalogoExtra();
        if (alimentoSeleccionado && alimentoSeleccionado.id === item.id) {
          alimentoSeleccionado = null;
          cajaSeleccion.classList.add('hidden');
        }
        renderizarCatalogo(buscador.value);
        return;
      }

      seleccionarAlimento(item);
    });

    listaCatalogo.appendChild(boton);
  });

  renderizarAccionesBusqueda(textoFiltro, filtrados.length);
}

// ==========================================
// 5. BÚSQUEDA EN INTERNET (OPEN FOOD FACTS)
// ==========================================
function esProductoLiquido(nombre, cantidadTexto) {
  const texto = `${nombre} ${cantidadTexto || ''}`.toLowerCase();
  return /\b(\d+\s*(ml|l|cl))\b/.test(texto) ||
    /(leche|jugo|refresco|bebida|agua|licuado|yogurt bebible|suero|café|té)/i.test(texto);
}

function normalizarProductoWeb(producto) {
  const nombreBase = (producto.product_name_es || producto.product_name || '').trim();
  const n = producto.nutriments || {};
  if (!nombreBase) return null;

  // Extraemos calorías por 100g/100ml (con respaldo de kJ a kcal si falta)
  let cal = null;
  if (n['energy-kcal_100g'] !== undefined && n['energy-kcal_100g'] !== '') {
    cal = parseFloat(n['energy-kcal_100g']);
  } else if (n['energy-kj_100g'] !== undefined && n['energy-kj_100g'] !== '') {
    cal = parseFloat(n['energy-kj_100g']) / 4.184;
  } else if (n['energy_100g'] !== undefined && n['energy_100g'] !== '') {
    const raw = parseFloat(n['energy_100g']);
    cal = n['energy_unit'] === 'kcal' ? raw : raw / 4.184;
  }

  if (cal === null || Number.isNaN(cal)) return null;

  const prot = parseFloat(n['proteins_100g']);
  const carb = parseFloat(n['carbohydrates_100g']);
  const grasa = parseFloat(n['fat_100g']);

  // Descartamos entradas sin macros útiles
  if (Number.isNaN(prot) && Number.isNaN(carb) && Number.isNaN(grasa)) return null;

  const marca = (producto.brands || '').split(',')[0].trim();
  const nombreCompleto = marca && !nombreBase.toLowerCase().includes(marca.toLowerCase())
    ? `${nombreBase} (${marca})`
    : nombreBase;

  const liquido = esProductoLiquido(nombreCompleto, producto.quantity);

  return {
    offCode: producto.code || '',
    nombre: nombreCompleto,
    baseTipo: liquido ? '100ml' : '100g',
    unidadDefault: liquido ? 'ml' : 'g',
    cantidadDefault: liquido ? 250 : 100,
    unidades: liquido ? ['ml', 'L', 'g', 'mg'] : ['g', 'mg', 'kg', 'ml', 'L'],
    cal: Math.round(cal),
    prot: Number.isNaN(prot) ? 0 : redondear1(prot),
    carb: Number.isNaN(carb) ? 0 : redondear1(carb),
    grasa: Number.isNaN(grasa) ? 0 : redondear1(grasa),
    esPersonalizado: true
  };
}

async function consultarOpenFoodFacts(termino) {
  const esCodigoBarras = /^\d{8,14}$/.test(termino);
  const campos = 'code,product_name,product_name_es,brands,nutriments,quantity';

  if (esCodigoBarras) {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(termino)}.json?fields=${campos}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Error de red');
    const data = await resp.json();
    if (data.status === 1 && data.product) {
      const normalizado = normalizarProductoWeb(data.product);
      return normalizado ? [normalizado] : [];
    }
    return [];
  }

  // 1. Primero buscamos en el catálogo de México
  const urlMx = `https://mx.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(termino)}&search_simple=1&action=process&json=1&page_size=12&fields=${campos}`;
  const respMx = await fetch(urlMx);
  if (!respMx.ok) throw new Error('Error de red');
  const dataMx = await respMx.json();

  let productos = (dataMx.products || [])
    .map(normalizarProductoWeb)
    .filter(Boolean);

  // 2. Si en México hubo menos de 3 resultados útiles, ampliamos al catálogo mundial
  if (productos.length < 3) {
    const urlWorld = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(termino)}&search_simple=1&action=process&json=1&page_size=12&fields=${campos}`;
    const respWorld = await fetch(urlWorld);
    if (respWorld.ok) {
      const dataWorld = await respWorld.json();
      const extras = (dataWorld.products || [])
        .map(normalizarProductoWeb)
        .filter(Boolean);

      const vistos = new Set(productos.map((p) => p.nombre.toLowerCase()));
      extras.forEach((p) => {
        if (!vistos.has(p.nombre.toLowerCase())) {
          vistos.add(p.nombre.toLowerCase());
          productos.push(p);
        }
      });
    }
  }

  return productos.slice(0, 8);
}

async function buscarEnInternet(termino) {
  if (buscandoEnWeb) return;
  buscandoEnWeb = true;

  const btnWeb = document.getElementById('btn-disparar-web');
  if (btnWeb) btnWeb.disabled = true;

  panelWeb.classList.remove('hidden');
  webPanelTitulo.textContent = `Resultados para "${termino}"`;
  webStatus.textContent = 'Buscando en Open Food Facts...';
  listaWeb.innerHTML = '';

  try {
    const resultados = await consultarOpenFoodFacts(termino);

    if (resultados.length === 0) {
      webStatus.textContent = `No se encontraron macros completos para "${termino}". Prueba con otro nombre más general o agrégalo manualmente.`;
      listaWeb.innerHTML = `
        <button type="button" class="btn-outline" id="btn-fallback-manual">✏️ Agregar "${escaparHTML(termino)}" manualmente</button>
      `;
      document.getElementById('btn-fallback-manual').addEventListener('click', () => {
        irAEntradaManual(termino);
      });
      return;
    }

    webStatus.textContent = 'Valores por cada 100 g / 100 ml (fuente: Open Food Facts). Toca uno para guardarlo en tu catálogo y usarlo:';

    resultados.forEach((prod) => {
      const refTexto = prod.baseTipo === '100ml' ? 'Por 100 ml' : 'Por 100 g';
      const tarjeta = document.createElement('div');
      tarjeta.className = 'web-item';
      tarjeta.innerHTML = `
        <div class="web-item-top">
          <strong>${escaparHTML(prod.nombre)}</strong>
          <span class="catalog-cal">${prod.cal} kcal</span>
        </div>
        <div class="web-item-meta">${refTexto} · P: ${prod.prot}g · C: ${prod.carb}g · G: ${prod.grasa}g</div>
        <button type="button" class="btn-save-web">💾 Guardar en mi catálogo y usar</button>
      `;

      tarjeta.querySelector('.btn-save-web').addEventListener('click', () => {
        // Evitamos duplicar si ya existía en catalogoExtra
        let existente = catalogoExtra.find(
          (x) => (prod.offCode && x.offCode === prod.offCode) || x.nombre.toLowerCase() === prod.nombre.toLowerCase()
        );

        if (!existente) {
          existente = { ...prod, id: Date.now() };
          catalogoExtra.unshift(existente);
          guardarCatalogoExtra();
        }

        panelWeb.classList.add('hidden');
        buscador.value = '';
        seleccionarAlimento(existente);
        registrarFeedback.textContent = `✅ Guardado en tu catálogo: ${existente.nombre}. Ahora elige la cantidad y agrégalo.`;
        cajaSeleccion.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      listaWeb.appendChild(tarjeta);
    });
  } catch (err) {
    webStatus.textContent = 'No se pudo consultar internet (revisa tu conexión o intenta en unos segundos). También puedes agregarlo manualmente.';
    listaWeb.innerHTML = `
      <button type="button" class="btn-outline" id="btn-error-manual">✏️ Agregar "${escaparHTML(termino)}" manualmente</button>
    `;
    document.getElementById('btn-error-manual').addEventListener('click', () => {
      irAEntradaManual(termino);
    });
  } finally {
    buscandoEnWeb = false;
    const btnActual = document.getElementById('btn-disparar-web');
    if (btnActual) btnActual.disabled = false;
  }
}

function actualizarPreviewCatalogo() {
  if (!alimentoSeleccionado) return;
  const cantidad = parseFloat(inputCantidad.value) || 0;
  const unidad = selectUnidad.value;
  const factor = calcularFactor(alimentoSeleccionado, cantidad, unidad);

  const cal = Math.round(alimentoSeleccionado.cal * factor);
  const prot = Math.round(alimentoSeleccionado.prot * factor);
  const carb = Math.round(alimentoSeleccionado.carb * factor);
  const grasa = Math.round(alimentoSeleccionado.grasa * factor);

  previewMacros.textContent = `${cal} kcal · P: ${prot}g · C: ${carb}g · G: ${grasa}g`;
}

function registrarComida(comida) {
  const comidasDia = obtenerComidasDelDia();
  comidasDia.push(comida);
  guardarRegistros();
  actualizarTodo();
}

buscador.addEventListener('input', () => {
  if (!buscador.value.trim()) {
    panelWeb.classList.add('hidden');
  }
  renderizarCatalogo(buscador.value);
});

inputCantidad.addEventListener('input', actualizarPreviewCatalogo);
selectUnidad.addEventListener('change', actualizarPreviewCatalogo);

btnAgregarCatalogo.addEventListener('click', () => {
  if (!alimentoSeleccionado) return;
  const cantidad = parseFloat(inputCantidad.value);
  const unidad = selectUnidad.value;
  if (!cantidad || cantidad <= 0) return;

  const factor = calcularFactor(alimentoSeleccionado, cantidad, unidad);
  const detalleCantidad = formatearTextoCantidad(alimentoSeleccionado, cantidad, unidad);

  registrarComida({
    nombre: `${alimentoSeleccionado.nombre} (${detalleCantidad})`,
    cal: Math.round(alimentoSeleccionado.cal * factor),
    prot: Math.round(alimentoSeleccionado.prot * factor),
    carb: Math.round(alimentoSeleccionado.carb * factor),
    grasa: Math.round(alimentoSeleccionado.grasa * factor)
  });

  registrarFeedback.textContent = `✅ Agregado: ${alimentoSeleccionado.nombre} (${detalleCantidad})`;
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
      baseTipo: 'unidad',
      unidadDefault: 'unidad',
      cantidadDefault: 1,
      etiquetaSingular: 'porción',
      etiquetaPlural: 'porciones',
      unidades: ['unidad'],
      cal,
      prot,
      carb,
      grasa,
      esPersonalizado: true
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
// 6. CÁLCULO DE TOTALES Y PANTALLA "HOY"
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
// 7. MOTOR DE RECOMENDACIONES ("IDEAS")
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

  resumen.textContent = `Te quedan ${restCal} kcal disponibles (${restProt}g P y ${restCarb}g C pendientes).`;

  let candidatas = bancoIdeas.filter((idea) => idea.cal <= restCal + 70);

  if (candidatas.length === 0) {
    candidatas = [...bancoIdeas].sort((a, b) => a.cal - b.cal).slice(0, 3);
  }

  const calificadas = candidatas.map((idea) => {
    let puntos = 0;
    let tag = 'Buena opción';

    if (restProt >= 25 && idea.prot >= 24) {
      puntos += 35;
      tag = 'Alta en proteína';
    }

    if (restProt < 15 && restCarb >= 25 && idea.carb >= 25) {
      puntos += 35;
      tag = 'Energía (Carbs)';
    }

    if (restCal >= 450 && idea.cal >= 320) {
      puntos += 25;
      if (tag === 'Buena opción') tag = 'Comida completa';
    }

    if (restCal < 320 && idea.cal <= restCal) {
      puntos += 25;
      if (tag === 'Buena opción') tag = 'Encaja perfecto';
    }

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
// 8. ARRANQUE DE LA APP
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
