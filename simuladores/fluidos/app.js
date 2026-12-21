"use strict";

/* =========================================================
   LABORATORIO VIRTUAL DE FLUIDOS
   Lógica de masa, volumen, densidad y flotación
   ========================================================= */


/* Base de datos de sustancias
   Densidades expresadas en g/cm³ */

const sustancias = {
  agua: {
    nombre: "Agua",
    simbolo: "H₂O",
    densidad: 1.0,
    material: "liquido"
  },

  aceite: {
    nombre: "Aceite",
    simbolo: "Aceite",
    densidad: 0.92,
    material: "liquido"
  },

  alcohol: {
    nombre: "Alcohol",
    simbolo: "EtOH",
    densidad: 0.79,
    material: "liquido"
  },

  aluminio: {
    nombre: "Aluminio",
    simbolo: "Al",
    densidad: 2.70,
    material: "metal"
  },

  hierro: {
    nombre: "Hierro",
    simbolo: "Fe",
    densidad: 7.87,
    material: "metal"
  },

  cobre: {
    nombre: "Cobre",
    simbolo: "Cu",
    densidad: 8.96,
    material: "metal"
  },

  madera: {
    nombre: "Madera",
    simbolo: "Madera",
    densidad: 0.65,
    material: "madera"
  },

  hielo: {
    nombre: "Hielo",
    simbolo: "Hielo",
    densidad: 0.92,
    material: "hielo"
  }
};


/* Base de datos de líquidos */

const liquidos = {
  agua: {
    nombre: "Agua",
    densidad: 1.0,
    colorSuperior: "rgba(56, 189, 248, 0.72)",
    colorInferior: "rgba(13, 119, 171, 0.88)"
  },

  aceite: {
    nombre: "Aceite",
    densidad: 0.92,
    colorSuperior: "rgba(250, 204, 21, 0.72)",
    colorInferior: "rgba(202, 138, 4, 0.88)"
  },

  alcohol: {
    nombre: "Alcohol",
    densidad: 0.79,
    colorSuperior: "rgba(186, 230, 253, 0.58)",
    colorInferior: "rgba(125, 211, 252, 0.72)"
  },

  glicerina: {
    nombre: "Glicerina",
    densidad: 1.26,
    colorSuperior: "rgba(196, 181, 253, 0.7)",
    colorInferior: "rgba(126, 87, 194, 0.86)"
  }
};


/* Referencias del documento */

const selectorSustancia =
  document.getElementById("selectorSustancia");

const controlMasa =
  document.getElementById("controlMasa");

const selectorLiquido =
  document.getElementById("selectorLiquido");

const botonReiniciar =
  document.getElementById("botonReiniciar");

const valorMasa =
  document.getElementById("valorMasa");

const lecturaBalanza =
  document.getElementById("lecturaBalanza");

const simboloObjeto =
  document.getElementById("simboloObjeto");

const textoObjeto =
  document.getElementById("textoObjeto");

const objetoBalanza =
  document.getElementById("objetoBalanza");

const objetoFlotante =
  document.getElementById("objetoFlotante");

const liquidoVisual =
  document.getElementById("liquidoVisual");

const estadoExperimento =
  document.getElementById("estadoExperimento");

const resultadoMasa =
  document.getElementById("resultadoMasa");

const resultadoMasaSI =
  document.getElementById("resultadoMasaSI");

const resultadoVolumen =
  document.getElementById("resultadoVolumen");

const resultadoVolumenSI =
  document.getElementById("resultadoVolumenSI");

const resultadoDensidad =
  document.getElementById("resultadoDensidad");

const resultadoDensidadSI =
  document.getElementById("resultadoDensidadSI");

const resultadoFlotacion =
  document.getElementById("resultadoFlotacion");

const explicacionFlotacion =
  document.getElementById("explicacionFlotacion");

  const cuerpoFlotanteFisico = new CuerpoFisico();
  


/* Formateadores */

function formatearNumero(valor, decimales = 2) {
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales
  }).format(valor);
}

function limitar(valor, minimo, maximo) {
  return Math.min(Math.max(valor, minimo), maximo);
}


/* Determinar el comportamiento del objeto */

