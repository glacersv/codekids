/* =====================================================================
   CodeKids · exam-theory.js
   Evaluación interactiva de teoría y situaciones de programación.

   40 preguntas: 10 de opción múltiple, 10 de varias respuestas,
   10 de verdadero/falso y 10 de arrastrar y soltar. En cada bloque se
   alternan preguntas de teoría y de casos concretos con Chispa.

   Las respuestas correctas viven aquí (no se muestran antes de responder).
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CodeKids = root.CodeKids || {};
  root.CodeKids.THEORY_EXAM = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function o(id, text) { return { id: id, text: text }; }

  var questions = [
    /* ---------- 1-10 · Opción múltiple (una respuesta) ---------- */
    {
      id: 't01', type: 'choice', kind: 'teoria', topic: 'Algoritmos',
      prompt: '¿Qué es un algoritmo?',
      options: [
        o('a', 'Una lista ordenada de pasos para resolver un problema.'),
        o('b', 'Un dibujo del robot.'),
        o('c', 'Una pared del tablero.'),
        o('d', 'Un botón que borra el programa.')
      ],
      answer: 'a',
      explain: 'Un algoritmo es una secuencia ordenada de instrucciones. Chispa las hace de arriba hacia abajo.'
    },
    {
      id: 't02', type: 'choice', kind: 'caso', topic: 'Direcciones',
      prompt: 'Chispa mira hacia el este y ejecuta chispa.girar_derecha(). ¿Hacia dónde mira ahora?',
      visual: { kind: 'dir', from: 'este', turn: 'derecha' },
      options: [o('a', 'Norte'), o('b', 'Sur'), o('c', 'Oeste'), o('d', 'Este')],
      answer: 'b',
      explain: 'Girar a la derecha desde el este apunta al sur. Girar no cambia la casilla, solo la dirección.'
    },
    {
      id: 't03', type: 'choice', kind: 'teoria', topic: 'Bucles',
      prompt: '¿Qué hace for i in range(3):?',
      visual: { kind: 'code', lines: ['for i in range(3):', '    chispa.avanzar()'] },
      options: [
        o('a', 'Repite 3 veces las líneas indentadas debajo.'),
        o('b', 'Avanza 3 casillas automáticamente.'),
        o('c', 'Detiene el programa.'),
        o('d', 'Escribe un comentario.')
      ],
      answer: 'a',
      explain: 'El bucle repite su cuerpo indentado exactamente 3 veces.'
    },
    {
      id: 't04', type: 'choice', kind: 'caso', topic: 'Secuencias',
      prompt: 'El mapa es .R..F y Chispa mira al este. El programa tiene dos chispa.avanzar(). ¿Qué ocurre?',
      visual: { kind: 'map', rows: ['.R..F'], dir: 'este' },
      options: [
        o('a', 'Llega a la bandera y gana.'),
        o('b', 'Se queda una casilla antes de la bandera.'),
        o('c', 'Choca con una pared.'),
        o('d', 'Gira hacia el norte.')
      ],
      answer: 'b',
      explain: 'De R a F hay 3 casillas. Con dos avances llega a la casilla anterior; falta una orden.'
    },
    {
      id: 't05', type: 'choice', kind: 'teoria', topic: 'Sintaxis',
      prompt: '¿Para qué sirven los espacios al inicio (indentación) después de for ...:?',
      visual: { kind: 'code', lines: ['for i in range(3):', '····chispa.avanzar()'] },
      options: [
        o('a', 'Para indicar qué líneas se repiten.'),
        o('b', 'Para hacer más rápido el robot.'),
        o('c', 'Para dibujar la bandera.'),
        o('d', 'Para contar las estrellas.')
      ],
      answer: 'a',
      explain: 'La indentación agrupa las órdenes que pertenecen al bucle o a la condición.'
    },
    {
      id: 't06', type: 'choice', kind: 'caso', topic: 'Condicionales',
      prompt: 'El programa tiene if chispa.hay_pared(): con chispa.girar_derecha() indentado. No hay pared al frente. ¿Qué hace Chispa?',
      visual: { kind: 'code', lines: ['if chispa.hay_pared():', '····chispa.girar_derecha()'] },
      options: [
        o('a', 'Gira de todos modos.'),
        o('b', 'No gira; continúa con la siguiente orden.'),
        o('c', 'Choca con la pared.'),
        o('d', 'Recoge una estrella automáticamente.')
      ],
      answer: 'b',
      explain: 'El cuerpo del if solo se ejecuta cuando la condición es verdadera. Si no hay pared, se salta.'
    },
    {
      id: 't07', type: 'choice', kind: 'teoria', topic: 'Órdenes',
      prompt: '¿Cuál es la diferencia entre girar_izquierda() y girar_derecha()?',
      options: [
        o('a', 'Ambas avanzan una casilla.'),
        o('b', 'Giran 90° en sentidos opuestos sin avanzar.'),
        o('c', 'Una borra el programa.'),
        o('d', 'Una solo funciona dentro de un bucle.')
      ],
      answer: 'b',
      explain: 'Ambas giran en el lugar: una gira 90° a la izquierda y la otra 90° a la derecha.'
    },
    {
      id: 't08', type: 'choice', kind: 'caso', topic: 'Depuración',
      prompt: 'Chispa está en (1,1) mirando al este y hay pared en (2,1). Ejecuta for i in range(4): con chispa.avanzar() indentado. ¿Qué pasa?',
      visual: { kind: 'map', rows: ['R#'], dir: 'este', note: 'Chispa en (1,1) · pared en (2,1)' },
      options: [
        o('a', 'Avanza 4 casillas.'),
        o('b', 'Choca en el primer avance y se detiene.'),
        o('c', 'Gira automáticamente.'),
        o('d', 'Recoge la estrella.')
      ],
      answer: 'b',
      explain: 'El bucle intenta avanzar, pero la primera casilla es una pared: el programa termina con un choque.'
    },
    {
      id: 't09', type: 'choice', kind: 'teoria', topic: 'Depuración',
      prompt: '¿Qué significa depurar un programa?',
      options: [
        o('a', 'Encontrar y corregir sus errores.'),
        o('b', 'Borrar el tablero.'),
        o('c', 'Agregar más estrellas.'),
        o('d', 'Cambiar el nombre a Chispa.')
      ],
      answer: 'a',
      explain: 'Depurar es probar, encontrar el error y corregirlo; es parte normal de programar.'
    },
    {
      id: 't10', type: 'choice', kind: 'caso', topic: 'Meta',
      prompt: 'Chispa pisó la bandera, pero queda una estrella sin recoger. ¿Qué dice el motor?',
      visual: { kind: 'map', rows: ['R.F*'], dir: 'este' },
      options: [
        o('a', 'Gana igual.'),
        o('b', 'No gana: debe recoger todas las estrellas.'),
        o('c', 'Choca con la bandera.'),
        o('d', 'El programa se reinicia.')
      ],
      answer: 'b',
      explain: 'Para ganar hay que llegar a la bandera con todas las estrellas recogidas.'
    },

    /* ---------- 11-20 · Varias respuestas ---------- */
    {
      id: 't11', type: 'multi', kind: 'teoria', topic: 'Órdenes',
      prompt: '¿Cuáles son órdenes de movimiento o giro de Chispa?',
      options: [
        o('a', 'chispa.avanzar()'),
        o('b', 'chispa.girar_izquierda()'),
        o('c', 'chispa.girar_derecha()'),
        o('d', 'for i in range(3):'),
        o('e', 'if chispa.hay_pared():')
      ],
      answer: ['a', 'b', 'c'],
      explain: 'Avanzar y girar son órdenes. for e if son estructuras que controlan otras órdenes.'
    },
    {
      id: 't12', type: 'multi', kind: 'caso', topic: 'Direcciones',
      prompt: 'Chispa mira al este y quiere mirar al norte. ¿Qué sirve?',
      visual: { kind: 'dir', from: 'este', turn: 'izquierda' },
      options: [
        o('a', 'chispa.girar_izquierda()'),
        o('b', 'Tres chispa.girar_derecha()'),
        o('c', 'Un chispa.girar_derecha()'),
        o('d', 'chispa.avanzar()')
      ],
      answer: ['a', 'b'],
      explain: 'Una vez a la izquierda llega al norte; tres giros a la derecha también (este → sur → oeste → norte).'
    },
    {
      id: 't13', type: 'multi', kind: 'teoria', topic: 'Bucles',
      prompt: '¿Cuáles formas escriben un bucle?',
      visual: { kind: 'code', lines: ['for i in range(5):', '····chispa.avanzar()'] },
      options: [
        o('a', 'for i in range(5):'),
        o('b', 'repetir 3 veces:'),
        o('c', 'if chispa.hay_pared():'),
        o('d', 'chispa.avanzar()')
      ],
      answer: ['a', 'b'],
      explain: 'El lenguaje acepta for i in range(n): y su alias repetir n veces:.'
    },
    {
      id: 't14', type: 'multi', kind: 'caso', topic: 'Secuencias',
      prompt: 'Hay una estrella 3 casillas al frente. ¿Qué programas la recogen?',
      visual: { kind: 'map', rows: ['R..*'], dir: 'este' },
      options: [
        o('a', 'Tres chispa.avanzar() seguidos.'),
        o('b', 'for i in range(3): con un chispa.avanzar() indentado.'),
        o('c', 'Tres chispa.girar_derecha().'),
        o('d', 'Una línea que empiece con #.')
      ],
      answer: ['a', 'b'],
      explain: 'Tres avances, escritos uno por uno o con un bucle, llevan a Chispa hasta la estrella.'
    },
    {
      id: 't15', type: 'multi', kind: 'teoria', topic: 'Sintaxis',
      prompt: '¿Cuáles de estos son errores en el código?',
      visual: { kind: 'code', lines: ['for i in range(3)', 'chispa.avanzar()'] },
      options: [
        o('a', 'Escribir avanzar sin paréntesis.'),
        o('b', 'Olvidar los dos puntos en for i in range(3)'),
        o('c', 'Indentar mal las líneas dentro del bucle.'),
        o('d', 'Escribir una línea que empieza con #.')
      ],
      answer: ['a', 'b', 'c'],
      explain: 'Las órdenes llevan paréntesis, el for lleva dos puntos y el cuerpo debe ir indentado. Las líneas con # son comentarios.'
    },
    {
      id: 't16', type: 'multi', kind: 'caso', topic: 'Condicionales',
      prompt: 'Con if chispa.hay_pared(): y chispa.girar_derecha() indentado, ¿qué afirmaciones son correctas?',
      visual: { kind: 'code', lines: ['if chispa.hay_pared():', '····chispa.girar_derecha()'] },
      options: [
        o('a', 'El giro se ejecuta solo si hay pared al frente.'),
        o('b', 'Si no hay pared, esa orden se salta.'),
        o('c', 'Chispa gira siempre, haya pared o no.'),
        o('d', 'Chispa avanza automáticamente después de girar.')
      ],
      answer: ['a', 'b'],
      explain: 'La condición decide: con pared entra al cuerpo; sin pared lo omite y sigue con el resto.'
    },
    {
      id: 't17', type: 'multi', kind: 'teoria', topic: 'Depuración',
      prompt: '¿Qué ayuda a evitar que Chispa choque?',
      visual: { kind: 'map', rows: ['R#'], dir: 'este' },
      options: [
        o('a', 'Revisar el mapa antes de escribir.'),
        o('b', 'Usar if chispa.hay_pared():'),
        o('c', 'Contar los pasos con un bucle.'),
        o('d', 'Quitar los paréntesis a las órdenes.')
      ],
      answer: ['a', 'b', 'c'],
      explain: 'Mirar el tablero, preguntar por paredes y contar pasos son estrategias de depuración; quitar paréntesis rompe el código.'
    },
    {
      id: 't18', type: 'multi', kind: 'caso', topic: 'Direcciones',
      prompt: 'Chispa mira al sur y necesita mirar al norte. ¿Qué funciona?',
      visual: { kind: 'dir', from: 'sur', turn: 'izquierda' },
      options: [
        o('a', 'Dos chispa.girar_izquierda().'),
        o('b', 'Dos chispa.girar_derecha().'),
        o('c', 'Una chispa.girar_izquierda().'),
        o('d', 'Avanzar dos veces.')
      ],
      answer: ['a', 'b'],
      explain: 'Un giro de 180° se logra con dos giros de 90°, hacia cualquiera de los dos lados.'
    },
    {
      id: 't19', type: 'multi', kind: 'teoria', topic: 'Programas',
      prompt: '¿Qué partes pueden formar un programa en CodeKids?',
      options: [
        o('a', 'Órdenes.'),
        o('b', 'Bucles.'),
        o('c', 'Condicionales.'),
        o('d', 'El color de la bandera.'),
        o('e', 'El nombre del alumno.')
      ],
      answer: ['a', 'b', 'c'],
      explain: 'Un programa se construye con órdenes, bucles y condicionales; el dibujo no es código.'
    },
    {
      id: 't20', type: 'multi', kind: 'caso', topic: 'Estrellas',
      prompt: 'Hay 3 estrellas seguidas en línea recta. ¿Qué programas las recogen?',
      visual: { kind: 'map', rows: ['R***'], dir: 'este' },
      options: [
        o('a', 'Tres chispa.avanzar().'),
        o('b', 'for i in range(3): con un avanzar dentro.'),
        o('c', 'Dos chispa.avanzar().'),
        o('d', 'Tres giros a la derecha.')
      ],
      answer: ['a', 'b'],
      explain: 'Hay que pisar las tres casillas: tres avances o un bucle de 3 avances.'
    },

    /* ---------- 21-30 · Verdadero / Falso ---------- */
    {
      id: 't21', type: 'tf', kind: 'teoria', topic: 'Bucles',
      prompt: 'Un bucle repite las líneas que están indentadas dentro de él.',
      answer: true,
      explain: 'Sí: la indentación marca el cuerpo que se repite en cada vuelta.'
    },
    {
      id: 't22', type: 'tf', kind: 'caso', topic: 'Órdenes',
      prompt: 'chispa.girar_derecha() hace que Chispa avance una casilla.',
      answer: false,
      explain: 'Falso: girar cambia la dirección, pero no mueve a Chispa de casilla.'
    },
    {
      id: 't23', type: 'tf', kind: 'teoria', topic: 'Comentarios',
      prompt: 'Las líneas que empiezan con # se ejecutan como órdenes.',
      answer: false,
      explain: 'Falso: son comentarios; el motor los ignora y sirven para explicar el código.'
    },
    {
      id: 't24', type: 'tf', kind: 'caso', topic: 'Meta',
      prompt: 'Si Chispa llega a la bandera pero falta una estrella, gana igual.',
      visual: { kind: 'map', rows: ['R.F*'], dir: 'este' },
      answer: false,
      explain: 'Falso: hay que llegar a la bandera con todas las estrellas recogidas.'
    },
    {
      id: 't25', type: 'tf', kind: 'teoria', topic: 'Bucles',
      prompt: 'for i in range(4): ejecuta su cuerpo 4 veces.',
      visual: { kind: 'code', lines: ['for i in range(4):', '····chispa.avanzar()'] },
      answer: true,
      explain: 'Sí: el número entre paréntesis indica cuántas vueltas da el bucle.'
    },
    {
      id: 't26', type: 'tf', kind: 'caso', topic: 'Paredes',
      prompt: 'Con una pared al frente, chispa.avanzar() hace que Chispa choque y el programa se detenga.',
      visual: { kind: 'map', rows: ['R#'], dir: 'este' },
      answer: true,
      explain: 'Sí: el motor detecta la pared, marca el choque y termina la ejecución.'
    },
    {
      id: 't27', type: 'tf', kind: 'teoria', topic: 'Sintaxis',
      prompt: 'La indentación no importa dentro de un bucle.',
      visual: { kind: 'code', lines: ['for i in range(3):', '····chispa.avanzar()'] },
      answer: false,
      explain: 'Falso: sin indentación el motor no sabe qué líneas pertenecen al bucle.'
    },
    {
      id: 't28', type: 'tf', kind: 'caso', topic: 'Condicionales',
      prompt: 'Con if chispa.hay_pared(): y un giro indentado, el giro ocurre cuando hay pared al frente.',
      visual: { kind: 'code', lines: ['if chispa.hay_pared():', '····chispa.girar_derecha()'] },
      answer: true,
      explain: 'Sí: el cuerpo de ese if se ejecuta cuando la condición «hay pared» es verdadera.'
    },
    {
      id: 't29', type: 'tf', kind: 'teoria', topic: 'Depuración',
      prompt: 'Depurar siempre significa borrar todo el programa y empezar de cero.',
      answer: false,
      explain: 'Falso: normalmente se revisa línea por línea y se corrige solo lo que falla.'
    },
    {
      id: 't30', type: 'tf', kind: 'caso', topic: 'Órdenes',
      prompt: 'Girar a la izquierda y después avanzar cambia la dirección y también la casilla de Chispa.',
      visual: { kind: 'dir', from: 'este', turn: 'izquierda' },
      answer: true,
      explain: 'Sí: el giro cambia la dirección y el avance cambia la posición.'
    },

    /* ---------- 31-40 · Arrastrar y soltar ---------- */
    {
      id: 't31', type: 'drag', kind: 'teoria', topic: 'Bucles',
      prompt: 'Completa el bucle para que Chispa avance 3 veces.',
      visual: { kind: 'code', lines: ['for i in range(3):', '····?'] },
      slots: [
        { id: 'linea1', label: 'Línea 1', answer: 'for3' },
        { id: 'linea2', label: 'Línea 2 (indentada)', answer: 'mv' }
      ],
      bank: [o('for3', 'for i in range(3):'), o('mv', 'chispa.avanzar()'), o('for4', 'for i in range(4):'), o('rt', 'chispa.girar_derecha()')],
      answer: { linea1: 'for3', linea2: 'mv' },
      explain: 'Primero el bucle y después, indentada, la orden que se repite.'
    },
    {
      id: 't32', type: 'drag', kind: 'caso', topic: 'Direcciones',
      prompt: 'Chispa mira al este y tiene una pared justo al frente. Arrastra la orden para girar hacia el sur.',
      visual: { kind: 'map', rows: ['R#'], dir: 'este' },
      slots: [{ id: 'giro', label: 'Orden', answer: 'rt' }],
      bank: [o('rt', 'chispa.girar_derecha()'), o('lf', 'chispa.girar_izquierda()'), o('mv', 'chispa.avanzar()'), o('ifw', 'if chispa.hay_pared():')],
      answer: { giro: 'rt' },
      explain: 'Desde el este, girar a la derecha apunta al sur sin avanzar.'
    },
    {
      id: 't33', type: 'drag', kind: 'teoria', topic: 'Órdenes',
      prompt: 'Empareja cada descripción con su código: repetir 4 veces y girar 90° a la izquierda.',
      slots: [
        { id: 'rep', label: 'Repetir 4 veces', answer: 'for4' },
        { id: 'izq', label: 'Girar 90° a la izquierda', answer: 'lf' }
      ],
      bank: [o('for4', 'for i in range(4):'), o('lf', 'chispa.girar_izquierda()'), o('for3', 'for i in range(3):'), o('mv', 'chispa.avanzar()'), o('rt', 'chispa.girar_derecha()')],
      answer: { rep: 'for4', izq: 'lf' },
      explain: 'for i in range(4): repite cuatro veces; girar_izquierda() gira 90° sin avanzar.'
    },
    {
      id: 't34', type: 'drag', kind: 'caso', topic: 'Estrellas',
      prompt: 'Hay una estrella 2 casillas al frente. Arrastra la orden que permite recogerla al pisarla.',
      visual: { kind: 'map', rows: ['R.*'], dir: 'este' },
      slots: [{ id: 'orden', label: 'Orden', answer: 'mv' }],
      bank: [o('mv', 'chispa.avanzar()'), o('rt', 'chispa.girar_derecha()'), o('lf', 'chispa.girar_izquierda()'), o('com', '# comentario')],
      answer: { orden: 'mv' },
      explain: 'Las estrellas se recogen avanzando hasta su casilla; dos avances bastan.'
    },
    {
      id: 't35', type: 'drag', kind: 'teoria', topic: 'Condicionales',
      prompt: 'Arrastra la línea que pregunta si Chispa tiene una pared al frente.',
      visual: { kind: 'map', rows: ['R#'], dir: 'este' },
      slots: [{ id: 'cond', label: 'Condición', answer: 'ifw' }],
      bank: [o('ifw', 'if chispa.hay_pared():'), o('for3', 'for i in range(3):'), o('mv', 'chispa.avanzar()'), o('rt', 'chispa.girar_derecha()')],
      answer: { cond: 'ifw' },
      explain: 'if chispa.hay_pared(): evalúa la casilla de adelante antes de decidir.'
    },
    {
      id: 't36', type: 'drag', kind: 'caso', topic: 'Secuencias',
      prompt: 'Chispa debe girar a la derecha y luego avanzar. Arrastra las dos órdenes en orden.',
      visual: { kind: 'code', lines: ['Paso 1: ?', 'Paso 2: ?'] },
      slots: [
        { id: 'paso1', label: 'Paso 1', answer: 'rt' },
        { id: 'paso2', label: 'Paso 2', answer: 'mv' }
      ],
      bank: [o('rt', 'chispa.girar_derecha()'), o('mv', 'chispa.avanzar()'), o('lf', 'chispa.girar_izquierda()'), o('for3', 'for i in range(3):')],
      answer: { paso1: 'rt', paso2: 'mv' },
      explain: 'Primero cambia la dirección y después avanza en esa nueva dirección.'
    },
    {
      id: 't37', type: 'drag', kind: 'teoria', topic: 'Condicionales',
      prompt: 'Pon primero la condición y después la orden que se ejecuta si hay pared.',
      visual: { kind: 'code', lines: ['if chispa.hay_pared():', '····?'] },
      slots: [
        { id: 'cond', label: 'Condición', answer: 'ifw' },
        { id: 'dentro', label: 'Orden dentro (indentada)', answer: 'rt' }
      ],
      bank: [o('ifw', 'if chispa.hay_pared():'), o('rt', 'chispa.girar_derecha()'), o('mv', 'chispa.avanzar()'), o('for3', 'for i in range(3):'), o('lf', 'chispa.girar_izquierda()')],
      answer: { cond: 'ifw', dentro: 'rt' },
      explain: 'La condición va primero; la orden indentada es la que se ejecuta cuando se cumple.'
    },
    {
      id: 't38', type: 'drag', kind: 'caso', topic: 'Direcciones',
      prompt: 'Chispa mira al norte y quiere mirar al este. Arrastra la orden correcta.',
      visual: { kind: 'dir', from: 'norte', turn: 'derecha' },
      slots: [{ id: 'giro', label: 'Orden', answer: 'rt' }],
      bank: [o('rt', 'chispa.girar_derecha()'), o('lf', 'chispa.girar_izquierda()'), o('mv', 'chispa.avanzar()'), o('for3', 'for i in range(3):')],
      answer: { giro: 'rt' },
      explain: 'Desde el norte, un giro a la derecha apunta al este.'
    },
    {
      id: 't39', type: 'drag', kind: 'teoria', topic: 'Bucles',
      prompt: 'Dentro de for i in range(3):, arrastra la línea que se ejecutará en cada vuelta.',
      visual: { kind: 'code', lines: ['for i in range(3):', '····?'] },
      slots: [{ id: 'cuerpo', label: 'Cuerpo indentado', answer: 'mv' }],
      bank: [o('mv', 'chispa.avanzar()'), o('for4', 'for i in range(4):'), o('ifw', 'if chispa.hay_pared():'), o('com', '# comentario')],
      answer: { cuerpo: 'mv' },
      explain: 'El cuerpo del bucle es la orden indentada: en este caso, avanzar.'
    },
    {
      id: 't40', type: 'drag', kind: 'caso', topic: 'Secuencias',
      prompt: 'Completa el programa que avanza 4 casillas con un bucle.',
      visual: { kind: 'code', lines: ['for i in range(4):', '····?'] },
      slots: [
        { id: 'bucle', label: 'Bucle', answer: 'for4' },
        { id: 'cuerpo', label: 'Cuerpo indentado', answer: 'mv' }
      ],
      bank: [o('for4', 'for i in range(4):'), o('mv', 'chispa.avanzar()'), o('for3', 'for i in range(3):'), o('rt', 'chispa.girar_derecha()'), o('lf', 'chispa.girar_izquierda()')],
      answer: { bucle: 'for4', cuerpo: 'mv' },
      explain: 'Cuatro vueltas del bucle con un avanzar dentro producen cuatro avances.'
    }
  ];

  return { questions: questions };
});