function calcularFlotacion(
  densidadObjeto,
  densidadLiquido
) {
  const diferencia = densidadObjeto - densidadLiquido;
  const tolerancia = 0.015;

  if (Math.abs(diferencia) <= tolerancia) {
    return {
      estado: "Equilibrio",
      explicacion:
        "El objeto y el líquido tienen densidades prácticamente iguales.",
      posicion: 46,
      textoEstado: "Equilibrio de densidades"
    };
  }

  if (densidadObjeto < densidadLiquido) {
    const fraccionSumergida =
      densidadObjeto / densidadLiquido;

    const posicion =
      limitar(67 - fraccionSumergida * 25, 39, 62);

    return {
      estado: "Flota",
      explicacion:
        "La densidad del objeto es menor que la densidad del líquido.",
      posicion,
      textoEstado: "El objeto flota"
    };
  }

  return {
    estado: "Se hunde",
    explicacion:
      "La densidad del objeto es mayor que la densidad del líquido.",
    posicion: 5,
    textoEstado: "El objeto se hunde"
  };
}


/* Actualización completa de la simulación */
// Estado dinamico del objeto flotante
const estadoFlotacion = {
  posicion: null,
  velocidad: 0,
  ultimoTiempo: null
};

function actualizarSimulacion() {
  const sustancia =
    sustancias[selectorSustancia.value];

  const liquido =
    liquidos[selectorLiquido.value];

  const masaGramos =
    Number(controlMasa.value);

  const masaKilogramos =
    masaGramos / 1000;
    cuerpoFlotanteFisico.masa = masaKilogramos;

  const volumenCentimetrosCubicos =
    masaGramos / sustancia.densidad;

  const volumenMetrosCubicos =
    volumenCentimetrosCubicos / 1_000_000;

  const densidadKilogramosMetroCubico =
    sustancia.densidad * 1000;

  const flotacion =
    calcularFlotacion(
      sustancia.densidad,
      liquido.densidad
    );
    const gravedad = 9.81;

/* Fuerzas físicas de flotación */
const peso = masaKilogramos * gravedad;

/* Fracción del volumen que debe quedar sumergida */
const fraccionSumergidaEquilibrio = limitar(
  sustancia.densidad / liquido.densidad,
  0,
  1
);

/* Empuje máximo cuando el objeto está totalmente sumergido */
const empujeMaximo =
  liquido.densidad * 1000 * gravedad * volumenMetrosCubicos;


/* Empuje según la inmersión real del objeto */
const recipienteFisico = document.querySelector(".recipiente");
const alturaRecipienteFisico = recipienteFisico.clientHeight;
const alturaObjetoFisico =
  objetoFlotante.getBoundingClientRect().height;

const alturaAguaFisica = alturaRecipienteFisico * 0.72;

// Posición vertical medida desde el fondo del recipiente.

const posicionObjetoFisico =
  parseFloat(getComputedStyle(objetoFlotante).bottom) || 0;


const alturaSumergida = limitar(
  alturaAguaFisica - posicionObjetoFisico,
  0,
  alturaObjetoFisico
);

const fraccionSumergidaActual =
  alturaObjetoFisico > 0
    ? alturaSumergida / alturaObjetoFisico
    : 0;

const empuje =
  empujeMaximo * fraccionSumergidaActual;

const fuerzaResultante = empuje - peso;

/* Referencias a las flechas de fuerza */
const flechaEmpuje = document.getElementById("flechaEmpuje");
const flechaPeso = document.getElementById("flechaPeso");


/* Escala visual de las fuerzas */
const fuerzaMayor = Math.max(peso, empuje, 0.001);
const longitudMaxima = 55;

const longitudEmpuje =
  (empuje / fuerzaMayor) * longitudMaxima;

const longitudPeso =
  (peso / fuerzaMayor) * longitudMaxima;

/* Longitud proporcional de cada flecha */


/* Actualizar longitud geométrica de los vectores */
const vectorEmpuje = flechaEmpuje.querySelector(".vector-grafico");
const vectorPeso = flechaPeso.querySelector(".vector-grafico");

vectorEmpuje.style.height = `${Math.max(16, longitudEmpuje)}px`;
vectorPeso.style.height = `${Math.max(16, longitudPeso)}px`;



/* Mostrar peso y empuje en newtons */
document.getElementById("valorPeso").textContent =
  `P = ${peso.toFixed(2).replace(".", ",")} N`;

document.getElementById("valorEmpuje").textContent =
  `E = ${empuje.toFixed(2).replace(".", ",")} N`;

const tiempoActual = performance.now();

const deltaTime = estadoFlotacion.ultimoTiempo === null
  ? 1 / 60
  : Math.min(
      (tiempoActual - estadoFlotacion.ultimoTiempo) / 1000,
      0.033
    );

estadoFlotacion.ultimoTiempo = tiempoActual;

cuerpoFlotanteFisico.aplicarFuerza(
  0,
  fuerzaResultante,
  deltaTime
);


  /* Actualizar control de masa */

  valorMasa.textContent =
    `${formatearNumero(masaGramos, 0)} g`;

  lecturaBalanza.textContent =
    `${formatearNumero(masaGramos, 0)} g`;


  /* Actualizar símbolos */

  simboloObjeto.textContent =
    sustancia.simbolo;

  textoObjeto.textContent =
    sustancia.simbolo;


  /* Actualizar apariencia del material */

  objetoBalanza.dataset.material =
    sustancia.material;

  objetoFlotante.dataset.material =
    sustancia.material;


  /* Ajustar tamaño visual según el volumen */

  const escalaVisual =
    limitar(
      0.72 +
        Math.log10(
          Math.max(volumenCentimetrosCubicos, 1)
        ) * 0.11,
      0.72,
      1.18
    );

  objetoBalanza.style.transform =
    `scale(${escalaVisual})`;

  objetoFlotante.style.transform =
    `translateX(-50%) scale(${escalaVisual})`;


  /* Actualizar líquido */

  liquidoVisual.style.background =
    `linear-gradient(
      180deg,
      ${liquido.colorSuperior},
      ${liquido.colorInferior}
    )`;


 /* Posición del objeto respecto a la superficie del líquido */
const recipiente = document.querySelector(".recipiente");
const alturaRecipiente = recipiente.clientHeight;
const alturaObjeto = objetoFlotante.getBoundingClientRect().height;
const alturaAgua = alturaRecipiente * 0.72;

let posicionBase;

if (sustancia.densidad < liquido.densidad) {
  const fraccionSumergida =
    sustancia.densidad / liquido.densidad;

  posicionBase =
    ((alturaAgua - fraccionSumergida * alturaObjeto)
      / alturaRecipiente) * 100;

} else if (sustancia.densidad > liquido.densidad) {
  posicionBase = 0;

} else {
  posicionBase = 35;
}


const posicionObjetivo = limitar(posicionBase, 5, 67);

if (estadoFlotacion.posicion === null) {
  estadoFlotacion.posicion = 5;
}

const rapidezAscenso = 18;
const desplazamientoMaximo = rapidezAscenso * deltaTime;

const diferencia =
  posicionObjetivo - estadoFlotacion.posicion;

estadoFlotacion.posicion += Math.sign(diferencia) *
  Math.min(Math.abs(diferencia), desplazamientoMaximo);

const posicionFisicaPorcentaje =
  estadoFlotacion.posicion;


objetoFlotante.style.bottom =
  `${posicionFisicaPorcentaje}%`;
  /* Sincronizar las flechas con la posición del objeto */
const indicadoresFuerzas =
  document.getElementById("indicadoresFuerzas");

indicadoresFuerzas.style.bottom =
  `${Math.max(18, posicionFisicaPorcentaje)}%`;

  /* Actualizar resultados */

  resultadoMasa.textContent =
    `${formatearNumero(masaGramos, 0)} g`;

  resultadoMasaSI.textContent =
    `${formatearNumero(masaKilogramos, 3)} kg`;

  resultadoVolumen.textContent =
    `${formatearNumero(
      volumenCentimetrosCubicos,
      1
    )} cm³`;

  resultadoVolumenSI.textContent =
    `${volumenMetrosCubicos.toFixed(6)} m³`;

  resultadoDensidad.textContent =
    `${formatearNumero(
      sustancia.densidad,
      2
    )} g/cm³`;

  resultadoDensidadSI.textContent =
    `${formatearNumero(
      densidadKilogramosMetroCubico,
      0
    )} kg/m³`;

  resultadoFlotacion.textContent =
    flotacion.estado;

  explicacionFlotacion.textContent =
    flotacion.explicacion;

  estadoExperimento.textContent =
    flotacion.textoEstado;
}


/* Reiniciar valores */

function reiniciarSimulacion() {
  selectorSustancia.value = "agua";
  controlMasa.value = "500";
  selectorLiquido.value = "agua";


    estadoFlotacion.posicion = null;
    estadoFlotacion.velocidad = 0;
    estadoFlotacion.ultimoTiempo = null;
    cuerpoFlotanteFisico.y = 0;
    cuerpoFlotanteFisico.velocidadY = 0;

    actualizarSimulacion();
}

  actualizarSimulacion();



/* Eventos */

selectorSustancia.addEventListener(
  "change",
  actualizarSimulacion
);

controlMasa.addEventListener(
  "input",
  actualizarSimulacion
);

selectorLiquido.addEventListener(
  "change",
  actualizarSimulacion
);

botonReiniciar.addEventListener(
  "click",
  reiniciarSimulacion
);
/* Bucle continuo del motor físico */
function animarSimulacion() {
  actualizarSimulacion();
  requestAnimationFrame(animarSimulacion);
}

/* Inicialización */

animarSimulacion();